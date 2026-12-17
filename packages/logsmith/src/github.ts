import type { CommitInfo, LogsmithConfig } from './types'
import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { extractGitHubUsername, isReleaseCommit } from './utils'

const GITHUB_LOGIN_RE = /^[a-z0-9][a-z0-9-]{0,38}$/i
const FULL_SHA_RE = /^[a-f0-9]{40}$/i

let cachedGhCliToken: string | null | undefined

function resolveGhCliToken(): string | undefined {
  if (cachedGhCliToken !== undefined)
    return cachedGhCliToken || undefined
  try {
    const out = execFileSync('gh', ['auth', 'token'], {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 1000,
    }).trim()
    cachedGhCliToken = out || null
  }
  catch {
    cachedGhCliToken = null
  }
  return cachedGhCliToken || undefined
}

export function findRemoteShasByEmail(dir?: string): Map<string, string> {
  const result = new Map<string, string>()
  try {
    const out = execFileSync('git', ['log', '--remotes', '--format=%H%x00%ae%x00', '-n', '500'], {
      cwd: dir || process.cwd(),
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 1500,
    })
    if (!out)
      return result
    const fields = out.split('\0')
    for (let i = 0; i + 1 < fields.length; i += 2) {
      const sha = fields[i].replace(/^\n+/, '').trim()
      const email = fields[i + 1].trim().toLowerCase()
      if (sha && email && FULL_SHA_RE.test(sha) && !result.has(email))
        result.set(email, sha)
    }
  }
  catch {
    // Non-git directories or shallow clones without remote refs fall back cleanly.
  }
  return result
}

function candidateShas(group: CommitInfo[]): string[] {
  const nonRelease = group.filter(c => !isReleaseCommit(c.message))
  const ordered = nonRelease.length > 0 ? nonRelease : group
  const picks: CommitInfo[] = [ordered[0]]
  if (ordered.length > 1)
    picks.push(ordered[ordered.length - 1])
  if (ordered.length > 2)
    picks.push(ordered[Math.floor(ordered.length / 2)])
  const shas: string[] = []
  for (const item of picks) {
    const sha = item.fullHash
    if (sha && FULL_SHA_RE.test(sha) && !shas.includes(sha))
      shas.push(sha)
  }
  return shas
}

/**
 * Resolve an ordinary Git address via the commit GitHub attributed to an
 * account. Never send email addresses to a search API or guess from a name.
 */
export async function resolveGitHubAuthors(
  commits: CommitInfo[],
  config: LogsmithConfig,
  origin?: string,
  request: (url: string, init: RequestInit) => Promise<Response> = fetch,
  remoteShaLookup: (dir?: string) => Map<string, string> = findRemoteShasByEmail,
): Promise<void> {
  if (config.format !== 'markdown' || config.github?.resolveAuthors === false)
    return

  const url = config.repo || origin || ''
  const repo = config.github?.repo || url.match(/^(?:https:\/\/github\.com\/|git@github\.com:)([^/]+\/[^/]+?)(?:\.git)?\/?$/i)?.[1]
  if (!repo || !/^[\w-]+\/[\w.-]+$/.test(repo) || /\/\.{1,2}$/.test(repo))
    return

  const groups = new Map<string, CommitInfo[]>()
  for (const commit of commits) {
    const email = commit.author.email?.trim()
    if (!email || extractGitHubUsername(email))
      continue
    const key = email.toLowerCase()
    const group = groups.get(key) || []
    group.push(commit)
    groups.set(key, group)
  }
  if (groups.size === 0)
    return

  const token = config.github?.token
    || process.env.GITHUB_TOKEN
    || process.env.GH_TOKEN
    || (request === fetch ? resolveGhCliToken() : undefined)
  const headers: Record<string, string> = { 'User-Agent': 'logsmith' }
  if (token)
    headers.Authorization = `Bearer ${token}`

  // Bound both parallelism and total wait time. A release must still work
  // offline, with a private origin, or when GitHub rate limits requests.
  const signal = AbortSignal.timeout(3000)
  const unresolved = new Map<string, CommitInfo[]>()
  let stopped = false
  const pending = groups.entries()
  async function worker(): Promise<void> {
    for (const [emailKey, group] of pending) {
      if (stopped || signal.aborted)
        return
      // A local release marker or newest local commit may not have been pushed yet.
      let resolved = false
      let hadUnpushedMiss = false
      for (const sha of candidateShas(group)) {
        if (stopped || signal.aborted)
          return
        try {
          const response = await request(`https://api.github.com/repos/${repo}/commits/${sha}`, {
            headers,
            signal,
            redirect: 'error',
          })
          if (!response.ok) {
            if (response.status === 404 || response.status === 422) {
              hadUnpushedMiss = true
              continue
            }
            stopped = true
            return
          }
          const data = await response.json() as { sha?: string, author?: { login?: string } | null }
          const login = data.author?.login
          if (data.sha === sha && typeof login === 'string' && GITHUB_LOGIN_RE.test(login)) {
            for (const item of group)
              item.author.github = login
            resolved = true
          }
          break
        }
        catch {
          stopped = true
          return
        }
      }
      if (!resolved && hadUnpushedMiss)
        unresolved.set(emailKey, group)
    }
  }

  await Promise.all(Array.from({ length: Math.min(groups.size, 4) }, worker))

  // If every commit in a local release range is unpushed (404/422), first check
  // remote-tracking git history for an already-pushed commit SHA by the same
  // email (handles contributors whose last pushed commit is >30 commits old
  // without sending email addresses over HTTP), then fall back to recent commits.
  if (!stopped && !signal.aborted && unresolved.size > 0) {
    const remoteByEmail = remoteShaLookup(config.dir)
    for (const [emailKey, group] of Array.from(unresolved.entries())) {
      if (stopped || signal.aborted)
        break
      const remoteSha = remoteByEmail.get(emailKey)
      if (!remoteSha || !FULL_SHA_RE.test(remoteSha) || candidateShas(group).includes(remoteSha))
        continue
      try {
        const response = await request(`https://api.github.com/repos/${repo}/commits/${remoteSha}`, {
          headers,
          signal,
          redirect: 'error',
        })
        if (!response.ok) {
          if (response.status === 404 || response.status === 422)
            continue
          stopped = true
          break
        }
        const data = await response.json() as { sha?: string, author?: { login?: string } | null }
        const login = data.author?.login
        if (data.sha === remoteSha && typeof login === 'string' && GITHUB_LOGIN_RE.test(login)) {
          for (const item of group)
            item.author.github = login
          unresolved.delete(emailKey)
        }
      }
      catch {
        stopped = true
        break
      }
    }
  }

  if (!stopped && !signal.aborted && unresolved.size > 0) {
    try {
      const response = await request(`https://api.github.com/repos/${repo}/commits?per_page=30`, {
        headers,
        signal,
        redirect: 'error',
      })
      if (response.ok) {
        const recent = await response.json() as Array<{
          commit?: { author?: { email?: string } | null } | null
          author?: { login?: string } | null
        }>
        if (Array.isArray(recent)) {
          for (const entry of recent) {
            const email = entry?.commit?.author?.email?.trim().toLowerCase()
            const login = entry?.author?.login
            if (!email || typeof login !== 'string' || !GITHUB_LOGIN_RE.test(login))
              continue
            const group = unresolved.get(email)
            if (group) {
              for (const item of group)
                item.author.github = login
              unresolved.delete(email)
            }
          }
        }
      }
    }
    catch {
      // Offline or rate-limited fallback keeps plain author names.
    }
  }
}

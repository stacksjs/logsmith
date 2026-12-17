import { describe, expect, it } from 'bun:test'
import { defaultConfig } from '../src/config'
import { resolveGitHubAuthors } from '../src/github'
import { generateChangelogContent, getContributors, groupCommits, parseCommit } from '../src/utils'

const origin = 'https://github.com/example/project.git'

function commit(email = 'ada@example.org', name = 'Ada', message = 'feat: ship it', hash = 'a') {
  return parseCommit({ hash: hash.repeat(40), message, author: { name, email }, date: '2026-01-01' })
}

describe('GitHub author profiles', () => {
  it('uses one full SHA lookup per address for both Markdown sections and skips a local release marker', async () => {
    const commits = [
      commit(undefined, undefined, 'chore: release v1.2.3', 'b'),
      commit(),
      commit(undefined, undefined, 'fix: follow up', 'c'),
    ]
    const config = { ...defaultConfig, repo: origin.slice(0, -4), github: { token: 'test-token' } }
    const urls: string[] = []
    const auth: (string | null)[] = []
    await resolveGitHubAuthors(commits, config, origin, async (url, init) => {
      urls.push(url)
      auth.push(new Headers(init.headers).get('authorization'))
      return Response.json({ sha: 'a'.repeat(40), author: { login: 'ada-dev' }, committer: { login: 'web-flow' } })
    })
    expect(urls).toEqual([`https://api.github.com/repos/example/project/commits/${'a'.repeat(40)}`])
    expect(auth).toEqual(['Bearer test-token'])
    const contributors = getContributors(commits, config)
    const sections = groupCommits(commits, config)
    const markdown = generateChangelogContent({ contributors, sections, date: '2026-01-01' }, config)
    const link = '[Ada](https://github.com/ada-dev)'
    expect(markdown.split(`_(by ${link})_`)).toHaveLength(3)
    expect(markdown).toContain(`- _${link}_`)
    expect(markdown).not.toContain('ada@example.org')
    expect(getContributors(commits, { ...config, hideAuthorEmail: false })).toEqual(['[Ada <ada@example.org>](https://github.com/ada-dev)'])
  })

  it('resolves matching display names independently and preserves local GitHub links', async () => {
    const commits = [commit(), commit('other@example.com', 'Ada', undefined, 'b'), commit('123+sam@users.noreply.github.com', 'Sam')]
    const urls: string[] = []
    await resolveGitHubAuthors(commits, defaultConfig, 'git@github.com:example/project.git', async (url) => {
      urls.push(url)
      const sha = url.slice(-40)
      return Response.json({ sha, author: { login: `dev-${sha[0]}` } })
    })
    expect(urls).toHaveLength(2)
    expect(getContributors(commits, defaultConfig)).toHaveLength(3)
    expect(groupCommits(commits, defaultConfig)[0].commits.map(c => c.author)).toEqual([
      '[Ada](https://github.com/dev-a)',
      '[Ada](https://github.com/dev-b)',
      '[Sam](https://github.com/sam)',
    ])
  })

  it('makes no requests for other hosts, other formats or disabled lookups', async () => {
    let requests = 0
    const request = async () => {
      requests++
      return Response.json({})
    }
    await resolveGitHubAuthors([commit()], defaultConfig, 'https://github.com.example.org/org/repo', request)
    await resolveGitHubAuthors([commit()], { ...defaultConfig, github: { resolveAuthors: false } }, origin, request)
    await resolveGitHubAuthors([commit()], { ...defaultConfig, format: 'json' }, origin, request)
    await resolveGitHubAuthors([commit()], { ...defaultConfig, format: 'html' }, origin, request)
    expect(requests).toBe(0)
  })

  it('keeps the plain name on network errors, rate limits, missing accounts and invalid responses', async () => {
    for (const request of [
      async () => { throw new Error('offline') },
      async () => new Response(null, { status: 403 }),
      async () => Response.json({ sha: 'a'.repeat(40), author: null }),
      async () => Response.json({ sha: 'b'.repeat(40), author: { login: 'wrong' } }),
      async () => Response.json({ sha: 'a'.repeat(40), author: { login: '../wrong' } }),
    ]) {
      const commits = [commit()]
      await resolveGitHubAuthors(commits, defaultConfig, origin, request)
      expect(getContributors(commits, defaultConfig)).toEqual(['Ada'])
    }
  })

  it('falls back to an older commit in the group and recent repo commits when local commits are unpushed', async () => {
    const commits = [
      commit('Ada@Example.org', 'Ada', 'feat: local unpushed', '1'),
      commit('ada@example.org', 'Ada', 'fix: already pushed', '2'),
    ]
    const urls: string[] = []
    await resolveGitHubAuthors(commits, defaultConfig, origin, async (url) => {
      urls.push(url)
      if (url.endsWith('1'.repeat(40)))
        return new Response(null, { status: 404 })
      return Response.json({ sha: '2'.repeat(40), author: { login: 'ada-dev' } })
    })
    expect(urls).toEqual([
      `https://api.github.com/repos/example/project/commits/${'1'.repeat(40)}`,
      `https://api.github.com/repos/example/project/commits/${'2'.repeat(40)}`,
    ])
    expect(getContributors(commits, defaultConfig)).toEqual(['[Ada](https://github.com/ada-dev)'])

    // When all range commits are unpushed, falls back once to recent pushed commits by exact email.
    const localOnly = [commit('chris@stacksjs.com', 'Chris', 'feat: brand new local commit', '3')]
    const fallbackUrls: string[] = []
    await resolveGitHubAuthors(localOnly, defaultConfig, origin, async (url) => {
      fallbackUrls.push(url)
      if (url.includes('per_page=30'))
        return Response.json([{ commit: { author: { email: 'chris@stacksjs.com' } }, author: { login: 'chrisbbreuer' } }])
      return new Response(null, { status: 422 })
    })
    expect(fallbackUrls).toEqual([
      `https://api.github.com/repos/example/project/commits/${'3'.repeat(40)}`,
      'https://api.github.com/repos/example/project/commits?per_page=30',
    ])
    expect(getContributors(localOnly, defaultConfig)).toEqual(['[Chris](https://github.com/chrisbbreuer)'])
  })

  it('resolves unpushed local commits via remote-tracking git history even when older than 30 commits', async () => {
    const localCommit = [commit('glenn@example.org', 'Glenn Michael Torregosa', 'feat: local feature before push', '4')]
    const remoteSha = '9'.repeat(40)
    const seenUrls: string[] = []
    await resolveGitHubAuthors(
      localCommit,
      defaultConfig,
      origin,
      async (url) => {
        seenUrls.push(url)
        if (url.endsWith('4'.repeat(40)))
          return new Response(null, { status: 404 })
        if (url.endsWith(remoteSha))
          return Response.json({ sha: remoteSha, author: { login: 'glennmichael123' } })
        return new Response(null, { status: 500 })
      },
      () => new Map([['glenn@example.org', remoteSha]]),
    )
    expect(seenUrls).toEqual([
      `https://api.github.com/repos/example/project/commits/${'4'.repeat(40)}`,
      `https://api.github.com/repos/example/project/commits/${remoteSha}`,
    ])
    expect(getContributors(localCommit, defaultConfig)).toEqual(['[Glenn Michael Torregosa](https://github.com/glennmichael123)'])
  })
})

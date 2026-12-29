import type { ChangelogAuthor, ChangelogEntry, ChangelogSection, CommitFrequency, CommitInfo, ContributorGrowth, GeneratedChangelog, GitReference, LogsmithConfig, RepositoryStats, TypeDistribution } from './types'
import { execSync } from 'node:child_process'
import process from 'node:process'
import { formatDate, getCommitTypeFormatWithTheme, getLabel } from './i18n'
import { getThemeEmoji, getHtmlStyles as getThemeHtmlStyles } from './themes'

// Colors and symbols for pretty output
export const colors = {
  reset: '\x1B[0m',
  red: '\x1B[31m',
  green: '\x1B[32m',
  yellow: '\x1B[33m',
  blue: '\x1B[34m',
  magenta: '\x1B[35m',
  cyan: '\x1B[36m',
  white: '\x1B[37m',
  gray: '\x1B[90m',
  bold: '\x1B[1m',
}

export const symbols = {
  success: '✓',
  error: '✗',
  warning: '⚠',
  info: 'ℹ',
  arrow: '→',
}

/**
 * Execute a git command and return the result
 */
export function execGit(command: string, cwd?: string): string {
  try {
    return execSync(`git ${command}`, {
      cwd: cwd || process.cwd(),
      encoding: 'utf-8',
      stdio: 'pipe',
      // The default of 1 MB fails on a long history, which read as no commits.
      maxBuffer: Number.POSITIVE_INFINITY,
    }).trim()
  }
  catch (error) {
    throw new Error(`Git command failed: git ${command}\n${error}`)
  }
}

/**
 * Check if current directory is a git repository
 */
export function isGitRepository(dir?: string): boolean {
  return gitRepositoryError(dir) === undefined
}

/**
 * Why `git rev-parse --git-dir` failed here, or undefined if it succeeded.
 *
 * `rev-parse` fails for reasons that have nothing to do with the directory
 * lacking a `.git` -- git missing from PATH, a refused `safe.directory` under
 * a different HOME, an unreadable object store. Reporting all of those as
 * "not a git repository" sends people looking at the wrong thing, so keep the
 * underlying message and let the caller print it.
 */
export function gitRepositoryError(dir?: string): string | undefined {
  try {
    execGit('rev-parse --git-dir', dir)
    return undefined
  }
  catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return message.trim() || 'git rev-parse --git-dir failed'
  }
}

/**
 * Get the latest git tag
 */
export function getLatestTag(dir?: string): string | undefined {
  try {
    return execGit('describe --tags --abbrev=0', dir) || undefined
  }
  catch {
    return undefined
  }
}

/**
 * Resolve the tag to generate a changelog *from*, given the ref being released.
 *
 * `git describe --tags --abbrev=0` reports the nearest tag reachable from a
 * ref, and that includes a tag placed on the ref itself. A tag-triggered
 * release checks out the tag it is releasing, so asking for "the latest tag"
 * there answers with the tag being released -- and `v1.2.3..v1.2.3` is empty.
 * That is the normal case for a release pipeline, not an edge case, so step
 * back one tag whenever the nearest one is the target itself.
 *
 * Returns undefined when no earlier tag exists (the first release), which
 * callers treat as "walk the whole history".
 */
export function getPreviousTag(to = 'HEAD', dir?: string): string | undefined {
  const nearest = (() => {
    try {
      return execGit(`describe --tags --abbrev=0 ${to}`, dir) || undefined
    }
    catch {
      return undefined
    }
  })()

  if (!nearest)
    return undefined

  // Only step back if the nearest tag *is* the ref we are releasing.
  if (!refsMatch(nearest, to, dir))
    return nearest

  try {
    return execGit(`describe --tags --abbrev=0 ${nearest}^`, dir) || undefined
  }
  catch {
    // No earlier tag: this is the first release.
    return undefined
  }
}

/**
 * Whether two git refs resolve to the same commit.
 */
function refsMatch(a: string, b: string, dir?: string): boolean {
  try {
    return execGit(`rev-parse ${a}^{commit}`, dir) === execGit(`rev-parse ${b}^{commit}`, dir)
  }
  catch {
    return false
  }
}

/**
 * Get all tags sorted by version
 */
export function getAllTags(dir?: string): string[] {
  try {
    const tags = execGit('tag --sort=-version:refname', dir)
    return tags ? tags.split('\n').filter(Boolean) : []
  }
  catch {
    return []
  }
}

/**
 * Get git commits between two references
 */
export function getCommits(from?: string, to = 'HEAD', dir?: string): CommitInfo[] {
  const range = from ? `${from}..${to}` : to

  try {
    // NUL cannot occur in Git commit metadata, unlike printable delimiters
    // such as "|" that are valid in subjects, bodies, and author names.
    const output = execGit(`log ${range} --format="%H%x00%s%x00%an%x00%ae%x00%aI%x00%B%x00"`, dir)
    if (!output)
      return []

    const fields = output.split('\0')
    const commits: CommitInfo[] = []
    for (let index = 0; index + 5 < fields.length; index += 6) {
      // Git inserts a newline between formatted records. It appears before
      // the next hash because each record itself ends with a NUL.
      const hash = fields[index].replace(/^\n+/, '')
      if (!hash)
        continue

      commits.push(parseCommit({
        hash: hash || '',
        message: fields[index + 1] || '',
        author: {
          name: fields[index + 2] || '',
          email: fields[index + 3] || '',
        },
        date: fields[index + 4] || '',
        body: fields[index + 5] || '',
      }))
    }

    return commits
  }
  catch {
    return []
  }
}

/**
 * Parse a conventional commit
 */
export function parseCommit(rawCommit: {
  hash: string
  message: string
  author: { name: string, email: string }
  date: string
  body?: string
}): CommitInfo {
  const { hash, message, author, date, body = '' } = rawCommit

  // Parse conventional commit format: type(scope): description
  const conventionalPattern = /^(\w+)(?:\(([^)]+)\))?: (.+)$/
  const match = message.match(conventionalPattern)

  let type = 'misc'
  let scope: string | undefined
  let description = message

  if (match) {
    type = match[1]
    scope = match[2] || undefined
    description = match[3]
  }

  // Check for breaking changes
  const breaking = message.includes('BREAKING CHANGE')
    || message.includes('!:')
    || body.includes('BREAKING CHANGE')

  // Parse references (issues, PRs)
  const references = parseReferences(`${message}\n${body}`)

  return {
    hash: hash.substring(0, 7), // Short hash
    message,
    author,
    date,
    type,
    scope,
    description,
    body,
    breaking,
    references,
  }
}

/**
 * Parse issue and PR references from commit message
 */
export function parseReferences(text: string): GitReference[] {
  const references: GitReference[] = []

  // A `#` only opens a reference when it starts a token or follows an
  // `owner/repo` prefix, and the digits have to end that token. Without those
  // bounds a CSS colour like `#6c6c70` parsed as issue `#6`, and `#000` as
  // issue `#000`, so changelogs linked to issues nobody had mentioned.
  const reference = String.raw`(?:([\w.-]+\/[\w.-]+))?#([1-9]\d*)(?![\w-])`
  // Match #123, fixes #123, closes #123, etc.
  const issuePattern = new RegExp(String.raw`(?:fixes?|closes?|resolves?|refs?)\s+${reference}`, 'gi')
  const simpleIssuePattern = new RegExp(String.raw`(?<![\w/-])${reference}`, 'g')

  let match
  // eslint-disable-next-line no-cond-assign
  while ((match = issuePattern.exec(text)) !== null) {
    references.push({
      type: 'issue',
      id: match[2],
      repo: match[1],
    })
  }

  // Simple #123 references that weren't caught above
  text = text.replace(issuePattern, '') // Remove already matched
  // eslint-disable-next-line no-cond-assign
  while ((match = simpleIssuePattern.exec(text)) !== null) {
    references.push({
      type: 'issue',
      id: match[2],
      repo: match[1],
    })
  }

  // One commit naming an issue in its subject and again in its body is still
  // one reference; listing both appended the same link twice.
  const seen = new Set<string>()
  return references.filter((reference) => {
    const key = `${reference.type}:${reference.repo ?? ''}#${reference.id}`
    if (seen.has(key))
      return false
    seen.add(key)
    return true
  }).map((reference) => {
    // `repo` is absent rather than undefined for same-repo references, so that
    // callers comparing whole objects stay simple.
    if (reference.repo === undefined)
      delete reference.repo
    return reference
  })
}

/**
 * Resolve the base URL a reference links to.
 * A cross-repo reference lives beside this repository on the same host, so the
 * owner/name pair is swapped off the end instead of assuming github.com.
 */
export function referenceBaseUrl(repoUrl: string, reference: GitReference): string {
  if (!reference.repo)
    return repoUrl

  return repoUrl.replace(/\/[^/]+\/[^/]+$/, `/${reference.repo}`)
}

/**
 * Render a reference the way it was written, keeping any owner/repo prefix.
 */
export function referenceLabel(reference: GitReference): string {
  return `${reference.repo ?? ''}#${reference.id}`
}

/**
 * Group commits by type for changelog
 */
export function groupCommits(commits: CommitInfo[], config: LogsmithConfig): ChangelogSection[] {
  const groups: Record<string, ChangelogEntry[]> = {}
  const breakingChanges: ChangelogEntry[] = []

  if (config.verbose) {
    logInfo(`Processing ${commits.length} commits for grouping`)
  }

  for (const commit of commits) {
    const type = commit.type || 'misc'

    if (config.verbose) {
      logInfo(`Processing commit: ${commit.hash} - ${type}: ${commit.description}`)
    }

    // Apply filtering
    if (shouldExcludeCommit(commit, config)) {
      if (config.verbose) {
        logInfo(`Excluding commit ${commit.hash} due to filtering rules`)
      }
      continue
    }

    if (config.verbose) {
      logInfo(`Including commit ${commit.hash} in section "${type}"`)
    }

    const truncatedDescription = config.maxDescriptionLength > 0 && commit.description.length > config.maxDescriptionLength
      ? `${commit.description.substring(0, config.maxDescriptionLength)}...`
      : commit.description

    const entry: ChangelogEntry = {
      type,
      scope: commit.scope,
      description: truncatedDescription,
      hash: commit.hash,
      author: formatAuthorWithGitHub(commit.author.name, commit.author.email, config.hideAuthorEmail, config.authors),
      breaking: commit.breaking,
      references: commit.references,
    }

    // Handle breaking changes
    if (commit.breaking && config.groupBreakingChanges) {
      breakingChanges.push(entry)
    }
    else {
      if (!groups[type]) {
        groups[type] = []
      }
      groups[type].push(entry)
    }
  }

  // Convert to sections with proper titles
  const sections: ChangelogSection[] = []
  const typeFormat = getCommitTypeFormatWithTheme(config.language, config.theme)

  if (config.verbose) {
    logInfo(`Groups created: ${Object.keys(groups).join(', ')}`)
    Object.entries(groups).forEach(([type, commits]) => {
      logInfo(`Group "${type}": ${commits.length} commits`)
    })
    logInfo(`minCommitsForSection: ${config.minCommitsForSection}`)
  }

  // Add breaking changes section first if we have any
  if (breakingChanges.length > 0 && config.groupBreakingChanges) {
    const breakingEmoji = getThemeEmoji('breaking', config.theme)
    const breakingTitle = breakingEmoji
      ? `${breakingEmoji} ${getLabel('breakingChanges', config.language)}`
      : getLabel('breakingChanges', config.language)

    sections.push({
      title: breakingTitle,
      commits: breakingChanges.slice(0, config.maxCommitsPerSection || breakingChanges.length),
    })
  }

  // Order sections by importance
  const typeOrder = ['feat', 'fix', 'perf', 'refactor', 'docs', 'style', 'test', 'build', 'ci', 'chore', 'revert']

  for (const type of typeOrder) {
    if (config.verbose) {
      logInfo(`Checking type "${type}": exists=${!!groups[type]}, count=${groups[type]?.length || 0}, minRequired=${config.minCommitsForSection}`)
    }
    if (groups[type] && groups[type].length >= config.minCommitsForSection) {
      const commits = config.maxCommitsPerSection > 0
        ? groups[type].slice(0, config.maxCommitsPerSection)
        : groups[type]

      if (config.verbose) {
        logInfo(`Adding section "${type}" with ${commits.length} commits, title: "${typeFormat[type] || type}"`)
      }

      sections.push({
        title: typeFormat[type] || type,
        commits,
      })
    }
  }

  // Add any remaining types not in the standard order
  for (const [type, commits] of Object.entries(groups)) {
    if (!typeOrder.includes(type) && commits.length >= config.minCommitsForSection) {
      const filteredCommits = config.maxCommitsPerSection > 0
        ? commits.slice(0, config.maxCommitsPerSection)
        : commits

      sections.push({
        title: typeFormat[type] || type,
        commits: filteredCommits,
      })
    }
  }

  return sections
}

/**
 * Read a filter list off a config that may not have been merged with the
 * defaults, so a missing list filters nothing instead of throwing.
 */
function filterList(value: string[] | undefined): string[] {
  return Array.isArray(value) ? value : []
}

const RELEASE_COMMIT = /^(?:(?:chore|build|ci|release)(?:\([^)]*\))?!?:\s*)?(?:(?:release|bump(?:\s+version)?(?:\s+to)?|changelog\s+for)\s+)?v?\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/i

/**
 * Whether a commit only marks a release: `chore: release v1.2.3`,
 * `chore(release): v1.2.3-build.4`, `chore: changelog for v1.2.3`, a bare `v1.2.3`.
 *
 * The subject has to be nothing but the marker and a version. `fix: support
 * 1.2.3 lockfiles` is a change and stays.
 */
export function isReleaseCommit(message: string): boolean {
  return RELEASE_COMMIT.test((message.split('\n')[0] || '').trim())
}

/**
 * Check if a commit should be excluded based on configuration
 */
function shouldExcludeCommit(commit: CommitInfo, config: LogsmithConfig): boolean {
  const type = commit.type || 'misc'

  // The release commit sits inside the range of the release it makes (the tag
  // points at it), so a release would otherwise list itself. Only an explicit
  // false keeps it: a partial config filters it out like the defaults do.
  if (config.excludeReleaseCommits !== false && isReleaseCommit(commit.message))
    return true

  // A caller handing us a partial config is filtering on nothing, not crashing:
  // `generateChangelog` merges the defaults in first, but `groupCommits` is
  // exported, and a consumer passing its own options object straight through
  // used to die on `undefined.length`.
  const excludeCommitTypes = filterList(config.excludeCommitTypes)
  const includeCommitTypes = filterList(config.includeCommitTypes)
  const excludeScopes = filterList(config.excludeScopes)
  const includeScopes = filterList(config.includeScopes)
  const excludeMessages = filterList(config.excludeMessages)

  // Check commit type filtering
  if (excludeCommitTypes.length > 0 && excludeCommitTypes.includes(type)) {
    return true
  }

  if (includeCommitTypes.length > 0 && !includeCommitTypes.includes(type)) {
    return true
  }

  // Check scope filtering
  if (commit.scope) {
    if (excludeScopes.length > 0 && excludeScopes.includes(commit.scope)) {
      return true
    }

    if (includeScopes.length > 0 && !includeScopes.includes(commit.scope)) {
      return true
    }
  }

  // Check message filtering
  for (const excludePattern of excludeMessages) {
    if (commit.message.includes(excludePattern)) {
      return true
    }
  }

  return false
}

/**
 * Generate changelog content from changelog data
 */
export function generateChangelogContent(
  changelog: GeneratedChangelog,
  config: LogsmithConfig,
): string {
  const lines: string[] = []
  const sectionLevel = changelog.version ? '###' : '##'
  // Asked of Git once: a process for every commit line made a long changelog take minutes.
  const repoUrl = config.repo || getRepositoryUrl(config.dir) || 'https://github.com/unknown/repo'

  // Header with version and date
  if (changelog.version) {
    lines.push(`## ${config.versionPrefix}${changelog.version}`)
    lines.push('')
    if (config.includeDates) {
      const formattedDate = formatDate(changelog.date, config.language, 'full')
      lines.push(`_${formattedDate}_`)
      lines.push('')
    }
  }

  // Compare URL
  if (changelog.compareUrl) {
    lines.push(`[${getLabel('compareChanges', config.language)}](${changelog.compareUrl})`)
    lines.push('')
  }

  // Commit count summary
  if (config.includeCommitCount) {
    const totalCommits = changelog.sections.reduce((total, section) => total + section.commits.length, 0)
    lines.push(`**${totalCommits} ${getLabel('commits', config.language)}** in this release`)
    lines.push('')
  }

  // Sections
  for (const section of changelog.sections) {
    if (section.commits.length === 0)
      continue

    lines.push(`${sectionLevel} ${section.title}`)
    lines.push('')

    for (const commit of section.commits) {

      // Choose format based on whether it's a breaking change
      const isBreakingSection = section.title === getLabel('breakingChanges', config.language)
      const templateFormat = commit.breaking && isBreakingSection
        ? config.templates?.breakingChangeFormat || '- **{{scope}}{{description}}** ([{{hash}}]({{repoUrl}}/commit/{{hash}}))'
        : config.templates?.commitFormat || '- {{scope}}{{description}} ([{{hash}}]({{repoUrl}}/commit/{{hash}}))'

      let line = templateFormat
        .replace(/\{\{description\}\}/g, () => commit.description)
        .replace(/\{\{hash\}\}/g, () => commit.hash)
        .replace(/\{\{author\}\}/g, () => commit.author || '')
        .replace(/\{\{scope\}\}/g, () => commit.scope ? `**${commit.scope}**: ` : '')
        .replace(/\{\{repoUrl\}\}/g, () => repoUrl)

      // Add breaking change indicator if not in dedicated section
      if (commit.breaking && !config.groupBreakingChanges) {
        line = `⚠️  ${line}`
      }

      // Add references with enhanced linking
      if (commit.references && commit.references.length > 0) {
        const refs = commit.references.map((ref) => {
          const base = referenceBaseUrl(repoUrl, ref)
          const label = referenceLabel(ref)
          if (config.linkifyIssues && ref.type === 'issue') {
            return `[${label}](${base}/issues/${ref.id})`
          }
          if (config.linkifyPRs && ref.type === 'pr') {
            return `[${label}](${base}/pull/${ref.id})`
          }
          return label
        }).join(', ')
        line = `${line} (${refs})`
      }

      lines.push(line)

      // Add commit body if requested
      if (config.includeCommitBody && commit.type) {
        // We need to get the body from the original commit
        // This would require modifying the ChangelogEntry interface to include body
        // For now, we'll skip this feature until we can properly implement it
      }
    }

    lines.push('')
  }

  // Contributors
  if (changelog.contributors.length > 0 && !config.excludeEmail) {
    lines.push(`${sectionLevel} ${getLabel('contributors', config.language)}`)
    lines.push('')
    for (const contributor of changelog.contributors) {
      lines.push(`- _${contributor}_`)
    }
    lines.push('')
  }

  return lines.join('\n')
}

/**
 * Extract GitHub username from git email
 * Supports common patterns like:
 * - username@users.noreply.github.com
 * - 12345+username@users.noreply.github.com
 * - username@github.com
 */
export function extractGitHubUsername(email: string): string | undefined {
  // Pattern: username@users.noreply.github.com or 12345+username@users.noreply.github.com
  const noreplyMatch = email.match(/(?:\d+\+)?([^@]+)@users\.noreply\.github\.com/)
  if (noreplyMatch) {
    return noreplyMatch[1]
  }

  // Pattern: username@github.com
  const githubMatch = email.match(/^([^@]+)@github\.com$/)
  if (githubMatch) {
    return githubMatch[1]
  }

  return undefined
}

/**
 * The person behind a commit author: the configured name and GitHub login when
 * `authors` lists them, otherwise what the commit itself says.
 */
export function resolveAuthor(name: string, email: string, authors: ChangelogAuthor[] = []): { name: string, github?: string } {
  const signed = [name, email].map(value => value.toLowerCase())
  const known = authors.find(author => [author.name, ...(author.aliases ?? [])].some(alias => signed.includes(alias.toLowerCase())))

  return { name: known?.name ?? name, github: known?.github ?? extractGitHubUsername(email) }
}

/**
 * Format author with optional GitHub link
 */
export function formatAuthorWithGitHub(name: string, email: string, hideEmail: boolean, authors: ChangelogAuthor[] = []): string {
  const person = resolveAuthor(name, email, authors)
  const displayName = hideEmail ? person.name : `${person.name} <${email}>`

  return person.github ? `[${displayName}](https://github.com/${person.github})` : displayName
}

/**
 * Ask GitHub which account made each unlisted author's commits. Best effort: a
 * changelog is never held up or failed by it.
 */
export async function lookupGitHubAuthors(commits: CommitInfo[], config: LogsmithConfig, request: (url: string, init: RequestInit) => Promise<Response> = fetch): Promise<ChangelogAuthor[]> {
  const repo = config.github?.repo ?? (config.repo ?? getRepositoryUrl(config.dir))?.match(/github\.com[/:]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/)?.[1]
  if (!repo)
    return []

  // The oldest commit of each address: the one most likely to be pushed already.
  const unknown = new Map<string, CommitInfo>()
  for (const commit of commits) {
    if (!resolveAuthor(commit.author.name, commit.author.email, config.authors).github)
      unknown.set(commit.author.email.toLowerCase(), commit)
  }

  const token = config.github?.token ?? process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN
  const found = await Promise.all([...unknown.values()].slice(0, 50).map(async ({ hash, author }): Promise<ChangelogAuthor | undefined> => {
    try {
      const response = await request(`https://api.github.com/repos/${repo}/commits/${hash}`, {
        headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'logsmith', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        signal: AbortSignal.timeout(5000),
      })
      const github = response.ok ? (await response.json() as { author?: { login?: string } | null }).author?.login : undefined
      if (!github)
        return undefined

      const listed = config.authors?.find(entry => entry.github?.toLowerCase() === github.toLowerCase())
      return { name: listed?.name ?? author.name, github, aliases: [author.email] }
    }
    catch {
      return undefined
    }
  }))

  return found.filter(author => author !== undefined)
}

/**
 * Get contributors from commits
 */
export function getContributors(commits: CommitInfo[], config: LogsmithConfig): string[] {
  const contributors: { name: string, github?: string, text: string }[] = []

  const excludeAuthors = filterList(config.excludeAuthors)
  const includeAuthors = filterList(config.includeAuthors)

  for (const commit of commits) {
    const { name, email } = commit.author
    const person = resolveAuthor(name, email, config.authors)
    const names = [name, email, person.name]

    // Skip excluded authors
    if (names.some(value => excludeAuthors.includes(value))) {
      continue
    }

    // Only include specific authors if specified
    if (includeAuthors.length > 0 && !names.some(value => includeAuthors.includes(value))) {
      continue
    }

    // One entry per person: the same name, or the same GitHub account. The first
    // address stays, unless a later one is what gives the name its profile.
    const text = formatAuthorWithGitHub(name, email, config.hideAuthorEmail, config.authors)
    const listed = contributors.find(entry => entry.name === person.name
      || (person.github && entry.github?.toLowerCase() === person.github.toLowerCase()))
    if (!listed)
      contributors.push({ ...person, text })
    else if (!listed.github && person.github)
      Object.assign(listed, person, { text })
  }

  return contributors.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0).map(entry => entry.text)
}

/**
 * Get repository URL from git config
 */
export function getRepositoryUrl(dir?: string): string | undefined {
  try {
    const url = execGit('config --get remote.origin.url', dir)

    // Convert SSH URLs to HTTPS
    if (url.startsWith('git@github.com:')) {
      return url.replace('git@github.com:', 'https://github.com/').replace('.git', '')
    }

    // Clean up HTTPS URLs
    if (url.startsWith('https://github.com/')) {
      return url.replace('.git', '')
    }

    return url
  }
  catch {
    return undefined
  }
}

/**
 * Generate compare URL between two refs
 */
export function generateCompareUrl(repoUrl: string, from: string, to: string): string {
  if (repoUrl.includes('github.com')) {
    return `${repoUrl}/compare/${from}...${to}`
  }

  // Default format that works for most git platforms
  return `${repoUrl}/compare/${from}...${to}`
}

/**
 * Log with colors
 */
export function log(message: string, color?: keyof typeof colors): void {
  const colorCode = color ? colors[color] : ''
  const resetCode = color ? colors.reset : ''
  // eslint-disable-next-line no-console
  console.log(`${colorCode}${message}${resetCode}`)
}

/**
 * Log error and exit
 */
export function logError(message: string, exitCode = 1): never {
  log(`${symbols.error} ${message}`, 'red')
  process.exit(exitCode)
}

/**
 * Log success message
 */
export function logSuccess(message: string): void {
  log(`${symbols.success} ${message}`, 'green')
}

/**
 * Log info message
 */
export function logInfo(message: string): void {
  log(`${symbols.info} ${message}`, 'gray')
}

/**
 * Log warning message
 */
export function logWarning(message: string): void {
  log(`${symbols.warning} ${message}`, 'yellow')
}

/**
 * Analyze repository commits and return comprehensive statistics with trends
 */
export function analyzeCommits(config: LogsmithConfig): RepositoryStats {
  const { dir = process.cwd(), from, to = 'HEAD' } = config

  // Determine from/to references
  const toRef = to
  const fromRef = from || getPreviousTag(toRef, dir)

  // Get commits
  const commits = getCommits(fromRef, toRef, dir)

  // Basic analysis
  const commitTypes: Record<string, number> = {}
  let breakingChanges = 0
  const contributorSet = new Set<string>()
  const contributorCommits: Record<string, number> = {}

  // Trend analysis data
  const dailyCommits: Record<string, number> = {}
  const weeklyCommits: Record<string, number> = {}
  const monthlyCommits: Record<string, number> = {}
  const contributorTimeline: Record<string, string[]> = {}
  const seenContributors = new Set<string>()

  for (const commit of commits) {
    const type = commit.type || 'misc'
    const contributorKey = `${commit.author.name} <${commit.author.email}>`

    // Basic counts
    commitTypes[type] = (commitTypes[type] || 0) + 1
    contributorSet.add(contributorKey)
    contributorCommits[contributorKey] = (contributorCommits[contributorKey] || 0) + 1

    if (commit.breaking) {
      breakingChanges++
    }

    // Parse commit date for trend analysis
    const commitDate = new Date(commit.date)

    // Skip invalid dates
    if (Number.isNaN(commitDate.getTime())) {
      continue
    }

    const dateKey = commitDate.toISOString().split('T')[0] // YYYY-MM-DD
    const weekKey = getWeekKey(commitDate)
    const monthKey = `${commitDate.getFullYear()}-${String(commitDate.getMonth() + 1).padStart(2, '0')}`

    // Frequency tracking
    dailyCommits[dateKey] = (dailyCommits[dateKey] || 0) + 1
    weeklyCommits[weekKey] = (weeklyCommits[weekKey] || 0) + 1
    monthlyCommits[monthKey] = (monthlyCommits[monthKey] || 0) + 1

    // Contributor growth tracking
    if (!seenContributors.has(contributorKey)) {
      seenContributors.add(contributorKey)
      if (!contributorTimeline[dateKey]) {
        contributorTimeline[dateKey] = []
      }
      contributorTimeline[dateKey].push(contributorKey)
    }
  }

  // Calculate commit frequency metrics
  const commitFrequency = calculateCommitFrequency(dailyCommits, weeklyCommits, monthlyCommits, commits.length)

  // Calculate contributor growth metrics
  const contributorGrowth = calculateContributorGrowth(contributorTimeline, contributorCommits, Array.from(contributorSet))

  // Calculate type distribution
  const typeDistribution = calculateTypeDistribution(commitTypes, commits.length)

  return {
    from: fromRef,
    to: toRef,
    totalCommits: commits.length,
    contributors: contributorSet.size,
    breakingChanges,
    commitTypes,
    trends: {
      commitFrequency,
      contributorGrowth,
      typeDistribution,
    },
  }
}

/**
 * Get ISO week key for a date
 */
function getWeekKey(date: Date): string {
  const year = date.getFullYear()
  const week = getISOWeek(date)
  return `${year}-W${String(week).padStart(2, '0')}`
}

/**
 * Get ISO week number
 */
function getISOWeek(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
}

/**
 * Calculate commit frequency metrics
 */
function calculateCommitFrequency(
  daily: Record<string, number>,
  weekly: Record<string, number>,
  monthly: Record<string, number>,
  totalCommits: number,
): CommitFrequency {
  const dates = Object.keys(daily).sort()
  const totalDays = dates.length
  const averagePerDay = totalDays > 0 ? totalCommits / totalDays : 0

  // Find peak day
  let peakDay = { date: '', commits: 0 }
  for (const [date, commits] of Object.entries(daily)) {
    if (commits > peakDay.commits) {
      peakDay = { date, commits }
    }
  }

  return {
    daily,
    weekly,
    monthly,
    totalDays,
    averagePerDay: Math.round(averagePerDay * 100) / 100,
    peakDay,
  }
}

/**
 * Calculate contributor growth metrics
 */
function calculateContributorGrowth(
  timeline: Record<string, string[]>,
  contributorCommits: Record<string, number>,
  allContributors: string[],
): ContributorGrowth {
  // Find most active contributor
  let mostActiveContributor = { name: '', commits: 0 }
  for (const [name, commits] of Object.entries(contributorCommits)) {
    if (commits > mostActiveContributor.commits) {
      mostActiveContributor = { name, commits }
    }
  }

  // Get new contributors (flatten timeline)
  const newContributors = Object.values(timeline).flat()

  return {
    timeline,
    totalContributors: allContributors.length,
    newContributors,
    mostActiveContributor,
    contributorCommits,
  }
}

/**
 * Calculate type distribution percentages
 */
function calculateTypeDistribution(
  commitTypes: Record<string, number>,
  totalCommits: number,
): TypeDistribution {
  const percentages: Record<string, number> = {}
  let mostCommon = { type: '', count: 0, percentage: 0 }
  let leastCommon = { type: '', count: Infinity, percentage: 100 }

  for (const [type, count] of Object.entries(commitTypes)) {
    const percentage = Math.round((count / totalCommits) * 10000) / 100 // 2 decimal places
    percentages[type] = percentage

    if (count > mostCommon.count) {
      mostCommon = { type, count, percentage }
    }

    if (count < leastCommon.count) {
      leastCommon = { type, count, percentage }
    }
  }

  return {
    percentages,
    mostCommonType: mostCommon,
    leastCommonType: leastCommon.count === Infinity ? { type: '', count: 0, percentage: 0 } : leastCommon,
  }
}

/**
 * Lint and fix markdown content using markdownlint
 */
export async function lintMarkdown(content: string, config: LogsmithConfig): Promise<string> {
  // If markdown linting is disabled, return content as-is
  if (!config.markdownLint) {
    return content
  }

  // For now, skip markdownlint entirely to avoid compilation issues
  // and just apply basic fixes manually
  if (config.verbose) {
    logWarning('Markdownlint library has compilation issues. Applying basic fixes only.')
  }

  let fixedContent = content

  // Apply basic markdown fixes manually
  // 1. Remove leading empty lines (MD041)
  fixedContent = fixedContent.replace(/^\n+/, '')

  // 2. Fix multiple consecutive blank lines (MD012)
  fixedContent = fixedContent.replace(/\n{3,}/g, '\n\n')

  // 3. Ensure single trailing newline only if content has meaningful content
  if (fixedContent.trim().length > 0) {
    fixedContent = fixedContent.replace(/\n*$/, '\n')
  }
  else {
    // If content is only whitespace, normalize to empty string
    fixedContent = ''
  }

  return fixedContent
}

/**
 * Generate changelog content based on the specified format
 */
export function generateFormattedChangelog(
  changelog: GeneratedChangelog,
  config: LogsmithConfig,
): string {
  switch (config.format) {
    case 'json':
      return generateJsonChangelog(changelog)
    case 'html':
      return generateHtmlChangelog(changelog, config)
    case 'markdown':
    default:
      return generateChangelogContent(changelog, config)
  }
}

/**
 * Generate JSON format changelog
 */
export function generateJsonChangelog(
  changelog: GeneratedChangelog,
): string {
  const jsonData = {
    version: changelog.version,
    date: changelog.date,
    compareUrl: changelog.compareUrl,
    sections: changelog.sections.map(section => ({
      title: section.title,
      commits: section.commits.map(commit => ({
        type: commit.type,
        scope: commit.scope,
        description: commit.description,
        hash: commit.hash,
        author: commit.author,
        breaking: commit.breaking,
        references: commit.references,
      })),
    })),
    contributors: changelog.contributors,
    stats: {
      totalCommits: changelog.sections.reduce((total, section) => total + section.commits.length, 0),
      sectionsCount: changelog.sections.length,
      contributorsCount: changelog.contributors.length,
      breakingChanges: changelog.sections.reduce(
        (total, section) => total + section.commits.filter(c => c.breaking).length,
        0,
      ),
    },
  }

  return JSON.stringify(jsonData, null, 2)
}

/**
 * Generate HTML format changelog
 */
export function generateHtmlChangelog(
  changelog: GeneratedChangelog,
  config: LogsmithConfig,
): string {
  const lines: string[] = []
  const repoUrl = config.repo || getRepositoryUrl(config.dir) || 'https://github.com/unknown/repo'

  // HTML document structure
  lines.push('<!DOCTYPE html>')
  lines.push('<html lang="en">')
  lines.push('<head>')
  lines.push('  <meta charset="UTF-8">')
  lines.push('  <meta name="viewport" content="width=device-width, initial-scale=1.0">')
  lines.push(`  <title>${getLabel('changelog', config.language)}${changelog.version ? ` - ${config.versionPrefix}${changelog.version}` : ''}</title>`)
  lines.push('  <style>')
  lines.push(getHtmlStyles())
  const themeStyles = getThemeHtmlStyles(config.theme)
  if (themeStyles?.customCss) {
    lines.push(themeStyles.customCss)
  }
  lines.push('  </style>')
  lines.push('</head>')
  lines.push('<body>')
  lines.push('  <div class="changelog-container">')

  // Header
  if (changelog.version) {
    lines.push(`    <header class="changelog-header">`)
    lines.push(`      <h1 class="version-title">${config.versionPrefix}${changelog.version}</h1>`)
    if (config.includeDates) {
      lines.push(`      <time class="release-date" datetime="${changelog.date}">${formatDate(changelog.date, config.language, 'full')}</time>`)
    }
    if (changelog.compareUrl) {
      lines.push(`      <a href="${changelog.compareUrl}" class="compare-link" target="_blank">📋 ${getLabel('compareChanges', config.language)}</a>`)
    }
    lines.push(`    </header>`)
  }

  // Stats summary
  if (config.includeCommitCount) {
    const totalCommits = changelog.sections.reduce((total, section) => total + section.commits.length, 0)
    lines.push(`    <div class="stats-summary">`)
    lines.push(`      <span class="stat-item">📊 ${totalCommits} ${getLabel('commits', config.language)}</span>`)
    lines.push(`      <span class="stat-item">👥 ${changelog.contributors.length} ${getLabel('contributors', config.language)}</span>`)
    lines.push(`      <span class="stat-item">📂 ${changelog.sections.length} ${getLabel('sections', config.language)}</span>`)
    lines.push(`    </div>`)
  }

  // Sections
  lines.push('    <main class="changelog-content">')
  for (const section of changelog.sections) {
    if (section.commits.length === 0)
      continue

    lines.push(`      <section class="changelog-section">`)
    lines.push(`        <h2 class="section-title">${escapeHtml(section.title)}</h2>`)
    lines.push(`        <ul class="commits-list">`)

    for (const commit of section.commits) {
      lines.push(`          <li class="${commit.breaking ? 'breaking-change ' : ''}commit-item">`)

      // Scope
      if (commit.scope) {
        lines.push(`            <span class="commit-scope">${escapeHtml(commit.scope)}</span>`)
      }

      // Description
      lines.push(`            <span class="commit-description">${escapeHtml(commit.description)}</span>`)

      // Hash link
      lines.push(`            <a href="${repoUrl}/commit/${commit.hash}" class="commit-hash" target="_blank">${commit.hash}</a>`)

      // Breaking change indicator
      if (commit.breaking && !config.groupBreakingChanges) {
        lines.push(`            <span class="breaking-indicator">⚠️ BREAKING</span>`)
      }

      // References
      if (commit.references && commit.references.length > 0) {
        const refs = commit.references.map((ref) => {
          const base = referenceBaseUrl(repoUrl, ref)
          const label = referenceLabel(ref)
          if (config.linkifyIssues && ref.type === 'issue') {
            return `<a href="${base}/issues/${ref.id}" class="issue-link" target="_blank">${label}</a>`
          }
          if (config.linkifyPRs && ref.type === 'pr') {
            return `<a href="${base}/pull/${ref.id}" class="pr-link" target="_blank">${label}</a>`
          }
          return label
        }).join(', ')
        lines.push(`            <span class="commit-references">(${refs})</span>`)
      }

      // Author
      if (commit.author) {
        lines.push(`            <span class="commit-author">${getLabel('by', config.language)} ${markdownLinkToHtml(commit.author)}</span>`)
      }

      lines.push(`          </li>`)
    }

    lines.push(`        </ul>`)
    lines.push(`      </section>`)
  }
  lines.push('    </main>')

  // Contributors
  if (changelog.contributors.length > 0 && !config.excludeEmail) {
    lines.push(`    <footer class="contributors-section">`)
    lines.push(`      <h3 class="contributors-title">${getLabel('contributors', config.language)}</h3>`)
    lines.push(`      <ul class="contributors-list">`)
    for (const contributor of changelog.contributors) {
      lines.push(`        <li class="contributor-item">${markdownLinkToHtml(contributor)}</li>`)
    }
    lines.push(`      </ul>`)
    lines.push(`    </footer>`)
  }

  lines.push('  </div>')
  lines.push('</body>')
  lines.push('</html>')

  return lines.join('\n')
}

/**
 * Get CSS styles for HTML changelog
 */
function getHtmlStyles(): string {
  return `
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      background-color: #fafafa;
    }

    .changelog-container {
      background: white;
      border-radius: 8px;
      padding: 2rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .changelog-header {
      border-bottom: 2px solid #e1e4e8;
      padding-bottom: 1.5rem;
      margin-bottom: 2rem;
      text-align: center;
    }

    .version-title {
      font-size: 2.5rem;
      margin: 0;
      color: #0366d6;
      font-weight: 600;
    }

    .release-date {
      display: block;
      color: #586069;
      font-size: 1rem;
      margin-top: 0.5rem;
    }

    .compare-link {
      display: inline-block;
      margin-top: 1rem;
      color: #0366d6;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border: 1px solid #0366d6;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .compare-link:hover {
      background-color: #0366d6;
      color: white;
    }

    .stats-summary {
      background: #f6f8fa;
      padding: 1rem;
      border-radius: 6px;
      margin-bottom: 2rem;
      text-align: center;
    }

    .stat-item {
      display: inline-block;
      margin: 0 1rem;
      font-weight: 500;
    }

    .changelog-section {
      margin-bottom: 2.5rem;
    }

    .section-title {
      font-size: 1.5rem;
      color: #24292e;
      border-bottom: 1px solid #e1e4e8;
      padding-bottom: 0.5rem;
      margin-bottom: 1rem;
    }

    .commits-list {
      list-style: none;
      padding: 0;
    }

    .commit-item {
      padding: 0.75rem;
      margin-bottom: 0.5rem;
      border: 1px solid #e1e4e8;
      border-radius: 6px;
      background: #f6f8fa;
      transition: background-color 0.2s;
    }

    .commit-item:hover {
      background: #e1e4e8;
    }

    .commit-item.breaking-change {
      border-left: 4px solid #d73a49;
      background: #ffeef0;
    }

    .commit-scope {
      background: #0366d6;
      color: white;
      padding: 0.2rem 0.5rem;
      border-radius: 3px;
      font-size: 0.85rem;
      font-weight: 500;
      margin-right: 0.5rem;
    }

    .commit-description {
      font-weight: 500;
    }

    .commit-hash {
      font-family: 'SFMono-Regular', Consolas, monospace;
      background: #f1f3f4;
      padding: 0.2rem 0.4rem;
      border-radius: 3px;
      text-decoration: none;
      color: #586069;
      font-size: 0.85rem;
      margin-left: 0.5rem;
    }

    .commit-hash:hover {
      background: #e1e4e8;
    }

    .breaking-indicator {
      background: #d73a49;
      color: white;
      padding: 0.2rem 0.4rem;
      border-radius: 3px;
      font-size: 0.75rem;
      font-weight: 500;
      margin-left: 0.5rem;
    }

    .commit-references {
      margin-left: 0.5rem;
      color: #586069;
    }

    .issue-link, .pr-link {
      color: #0366d6;
      text-decoration: none;
    }

    .issue-link:hover, .pr-link:hover {
      text-decoration: underline;
    }

    .commit-author {
      color: #586069;
      font-size: 0.9rem;
      margin-left: 0.5rem;
      font-style: italic;
    }

    .commit-author a {
      color: #0366d6;
      text-decoration: none;
    }

    .commit-author a:hover {
      text-decoration: underline;
    }

    .contributors-section {
      border-top: 1px solid #e1e4e8;
      padding-top: 1.5rem;
      margin-top: 2rem;
    }

    .contributors-title {
      font-size: 1.25rem;
      color: #24292e;
      margin-bottom: 1rem;
    }

    .contributors-list {
      list-style: none;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .contributor-item {
      background: #f1f3f4;
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.9rem;
    }

    .contributor-item a {
      color: #0366d6;
      text-decoration: none;
      font-weight: 500;
    }

    .contributor-item a:hover {
      text-decoration: underline;
    }

    @media (max-width: 600px) {
      body {
        padding: 1rem;
      }

      .changelog-container {
        padding: 1rem;
      }

      .version-title {
        font-size: 2rem;
      }

      .stat-item {
        display: block;
        margin: 0.25rem 0;
      }
    }
  `.trim()
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&#39;',
  }

  return text.replace(/[&<>"']/g, match => htmlEscapes[match])
}

/**
 * Convert markdown link to HTML link
 * Converts [text](url) to <a href="url">text</a>
 */
function markdownLinkToHtml(text: string): string {
  // Match markdown link pattern: [text](url)
  const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g
  return text.replace(linkPattern, (_, linkText, url) => {
    return `<a href="${escapeHtml(url)}">${escapeHtml(linkText)}</a>`
  })
}

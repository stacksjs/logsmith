import type { ChangelogResult, GeneratedChangelog, LogsmithOptions } from './types'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadLogsmithConfig } from './config'
import {
  generateCompareUrl,
  generateFormattedChangelog,
  getCommits,
  getContributors,
  getPreviousTag,
  getRepositoryUrl,
  groupCommits,
  gitRepositoryError,
  lintMarkdown,
  logError,
  logInfo,
  logSuccess,
  logWarning,
  lookupGitHubAuthors,
} from './utils'

/**
 * Generate changelog from git commits
 */
export async function generateChangelog(options: LogsmithOptions): Promise<ChangelogResult> {
  const config = await loadLogsmithConfig(options)
  const { dir, from, to, output, verbose } = config

  if (verbose) {
    logInfo('Starting changelog generation...')
  }

  // Verify git repository
  const gitError = gitRepositoryError(dir)
  if (gitError) {
    logError(`Cannot read git history in ${dir}: ${gitError}`)
  }

  // Determine from/to references
  const toRef = to
  const fromRef = from || getPreviousTag(toRef, dir)

  if (verbose && fromRef) {
    logInfo(`Generating changelog from ${fromRef} to ${toRef}`)
  }
  else if (verbose) {
    logInfo(`Generating changelog up to ${toRef} (no previous tags found)`)
  }

  // Get commits
  const commits = getCommits(fromRef, toRef, dir)

  if (commits.length === 0) {
    logWarning('No commits found for changelog generation')
    return {
      content: '',
      outputPath: output && typeof output === 'string' ? resolve(dir, output) : undefined,
      format: config.format,
    }
  }

  if (verbose) {
    logInfo(`Found ${commits.length} commits`)
  }

  if (config.github?.resolveAuthors)
    config.authors = [...(config.authors ?? []), ...await lookupGitHubAuthors(commits, config)]

  // Group commits by type
  const sections = groupCommits(commits, config)

  if (verbose) {
    logInfo(`Found ${commits.length} commits`)
    logInfo(`Generated ${sections.length} sections`)
    sections.forEach((section, index) => {
      logInfo(`Section ${index + 1}: "${section.title}" with ${section.commits.length} commits`)
    })
  }

  // Get contributors
  const contributors = getContributors(commits, config)

  // Get repository info for compare URLs
  const repoUrl = getRepositoryUrl(dir)
  let compareUrl: string | undefined

  if (repoUrl && fromRef && toRef) {
    compareUrl = generateCompareUrl(repoUrl, fromRef, toRef)
  }

  // Generate changelog data
  const changelogData: GeneratedChangelog = {
    version: undefined, // No version for changelog-only generation
    date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
    sections,
    contributors,
    compareUrl,
  }

  // Generate changelog content
  let changelogContent = generateFormattedChangelog(changelogData, config)

  if (verbose) {
    logInfo(`Generated content length: ${changelogContent.length} characters`)
    logInfo(`Generated content preview: ${changelogContent.substring(0, 200)}...`)
  }

  // Apply markdown linting to generated content
  if (verbose) {
    logInfo('Applying markdown linting to generated content...')
  }
  changelogContent = await lintMarkdown(changelogContent, config)

  if (verbose) {
    logInfo(`After linting content length: ${changelogContent.length} characters`)
    logInfo(`After linting preview: ${changelogContent.substring(0, 200)}...`)
  }

  // Handle output
  let outputPath: string | undefined

  if (output !== false && typeof output === 'string') {
    outputPath = resolve(dir, output)

    try {
      // Handle different output formats
      if (config.format === 'json' || config.format === 'html') {
        // For JSON and HTML, just write the content directly
        writeFileSync(outputPath, changelogContent)
      }
      else {
        // For markdown, handle merging with existing content and apply linting
        let finalContent = ''

        // Read existing changelog if it exists
        if (existsSync(outputPath)) {
          const existingContent = readFileSync(outputPath, 'utf-8')

          // If we're updating an existing changelog, prepend new content
          const headerRegex = /^# /m
          const match = existingContent.match(headerRegex)

          if (match) {
            // Insert new changelog after the main header, with a blank line
            // between the `# Changelog` title and the new release content so
            // the output passes `markdown/heading-increment` /
            // `markdown/blanks-around-headings` linting downstream.
            const insertIndex = existingContent.indexOf('\n', match.index!) + 1
            finalContent = `${existingContent.slice(0, insertIndex)}\n${changelogContent}\n\n${existingContent.slice(insertIndex)}`
          }
          else {
            // No main header found, prepend everything
            finalContent = `${changelogContent}\n\n${existingContent}`
          }
        }
        else {
          // Create new changelog with header - ensure changelogContent is included
          finalContent = `# Changelog\n\n${changelogContent}`
        }

        // Apply markdown linting to the final merged content to ensure proper formatting
        if (verbose) {
          logInfo('Applying markdown linting to final merged content...')
        }
        const lintedContent = await lintMarkdown(finalContent, config)
        writeFileSync(outputPath, lintedContent)
      }

      if (verbose) {
        logSuccess(`Changelog written to ${outputPath}`)
      }
    }
    catch (error) {
      logError(`Failed to write changelog: ${error}`)
    }
  }
  else if (output === false && verbose) {
    logInfo('Changelog generated (output to console)')
  }

  return {
    content: changelogContent,
    outputPath,
    format: config.format,
  }
}

import type { ChangelogEntry, LogsmithConfig } from '../src/types'
import { describe, expect, it } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defaultConfig } from '../src/config'
import { generateChangelogContent, generateHtmlChangelog } from '../src/utils'

// The address was looked up again for every commit line, each time by starting
// a git process, so notes for 1,400 commits never finished in a minute. It was
// also looked up where logsmith was started, not in the repository it was given.
describe('commit links', () => {
  it('point at the repository in `dir`, however many commits there are', () => {
    const dir = mkdtempSync(join(tmpdir(), 'logsmith-repository-'))
    try {
      for (const args of [['init', '-q'], ['remote', 'add', 'origin', 'git@github.com:owner/elsewhere.git']])
        expect(Bun.spawnSync(['git', ...args], { cwd: dir }).exitCode).toBe(0)
      const config: LogsmithConfig = { ...defaultConfig, dir, repo: undefined }
      const commits = Array.from({ length: 3000 }, (_, index): ChangelogEntry => ({
        type: 'feat', description: `change ${index}`, hash: index.toString(16).padStart(7, '0'), breaking: false, references: [],
      }))
      const changelog = { date: '2026-12-27', sections: [{ title: 'Features', commits }], contributors: [] }

      const started = performance.now()
      const markdown = generateChangelogContent(changelog, config)
      const html = generateHtmlChangelog(changelog, config)
      expect(performance.now() - started).toBeLessThan(3000)

      expect(markdown.match(/https:\/\/github\.com\/owner\/elsewhere\/commit\//g)).toHaveLength(3000)
      expect(html.match(/https:\/\/github\.com\/owner\/elsewhere\/commit\//g)).toHaveLength(3000)
    }
    finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

import { expect, it } from 'bun:test'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getCommits } from '../src/utils'

it('reads more than a megabyte of commits', () => {
  const dir = mkdtempSync(join(tmpdir(), 'logsmith-long-history-'))
  const git = (...args: string[]) => execFileSync('git', args, { cwd: dir })
  const commit = (message: string) => {
    writeFileSync(join(dir, '.git/MESSAGE'), message)
    git('commit', '--allow-empty', '-F', '.git/MESSAGE')
  }

  try {
    git('init')
    git('config', 'user.name', 'Test')
    git('config', 'user.email', 'test@example.com')
    git('config', 'commit.gpgsign', 'false')
    git('config', 'core.hooksPath', '/dev/null')
    commit(`feat: one\n\n${'a'.repeat(700_000)}`)
    commit(`feat: two\n\n${'b'.repeat(700_000)}`)

    expect(getCommits(undefined, 'HEAD', dir).map(entry => entry.description)).toEqual(['two', 'one'])
  }
  finally {
    rmSync(dir, { recursive: true, force: true })
  }
}, 30_000)

import type { CommitInfo } from '../src/types'
import { describe, expect, it } from 'bun:test'
import { defaultConfig } from '../src/config'
import { formatAuthorWithGitHub, getContributors, lookupGitHubAuthors } from '../src/utils'

function commit(name: string, email: string, hash = 'abc123'): CommitInfo {
  return { hash, message: 'fix: x', author: { name, email }, date: '2026-01-01', type: 'fix', description: 'x', body: '', breaking: false, references: [] }
}

const authors = [{ name: 'Jane Doe', github: 'janedoe', aliases: ['Jane', 'jd@example.com'] }]
const config = { ...defaultConfig, authors, repo: 'https://github.com/acme/app' }

describe('author profiles', () => {
  it('prints every alias as one linked name', () => {
    const link = '[Jane Doe](https://github.com/janedoe)'
    for (const [name, email] of [['Jane Doe', 'a@example.com'], ['Jane', 'b@example.com'], ['jd', 'JD@example.com']] as const)
      expect(formatAuthorWithGitHub(name, email, true, authors)).toBe(link)
    expect(formatAuthorWithGitHub('Janet', 'c@example.com', true, authors)).toBe('Janet')
  })

  it('lists a person once', () => {
    expect(getContributors([commit('Jane', 'b@example.com'), commit('Jane Doe', 'a@example.com'), commit('Al', 'al@example.com')], config))
      .toEqual(['Al', '[Jane Doe](https://github.com/janedoe)'])
  })

  it('merges names that share a GitHub account, and keeps the profile', () => {
    expect(getContributors([
      commit('Al', 'al@example.com'),
      commit('Al', '1+al@users.noreply.github.com'),
      commit('Al Smith', '1+al@users.noreply.github.com'),
    ], defaultConfig)).toEqual(['[Al](https://github.com/al)'])
  })

  it('excludes by the printed name too', () => {
    expect(getContributors([commit('Jane', 'b@example.com')], { ...config, excludeAuthors: ['Jane Doe'] })).toEqual([])
  })

  it('asks GitHub once per unlisted address', async () => {
    const urls: string[] = []
    const found = await lookupGitHubAuthors(
      [commit('Al', 'al@example.com', 'new'), commit('Al', 'al@example.com', 'old'), commit('Jane', 'x@example.com'), commit('J', 'other@example.com', 'j')],
      config,
      async (url) => {
        urls.push(url)
        return Response.json({ author: { login: url.endsWith('/j') ? 'JaneDoe' : 'al' } })
      },
    )
    expect(urls).toEqual(['https://api.github.com/repos/acme/app/commits/old', 'https://api.github.com/repos/acme/app/commits/j'])
    expect(found).toEqual([
      { name: 'Al', github: 'al', aliases: ['al@example.com'] },
      { name: 'Jane Doe', github: 'JaneDoe', aliases: ['other@example.com'] },
    ])
  })

  it('leaves the plain name when GitHub cannot say', async () => {
    const commits = [commit('Al', 'al@example.com')]
    expect(await lookupGitHubAuthors(commits, config, async () => new Response('', { status: 403 }))).toEqual([])
    expect(await lookupGitHubAuthors(commits, config, async () => Response.json({ author: null }))).toEqual([])
    expect(await lookupGitHubAuthors(commits, config, async () => { throw new Error('offline') })).toEqual([])
  })
})

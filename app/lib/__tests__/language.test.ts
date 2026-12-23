/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { middleware } from '@/middleware'
import { otherLanguagePath, prefersPortuguese } from '../language'

/** Portuguese speakers land on /pt-br; everyone else, and crawlers, on English. */
function visit(headers: Record<string, string>, path = '/') {
  return middleware(new NextRequest(`https://getlimba.com${path}`, { headers }))
}

describe('prefersPortuguese', () => {
  it.each([
    ['pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7', true],
    ['pt-PT', true],
    ['en;q=0.5, pt-BR', true],
    ['en-GB,en;q=0.9,pt-BR;q=0.8', false],
    ['es-AR,es;q=0.9', false],
    ['*', false],
    ['', false],
    [null, false],
  ])('%s -> %s', (header, expected) => {
    expect(prefersPortuguese(header)).toBe(expected)
  })
})

describe('homepage redirect', () => {
  it('sends a Portuguese phone to /pt-br and keeps the campaign tags', () => {
    const response = visit({ 'accept-language': 'pt-BR,pt;q=0.9' }, '/?utm_source=instagram')
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('https://getlimba.com/pt-br?utm_source=instagram')
    expect(response.headers.get('cache-control')).toBe('private, no-store')
  })

  it('leaves English visitors and crawlers alone', () => {
    expect(visit({ 'accept-language': 'en-US,en;q=0.9' }).headers.get('location')).toBeNull()
    expect(visit({ 'user-agent': 'Googlebot/2.1' }).headers.get('location')).toBeNull()
  })

  it('respects the language picked in the footer', () => {
    const pt = 'pt-BR,pt;q=0.9'
    expect(visit({ 'accept-language': pt, cookie: 'limba_lang=en' }).headers.get('location')).toBeNull()
    expect(visit({ 'accept-language': 'en', cookie: 'limba_lang=pt-BR' }).status).toBe(307)
  })
})

describe('otherLanguagePath', () => {
  it('keeps the visitor on the same page when it is translated', () => {
    expect(otherLanguagePath('/', 'pt-BR')).toBe('/pt-br')
    expect(otherLanguagePath('/privacy-policy', 'pt-BR')).toBe('/pt-br/privacy-policy')
    expect(otherLanguagePath('/shared-routine/abc1234', 'pt-BR')).toBe('/pt-br')
    expect(otherLanguagePath('/pt-br', 'en')).toBe('/')
    expect(otherLanguagePath('/pt-br/terms-of-use', 'en')).toBe('/terms-of-use')
  })
})

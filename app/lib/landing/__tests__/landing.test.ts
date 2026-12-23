import { existsSync } from 'fs'
import { join } from 'path'
import { landingCopy, type Locale } from '..'

/** Both languages must fill the same layout, with pictures that exist. */
const locales = Object.keys(landingCopy) as Locale[]

describe.each(locales)('landing copy: %s', (locale) => {
  const copy = landingCopy[locale]
  const screens = [
    ...copy.hero.phones,
    ...[copy.store.appStoreBadge, copy.store.playStoreBadge].flatMap((b) => (b ? [b] : [])),
    ...copy.howItWorks.features.flatMap((f) => (f.screen ? [f.screen] : [])),
  ]

  it('has the same features, in the same order, as English', () => {
    const shape = (l: Locale) => ({
      value: landingCopy[l].valueProp.features.map((f) => [f.id, f.icon]),
      how: landingCopy[l].howItWorks.features.map((f) => [f.id, f.paragraphs.length, !!f.screen]),
      legal: landingCopy[l].footer.legalLinks.map((link) => link.href.replace('/pt-br', '')),
    })
    expect(shape(locale)).toEqual(shape('en'))
  })

  it('has three hero phones', () => {
    expect(copy.hero.phones).toHaveLength(3)
  })

  it('uses screenshots that exist', () => {
    for (const { src } of screens) {
      expect([src, existsSync(join(process.cwd(), 'public', src))]).toEqual([src, true])
    }
  })

  it('links to the other language', () => {
    expect(copy.footer.otherLanguage.to).toBe(locale === 'en' ? 'pt-BR' : 'en')
  })
})

it('Portuguese never shows an English app screen', () => {
  const pt = landingCopy['pt-br']
  const srcs = [
    ...pt.hero.phones.map((p) => p.src),
    ...pt.howItWorks.features.flatMap((f) => (f.screen ? [f.screen.src] : [])),
  ]
  expect(srcs.every((src) => src.startsWith('/images/pt-br/'))).toBe(true)
})

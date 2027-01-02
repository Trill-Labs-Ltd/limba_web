/**
 * @jest-environment node
 */
import { languageFor, localHourFor, referrerHostFor, regionFor } from '@/app/lib/visitorInfo'

describe('visitorInfo', () => {
  it('joins country and region, and needs both', () => {
    expect(regionFor('GB', 'ENG')).toBe('GB-ENG')
    expect(regionFor(null, 'CA')).toBeNull()
    expect(regionFor('US', null)).toBeNull()
    expect(regionFor('US', 'not a region')).toBeNull()
  })

  it('reads the first language and ignores junk', () => {
    expect(languageFor('pt-br,pt;q=0.9,en;q=0.8')).toBe('pt-BR')
    expect(languageFor('en;q=0.5')).toBe('en')
    expect(languageFor('*')).toBeNull()
    expect(languageFor('<script>')).toBeNull()
    expect(languageFor(null)).toBeNull()
  })

  it('gives the local hour, including midnight as 0', () => {
    const now = new Date('2027-01-02T05:22:00Z')
    expect(localHourFor('America/New_York', now)).toBe(0)
    expect(localHourFor('Europe/London', now)).toBe(5)
    expect(localHourFor('Not/AZone', now)).toBeNull()
    expect(localHourFor(null, now)).toBeNull()
  })

  it('keeps only the host of a referrer', () => {
    expect(referrerHostFor('https://l.instagram.com/?u=x')).toBe('l.instagram.com')
    expect(referrerHostFor('nonsense')).toBeNull()
  })
})

import { act, fireEvent, render, screen } from '@testing-library/react'
import type { PlayableStretch } from '@/app/lib/sharedRoutine'
import { RoutineDownloadButtons } from '../RoutineDownloadButtons'
import { SharedRoutineExperience } from '../SharedRoutineExperience'

/** What the page reports as someone opens, plays, leaves and taps through to a store. */
const move = (id: string, seconds = 2): PlayableStretch => ({
  id,
  name: id,
  steps: [],
  targetMuscles: [],
  seconds,
  bothSides: false,
  mode: 'timed',
  reps: null,
  videoUrl: null,
  videoExpiresAt: null,
})
const STRETCHES = [move('Bridge'), move('Butterfly')]
const ROUTINE = { code: 'JoX8jJ9', senderUserId: null, moves: 2, minutes: 1 }

let sent: Record<string, unknown>[]
const names = () => sent.map((e) => String(e.event).replace(/^(Web )?Routine Share /, ''))
const wait = (seconds: number) => {
  for (let i = 0; i < seconds; i++) act(() => void jest.advanceTimersByTime(1000))
}
const originalFetch = global.fetch

beforeAll(() => {
  for (const name of ['play', 'pause']) {
    Object.defineProperty(HTMLMediaElement.prototype, name, {
      configurable: true,
      value: jest.fn().mockResolvedValue(undefined),
    })
  }
})
beforeEach(() => {
  jest.useFakeTimers()
  sent = []
  global.fetch = jest.fn(async (_url, init) => {
    sent.push(JSON.parse(String(init?.body)))
    return { ok: true } as Response
  }) as unknown as typeof fetch
})
afterEach(() => {
  jest.useRealTimers()
  global.fetch = originalFetch
})

const show = () =>
  render(
    <SharedRoutineExperience routine={ROUTINE} senderName="Tracy" stretches={STRETCHES} oneLink="https://x.test/get" />
  )
const start = () => fireEvent.click(screen.getByRole('button', { name: 'Start routine' }))

it('reports a full run once, and never the sender name', () => {
  show()
  expect(names()).toEqual(['Link Opened'])
  start()
  expect(names()).toEqual(['Link Opened', 'Started'])
  wait(20)
  expect(names()).toEqual(['Link Opened', 'Started', 'Move Reached', 'Move Reached', 'Completed'])
  expect(sent[3]).toMatchObject({ move_number: 2, move_name: 'Butterfly', moves: 2, minutes: 1 })
  act(() => void window.dispatchEvent(new Event('pagehide')))
  expect(names()).not.toContain('Stopped')
  expect(JSON.stringify(sent)).not.toContain('Tracy')
})

it('reports where they stopped, once', () => {
  show()
  start()
  wait(6)
  fireEvent.keyDown(window, { key: 'Escape' })
  act(() => void window.dispatchEvent(new Event('pagehide')))
  expect(names().filter((n) => n === 'Stopped')).toHaveLength(1)
  expect(sent.at(-1)).toMatchObject({ event: 'Web Routine Share Stopped', move_number: 1, move_name: 'Bridge' })
})

it('counts leaving the page mid-routine as stopping', () => {
  show()
  start()
  wait(6)
  act(() => void window.dispatchEvent(new Event('pagehide')))
  expect(names().at(-1)).toBe('Stopped')
})

it('starts counting again on a second go', () => {
  show()
  start()
  wait(6)
  fireEvent.keyDown(window, { key: 'Escape' })
  start()
  wait(6)
  expect(names().slice(-2)).toEqual(['Started', 'Move Reached'])
})

it('uses one id for the whole visit', () => {
  show()
  start()
  wait(6)
  expect(new Set(sent.map((e) => e.distinct_id)).size).toBe(1)
})

it('reports store taps on the page and on the finish screen', () => {
  render(<RoutineDownloadButtons routine={ROUTINE} oneLink="https://x.test/get" />)
  fireEvent.click(screen.getByLabelText('Download Limba on Google Play'))
  expect(sent.at(-1)).toMatchObject({ event: 'Web Routine Share Store Clicked', store: 'google_play', placement: 'routine_page' })
  show()
  start()
  wait(20)
  fireEvent.click(screen.getByRole('link', { name: 'Download Limba' }))
  expect(sent.at(-1)).toMatchObject({ store: 'auto', placement: 'finish_screen' })
})

it("reports store taps in the site's header, footer and banner, once each", () => {
  render(
    <>
      <header><a href="https://apps.apple.com/app/x">Header store</a></header>
      <div role="banner"><a href="https://play.google.com/store/x">Banner store</a></div>
      <footer><a href="https://play.google.com/store/x">Footer store</a><a href="/terms-of-use">Terms</a></footer>
    </>
  )
  show()
  sent = []
  for (const name of ['Header store', 'Banner store', 'Footer store', 'Terms']) {
    const link = screen.getByText(name)
    link.addEventListener('click', (e) => e.preventDefault())
    fireEvent.click(link)
  }
  expect(sent.map((e) => [e.store, e.placement])).toEqual([
    ['app_store', 'header'],
    ['google_play', 'top_banner'],
    ['google_play', 'footer'],
  ])
})

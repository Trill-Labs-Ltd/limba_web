import { act, fireEvent, render, screen } from '@testing-library/react'
import { HeroPhones, ROTATE_MS } from '../HeroPhones'

/**
 * The hero's three phones take turns at the front:
 * - Ask Limba first, then one step every ROTATE_MS, all the way round
 * - tapping a side phone or a dot brings that one forward
 * - pause, mouse hover and reduced motion stop the rotation
 */
function setReducedMotion(matches: boolean) {
  window.matchMedia = jest.fn().mockReturnValue({ matches }) as unknown as typeof window.matchMedia
}

const inFront = () =>
  document.querySelector('[data-position="front"] img')?.getAttribute('alt') ?? ''

const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms) })

describe('HeroPhones', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    setReducedMotion(false)
  })
  afterEach(() => jest.useRealTimers())

  it('starts on Ask Limba and gives every phone a turn', () => {
    render(<HeroPhones />)
    expect(inFront()).toMatch(/Ask Limba/)
    wait(ROTATE_MS)
    expect(inFront()).toMatch(/home screen/)
    wait(ROTATE_MS)
    expect(inFront()).toMatch(/stretch player/)
    wait(ROTATE_MS)
    expect(inFront()).toMatch(/Ask Limba/)
  })

  it('always fills the left, front and right places', () => {
    render(<HeroPhones />)
    for (let i = 0; i < 3; i++) {
      const places = [...document.querySelectorAll('[data-position]')].map((el) =>
        el.getAttribute('data-position')
      )
      expect(places.sort()).toEqual(['front', 'left', 'right'])
      wait(ROTATE_MS)
    }
  })

  it('brings a tapped phone forward and gives it a full turn', () => {
    render(<HeroPhones />)
    wait(ROTATE_MS - 100)
    fireEvent.click(screen.getByTestId('bring-0-forward'))
    expect(inFront()).toMatch(/stretch player/)
    wait(ROTATE_MS - 100)
    expect(inFront()).toMatch(/stretch player/)
  })

  it('brings a phone forward from its dot', () => {
    render(<HeroPhones />)
    fireEvent.click(screen.getByRole('button', { name: 'Show home screen' }))
    expect(inFront()).toMatch(/home screen/)
  })

  it('stops when paused and carries on when played', () => {
    render(<HeroPhones />)
    fireEvent.click(screen.getByRole('button', { name: 'Pause rotating screens' }))
    wait(ROTATE_MS * 3)
    expect(inFront()).toMatch(/Ask Limba/)
    fireEvent.click(screen.getByRole('button', { name: 'Play rotating screens' }))
    wait(ROTATE_MS)
    expect(inFront()).toMatch(/home screen/)
  })

  it('does not rotate by itself for reduced motion', () => {
    setReducedMotion(true)
    render(<HeroPhones />)
    wait(ROTATE_MS * 3)
    expect(inFront()).toMatch(/Ask Limba/)
  })
})

import Image from 'next/image'
import type { PhoneMockupProps } from '@/app/types'

/**
 * iPhone frame drawn around an app screenshot.
 *
 * Every measurement is a percentage of the phone's own size, so the corners,
 * bezel, buttons and Dynamic Island keep the same proportions at any width.
 * Percentage radii are written "horizontal / vertical" to stay circular on a
 * tall box. Set the width with `className`.
 */
const TITANIUM =
  'linear-gradient(100deg, #6f7174 0%, #d9dadb 2.5%, #8c8e91 6%, #a9abad 50%, #8c8e91 94%, #d9dadb 97.5%, #6f7174 100%)'

const BUTTON_LEFT = 'linear-gradient(90deg, #5d5f62, #b9bbbd 60%, #77797c)'
const BUTTON_RIGHT = 'linear-gradient(270deg, #5d5f62, #b9bbbd 60%, #77797c)'

const buttons = [
  { side: 'left', top: '18.5%', height: '3.6%' }, // Action button
  { side: 'left', top: '25.5%', height: '6.6%' }, // Volume up
  { side: 'left', top: '33.8%', height: '6.6%' }, // Volume down
  { side: 'right', top: '28%', height: '10.4%' }, // Side button
] as const

export function PhoneMockup({
  src,
  alt,
  className = '',
  sizes,
  priority = false,
}: PhoneMockupProps) {
  return (
    <div className={`relative ${className}`}>
      {buttons.map(({ side, top, height }) => (
        <span
          key={`${side}-${top}`}
          aria-hidden="true"
          className="absolute w-[1.6%]"
          style={{
            top,
            height,
            [side]: '-0.8%',
            background: side === 'left' ? BUTTON_LEFT : BUTTON_RIGHT,
            borderRadius: side === 'left' ? '40% 0 0 40% / 6% 0 0 6%' : '0 40% 40% 0 / 0 6% 6% 0',
          }}
        />
      ))}

      {/* Titanium band */}
      <div
        className="relative p-[1.1%] shadow-[0_24px_48px_-16px_rgba(19,78,74,0.45),0_8px_16px_-8px_rgba(19,78,74,0.3)]"
        style={{ background: TITANIUM, borderRadius: '17.4% / 8.15%' }}
      >
        {/* Black bezel */}
        <div className="bg-black p-[2.3%]" style={{ borderRadius: '16.6% / 7.75%' }}>
          {/* Screen */}
          <div
            className="relative overflow-hidden bg-teal-50"
            style={{ borderRadius: '15% / 6.9%' }}
          >
            <Image
              src={src}
              alt={alt}
              width={600}
              height={1306}
              sizes={sizes}
              className="block h-auto w-full"
              priority={priority}
            />
            {/* Dynamic Island: same place as in the screenshots that include it */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-[1.55%] h-[4.3%] w-[31.4%] -translate-x-1/2 rounded-full bg-black"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

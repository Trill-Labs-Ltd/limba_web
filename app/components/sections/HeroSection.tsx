'use client'

import { Badge, DownloadButtons } from '@/app/components/ui'
import { landingCopy, type Locale } from '@/app/lib/landing'
import { HeroPhones } from './HeroPhones'

export function HeroSection({ locale = 'en' }: { locale?: Locale }) {
  const { hero, store } = landingCopy[locale]
  return (
    <section className="w-full overflow-hidden bg-gradient-to-b from-teal-100 to-teal-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 xl:gap-16 items-center">
          {/* Left Column - Main Copy */}
          <div className="order-2 lg:order-1 relative z-10 min-w-0 space-y-6 lg:pr-4">
            {/* Badge */}
            <Badge
              icon={
                <div
                  className="w-2 h-2 rounded-full bg-teal-500"
                  aria-hidden="true"
                />
              }
            >
              {hero.badge}
            </Badge>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-teal-900 leading-tight">
              {hero.headline}{' '}
              <span className="text-teal-500">{hero.highlightedText}</span>{' '}
              {hero.headlineContinued}
            </h1>

            {/* Supporting Paragraph */}
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl">
              {hero.description}
            </p>

            {/* CTAs */}
            <div className="space-y-3 pt-2">
              <DownloadButtons {...store} />
            </div>
          </div>

          {/* Right Column - Phone Mockups with gradient background */}
          <div className="order-1 lg:order-2 relative z-0 flex justify-center lg:justify-end min-w-0">
            {/* Large gradient background container */}
            <div className="relative w-full max-w-[42rem]">
              {/* Gradient blob background */}
              <div 
                className="absolute -inset-6 md:-inset-10 lg:-inset-y-12 lg:-inset-x-4 xl:-inset-x-8 bg-gradient-to-br from-teal-100 via-teal-50 to-emerald-100 rounded-[3rem] md:rounded-[4rem]"
                aria-hidden="true"
              />
              
              <HeroPhones locale={locale} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}


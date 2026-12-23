'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  SparkIcon,
  CompassIcon,
  MountainIcon,
  FlameIcon,
  BackpackIcon,
  ChatIcon,
} from '@/app/components/icons'
import { PhoneMockup } from '@/app/components/ui'
import { landingCopy, type Locale } from '@/app/lib/landing'
import type { HowItWorksCopy, HowItWorksId } from '@/app/lib/landing/types'

const icons: Record<HowItWorksId, ReactNode> = {
  profile: <SparkIcon className="w-7 h-7" />,
  routines: <CompassIcon className="w-7 h-7" />,
  journeys: <MountainIcon className="w-7 h-7" />,
  'ask-limba': <ChatIcon className="w-7 h-7" />,
  library: <BackpackIcon className="w-7 h-7" />,
  'health-apps': <SparkIcon className="w-7 h-7" />,
  progress: <FlameIcon className="w-7 h-7" />,
}

function HowItWorksCard({
  feature,
  appleHealthAlt,
}: {
  feature: HowItWorksCopy
  appleHealthAlt: string
}) {
  return (
    <div className="h-full bg-gradient-to-br from-teal-100 via-teal-50 to-emerald-100 rounded-2xl p-6 lg:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-white/50 flex items-center justify-center text-teal-600">
          {icons[feature.id]}
        </div>
        <h3 className="text-xl font-bold text-teal-900">{feature.title}</h3>
      </div>
      <div className="space-y-3">
        {feature.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-gray-600 leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>
      {feature.id === 'health-apps' ? (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <div className="bg-white rounded-xl px-4 py-3 shadow-sm flex items-center justify-center">
            <Image
              src="/images/apple-health.svg"
              alt={appleHealthAlt}
              width={160}
              height={46}
              className="h-10 w-auto"
            />
          </div>
          <div className="bg-white rounded-xl px-4 py-3 shadow-sm text-sm font-semibold text-teal-900">
            Google Health Connect
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function HowItWorksPreviewSection({ locale = 'en' }: { locale?: Locale }) {
  const { howItWorks, preview } = landingCopy[locale]
  const showcaseFeatures = howItWorks.features.flatMap((feature) =>
    feature.screen ? [{ ...feature, screen: feature.screen }] : [],
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const activeFeature = showcaseFeatures[activeIndex]

  const goToPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? showcaseFeatures.length - 1 : current - 1,
    )
  }

  const goToNext = () => {
    setActiveIndex((current) =>
      current === showcaseFeatures.length - 1 ? 0 : current + 1,
    )
  }

  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-gradient-to-b from-teal-50 to-emerald-50 px-4 py-10 sm:px-8 lg:px-14 lg:py-14">
          <h2 className="text-center text-3xl sm:text-4xl font-bold text-teal-900 mb-10 lg:mb-12">
            {preview.title}
          </h2>

          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-center">
            <div className="flex flex-col items-center">
              <PhoneMockup
                src={activeFeature.screen.src}
                alt={activeFeature.screen.alt}
                sizes="(min-width: 1024px) 320px, (min-width: 640px) 280px, 240px"
                className="w-[236px] sm:w-[278px] lg:w-[320px]"
              />

              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={goToPrevious}
                  className="h-9 w-9 rounded-full border border-teal-900/20 bg-white text-teal-900 shadow-sm transition-colors hover:bg-teal-50"
                  aria-label={preview.previousLabel}
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  className="h-9 w-9 rounded-full border border-teal-900/20 bg-white text-teal-900 shadow-sm transition-colors hover:bg-teal-50"
                  aria-label={preview.nextLabel}
                >
                  ›
                </button>
              </div>

              <div
                className="mt-4 flex items-center justify-center gap-2"
                aria-label={preview.positionLabel}
              >
                {showcaseFeatures.map((feature, index) => (
                  <button
                    key={feature.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`h-2.5 rounded-full transition-all ${
                      index === activeIndex
                        ? 'w-6 bg-teal-900'
                        : 'w-2.5 bg-gray-300 hover:bg-teal-300'
                    }`}
                    aria-label={preview.showLabel(feature.title)}
                    aria-current={index === activeIndex}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {showcaseFeatures.map((feature, index) => (
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  key={feature.id}
                  className={`w-full rounded-2xl border bg-white/80 p-5 text-left shadow-sm transition-all sm:p-6 ${
                    index === activeIndex
                      ? 'border-teal-900 shadow-md'
                      : 'border-white/80 hover:border-teal-200 hover:bg-white'
                  }`}
                  aria-current={index === activeIndex}
                >
                  <h3 className="text-lg font-bold text-teal-900">{feature.title}</h3>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-gray-600">
                    {feature.paragraphs[0]}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function LearnMoreSection({ locale = 'en' }: { locale?: Locale }) {
  const { howItWorks, appleHealthAlt } = landingCopy[locale]
  return (
    <section className="bg-white py-16 lg:py-24" id="learn-more">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
          <span className="text-teal-500 font-semibold text-sm uppercase tracking-wider">
            {howItWorks.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-teal-900 mt-3 mb-4">
            {howItWorks.title}
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            {howItWorks.description}
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-stretch">
          {howItWorks.features.map((feature) => (
            <HowItWorksCard key={feature.id} feature={feature} appleHealthAlt={appleHealthAlt} />
          ))}
        </div>
      </div>
    </section>
  )
}

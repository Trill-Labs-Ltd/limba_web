import type { Metadata } from 'next'
import { Header, Footer } from '@/app/components/layout'
import {
  HeroSection,
  ValuePropSection,
  LearnMoreSection,
  HowItWorksPreviewSection,
} from '@/app/components/sections'
import { landingLanguages } from '@/app/lib/landing'

export const metadata: Metadata = {
  alternates: { canonical: landingLanguages.en, languages: landingLanguages },
}

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <HeroSection />
      <ValuePropSection />
      <LearnMoreSection />
      <HowItWorksPreviewSection />
      <Footer />
    </main>
  )
}

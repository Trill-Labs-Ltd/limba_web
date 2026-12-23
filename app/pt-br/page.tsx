import type { Metadata } from 'next'
import { Header, Footer } from '@/app/components/layout'
import {
  HeroSection,
  ValuePropSection,
  LearnMoreSection,
  HowItWorksPreviewSection,
} from '@/app/components/sections'
import { landingCopy, landingLanguages } from '@/app/lib/landing'

const title = 'Limba - Alongamento personalizado em menos de 5 minutos por dia'
const description =
  'Rotinas curtas e personalizadas e Jornadas guiadas que cabem na sua vida. O Limba entende onde seu corpo está travado (pescoço, lombar, quadril) e monta alongamentos de menos de 5 minutos.'
const image = 'https://getlimba.com/og-image.png'

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'app de alongamento',
    'alongamento diário',
    'alongamento personalizado',
    'alongamento para dor nas costas',
    'alongamento para lombar',
    'alongamento para pescoço',
    'alongamento no trabalho',
    'mobilidade',
    'mobilidade de quadril',
    'exercícios de postura',
    'home office',
  ],
  alternates: { canonical: landingLanguages['pt-BR'], languages: landingLanguages },
  openGraph: {
    title,
    description,
    type: 'website',
    locale: 'pt_BR',
    url: landingLanguages['pt-BR'],
    siteName: 'Limba',
    images: [{ url: image, width: 1200, height: 630, alt: 'Limba' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
}

/** The landing page in Brazilian Portuguese. */
export default function HomePtBr() {
  return (
    <main lang={landingCopy['pt-br'].lang} className="min-h-screen bg-white">
      <Header locale="pt-br" />
      <HeroSection locale="pt-br" />
      <ValuePropSection locale="pt-br" />
      <LearnMoreSection locale="pt-br" />
      <HowItWorksPreviewSection locale="pt-br" />
      <Footer locale="pt-br" />
    </main>
  )
}

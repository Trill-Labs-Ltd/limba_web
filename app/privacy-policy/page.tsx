import type { Metadata } from 'next'
import { Header, Footer } from '@/app/components/layout'
import { PrivacyPolicyContent } from '@/app/components/sections'
import { TAILWIND_CLASSES } from '@/app/lib/constants'

export const metadata: Metadata = {
  title: 'Privacy Policy | Limba',
  description:
    'Privacy Policy for Limba - Learn how we collect, use, and protect your personal data. We process health-related information only with your explicit consent. Learn how we use third-party AI services to personalise your experience.',
  alternates: {
    canonical: 'https://getlimba.com/privacy-policy',
    languages: {
      en: 'https://getlimba.com/privacy-policy',
      'pt-BR': 'https://getlimba.com/pt-br/privacy-policy',
      'x-default': 'https://getlimba.com/privacy-policy',
    },
  },
}

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <section className="w-full py-16 lg:py-24">
        <div className={`${TAILWIND_CLASSES.container} max-w-4xl`}>
          <div className="bg-white border border-gray-100 rounded-lg shadow-sm p-8 lg:p-12">
            {/* Page Title */}
            <h1 className="text-4xl sm:text-5xl font-bold text-teal-900 mb-4">
              Privacy Policy
            </h1>

            {/* Metadata */}
            <div className="flex flex-col sm:flex-row gap-4 text-sm text-gray-500 mb-8 pb-8 border-b border-gray-100">
              <p>Last updated: 26 December 2026</p>
              <p>Version 1.4</p>
            </div>

            {/* Policy Content */}
            <PrivacyPolicyContent />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}


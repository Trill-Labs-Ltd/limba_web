'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

const DISMISSED_KEY = 'limba_android_banner_dismissed'

const EN = {
  lang: 'en-GB',
  href: 'https://play.google.com/store/apps/details?id=com.trillLabs.limba',
  label: 'Get Limba on Google Play',
  icon: 'Limba app icon',
  price: 'Free · Google Play',
  install: 'Install',
  installLabel: 'Install Limba on Google Play',
  dismiss: 'Dismiss banner',
}

const PT_BR: typeof EN = {
  lang: 'pt-BR',
  href: 'https://play.google.com/store/apps/details?id=com.trillLabs.limba&hl=pt_BR',
  label: 'Baixe o Limba no Google Play',
  icon: 'Ícone do app Limba',
  price: 'Grátis · Google Play',
  install: 'Instalar',
  installLabel: 'Instalar o Limba pelo Google Play',
  dismiss: 'Fechar aviso',
}

export function AndroidAppBanner() {
  const [visible, setVisible] = useState(false)
  // Lives in the root layout, above the page, so it reads the language from the path.
  const text = usePathname()?.startsWith('/pt-br') ? PT_BR : EN

  useEffect(() => {
    const isAndroid = /android/i.test(navigator.userAgent)
    const wasDismissed = sessionStorage.getItem(DISMISSED_KEY) === 'true'
    if (isAndroid && !wasDismissed) {
      setVisible(true)
    }
  }, [])

  function dismiss() {
    sessionStorage.setItem(DISMISSED_KEY, 'true')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="banner"
      lang={text.lang}
      aria-label={text.label}
      className="flex items-center gap-3 bg-gray-50 border-b border-gray-200 px-3 py-2 w-full"
    >
      {/* App icon */}
      <Image
        src="/images/LIMBA@2x.png"
        alt={text.icon}
        width={40}
        height={40}
        className="rounded-lg flex-shrink-0 h-10 w-10 object-contain"
      />

      {/* App info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 leading-tight truncate">
          Limba
        </p>
        <p className="text-xs text-gray-500 leading-tight truncate">
          {text.price}
        </p>
      </div>

      {/* Install CTA */}
      <a
        href={text.href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-shrink-0 bg-teal-500 hover:bg-teal-600 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors"
        aria-label={text.installLabel}
      >
        {text.install}
      </a>

      {/* Dismiss */}
      <button
        onClick={dismiss}
        aria-label={text.dismiss}
        className="flex-shrink-0 text-gray-400 hover:text-gray-600 p-1 -mr-1 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
        </svg>
      </button>
    </div>
  )
}

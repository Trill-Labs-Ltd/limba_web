import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Footer, Header } from '@/app/components/layout'
import { TAILWIND_CLASSES } from '@/app/lib/constants'
import type { LegalDoc } from '@/app/lib/legal/types'

const TEXT = 'text-gray-600 leading-relaxed'
const LINK = 'text-teal-600 hover:text-teal-700 underline'

/** **bold** and [label](href). */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (!link) return part
    const external = link[2].startsWith('https://')
    return (
      <a
        key={i}
        href={link[2]}
        className={LINK}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {link[1]}
      </a>
    )
  })
}

/** One list item, with any indented items nested inside it. */
function bullets(lines: string[]) {
  const items: { text: string; children: string[] }[] = []
  for (const line of lines) {
    if (line.startsWith('  - ')) items[items.length - 1].children.push(line.slice(4))
    else items.push({ text: line.slice(2), children: [] })
  }
  return items.map(({ text, children }) => (
    <li key={text}>
      {inline(text)}
      {children.length > 0 && (
        <ul className="list-disc list-inside space-y-2 ml-6 mt-2">
          {children.map((child) => (
            <li key={child}>{inline(child)}</li>
          ))}
        </ul>
      )}
    </li>
  ))
}

function block(text: string, key: number) {
  if (text.startsWith('### '))
    return <h3 key={key} className="text-xl font-semibold text-teal-800 pt-2">{text.slice(4)}</h3>
  if (text.startsWith('## '))
    return <h2 key={key} className="text-2xl font-bold text-teal-900 pt-6">{text.slice(3)}</h2>
  const lines = text.split('\n')
  if (text.startsWith('- '))
    return <ul key={key} className={`list-disc list-inside space-y-2 ml-4 ${TEXT}`}>{bullets(lines)}</ul>
  if (text.startsWith('1. '))
    return (
      <ol key={key} className={`list-decimal list-inside space-y-2 ml-4 ${TEXT}`}>
        {lines.map((line) => <li key={line}>{inline(line.replace(/^\d+\. /, ''))}</li>)}
      </ol>
    )
  return <p key={key} className={TEXT}>{inline(text)}</p>
}

export function legalMetadata(doc: LegalDoc): Metadata {
  const english = `https://getlimba.com${doc.englishHref}`
  const portuguese = `https://getlimba.com/pt-br${doc.englishHref}`
  return {
    title: `${doc.title} | Limba`,
    description: doc.description,
    alternates: {
      canonical: portuguese,
      languages: { en: english, 'pt-BR': portuguese, 'x-default': english },
    },
  }
}

/** A translated legal page in Brazilian Portuguese. */
export function LegalPagePtBr({ doc }: { doc: LegalDoc }) {
  return (
    <main lang="pt-BR" className="min-h-screen bg-white">
      <Header locale="pt-br" />
      <section className="w-full py-16 lg:py-24">
        <div className={`${TAILWIND_CLASSES.container} max-w-4xl`}>
          <div className="bg-white border border-gray-100 rounded-lg shadow-sm p-8 lg:p-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-teal-900 mb-4">{doc.title}</h1>
            <div className="flex flex-col sm:flex-row gap-4 text-sm text-gray-500 mb-8 pb-8 border-b border-gray-100">
              <p>Última atualização: {doc.updated}</p>
              <p>Versão {doc.version}</p>
            </div>
            <p className="mb-8 rounded-lg bg-teal-50 p-4 text-sm text-teal-900">
              Esta é uma tradução, oferecida para facilitar a leitura. Em caso de divergência, vale a{' '}
              <a href={doc.englishHref} hrefLang="en" className="underline">
                versão original em inglês
              </a>
              .
            </p>
            <div className="space-y-4">{doc.body.trim().split(/\n\n+/).map(block)}</div>
          </div>
        </div>
      </section>
      <Footer locale="pt-br" />
    </main>
  )
}

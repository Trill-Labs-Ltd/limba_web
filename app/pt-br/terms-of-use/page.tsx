import { LegalPagePtBr, legalMetadata } from '@/app/components/sections/LegalPage'
import { termsPtBr } from '@/app/lib/legal/pt-br-terms'

export const metadata = legalMetadata(termsPtBr)

export default function TermsPtBrPage() {
  return <LegalPagePtBr doc={termsPtBr} />
}

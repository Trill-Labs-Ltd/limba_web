import { LegalPagePtBr, legalMetadata } from '@/app/components/sections/LegalPage'
import { privacyPtBr } from '@/app/lib/legal/pt-br-privacy'

export const metadata = legalMetadata(privacyPtBr)

export default function PrivacyPtBrPage() {
  return <LegalPagePtBr doc={privacyPtBr} />
}

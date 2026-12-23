import { LegalPagePtBr, legalMetadata } from '@/app/components/sections/LegalPage'
import { safetyPtBr } from '@/app/lib/legal/pt-br-safety'

export const metadata = legalMetadata(safetyPtBr)

export default function HealthSafetyPtBrPage() {
  return <LegalPagePtBr doc={safetyPtBr} />
}

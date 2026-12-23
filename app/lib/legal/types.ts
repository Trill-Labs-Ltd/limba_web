/** A legal page in another language. `body` is the small Markdown subset LegalPage draws. */
export interface LegalDoc {
  title: string
  description: string
  /** The English original, which this translates. */
  englishHref: string
  updated: string
  version: string
  body: string
}

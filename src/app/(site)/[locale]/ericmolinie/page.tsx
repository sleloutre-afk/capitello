import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireLocale } from '@/lib/locales'
import { ERIC_MOLINIE_PATH } from '@/lib/ericMolinie'
import { PageShell } from '@/components/PageShell'

// Régénérée au plus toutes les 60 s (le pied de page affiche les dernières publications du BO).
export const revalidate = 60

type Props = { params: Promise<{ locale: string }> }

const TITLE = 'Eric Molinié, un homme pour les autres'

// Page confidentielle : voir src/lib/ericMolinie.ts.
export const metadata: Metadata = {
  title: `${TITLE} – Capitello`,
  robots: { index: false, follow: false },
}

export default async function Page({ params }: Props) {
  // En français seulement : pas de /en/ericmolinie…
  if (requireLocale((await params).locale) !== 'fr') notFound()

  return (
    <PageShell locale="fr" path={ERIC_MOLINIE_PATH} header="inner" languageSwitcher={false}>
      <main className="video-page">
        <div className="video-page__inner">
          <h1 className="page-custom-title">
            <img decoding="async" src="/wp-content/uploads/2025/02/border.svg" alt="" /> {TITLE}
          </h1>
          <video
            className="video-page__player"
            controls
            playsInline
            preload="metadata"
            poster={`${ERIC_MOLINIE_PATH}/poster.jpg`}
            width={1280}
            height={720}
          >
            <source src={`${ERIC_MOLINIE_PATH}/video.mp4`} type="video/mp4" />
          </video>
        </div>
      </main>
    </PageShell>
  )
}

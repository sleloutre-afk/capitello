import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireLocale } from '@/lib/locales'
import { ERIC_MOLINIE_PATH, isEricMolinieOnline } from '@/lib/ericMolinie'
import { PageShell } from '@/components/PageShell'
import { TrackedVideo } from '@/components/TrackedVideo'

// Régénérée au plus toutes les 60 s (le pied de page affiche les dernières publications du BO).
export const revalidate = 60

type Props = { params: Promise<{ locale: string }> }

const TITLE = 'Éric Molinié – Un homme pour les autres'

// Page confidentielle : voir src/lib/ericMolinie.ts.
export const metadata: Metadata = {
  title: `${TITLE} – Capitello`,
  robots: { index: false, follow: false },
}

export default async function Page({ params }: Props) {
  // En français seulement (pas de /en/ericmolinie…), et jusqu'à la date de fin.
  if (requireLocale((await params).locale) !== 'fr' || !isEricMolinieOnline()) notFound()

  return (
    <PageShell locale="fr" path={ERIC_MOLINIE_PATH} header="inner" languageSwitcher={false}>
      <main className="video-page">
        <div className="video-page__inner">
          <h1 className="page-custom-title">
            <img decoding="async" src="/wp-content/uploads/2025/02/border.svg" alt="" />
            {/* Un seul élément à côté de l'équerre : le titre est une ligne flex. */}
            <span>
              <em>{TITLE}</em>{' '}
              <span className="video-page__credits">(KTO / Bo Travail&nbsp;!&nbsp;; 2017)</span>
            </span>
          </h1>
          <TrackedVideo
            className="video-page__player"
            title={TITLE}
            src={`${ERIC_MOLINIE_PATH}/video.mp4`}
            controls
            playsInline
            preload="metadata"
            poster={`${ERIC_MOLINIE_PATH}/poster.jpg`}
            width={1280}
            height={720}
          />
        </div>
      </main>
    </PageShell>
  )
}

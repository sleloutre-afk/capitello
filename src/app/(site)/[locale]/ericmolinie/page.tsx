import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireLocale } from '@/lib/locales'
import { ERIC_MOLINIE_PATH, ERIC_MOLINIE_TITLE, isEricMolinieOnline } from '@/lib/ericMolinie'
import { PageShell } from '@/components/PageShell'
import { EricMolinieTitle } from '@/components/EricMolinieTitle'
import { TrackedVideo } from '@/components/TrackedVideo'

// Régénérée au plus toutes les 60 s (le pied de page affiche les dernières publications du BO).
export const revalidate = 60

type Props = { params: Promise<{ locale: string }> }

// Exclue des moteurs de recherche : voir src/lib/ericMolinie.ts.
export const metadata: Metadata = {
  title: `${ERIC_MOLINIE_TITLE} – Capitello`,
  robots: { index: false, follow: false },
}

export default async function Page({ params }: Props) {
  // En français seulement (pas de /en/ericmolinie…), et jusqu'à la date de fin.
  if (requireLocale((await params).locale) !== 'fr' || !isEricMolinieOnline()) notFound()

  return (
    <PageShell locale="fr" path={ERIC_MOLINIE_PATH} header="inner" languageSwitcher={false}>
      <main className="video-page">
        <div className="video-page__inner">
          <EricMolinieTitle />
          <TrackedVideo
            className="film-player"
            title={ERIC_MOLINIE_TITLE}
            placement="page"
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

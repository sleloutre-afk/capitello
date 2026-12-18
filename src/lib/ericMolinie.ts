/**
 * Film « Éric Molinié – Un homme pour les autres » (KTO / Bo Travail ! ; 2017).
 *
 * - Page capitello.fr/ericmolinie, en ligne du 10 décembre 2026 au 31 mars
 *   2027 inclus. Exclue des moteurs de recherche (`noindex` sur la page,
 *   l'image et la vidéo ; ni sitemap ni robots.txt).
 * - Du 21 décembre 2026 à la même date de fin, mise en avant sur tout le site
 *   en français (src/components/EricMolinieHighlight.tsx) : une pop-up avec
 *   le film à la première visite de l'accueil et, partout ailleurs (accueil
 *   compris une fois la pop-up fermée), un bouton flottant vers la page.
 * - Lecture et mise en avant mesurées dans GA4 (src/components/TrackedVideo.tsx).
 *
 * La vidéo (1 Go, 52 min, 720p) est un objet privé du bucket Cellar de
 * production, hors de la bibliothèque du BO ; elle est relayée par
 * src/app/ericmolinie/video.mp4/route.ts.
 *
 * Passé ERIC_MOLINIE_UNTIL, tout s'arrête de soi-même. Pour retirer ensuite
 * le code : supprimer ce fichier, src/app/(site)/[locale]/ericmolinie,
 * src/app/ericmolinie, public/ericmolinie, src/components/EricMolinie*.tsx,
 * HighlightPopup.tsx et TrackedVideo.tsx, les règles `.video-page` et `.film-*` de
 * src/styles/site.css, et leurs mentions dans PageShell.tsx, middleware.ts et
 * next.config.ts ; puis l'objet ericmolinie/eric-molinie.mp4 du bucket.
 */
export const ERIC_MOLINIE_PATH = '/ericmolinie'
export const ERIC_MOLINIE_VIDEO_KEY = 'ericmolinie/eric-molinie.mp4'
export const ERIC_MOLINIE_TITLE = 'Éric Molinié – Un homme pour les autres'

/**
 * Fin de diffusion : le 31 mars 2027 à minuit, heure de Paris (heure d'été
 * depuis le 28 mars). Dès cet instant, la page, la vidéo et son image
 * répondent 404 comme une adresse inconnue (src/middleware.ts, la route de
 * la vidéo et la page elle-même), même si les fichiers sont encore là ; la
 * pop-up et le bouton flottant disparaissent.
 */
export const ERIC_MOLINIE_UNTIL = new Date('2027-04-01T00:00:00+02:00')

/** Début de la mise en avant sur le site : le 21 décembre 2026 à 0 h, heure de Paris. */
export const ERIC_MOLINIE_HIGHLIGHT_FROM = new Date('2026-12-21T00:00:00+01:00')

/**
 * La pop-up du film laisse la place à celle des vœux du 4 au 31 janvier 2027
 * (src/lib/voeux.ts), puis se rouvre une fois pour tous, même pour qui l'a
 * déjà vue en décembre, à partir du 1er février 2027.
 */
export const ERIC_MOLINIE_POPUP_RESHOW_FROM = new Date('2027-02-01T00:00:00+01:00')

export function isEricMolinieOnline(now: Date = new Date()): boolean {
  return now < ERIC_MOLINIE_UNTIL
}

export function isEricMolinieHighlighted(now: Date = new Date()): boolean {
  return now >= ERIC_MOLINIE_HIGHLIGHT_FROM && isEricMolinieOnline(now)
}

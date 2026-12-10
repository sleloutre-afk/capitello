/**
 * Page temporaire capitello.fr/ericmolinie, en ligne du 10 décembre 2026 au
 * 31 mars 2027 inclus (coupure automatique : ERIC_MOLINIE_UNTIL) : le film « Éric Molinié – Un homme pour les autres » (KTO /
 * Bo Travail ! ; 2017). Sa lecture est mesurée dans GA4
 * (src/components/TrackedVideo.tsx).
 *
 * Page volontairement confidentielle : aucun lien du site n'y mène, elle
 * n'est ni dans le sitemap ni dans robots.txt (qui exposerait son adresse),
 * et la page, l'image et la vidéo portent toutes `noindex`.
 *
 * La vidéo (1 Go, 52 min, 720p) est un objet privé du bucket Cellar de
 * production, hors de la bibliothèque du BO ; elle est relayée par
 * src/app/ericmolinie/video.mp4/route.ts.
 *
 * Pour retirer la page : supprimer ce fichier, src/app/(site)/[locale]/ericmolinie,
 * src/app/ericmolinie, public/ericmolinie, src/components/TrackedVideo.tsx
 * (s'il ne sert plus ailleurs), les règles `.video-page` de
 * src/styles/site.css et les mentions de ERIC_MOLINIE_PATH (middleware,
 * next.config.ts), puis l'objet ericmolinie/eric-molinie.mp4 du bucket.
 */
export const ERIC_MOLINIE_PATH = '/ericmolinie'
export const ERIC_MOLINIE_VIDEO_KEY = 'ericmolinie/eric-molinie.mp4'

/**
 * Fin de diffusion : le 31 mars 2027 à minuit, heure de Paris (heure d'été
 * depuis le 28 mars). Dès cet instant, la page, la vidéo et son image
 * répondent 404 comme une adresse inconnue (src/middleware.ts, la route de
 * la vidéo et la page elle-même), même si les fichiers sont encore là.
 */
export const ERIC_MOLINIE_UNTIL = new Date('2027-04-01T00:00:00+02:00')

export function isEricMolinieOnline(now: Date = new Date()): boolean {
  return now < ERIC_MOLINIE_UNTIL
}

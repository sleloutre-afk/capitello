/**
 * Vidéo de vœux 2027 du groupe (public/voeux/voeux-2027.mp4, 20 s, 1526 × 1080),
 * en pop-up sur l'accueil du site en français du 4 janvier 2027 à 0 h au
 * 31 janvier 2027 inclus (heure de Paris), à la place de la pop-up du film
 * Éric Molinié (src/components/EricMolinieHighlight.tsx). Une fois par visite.
 * Mêmes vœux, aux mêmes conditions, sur doxamed.com et teledok.fr (du 31 décembre).
 *
 * Passé VOEUX_UNTIL, la pop-up ne s'affiche plus ; pour retirer ensuite le code :
 * ce fichier, src/components/VoeuxPopup.tsx, public/voeux, les règles `.voeux-*`
 * de src/styles/site.css et leur mention dans EricMolinieHighlight.tsx.
 */
export const VOEUX_TITLE = 'Meilleurs vœux 2027'
export const VOEUX_VIDEO = '/voeux/voeux-2027.mp4'
export const VOEUX_POSTER = '/voeux/voeux-2027.jpg'

export const VOEUX_FROM = new Date('2027-01-04T00:00:00+01:00')
export const VOEUX_UNTIL = new Date('2027-02-01T00:00:00+01:00')

export function isVoeuxOnline(now: Date = new Date()): boolean {
  return now >= VOEUX_FROM && now < VOEUX_UNTIL
}

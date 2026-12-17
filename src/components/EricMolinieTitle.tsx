import { ERIC_MOLINIE_TITLE } from '@/lib/ericMolinie'

/**
 * Titre du film sur deux lignes, avec l'équerre des titres du site : sur la
 * page /ericmolinie (h1) et dans la pop-up de l'accueil (h2).
 */
export function EricMolinieTitle({ as: Tag = 'h1', id }: { as?: 'h1' | 'h2'; id?: string }) {
  return (
    <Tag className="page-custom-title film-title" id={id}>
      <img decoding="async" src="/wp-content/uploads/2025/02/border.svg" alt="" />
      {/* Un seul élément à côté de l'équerre : le titre est une ligne flex. */}
      <span>
        <em>{ERIC_MOLINIE_TITLE}</em>{' '}
        <span className="film-title__credits">(KTO / Bo Travail&nbsp;!&nbsp;; 2017)</span>
      </span>
    </Tag>
  )
}

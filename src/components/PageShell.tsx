import type { ReactNode } from 'react'
import { getDictionary } from '@/i18n'
import { localizePath, type Locale } from '@/lib/locales'
import { getFooterPublications } from '@/lib/publications'
import { HeaderHome } from './sections/HeaderHome'
import { HeaderInner } from './sections/HeaderInner'
import { Footer } from './sections/Footer'
import { LanguageSwitcher } from './LanguageSwitcher'
import { SiteBehaviors } from './SiteBehaviors'
import { EricMolinieHighlight } from './EricMolinieHighlight'
import { ERIC_MOLINIE_PATH } from '@/lib/ericMolinie'

/** Habillage commun : en-tête (variante accueil ou pages intérieures), pied de page, sélecteur de langue. */
export async function PageShell({
  locale,
  path,
  header,
  children,
  languageSwitcher = true,
}: {
  locale: Locale
  /** Chemin de la page sans préfixe de langue (ex. « /qui-sommes-nous »). */
  path: string
  header: 'home' | 'inner'
  children: ReactNode
  /** Faux pour une page qui n'existe qu'en français (ex. /ericmolinie). */
  languageSwitcher?: boolean
}) {
  const dict = getDictionary(locale)
  const l = (target: string) => localizePath(locale, target)
  const latest = await getFooterPublications(locale)

  return (
    <>
      {header === 'home' ? <HeaderHome t={dict.headerHome} l={l} /> : <HeaderInner t={dict.headerInner} l={l} />}
      {children}
      <Footer t={dict.footer} l={l} latest={latest} />
      {languageSwitcher && <LanguageSwitcher locale={locale} path={path} />}
      <SiteBehaviors header={header} />
      {/* Mise en avant temporaire du film (src/lib/ericMolinie.ts), sur le site en français. */}
      {locale === 'fr' && <EricMolinieHighlight home={path === '/'} filmPage={path === ERIC_MOLINIE_PATH} />}
    </>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { ERIC_MOLINIE_PATH, ERIC_MOLINIE_TITLE, isEricMolinieHighlighted } from '@/lib/ericMolinie'
import { EricMolinieTitle } from './EricMolinieTitle'
import { sendGaEvent, TrackedVideo } from './TrackedVideo'

/** Mémorise dans le navigateur que la pop-up a déjà été montrée (pas un cookie). */
const SEEN_KEY = 'capitello_ericmolinie_popup_seen'

function readSeen(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) !== null
  } catch {
    return false
  }
}

function markSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, new Date().toISOString())
  } catch {
    // Stockage indisponible (navigation privée stricte) : la pop-up reviendra à chaque visite de l'accueil.
  }
}

/**
 * Mise en avant du film sur le site en français, entre ERIC_MOLINIE_HIGHLIGHT_FROM et
 * ERIC_MOLINIE_UNTIL (src/lib/ericMolinie.ts) — vérifié dans le navigateur, à l'heure exacte,
 * quel que soit le cache des pages :
 * - à la première visite de l'accueil, une pop-up avec le film ;
 * - partout ailleurs (y compris l'accueil une fois la pop-up vue ou fermée), un bouton flottant
 *   « Voir le film… », sauf sur la page du film elle-même.
 */
export function EricMolinieHighlight({ home, filmPage }: { home: boolean; filmPage: boolean }) {
  const [mode, setMode] = useState<'none' | 'popup' | 'cta'>('none')

  useEffect(() => {
    if (!isEricMolinieHighlighted()) return
    if (home && !readSeen()) {
      markSeen()
      setMode('popup')
      sendGaEvent('film_popup_open', { video_title: ERIC_MOLINIE_TITLE })
    } else if (!filmPage) {
      setMode('cta')
    }
  }, [home, filmPage])

  if (mode === 'popup') return <FilmPopup onClose={() => setMode(filmPage ? 'none' : 'cta')} />
  if (mode === 'cta') {
    return (
      <a
        className="film-cta"
        href={ERIC_MOLINIE_PATH}
        onClick={() => sendGaEvent('film_cta_click', { video_title: ERIC_MOLINIE_TITLE })}
      >
        <svg className="film-cta__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
        <span>
          Voir le film <em>{ERIC_MOLINIE_TITLE}</em>
        </span>
      </a>
    )
  }
  return null
}

function FilmPopup({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Page figée derrière la pop-up ; Échap ferme.
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    // Focus dans la fenêtre (Tab mène à la croix puis au lecteur), sans contour visible.
    panel.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      className="film-popup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="film-popup-title"
      // Un clic à côté de la fenêtre la ferme.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="film-popup__panel" ref={panel} tabIndex={-1}>
        <button type="button" className="film-popup__close" aria-label="Fermer" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <EricMolinieTitle as="h2" id="film-popup-title" />
        <TrackedVideo
          className="film-player"
          title={ERIC_MOLINIE_TITLE}
          placement="popup"
          src={`${ERIC_MOLINIE_PATH}/video.mp4`}
          controls
          playsInline
          preload="metadata"
          poster={`${ERIC_MOLINIE_PATH}/poster.jpg`}
          width={1280}
          height={720}
        />
      </div>
    </div>
  )
}

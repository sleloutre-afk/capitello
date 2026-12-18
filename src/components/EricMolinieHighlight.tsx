'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  ERIC_MOLINIE_PATH,
  ERIC_MOLINIE_POPUP_RESHOW_FROM,
  ERIC_MOLINIE_TITLE,
  isEricMolinieHighlighted,
} from '@/lib/ericMolinie'
import { isVoeuxOnline } from '@/lib/voeux'
import { EricMolinieTitle } from './EricMolinieTitle'
import { HighlightPopup } from './HighlightPopup'
import { sendGaEvent, TrackedVideo } from './TrackedVideo'
import { VoeuxPopup } from './VoeuxPopup'

/**
 * Pop-up du film : mémorisée dans le navigateur (pas un cookie), avec la date à
 * laquelle elle a été vue. Vue avant ERIC_MOLINIE_POPUP_RESHOW_FROM, elle se
 * rouvre une fois à partir de cette date, après la période des vœux.
 */
const FILM_SEEN_KEY = 'capitello_ericmolinie_popup_seen'
/** Pop-up des vœux : une fois par visite (sessionStorage). */
const VOEUX_SEEN_KEY = 'capitello_voeux_2027_popup_seen'

function filmPopupDue(now: Date): boolean {
  try {
    const seen = window.localStorage.getItem(FILM_SEEN_KEY)
    if (seen === null) return true
    const seenAt = new Date(seen)
    return now >= ERIC_MOLINIE_POPUP_RESHOW_FROM && !(seenAt >= ERIC_MOLINIE_POPUP_RESHOW_FROM)
  } catch {
    return true
  }
}

function markFilmSeen(now: Date) {
  try {
    window.localStorage.setItem(FILM_SEEN_KEY, now.toISOString())
  } catch {
    // Stockage indisponible (navigation privée stricte) : la pop-up reviendra à chaque visite de l'accueil.
  }
}

function voeuxSeenThisVisit(): boolean {
  try {
    return window.sessionStorage.getItem(VOEUX_SEEN_KEY) !== null
  } catch {
    return false
  }
}

function markVoeuxSeen() {
  try {
    window.sessionStorage.setItem(VOEUX_SEEN_KEY, '1')
  } catch {
    // Stockage indisponible : la pop-up reviendra à chaque passage sur l'accueil.
  }
}

/**
 * Mises en avant temporaires de l'accueil et du site en français, aux dates de
 * src/lib/ericMolinie.ts et src/lib/voeux.ts — vérifiées dans le navigateur, à
 * l'heure exacte, quel que soit le cache des pages :
 * - du 4 au 31 janvier 2027, sur l'accueil, la pop-up des vœux, une fois par visite ;
 * - le reste du temps, à la première visite de l'accueil, la pop-up du film (de
 *   nouveau une fois pour tous à partir du 1er février 2027) ;
 * - partout ailleurs, et sur l'accueil une fois la pop-up fermée, le bouton
 *   flottant « Voir le film… », sauf sur la page du film elle-même.
 */
export function EricMolinieHighlight({ home, filmPage }: { home: boolean; filmPage: boolean }) {
  const [mode, setMode] = useState<'none' | 'voeux' | 'film' | 'cta'>('none')

  useEffect(() => {
    const now = new Date()
    const film = isEricMolinieHighlighted(now)
    if (home && isVoeuxOnline(now) && !voeuxSeenThisVisit()) {
      markVoeuxSeen()
      setMode('voeux')
    } else if (film && home && !isVoeuxOnline(now) && filmPopupDue(now)) {
      markFilmSeen(now)
      setMode('film')
      sendGaEvent('film_popup_open', { video_title: ERIC_MOLINIE_TITLE })
    } else if (film && !filmPage) {
      setMode('cta')
    }
  }, [home, filmPage])

  // Après une pop-up : le bouton flottant, si le film est encore mis en avant.
  const closePopup = useCallback(
    () => setMode(isEricMolinieHighlighted() && !filmPage ? 'cta' : 'none'),
    [filmPage],
  )

  if (mode === 'voeux') return <VoeuxPopup onClose={closePopup} />
  if (mode === 'film') return <FilmPopup onClose={closePopup} />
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
  return (
    <HighlightPopup labelledBy="film-popup-title" onClose={onClose}>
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
    </HighlightPopup>
  )
}

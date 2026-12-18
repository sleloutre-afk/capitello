'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Fenêtre des pop-ups de l'accueil (film Éric Molinié, vœux) : fond assombri,
 * croix, fermeture par Échap ou clic à côté, page figée derrière.
 */
export function HighlightPopup({
  labelledBy,
  className,
  onClose,
  children,
}: {
  labelledBy: string
  className?: string
  onClose: () => void
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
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
      className={`film-popup${className ? ` ${className}` : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      // Un clic à côté de la fenêtre la ferme.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="film-popup__panel" ref={panel} tabIndex={-1}>
        <button type="button" className="film-popup__close" aria-label="Fermer" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  )
}

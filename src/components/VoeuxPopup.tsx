'use client'

import { useEffect, useRef, useState } from 'react'
import { VOEUX_POSTER, VOEUX_TITLE, VOEUX_VIDEO } from '@/lib/voeux'
import { HighlightPopup } from './HighlightPopup'

/**
 * Pop-up des vœux 2027 (src/lib/voeux.ts). La vidéo démarre seule, sans son
 * (les navigateurs bloquent la lecture automatique avec le son), avec un bouton
 * « Activer le son » qui disparaît dès que le son est mis.
 */
export function VoeuxPopup({ onClose }: { onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    // `muted` posé ici : l'attribut React seul ne suffit pas à autoriser la lecture automatique.
    const v = video.current
    if (!v) return
    v.muted = true
    v.play().catch(() => {
      // Lecture automatique refusée (économie d'énergie…) : la vidéo attend un clic sur lecture.
    })
  }, [])

  const unmute = () => {
    const v = video.current
    if (!v) return
    v.muted = false
    if (v.volume === 0) v.volume = 1
    // Vidéo terminée ou à l'arrêt : le son a du sens depuis le début.
    if (v.ended || v.paused) {
      v.currentTime = 0
      void v.play()
    }
  }

  return (
    <HighlightPopup labelledBy="voeux-popup-title" className="voeux-popup" onClose={onClose}>
      <h2 className="page-custom-title film-title" id="voeux-popup-title">
        <img decoding="async" src="/wp-content/uploads/2025/02/border.svg" alt="" />
        <span>{VOEUX_TITLE}</span>
      </h2>
      <div className="voeux-popup__media">
        <video
          ref={video}
          className="film-player voeux-popup__player"
          src={VOEUX_VIDEO}
          poster={VOEUX_POSTER}
          controls
          playsInline
          muted
          preload="auto"
          width={1526}
          height={1080}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
        />
        {muted && (
          <button type="button" className="voeux-popup__sound" onClick={unmute}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              <path className="voeux-popup__waves" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
            </svg>
            Activer le son
          </button>
        )}
      </div>
    </HighlightPopup>
  )
}

'use client'

import { useRef, type VideoHTMLAttributes } from 'react'

type GaParams = Record<string, string | number>
type Gtag = (command: 'event', name: string, params: GaParams) => void

/**
 * Envoie un événement à GA4. Rien n'est envoyé sans consentement : `window.gtag`
 * n'existe qu'après « Accepter » dans le bandeau (src/components/AnalyticsScripts.tsx).
 */
export function sendGaEvent(name: string, params: GaParams) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag
  gtag?.('event', name, params)
}

/** Paliers de lecture remontés à GA4 (comme la mesure améliorée des vidéos YouTube). */
const PROGRESS_STEPS = [10, 25, 50, 75]

/**
 * Lecteur vidéo dont la lecture est mesurée dans GA4, avec les noms d'événements
 * recommandés par Google : video_start, video_progress (10, 25, 50, 75 %) et
 * video_complete. GA4 ne mesure de lui-même que les vidéos YouTube intégrées.
 * `placement` distingue les lectures selon l'endroit (page du film, pop-up…).
 */
export function TrackedVideo({
  title,
  src,
  placement,
  ...props
}: { title: string; src: string; placement: string } & Omit<VideoHTMLAttributes<HTMLVideoElement>, 'src' | 'title'>) {
  // Chaque événement n'est envoyé qu'une fois par affichage du lecteur.
  const sent = useRef(new Set<string>())

  const send = (video: HTMLVideoElement, name: string, percent?: number) => {
    const key = percent == null ? name : `${name}:${percent}`
    if (sent.current.has(key)) return
    if (!(window as unknown as { gtag?: Gtag }).gtag) return
    sent.current.add(key)
    sendGaEvent(name, {
      video_title: title,
      video_url: new URL(src, window.location.href).href,
      video_provider: 'capitello.fr',
      video_placement: placement,
      video_duration: Math.round(video.duration || 0),
      video_current_time: Math.round(video.currentTime),
      ...(percent != null && { video_percent: percent }),
    })
  }

  return (
    <video
      {...props}
      onPlay={(e) => send(e.currentTarget, 'video_start')}
      onTimeUpdate={(e) => {
        const video = e.currentTarget
        if (!video.duration) return
        const percent = (video.currentTime / video.duration) * 100
        for (const step of PROGRESS_STEPS) if (percent >= step) send(video, 'video_progress', step)
      }}
      onEnded={(e) => send(e.currentTarget, 'video_complete', 100)}
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}

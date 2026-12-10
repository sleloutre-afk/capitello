import { GetObjectCommand, HeadObjectCommand, S3Client, S3ServiceException } from '@aws-sdk/client-s3'
import type { NextRequest } from 'next/server'
import { ERIC_MOLINIE_VIDEO_KEY, isEricMolinieOnline } from '@/lib/ericMolinie'

/**
 * Vidéo de la page /ericmolinie, relayée depuis le bucket S3 (objet privé)
 * avec prise en charge des requêtes partielles (`Range`), indispensables
 * pour avancer dans la vidéo. Voir src/lib/ericMolinie.ts.
 */
export const dynamic = 'force-dynamic'

let client: S3Client | undefined
function s3(): S3Client {
  client ??= new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  })
  return client
}

const BASE_HEADERS = {
  'Content-Type': 'video/mp4',
  'Accept-Ranges': 'bytes',
  'Cache-Control': 'public, max-age=86400',
  'X-Robots-Tag': 'noindex, nofollow',
}

type ObjectInfo = { ContentLength?: number; ContentRange?: string; ETag?: string; LastModified?: Date }

function headersFor(object: ObjectInfo): Headers {
  const headers = new Headers(BASE_HEADERS)
  if (object.ContentLength != null) headers.set('Content-Length', String(object.ContentLength))
  if (object.ContentRange) headers.set('Content-Range', object.ContentRange)
  if (object.ETag) headers.set('ETag', object.ETag)
  if (object.LastModified) headers.set('Last-Modified', object.LastModified.toUTCString())
  return headers
}

async function errorResponse(error: unknown): Promise<Response> {
  if (error instanceof S3ServiceException) {
    if (error.$metadata.httpStatusCode === 404) return new Response('Not found', { status: 404 })
    if (error.$metadata.httpStatusCode === 416) {
      // Plage hors du fichier : le navigateur attend la taille totale.
      const { ContentLength } = await s3().send(new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: ERIC_MOLINIE_VIDEO_KEY }))
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${ContentLength}` } })
    }
  }
  if (error instanceof Error && error.name === 'AbortError') return new Response(null, { status: 499 })
  throw error
}

export async function GET(request: NextRequest): Promise<Response> {
  if (!process.env.S3_BUCKET || !isEricMolinieOnline()) return new Response('Not found', { status: 404 })
  const range = request.headers.get('range') || undefined
  try {
    const object = await s3().send(
      new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: ERIC_MOLINIE_VIDEO_KEY, Range: range }),
      // Le navigateur abandonne souvent une requête quand on avance dans la vidéo.
      { abortSignal: request.signal },
    )
    if (!object.Body) return new Response('Not found', { status: 404 })
    return new Response(object.Body.transformToWebStream(), {
      status: object.ContentRange ? 206 : 200,
      headers: headersFor(object),
    })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function HEAD(): Promise<Response> {
  if (!process.env.S3_BUCKET || !isEricMolinieOnline()) return new Response(null, { status: 404 })
  try {
    const object = await s3().send(new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: ERIC_MOLINIE_VIDEO_KEY }))
    return new Response(null, { status: 200, headers: headersFor(object) })
  } catch (error) {
    return errorResponse(error)
  }
}

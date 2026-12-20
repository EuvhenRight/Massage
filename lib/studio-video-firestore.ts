/**
 * Firestore-backed metadata for the "Our Studio" videos shown on the public site.
 * Each service page (depilation, massage) has its own video.
 *
 * Collection: `studioVideo`
 * Documents:  `current`  → depilation page (original doc id, kept for back-compat)
 *             `massage`  → massage page
 *
 * Schema:
 *   {
 *     title:      string;            // human-readable label, used as <video> aria-label
 *     videoUrl:   string;            // public path ("/video/studio.mp4") or absolute URL (Storage)
 *     posterUrl:  string | null;     // optional poster shown before play / while loading
 *     active:     boolean;           // when false the public site shows a fallback
 *     updatedAt:  Timestamp;         // server timestamp on every write
 *   }
 */

import {
	doc,
	getDoc,
	onSnapshot,
	serverTimestamp,
	setDoc,
	Timestamp,
	type Unsubscribe,
} from 'firebase/firestore'
import { db } from './firebase'

export const STUDIO_VIDEO_COLLECTION = 'studioVideo'

export type StudioVideoKey = 'depilation' | 'massage'

export const STUDIO_VIDEO_KEYS: readonly StudioVideoKey[] = ['depilation', 'massage']

const STUDIO_VIDEO_DOC_IDS: Record<StudioVideoKey, string> = {
	depilation: 'current',
	massage: 'massage',
}

const STUDIO_VIDEO_DEFAULT_URLS: Record<StudioVideoKey, string> = {
	depilation: '/video/studio.mp4',
	massage: '/video/studio_massage.mp4',
}

export const DEFAULT_STUDIO_VIDEO_URL = STUDIO_VIDEO_DEFAULT_URLS.depilation
export const DEFAULT_STUDIO_VIDEO_TITLE = 'Our Studio'

export function getStudioVideoDocId(key: StudioVideoKey = 'depilation'): string {
	return STUDIO_VIDEO_DOC_IDS[key]
}

export function getDefaultStudioVideoUrl(key: StudioVideoKey = 'depilation'): string {
	return STUDIO_VIDEO_DEFAULT_URLS[key]
}

export interface StudioVideoDoc {
	title: string
	videoUrl: string
	posterUrl: string | null
	active: boolean
	updatedAt: Timestamp | null
}

export type StudioVideoInput = {
	title: string
	videoUrl: string
	posterUrl?: string | null
	active: boolean
}

function studioVideoDocRef(key: StudioVideoKey) {
	return doc(db, STUDIO_VIDEO_COLLECTION, getStudioVideoDocId(key))
}

function normalize(data: Record<string, unknown> | undefined): StudioVideoDoc | null {
	if (!data) return null
	const videoUrl = typeof data.videoUrl === 'string' ? data.videoUrl.trim() : ''
	if (!videoUrl) return null
	const title =
		typeof data.title === 'string' && data.title.trim().length > 0
			? data.title.trim()
			: DEFAULT_STUDIO_VIDEO_TITLE
	const posterRaw = typeof data.posterUrl === 'string' ? data.posterUrl.trim() : ''
	return {
		title,
		videoUrl,
		posterUrl: posterRaw.length > 0 ? posterRaw : null,
		active: data.active !== false,
		updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
	}
}

/** One-shot read; returns null when the doc is missing or malformed. */
export async function getStudioVideo(
	key: StudioVideoKey = 'depilation'
): Promise<StudioVideoDoc | null> {
	const snap = await getDoc(studioVideoDocRef(key))
	if (!snap.exists()) return null
	return normalize(snap.data() as Record<string, unknown>)
}

/**
 * Realtime subscription. Use from client components so admin edits propagate
 * to the public page without a redeploy. Returns an unsubscribe fn.
 */
export function subscribeToStudioVideo(
	next: (video: StudioVideoDoc | null) => void,
	onError?: (err: Error) => void,
	key: StudioVideoKey = 'depilation'
): Unsubscribe {
	return onSnapshot(
		studioVideoDocRef(key),
		(snap) => {
			next(snap.exists() ? normalize(snap.data() as Record<string, unknown>) : null)
		},
		(err) => {
			onError?.(err)
		}
	)
}

export async function saveStudioVideo(
	input: StudioVideoInput,
	key: StudioVideoKey = 'depilation'
): Promise<void> {
	const title = input.title.trim() || DEFAULT_STUDIO_VIDEO_TITLE
	const videoUrl = input.videoUrl.trim()
	if (!videoUrl) {
		throw new Error('videoUrl is required')
	}
	const poster = (input.posterUrl ?? '').trim()
	await setDoc(
		studioVideoDocRef(key),
		{
			title,
			videoUrl,
			posterUrl: poster.length > 0 ? poster : null,
			active: Boolean(input.active),
			updatedAt: serverTimestamp(),
		},
		{ merge: true }
	)
}

/** Used by the public component as a hard fallback when Firestore is empty. */
export function getDefaultStudioVideo(key: StudioVideoKey = 'depilation'): StudioVideoDoc {
	return {
		title: DEFAULT_STUDIO_VIDEO_TITLE,
		videoUrl: getDefaultStudioVideoUrl(key),
		posterUrl: null,
		active: true,
		updatedAt: null,
	}
}

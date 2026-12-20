/**
 * Image cards for the massage landing “Услуги / Services” block — order matches
 * the studio menu. Mirrors `depilation-service-section-cards.ts`. Studio photos
 * live in `/images/massage/service-*.jpg`; the one card without a studio photo
 * yet (lymphatic) still uses a licensed Unsplash image (whitelisted in
 * `next.config.js`).
 */
export const MASSAGE_SERVICE_SECTION_IDS = [
	'relaxing',
	'classic',
	'sports',
	'antiCellulite',
	'lymphatic',
	'cupping',
	'honey',
	'guaSha',
	'vacuumRoller',
	'antiCelluliteWraps',
] as const

export type MassageServiceSectionId =
	(typeof MASSAGE_SERVICE_SECTION_IDS)[number]

const unsplash = (id: string) =>
	`https://images.unsplash.com/photo-${id}?w=900&h=900&fit=crop&q=75`

export const MASSAGE_SERVICE_SECTION_IMAGES: Record<
	MassageServiceSectionId,
	string
> = {
	relaxing: '/images/massage/service-relaxing.jpg',
	classic: '/images/massage/service-classic.jpg',
	sports: '/images/massage/service-sports.jpg',
	antiCellulite: '/images/massage/service-anti-cellulite.jpg',
	/** Lymphatic drainage — stock: light leg strokes over a white towel. */
	lymphatic: unsplash('1712638932314-e2b185ca0930'),
	cupping: '/images/massage/service-cupping.jpg',
	honey: '/images/massage/service-honey.jpg',
	guaSha: '/images/massage/service-gua-sha.jpg',
	vacuumRoller: '/images/massage/service-vacuum-roller.jpg',
	antiCelluliteWraps: '/images/massage/service-wraps.jpg',
}

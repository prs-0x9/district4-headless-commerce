/** Maps /collection/[type] slugs to the backend collectionType and page copy. */
export interface CollectionMeta {
  type: string
  eyebrow: string
  title: string
  blurb: string
}

export const COLLECTIONS: Record<string, CollectionMeta> = {
  "back-to-school": {
    type: "BACK_TO_SCHOOL",
    eyebrow: "Seasonal Drop",
    title: "Back to School -  The Late Summer Drop",
    blurb: "Desk-ready gear for the new semester. Notebooks, bottles, sleeves, and carry — printed on demand, shipped direct.",
  },
  "viral-drops": {
    type: "VIRAL_TRENDS",
    eyebrow: "Trending Now",
    title: "Viral Drops - The Moment Series",
    blurb: "Limited pieces built around the internet's current obsession. When the moment passes, so does the drop.",
  },
  essentials: {
    type: "CORE_ESSENTIALS",
    eyebrow: "Always On",
    title: "Essentials - The Core Collection",
    blurb: "The everyday line-up that never rotates out. Mugs, organizers, and carry staples restocked year-round.",
  },
}

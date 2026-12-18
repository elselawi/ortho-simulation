/**
 * Brand constants shared by the Worker (document metadata, sitemap) and the React app.
 *
 * The brand is orthoreels. The logo lives at `site/logo.svg` and is rendered through
 * `BrandMark`; a copy is served from `public/logo.svg` for favicons, manifests and
 * crawler-friendly pages. The accent is a deep indigo (#312E81), with lighter indigo
 * tints used where the deep tone would not have enough contrast on dark surfaces.
 */
export const BRAND = {
  name: 'orthoreels',
  wordmark: 'orthoreels',
  tagline: 'Clinical 3D graphics for orthodontists',
  title: 'orthoreels — Clinical 3D graphics for orthodontists',
  description:
    'A curated library of orthodontic cases and some biomechanics that are useful every day, shown in 3D. Watch, search and study clinical movement frame by frame.',
  studio: 'orthoreels Studio',
  author: 'OrthoSim 3D',
  year: 2026
} as const;

/**
 * Author, clinic and project identity used across the public site, structured
 * data, LLM index and RSS feed.
 *
 * Keep this file as the single source of truth for outbound personal links.
 */
export const AUTHOR = {
  name: 'Dr. Ali A. Saleem',
  fullName: 'Dr. Ali Abdulkarim Saleem',
  role: 'Dentist',
  location: 'Mosul, Iraq',
  credit: 'Made with love by Dr. Ali A. Saleem in Mosul, Iraq.',
  bio: 'Dentist in Mosul, Iraq. A programming and 3D graphics hobbyist. I document clinical movement and build software for the specialty. This is one of my projects.',
  clinic: {
    name: 'Alident Clinic',
    tagline: 'Orthodontics and dental implants in Mosul',
    url: 'https://alidentclinic.com/en'
  },
  instagram: {
    handle: '@alidentclinic',
    url: 'https://www.instagram.com/alidentclinic/'
  },
  github: {
    handle: '@elselawi',
    url: 'https://github.com/elselawi'
  },
  projects: [
    {
      name: 'Apexo',
      tagline: 'Open-source, offline-first dental PMS',
      url: 'https://apexo.app'
    },
    {
      name: 'Shade Master',
      tagline: 'Clinical tooth-shade matching',
      url: 'https://shade.apexo.app/'
    },
    {
      name: 'Cephalometric Analysis',
      tagline: 'Cephalometric analysis on the web',
      url: 'https://cephalometric.apexo.app/'
    },
    {
      name: 'Blog',
      tagline: 'Notes on dentistry, software and building',
      url: 'https://blog.apexo.app/'
    }
  ],
  sameAs: [
    'https://apexo.app',
    'https://shade.apexo.app/',
    'https://cephalometric.apexo.app/',
    'https://blog.apexo.app/',
    'https://www.instagram.com/alidentclinic/',
    'https://github.com/elselawi',
    'https://alidentclinic.com/en'
  ]
} as const;

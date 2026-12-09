/**
 * Verified public content for Mpy Nangkere Bertrand.
 *
 * This module is the reviewed source of truth for the public website. It is
 * used in three ways:
 *   1. as the local fallback when a Firestore collection/document has not been
 *      populated yet (so the site never shows previous-owner or demo content);
 *   2. as the payload for `scripts/seed-mpy-content.ts`, which writes the same
 *      records to Firestore under PLATFORM_CONFIG.id;
 *   3. as the human-readable content base referenced by
 *      DOCS/migration/MPY_CONTENT_VERIFICATION.md.
 *
 * Every factual statement below is traceable to the sources listed in the
 * verification register. Do not add a claim here without a source.
 */

export const MPY_IDENTITY = {
  name: 'Mpy Nangkere Bertrand',
  shortName: 'Mpy Nangkere',
  descriptor: 'Ingénieur · Entrepreneur · Éducation',
  shortDescriptor: 'Ingénieur, entrepreneur et fondateur de M2E École Polytechnique',
  location: '',
  registration: '',
  registrationLabel: '',
  summary:
    "Ingénieur et entrepreneur, Mpy Nangkere Bertrand est fondateur de l'École Polytechnique du Tchad (M2E), qu'il dirige, et enseignant à l'ENSTP.",
  bio: [
    "Mpy Nangkere Bertrand est ingénieur et entrepreneur.",
    "Il a fondé l'École Polytechnique du Tchad (M2E), qu'il dirige, et enseigne à l'École nationale supérieure des travaux publics (ENSTP).",
    "Il est intervenu comme orateur à TEDxMoursal en février 2025.",
    "Il a participé en septembre 2025 à une conférence-débat de l'ENSTP sur l'emploi des jeunes ingénieurs.",
    "M2E Polytechnique conduit la construction du Hope Givers Conference Center à Koubri, au Burkina Faso. La première pierre a été posée le 29 mars 2026.",
  ],
};

export interface LocalFocusArea {
  index: string;
  title: string;
  description: string;
  iconName: string;
}

export const MPY_FOCUS_AREAS: LocalFocusArea[] = [];

export interface LocalExpertise {
  id: string;
  index: string;
  title: string;
  kicker: string;
  description: string;
  reference?: string;
  referenceUrl?: string;
  iconName: string;
  order: number;
  status: 'active';
}

/**
 * Eight practice areas, reimplemented from the Stitch expertise screen and
 * restricted to evidence-supported relationships.
 */
export const MPY_EXPERTISE: LocalExpertise[] = [];

export interface LocalTimelineItem {
  id: string;
  type: 'education' | 'experience' | 'leadership';
  startDate: string;
  endDate: string;
  title: string;
  company: string;
  status: string;
  description: string;
  result: string;
  sourceUrl?: string;
  order: number;
}

export const MPY_TIMELINE: LocalTimelineItem[] = [
  {
    id: 'mpy-experience-enstp-teaching',
    type: 'experience',
    startDate: '2025',
    endDate: '',
    title: 'Intervenant — Conférence-débat sur l’emploi des jeunes ingénieurs',
    company: 'ENSTP / Cercle littéraire des Travaux publics',
    status: 'N’Djaména',
    description:
      "Panéliste aux côtés de Brahim Guihini Dadi sur les défis et solutions face au chômage des jeunes ingénieurs de l'ENSTP.",
    result: '',
    sourceUrl:
      'https://tchadinfos.com/2025/09/14/enstp-une-conference-debat-sur-les-solutions-au-chomage-des-jeunes-ingenieurs',
    order: 11,
  },
  {
    id: 'mpy-leadership-tedx-moursal',
    type: 'leadership',
    startDate: '2025',
    endDate: '2025',
    title: 'Intervenant',
    company: 'TEDxMoursal 2025, N’Djamena',
    status: 'Conférence',
    description:
      "Intervention lors de la première édition de TEDxMoursal, consacrée au thème « Les défis communs », le 21 février 2025.",
    result: '',
    sourceUrl: 'https://ted.com/tedx/events/59608',
    order: 23,
  },
];

export const MPY_SKILLS: string[] = [];

export const MPY_LANGUAGES: string[] = [];

export interface LocalProject {
  id: string;
  title: string;
  categoryId: string;
  description: string;
  objectives: string;
  methodology: string;
  results: string;
  location: string;
  stage: string;
  period: string;
  coverImage: string;
  galleryImages: string[];
  sourceUrl: string;
  status: 'published';
  createdAtIso: string;
  order: number;
}

export const MPY_PROJECTS: LocalProject[] = [
  {
    id: 'mpy-project-hope-givers-conference-center',
    title: 'Hope Givers Conference Center',
    categoryId: 'Infrastructures',
    description:
      "Construction conduite par M2E Polytechnique, entreprise dirigée par Mpy Nangkere, à Koubri, au Burkina Faso. La première pierre a été posée le 29 mars 2026.",
    objectives: '',
    methodology: '',
    results: 'Première pierre posée le 29 mars 2026.',
    location: 'Koubri, Burkina Faso',
    stage: 'Projet documenté',
    period: 'Depuis 2026',
    coverImage: '',
    galleryImages: [],
    sourceUrl:
      'https://burkina24.com/2026/03/29/koubri-le-coach-simon-ouedraogo-pose-la-premiere-pierre-du-hope-givers-conference-center',
    status: 'published',
    createdAtIso: '2026-03-29',
    order: 1,
  },
];

export const MPY_PUBLICATIONS: any[] = [];

export const MPY_BLOG_CATEGORIES = [
  'Ingénierie',
  'Éducation',
  'Entrepreneuriat',
  'Développement africain',
];

/**
 * Editorial drafts. They exist only in the CMS seed (status "Brouillon") and
 * are never rendered publicly until real, approved article content exists.
 */
export const MPY_ARTICLE_DRAFTS = [
  {
    id: 'mpy-draft-engineering-education-africa',
    title: "L'avenir de la formation des ingénieurs en Afrique",
    categoryId: 'Éducation',
    author: 'Mpy Nangkere Bertrand',
    readingTime: '',
    status: 'Brouillon',
    coverImage: '',
    galleryImages: [] as string[],
    createdAtIso: '2026-11-02',
    content:
      "<p><strong>Brouillon éditorial — à compléter et à valider avant publication.</strong></p><p>Piste de réflexion : articulation entre les cursus polytechniques, l'encadrement par l'industrie et les besoins d'infrastructures en Afrique.</p>",
  },
  {
    id: 'mpy-draft-youth-employment-skills',
    title: 'Emploi des jeunes et compétences techniques',
    categoryId: 'Développement africain',
    author: 'Mpy Nangkere Bertrand',
    readingTime: '',
    status: 'Brouillon',
    coverImage: '',
    galleryImages: [] as string[],
    createdAtIso: '2026-11-09',
    content:
      "<p><strong>Brouillon éditorial — à compléter et à valider avant publication.</strong></p><p>Piste de réflexion : aligner les formations professionnelles et polytechniques sur la demande réelle du marché du travail.</p>",
  },
  {
    id: 'mpy-draft-engineering-entrepreneurship-chad',
    title: "Entreprendre dans l'ingénierie au Tchad",
    categoryId: 'Entrepreneuriat',
    author: 'Mpy Nangkere Bertrand',
    readingTime: '',
    status: 'Brouillon',
    coverImage: '',
    galleryImages: [] as string[],
    createdAtIso: '2026-11-16',
    content:
      "<p><strong>Brouillon éditorial — à compléter et à valider avant publication.</strong></p><p>Piste de réflexion : conditions de développement d'entreprises durables dans l'ingénierie et la formation technique.</p>",
  },
  {
    id: 'mpy-draft-professional-institutions',
    title: 'Renforcer les institutions professionnelles',
    categoryId: 'Ingénierie',
    author: 'Mpy Nangkere Bertrand',
    readingTime: '',
    status: 'Brouillon',
    coverImage: '',
    galleryImages: [] as string[],
    createdAtIso: '2026-11-23',
    content:
      "<p><strong>Brouillon éditorial — à compléter et à valider avant publication.</strong></p><p>Piste de réflexion : rôle des ordres professionnels et des organismes de normalisation dans la qualité et la confiance publique.</p>",
  },
];

export const MPY_HOMEPAGE = {
  hero: {
    overtitle: 'PORTFOLIO PROFESSIONNEL',
    title: 'Mpy Nangkere Bertrand',
    subtitle: 'Ingénieur · Entrepreneur',
    description:
      "Portfolio professionnel de Mpy Nangkere Bertrand, ingénieur et entrepreneur, fondateur de l'École Polytechnique du Tchad (M2E).",
    primaryButtonText: 'Découvrir le parcours',
    primaryButtonLink: '/a-propos',
    secondaryButtonText: 'Voir les projets',
    secondaryButtonLink: '/portfolio',
    roles: [
      'Ingénieur',
      'Entrepreneur',
      'Fondateur de M2E',
      'Enseignant à l’ENSTP',
    ],
    image: '',
    expertiseText: 'Parcours, projets\net publications',
    location: '',
    registration: '',
  },
  aboutPreview: {
    overtitle: 'Profil',
    titlePart1: 'Un parcours ',
    titleHighlight: 'à découvrir',
    quote: '',
    text: 'Retrouvez le parcours, les projets et les publications publiés après vérification des informations.',
    image: '',
    buttonText: 'Lire le parcours',
    buttonLink: '/a-propos',
  },
  servicesPreview: {
    overtitle: 'Expertise',
    title: 'Domaines d’expertise',
    buttonText: 'Voir les domaines',
    buttonLink: '/services',
  },
  portfolioPreview: {
    overtitle: 'Projets & références',
    title: 'Des réalisations documentées',
    buttonText: 'Voir tous les projets',
    buttonLink: '/portfolio',
  },
  statistics: [] as Array<{ num: string; label: string }>,
};

export const MPY_ABOUT = {
  headline: 'Ingénieur, entrepreneur et acteur de la formation',
  title: 'Ingénieur · Entrepreneur · Fondateur de M2E · Enseignant à l’ENSTP',
  biography: "Mpy Nangkere Bertrand est ingénieur et entrepreneur. Il a fondé l'École Polytechnique du Tchad (M2E), qu'il dirige, et enseigne à l'École nationale supérieure des travaux publics (ENSTP).",
  description: "Il est intervenu comme orateur à TEDxMoursal en février 2025 et comme panéliste à la conférence-débat de l'ENSTP sur l'emploi des jeunes ingénieurs en septembre 2025. M2E Polytechnique conduit la construction du Hope Givers Conference Center à Koubri, au Burkina Faso, dont la première pierre a été posée le 29 mars 2026.",
  vision: '',
  mission: '',
  signatureText: 'Mpy Nangkere Bertrand',
  signatureImage: '',
  profileImage: '',
  skillsIntroduction: '',
};

export const MPY_CONTACT = {
  title: 'Contact professionnel',
  description:
    'Pour les demandes de consultance, les partenariats institutionnels, les interventions et les collaborations académiques.',
  email: '',
  phone: '',
  address: '',
  addressNote: '',
};

export const MPY_SETTINGS = {
  siteTitle: 'Mpy Nangkere Bertrand',
  seoDescription:
    "Portfolio professionnel de Mpy Nangkere Bertrand, ingénieur, entrepreneur et fondateur de M2E École Polytechnique.",
  logo: '',
  facebook: '',
  linkedin: '',
  twitter: '',
  whatsapp: '',
  googleAnalyticsId: '',
};

export const MPY_SERVICES = MPY_EXPERTISE;

export function findLocalProject(id: string): LocalProject | undefined {
  return MPY_PROJECTS.find((project) => project.id === id);
}

export function localProjectTimestamp(project: { createdAtIso?: string }): number {
  return project.createdAtIso ? Date.parse(project.createdAtIso) : 0;
}

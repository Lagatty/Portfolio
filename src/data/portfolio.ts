export type ProjectFilter =
  | 'Todos'
  | 'VR / Unreal'
  | 'IA & Python'
  | 'Software & Automatización';

export interface ProjectItem {
  id: string;
  title: string;
  categoryLabel: string;
  filterCategory: Exclude<ProjectFilter, 'Todos'>;
  statusLabel: string;
  statusTone: 'published' | 'available' | 'developing';
  description: string;
  technologies: string[];
  imageSrc?: string;
  imageAlt?: string;
  artworkVariant?: 'veldrak' | 'n8n';
  externalUrl?: string;
  ctaLabel: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  summary: string;
  items: string[];
  iconName: 'code' | 'vr' | 'ai' | 'workflow';
}

export const PROFILE = {
  name: 'Francisco Gatica',
  role: 'Estudiante de Ingeniería Informática | Desarrollo de Software, VR / Unreal Engine & IA',
  shortBio:
    'Estudiante de Ingeniería Informática en la PUCV. Desarrollo experiencias interactivas en Realidad Virtual y Unreal Engine (C++), software general e integraciones con Inteligencia Artificial.',
  aboutParagraph:
    'Soy estudiante de Ingeniería Informática en la Pontificia Universidad Católica de Valparaíso (PUCV). Tengo experiencia desarrollando en Unreal Engine con C++ y trabajando en proyectos de Realidad Virtual (VR), llegando a publicar mi propia aplicación a través de Meta Horizon Developer. También he trabajado con Python en el entrenamiento de modelos de Inteligencia Artificial. Actualmente estoy expandiendo mi portafolio hacia el desarrollo de software general y la automatización de flujos con herramientas como n8n e integraciones de IA.',
  milestoneTitle: 'App VR publicada en Meta Horizon Store',
  milestoneDetail:
    'Cuidarium fue diseñada, programada y publicada en producción mediante Meta Horizon Developer.',
  photoSrc: './assets/aistudio/foto2_f3a77741.jpg',
  photoAlt: 'Retrato profesional de Francisco Gatica',
  location: 'Valparaíso, Chile · PUCV',
  email: 'franciscogatica180@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/francisco-gatica-b98401228/',
  metaHorizonUrl:
    'https://www.meta.com/es-mx/experiences/cuidarium/1386608587873642/?srsltid=AY6E960v2uuuRWr4FDm9qQErTtP2B5hIctLCHeqmYI4hvGicbLma9Rat',
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'languages',
    category: 'Lenguajes',
    summary: 'Base sólida para programación de sistemas, lógica orientada a objetos, scripting y datos.',
    items: ['C++', 'Python', 'Java', 'SQL'],
    iconName: 'code',
  },
  {
    id: 'vr-unreal',
    category: 'VR & Desarrollo Interactivo',
    summary: 'Construcción de experiencias inmersivas, mecánicas en tiempo real e interfaces espaciales.',
    items: [
      'Unreal Engine (C++ & Blueprints)',
      'Realidad Virtual (VR)',
      'Meta Horizon Developer',
    ],
    iconName: 'vr',
  },
  {
    id: 'ai',
    category: 'Inteligencia Artificial',
    summary:
      'Experimentación y entrenamiento de modelos en entornos de laboratorio, académicos y pruebas controladas (sin aplicación en entornos productivos reales aún).',
    items: [
      'Entrenamiento de modelos de IA / Machine Learning en laboratorio y testing (Python)',
    ],
    iconName: 'ai',
  },
  {
    id: 'automation',
    category: 'Automatización & Herramientas',
    summary: 'Control de versiones, integración entre servicios y flujos automatizados con IA.',
    items: [
      'Git / GitHub',
      'n8n (automatización e integraciones IA)',
      'APIs REST',
    ],
    iconName: 'workflow',
  },
];

export const PROJECT_FILTERS: ProjectFilter[] = [
  'Todos',
  'VR / Unreal',
  'IA & Python',
  'Software & Automatización',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'cuidarium',
    title: 'Cuidarium',
    categoryLabel: 'VR / Unreal',
    filterCategory: 'VR / Unreal',
    statusLabel: 'Publicada en Meta Horizon',
    statusTone: 'published',
    description:
      'Experiencia táctil sci-fi de incubación y cuidado de criaturas diseñada desde cero para Realidad Virtual. Desarrollé interfaces diegéticas dentro de una pantalla física visible en el escenario para seleccionar criaturas, mejoras de incubación y compra de insumos, además de la IA del animal para deambular, alimentarse y crecer.',
    technologies: [
      'Unreal Engine',
      'C++',
      'Realidad Virtual',
      'Interfaces Diegéticas',
      'Meta Horizon',
    ],
    imageSrc: './assets/aistudio/image_ee6e2c9a.png',
    imageAlt: 'Captura del laboratorio futurista y hábitats de Cuidarium en Realidad Virtual',
    externalUrl:
      'https://www.meta.com/es-mx/experiences/cuidarium/1386608587873642/?srsltid=AY6E960v2uuuRWr4FDm9qQErTtP2B5hIctLCHeqmYI4hvGicbLma9Rat',
    ctaLabel: 'Ver en Meta Horizon',
  },
  {
    id: 'veldrak-demo',
    title: 'Veldrak: Dark Revenant (Demo)',
    categoryLabel: 'Steam PC / Unreal',
    filterCategory: 'VR / Unreal',
    statusLabel: 'Demo en Steam',
    statusTone: 'available',
    description:
      'RPG de acción con estética retro en tiempo real centrado en combate mágico y personalización. Crea a tu personaje, domina hechizos dinámicos en multijugador y defiende un asentamiento de una amenaza demoníaca en evolución.',
    technologies: ['Unreal Engine', 'Combate Mágico', 'Multijugador', 'Steam PC'],
    imageSrc: './assets/aistudio/image_30f2d1fc.png',
    imageAlt: 'Portada de Veldrak: Dark Revenant Demo en Steam',
    externalUrl:
      'https://store.steampowered.com/app/4592380/Veldrak_Dark_Revenant_Demo/?l=spanish',
    ctaLabel: 'Ver Demo en Steam',
  },
  {
    id: 'n8n-automatizacion',
    title: 'Próximamente: Integraciones con n8n y desarrollo general',
    categoryLabel: 'Software & Automatización',
    filterCategory: 'Software & Automatización',
    statusLabel: 'En desarrollo',
    statusTone: 'developing',
    description:
      'Flujos automatizados con n8n conectados a modelos de IA, consumo de APIs REST y nuevos proyectos de software enfocados en productividad y automatización.',
    technologies: ['n8n', 'APIs REST', 'Integraciones IA', 'Software General'],
    artworkVariant: 'n8n',
    ctaLabel: 'Consultar detalles',
  },
];

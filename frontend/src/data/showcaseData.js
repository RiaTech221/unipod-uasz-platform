export const ARTICLE_SECTIONS = [
  { key: 'abstractText', label: 'Résumé' },
  { key: 'introductionText', label: '1. Introduction & Contexte' },
  { key: 'methodsText', label: '2. Matériel et méthodes' },
  { key: 'resultsText', label: '3. Résultats' },
  { key: 'discussionText', label: '4. Discussion' },
  { key: 'conclusionText', label: '5. Conclusion' },
  { key: 'referencesText', label: '6. Références' },
];

export const NAV_TABS = [
  { id: 'home', label: 'Accueil' },
  { id: 'projets', label: 'Projets' },
  { id: 'cahier', label: 'Cahier technique' },
  { id: 'galerie', label: 'Galerie' },
];

export const TAB_HEROES = {
  projets: {
    title: ['Nos', 'deux', 'prototypes.'],
    subtitle:
      'Smart MED BOX (santé & embarqué) et Smart AGRO Station (arrosage autonome) conçus et modélisés sous Fusion 360.',
    ctaLabel: 'Explorer les prototypes',
    ctaHref: '#projets',
    glassEyebrow: 'PROTOTYPES 2026',
    glassTitle: 'P1 & P2 · UniPod',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'image',
    mediaSrc: '/photos/hero-1.jpg',
  },
  cahier: {
    title: ['Cotes', 'réelles', '&', 'Exercices.'],
    subtitle:
      'Plans de fabrication Fusion 360, cotes en millimètres, livrables attendus et supports officiels PDF consultables en ligne.',
    ctaLabel: 'Ouvrir le cahier technique',
    ctaHref: '#fiches',
    glassEyebrow: 'MODULE CAO',
    glassTitle: 'Fusion 360 & PDF',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'image',
    mediaSrc: '/photos/hero-3.jpg',
  },
  galerie: {
    title: ['La', 'formation', 'en', 'atelier.'],
    subtitle:
      'Immersion en photos et vidéos au cœur de l’atelier UniPod UASZ : séances CAO, découpe laser et tests électroniques.',
    ctaLabel: 'Voir les photos & vidéos',
    ctaHref: '#galerie',
    glassEyebrow: 'GALERIE MÉDIA',
    glassTitle: '34 Photos · 7 Vidéos',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'video',
    mediaSrc: '/photos/video-5.mp4',
  },
};

export const HERO_SLIDES = [
  {
    title: ['UniPod', 'UASZ', 'en', 'action.'],
    subtitle:
      'Modélisation 3D Fusion 360, découpe laser et prototypage électronique au cœur de notre atelier.',
    ctaLabel: 'Découvrir les projets',
    ctaHref: '#projets',
    glassEyebrow: 'ATELIER UNIPOD',
    glassTitle: 'Prototypage & Greentech',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'image',
    mediaSrc: '/photos/atelier-18.jpg',
    objectPosition: 'object-[center_22%]',
  },
  {
    title: ['Smart', 'MED', 'BOX.'],
    subtitle:
      'Boîtier électronique de rappel de médicaments : ESP32, RTC DS3231, écran LCD et 4 compartiments modélisés sous Fusion 360.',
    ctaLabel: 'Explorer Smart MED BOX',
    ctaHref: '#projets',
    glassEyebrow: 'MODÉLISATION 3D',
    glassTitle: '240 × 180 × 90 mm',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'image',
    mediaSrc: '/photos/hero-1.jpg',
  },
  {
    title: ['Smart', 'AGRO', 'Station.'],
    subtitle:
      'Station d’arrosage automatique avec support en L, bac de culture découpe laser 5 mm, pompe 12 V et boîtier étanche.',
    ctaLabel: 'Explorer Smart AGRO',
    ctaHref: '#projets',
    glassEyebrow: 'CONCEPTION CAO',
    glassTitle: '500 × 350 mm · Laser',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'video',
    mediaSrc: '/photos/video-5.mp4',
  },
  {
    title: ['De', 'la', 'mesure', 'au', 'prototype.'],
    subtitle:
      'Suivi quotidien des équipes, feuilles d’appel numériques et publication d’articles scientifiques exportables en PDF.',
    ctaLabel: 'Voir le cahier technique',
    ctaHref: '#fiches',
    glassEyebrow: 'PUBLICATION',
    glassTitle: 'Articles & Export PDF',
    accent: 'from-[#16426B]/80 via-[#18517A]/35 to-transparent',
    mediaType: 'image',
    mediaSrc: '/photos/hero-3.jpg',
  },
];

export const PROJECT_SPECS = {
  P1: {
    code: 'P1',
    num: '01',
    category: 'SANTÉ · EMBARQUÉ',
    badge: 'Boîtier médical',
    name: 'Smart MED BOX',
    photo: '/photos/p1.jpg',
    pdf: {
      url: '/docs/Smart_MED_BOX_CAO_Fusion360.pdf',
      fileName: 'Smart_MED_BOX_CAO_Fusion360.pdf',
      title: 'Cahier CAO — Smart MED BOX',
      pages: '20 pages',
      meta: 'Module 1 · Modélisation paramétrique 3D (5 h)',
    },
    tags: ['ESP32', 'RTC DS3231', 'Écran LCD', 'LED + Buzzer', '4 Compartiments'],
    architecture: [
      { num: '01', title: 'Temps · RTC DS3231', detail: 'Déclenche les rappels aux horaires prévus.' },
      { num: '02', title: 'Alerte · LED + Buzzer', detail: 'Signal visuel (Ø5 mm) et sonore au moment de la prise.' },
      { num: '03', title: 'Affichage · Écran LCD', detail: 'Affiche l’heure et les consignes (fenêtre 72 × 25 mm).' },
      { num: '04', title: 'Acquittement · Bouton', detail: 'Bouton poussoir Ø16 mm enregistré par l’ESP32.' },
    ],
    highlights: [
      { label: 'Boîtier principal', value: '240 × 180 × 90 mm (parois 3 mm, cloison centrale)' },
      { label: 'Zone médicaments (avant)', value: '4 cases : Matin · Midi · Soir · Nuit (53,25 mm / case)' },
      { label: 'Couvercle électronique', value: '233,2 × 92,7 × 3 mm — LCD 72×25, LED Ø5, Bouton Ø16' },
      { label: 'Couvercle compartiments', value: '233,2 × 79,7 × 3 mm — languette 20 × 6,4 mm' },
    ],
    exercises: [
      {
        code: 'EX1',
        title: 'Mesurer les composants réels',
        detail: 'Relevé au pied à coulisse (ESP32, RTC, LCD, LED, buzzer, bouton, alimentation).',
        deliverable: 'Fiche de mesures complétée + volumes simplifiés',
      },
      {
        code: 'EX2',
        title: 'Créer les volumes simples',
        detail: 'Esquisse L × l ou Ø, extrusion à hauteur H et nommage clair des composants.',
        deliverable: 'Fichiers 3D nommés (ESP32_simplifié, Ecran_LCD, Buzzer)',
      },
      {
        code: 'EX3',
        title: 'Positionner dans les 2 zones',
        detail: 'Séparation stricte : 4 compartiments à l’avant, électronique protégée à l’arrière.',
        deliverable: 'Plan d’implantation + boîtier 3D extrudé sans chevauchement',
      },
      {
        code: 'EX4 & 5',
        title: 'Couvercles & validation finale',
        detail: 'Couvercle arrière (LCD, LED, bouton) + couvercle avant (Matin/Midi/Soir/Nuit).',
        deliverable: 'Fichier Fusion 360 complet + vue de dessus annotée',
      },
    ],
    controls: [
      'Médicaments totalement isolés de la zone électronique',
      'Aucun chevauchement entre composants et parois',
      'Port USB, alimentation et commandes accessibles',
      'Jeu de câblage prévu vers le couvercle arrière',
    ],
  },
  P2: {
    code: 'P2',
    num: '02',
    category: 'AGRITECH · ARROSAGE',
    badge: 'Station autonome',
    name: 'Smart AGRO Station',
    photo: '/photos/p2.jpg',
    pdf: {
      url: '/docs/Smart_AGRO_Station_CAO_Fusion360.pdf',
      fileName: 'Smart_AGRO_Station_CAO_Fusion360.pdf',
      title: 'Cahier CAO — Smart AGRO Station',
      pages: '25 pages',
      meta: 'Module 1 · CAO Fusion 360 & Découpe laser',
    },
    tags: ['ESP32 + Relais', 'Pompe 12V', 'Bac Laser 5mm', 'Capteur Sol', 'Support en L'],
    architecture: [
      { num: '01', title: 'Culture · Bac & Capteur', detail: 'Bac rectangulaire 4 plants + sonde d’humidité du sol.' },
      { num: '02', title: 'Électronique · Boîtier', detail: 'Boîtier fermé démontable (ESP32, relais, alim 12 V – 5 A).' },
      { num: '03', title: 'Arrosage · Circuit eau', detail: 'Bouteille recyclée → pompe 12 V → tuyau perforé 4 points.' },
      { num: '04', title: 'Structure · Support en L', detail: 'Base + panneau vertical reliés par 3 équerres et 4 pieds.' },
    ],
    highlights: [
      { label: 'Support en L (bois)', value: 'Base & panneau contreplaqué 500 × 350 × 10 mm + 3 équerres' },
      { label: 'Bac de culture (laser)', value: 'Contreplaqué 5 mm, 4 pattes extérieures (trous Ø5,5 mm)' },
      { label: 'Boîtier électronique', value: '190 × 130 mm — LCD 84×28, LED Ø8, Buzzer Ø16, Bouton Ø12' },
      { label: 'Équerres & Pieds', value: 'Équerre 50 × 47 × 30 mm (ép. 3) · Pieds Ø24 × 8 mm' },
    ],
    exercises: [
      {
        code: 'EX2',
        title: 'Implantation & chemins',
        detail: 'Plan de dessus à l’échelle séparant strictement les circuits eau et électricité.',
        deliverable: 'Fichier Fusion 360 + captures dessus et isométrique',
      },
      {
        code: 'EX3',
        title: 'Support en L & Bac laser',
        detail: 'Modélisation base, panneau vertical, 3 équerres, 4 pieds et bac découpe laser 5 mm.',
        deliverable: 'Planche_base, panneau, équerres et bac à encoches',
      },
      {
        code: 'EX4',
        title: 'Boîtier & couvercle',
        detail: 'Corps avec colonnettes ESP32/relais, façade de commande et 4 presse-étoupes.',
        deliverable: 'Boîtier étanche assemblé et fixé sur le panneau',
      },
      {
        code: 'EX5',
        title: 'Fixations & Assemblage',
        detail: 'Support de pompe, clip tuyau, guide capteur imprimables + contrôle final.',
        deliverable: '3 pièces imprimables + assemblage complet + 3 vues',
      },
    ],
    controls: [
      'Planche de base et panneau vertical solidaires à 90°',
      'Chemins d’eau tenus à l’écart de l’alimentation 12 V',
      'Pompe, réservoir et port USB facilement accessibles',
      'Tuyaux sans pli ni pincement, fils guidés par clips',
    ],
  },
};

export const TESTIMONIALS = [
  {
    quote:
      "Ce suivi digital transforme notre façon de travailler en atelier : chaque mesure, chaque séance Fusion 360 et chaque blocage sont tracés en temps réel jusqu’à la restitution scientifique finale.",
    name: 'Équipe Smart MED BOX',
    role: 'Groupe P1 · Boîtier médical',
    initials: 'P1',
  },
  {
    quote:
      "De la découpe laser du bac de culture au câblage étanche du boîtier électronique, travailler en équipe structurée nous a permis de passer rapidement du plan 3D au prototype fonctionnel.",
    name: 'Équipe Smart AGRO Station',
    role: 'Groupe P2 · Arrosage autonome',
    initials: 'P2',
  },
];

export const ALL_GALLERY_PHOTOS = [
  ...Array.from({ length: 8 }, (_, i) => `/photos/gallery-${i + 1}.jpg`),
  ...Array.from({ length: 26 }, (_, i) => `/photos/atelier-${i + 1}.jpg`),
];

export const GALLERY_VIDEOS = Array.from({ length: 7 }, (_, i) => ({
  src: `/photos/video-${i + 1}.mp4`,
  label: `Atelier UniPod — Vidéo ${i + 1}`,
}));

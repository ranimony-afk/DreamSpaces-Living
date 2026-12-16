export const photos = {
  hero: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=88',
  portico:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85',
  pergola:
    'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1000&q=85',
  garden:
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1000&q=85',
  interior:
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85',
  courtyard:
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85',
  arch: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=85',
  tropical:
    'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1000&q=85',
  detail:
    'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=1000&q=85',
};
export const categories = [
  { name: 'Portico', label: 'A gracious welcome', image: photos.portico, path: '/portico' },
  { name: 'Pergola', label: 'Room to live outside', image: photos.pergola, path: '/pergola' },
  { name: 'Garden', label: 'A little more green', image: photos.garden, path: '/garden' },
  {
    name: 'Interiors',
    label: 'Spaces that feel like you',
    image: photos.interior,
    path: '/interiors',
  },
];
export const galleryItems = [
  {
    title: 'A softer kind of arrival',
    category: 'Portico',
    style: 'Indian traditional',
    space: 'Entrance',
    image: photos.portico,
    caption: 'A shaded threshold with a warm, welcoming palette.',
    tip: 'Layer a pair of planters beside the doorway to soften the transition from outside to in.',
  },
  {
    title: 'The everyday outdoor room',
    category: 'Pergola',
    style: 'Modern',
    space: 'Patio',
    image: photos.pergola,
    caption: 'An open-air living room made for long afternoons.',
    tip: 'Let climbing greens and filtered light do the decorating.',
  },
  {
    title: 'A garden that gives back',
    category: 'Garden',
    style: 'Tropical',
    space: 'Garden',
    image: photos.garden,
    caption: 'Texture, shade and a slower pace in one small garden.',
    tip: 'Repeat three foliage shapes for a garden that feels calm rather than cluttered.',
  },
  {
    title: 'Quietly collected',
    category: 'Interiors',
    style: 'Mediterranean',
    space: 'Living room',
    image: photos.interior,
    caption: 'Natural textures and considered pieces make a room feel lived in.',
    tip: 'Mix tactile linen and timber with one sculptural statement piece.',
  },
  {
    title: 'An arch into the garden',
    category: 'Portico',
    style: 'Colonial',
    space: 'Entrance',
    image: photos.arch,
    caption: 'Classic architecture meets leafy, informal planting.',
    tip: 'Use a restrained paint colour so the greenery remains the star.',
  },
  {
    title: 'A little green, everywhere',
    category: 'Garden',
    style: 'Tropical',
    space: 'Balcony',
    image: photos.tropical,
    caption: 'Bring the garden to a sunny corner, whatever its size.',
    tip: 'Choose a few plants with different leaf shapes for instant depth.',
  },
  {
    title: 'A room made to linger',
    category: 'Interiors',
    style: 'Modern',
    space: 'Living room',
    image: photos.detail,
    caption: 'Simple forms, natural light and a thoughtful edit.',
    tip: 'Leave breathing room around the pieces you love.',
  },
  {
    title: 'The courtyard pause',
    category: 'Pergola',
    style: 'Indian traditional',
    space: 'Courtyard',
    image: photos.courtyard,
    caption: 'A small retreat at the heart of the home.',
    tip: 'A single tree or oversized pot can anchor a courtyard beautifully.',
  },
];
export const reels = [
  {
    title: 'A softer kind of arrival',
    image: photos.portico,
    video: '',
    alt: 'Portico inspiration video placeholder',
  },
  {
    title: 'The everyday outdoor room',
    image: photos.pergola,
    video: '',
    alt: 'Pergola inspiration video placeholder',
  },
  {
    title: 'A garden that gives back',
    image: photos.garden,
    video: '',
    alt: 'Garden inspiration video placeholder',
  },
  {
    title: 'A room made to linger',
    image: photos.interior,
    video: '',
    alt: 'Interior styling video placeholder',
  },
];
export const products = [
  {
    title: 'Handwoven outdoor lounge chair',
    image: photos.pergola,
    category: 'Pergola',
    country: 'IN',
    store: 'Urban Ladder',
    affiliateUrl: 'https://www.urbanladder.com/',
    trackingId: {
      site: 'dsl-site',
      facebook: 'dsl-facebook',
      instagram: 'dsl-instagram',
      pinterest: 'dsl-pinterest',
    },
    note: 'Easygoing texture for a sheltered patio.',
    tags: ['outdoor', 'seating'],
  },
  {
    title: 'Terracotta planter set',
    image: photos.garden,
    category: 'Garden',
    country: 'IN',
    store: 'Amazon India',
    affiliateUrl: 'https://www.amazon.in/',
    trackingId: {
      site: 'dsl-site',
      facebook: 'dsl-facebook',
      instagram: 'dsl-instagram',
      pinterest: 'dsl-pinterest',
    },
    note: 'A warm, timeless home for leafy greens.',
    tags: ['planter', 'garden'],
  },
  {
    title: 'Natural linen cushion cover',
    image: photos.interior,
    category: 'Interiors',
    country: 'INTL',
    store: 'West Elm',
    affiliateUrl: 'https://www.westelm.com/',
    trackingId: {
      site: 'dsl-site',
      facebook: 'dsl-facebook',
      instagram: 'dsl-instagram',
      pinterest: 'dsl-pinterest',
    },
    note: 'An easy layer of relaxed, tactile comfort.',
    tags: ['textile', 'styling'],
  },
  {
    title: 'Outdoor string lights',
    image: photos.courtyard,
    category: 'Pergola',
    country: 'INTL',
    store: 'IKEA',
    affiliateUrl: 'https://www.ikea.com/',
    trackingId: {
      site: 'dsl-site',
      facebook: 'dsl-facebook',
      instagram: 'dsl-instagram',
      pinterest: 'dsl-pinterest',
    },
    note: 'Soft evening light for dinners under the sky.',
    tags: ['lighting', 'outdoor'],
  },
];
export const articles = [
  {
    title: '5 portico styles for every budget',
    category: 'Portico',
    time: '6 min read',
    image: photos.portico,
    excerpt:
      'From a simple shaded step to a full architectural statement, find an entrance that feels right for your home.',
  },
  {
    title: 'Pergola 101: wood vs steel vs aluminium',
    category: 'Pergola',
    time: '8 min read',
    image: photos.pergola,
    excerpt:
      'A practical guide to choosing the right frame, finish and feeling for your outdoor room.',
  },
  {
    title: 'Blending Indian and modern styles',
    category: 'Interiors',
    time: '5 min read',
    image: photos.interior,
    excerpt: 'Pair heritage details with a lighter, more contemporary way of living.',
  },
];

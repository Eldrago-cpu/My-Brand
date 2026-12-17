export type CategoryId =
  | 'commercials'
  | 'fashion'
  | 'storytelling'
  | 'ugc'
  | 'social';

export type ProjectLayout = 'f' | 'w' | 's' | 't' | 'h';

export interface Project {
  id: string;
  title: string;
  category: CategoryId;
  type: 'video' | 'image';
  description: string;
  video?: string;
  poster?: string;
  thumbnail?: string;
  aspect: string;
  year?: string;
  role: string[];
  tools: string[];
  concept?: string;
  direction?: string;
  process?: string[];
  gallery?: string[];
  featured: boolean;
  layout?: ProjectLayout;
}

export interface CategoryDefinition {
  id: CategoryId;
  number: string;
  title: string;
  shortLabel: string;
  text: string;
  disciplines: string[];
}

export interface PortfolioImage {
  src: string;
  alt: string;
  category: string;
  aspect?: string;
}

export interface ProcessStage {
  number: string;
  title: string;
  description: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
}

export interface ContactConfig {
  email: string;
  links: Array<{
    label: string;
    url: string;
    handle: string;
  }>;
}

export const SITE = {
  brand: 'TheAIpro',
  roleLine: 'AI Creative Director, AI Filmmaker and Digital Content Producer',
  heroVideo: 'assets/videos/hero.mp4',
  heroPoster: 'assets/posters/hero.jpg',
} as const;

export const CONTACT: ContactConfig = {
  email: 'dbsuagain@gmail.com',
  links: [
    {
      label: 'Instagram',
      url: 'https://www.instagram.com/theaipro_',
      handle: '@theaipro_',
    },
    {
      label: 'TikTok',
      url: 'https://www.tiktok.com/@theaipro_',
      handle: '@theaipro_',
    },
  ],
};

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'commercials',
    number: '01',
    title: 'AI Commercials & Brand Advertising',
    shortLabel: 'Commercials',
    text: 'An advertising idea developed through visual development, video production and final delivery.',
    disciplines: ['Campaigns', 'Product films', 'Surreal concepts', 'Social ads'],
  },
  {
    id: 'fashion',
    number: '02',
    title: 'AI Fashion Films & Luxury Campaigns',
    shortLabel: 'Fashion Films',
    text: 'Editorials, virtual runway and product-focused films with attention to camera movement, lens aesthetics, lighting, model consistency and garment preservation.',
    disciplines: ['Editorials', 'Runway', 'Garment focus', 'Fashion cinematography'],
  },
  {
    id: 'storytelling',
    number: '03',
    title: 'AI Cinematic Storytelling & Filmmaking',
    shortLabel: 'Cinematic Storytelling',
    text: 'Multi-scene narratives with story development, screenwriting, scene planning, acting direction and visual continuity.',
    disciplines: ['Short films', 'Character-driven', 'Dialogue scenes', 'Cinematic edit'],
  },
  {
    id: 'ugc',
    number: '04',
    title: 'AI UGC & Virtual Influencers',
    shortLabel: 'UGC & Virtual Influencers',
    text: 'Consistent AI identities with natural expression, realistic dialogue, voice direction and product integration.',
    disciplines: ['Talking-head', 'Product demos', 'Lifestyle', 'Virtual personalities'],
  },
  {
    id: 'social',
    number: '05',
    title: 'AI Social Media Content',
    shortLabel: 'Social Media',
    text: 'Short-form vertical videos, Reels, TikTok content and story-based campaign creatives.',
    disciplines: ['Reels', 'TikTok', 'Vertical', 'Ad creatives'],
  },
];

/* =====================================================================
   PROJECTS — Single source of truth.
   Leave optional fields (concept, direction, role, tools, process, gallery)
   empty until real project details are provided; empty sections auto-hide.
   ===================================================================== */
export const PROJECTS: Project[] = [
  // Featured Storytelling & New Brand Commercials
  {
    id: 'my-movie-3',
    title: 'My Movie 3',
    category: 'storytelling',
    type: 'video',
    aspect: '16/9',
    layout: 'f',
    description:
      'Cinematic night scene with multiple characters, built as a multi-shot AI sequence.',
    thumbnail: 'assets/posters/my-movie-3.jpg',
    poster: 'assets/posters/my-movie-3.jpg',
    video: 'assets/videos/my-movie-3.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: true,
  },
  {
    id: 'theaipro-street-commercial',
    title: 'TheAIpro — Street Commercial',
    category: 'commercials',
    type: 'video',
    aspect: '16/9',
    layout: 'f',
    description:
      'Cinematic street-level brand commercial filmed in warm Lagos daylight.',
    thumbnail: 'assets/posters/ad-shot-dec-8.jpg',
    poster: 'assets/posters/ad-shot-dec-8.jpg',
    video: 'assets/videos/ad-shot-dec-8.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: true,
  },
  {
    id: 'behind-the-lens',
    title: 'Behind the Lens',
    category: 'storytelling',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description:
      'Vertical AI production reel pairing cinema camera craft with generative night scenes.',
    thumbnail: 'assets/posters/1212.jpg',
    poster: 'assets/posters/1212.jpg',
    video: 'assets/videos/1212.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'luxury-fragrance-spot',
    title: 'Luxury Fragrance Spot',
    category: 'commercials',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description:
      'Vertical luxury perfume commercial with moody studio lighting and editorial product focus.',
    thumbnail: 'assets/posters/adddddd.jpg',
    poster: 'assets/posters/adddddd.jpg',
    video: 'assets/videos/adddddd.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'digital-identity-showcase',
    title: 'Digital Identity Showcase',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description:
      'Vertical showcase of consistent AI character identities displayed across gallery portraits.',
    thumbnail: 'assets/posters/fuull.jpg',
    poster: 'assets/posters/fuull.jpg',
    video: 'assets/videos/fuull.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'movie-unfinished',
    title: 'Movie [Unfinished]',
    category: 'storytelling',
    type: 'video',
    aspect: '16/9',
    layout: 'h',
    description:
      'Dialogue-driven AI short film scene with character acting and warm interior cinematography.',
    thumbnail: 'assets/posters/movie-unfinished.jpg',
    poster: 'assets/posters/movie-unfinished.jpg',
    video: 'assets/videos/movie-unfinished.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 2 (4+4+4): Fashion Trio
  {
    id: 'high-fashion',
    title: 'High Fashion Runway',
    category: 'fashion',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Runway presentation with a consistent model and garment.',
    thumbnail: 'assets/posters/high-fashion.jpg',
    poster: 'assets/posters/high-fashion.jpg',
    video: 'assets/videos/high-fashion.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'eediot-wrld-final',
    title: 'EEDIOT WRLD',
    category: 'fashion',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Product-focused fashion film featuring a graphic hoodie.',
    thumbnail: 'assets/posters/eediot-wrld-final.jpg',
    poster: 'assets/posters/eediot-wrld-final.jpg',
    video: 'assets/videos/eediot-wrld-final.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'hadez-1',
    title: 'Hadez',
    category: 'fashion',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Graphic tee presented in a short model-led product film.',
    thumbnail: 'assets/posters/hadez-1.jpg',
    poster: 'assets/posters/hadez-1.jpg',
    video: 'assets/videos/hadez-1.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 3 (6+6): Storytelling Widescreen Duo
  {
    id: 'my-cartoon',
    title: 'My Cartoon',
    category: 'storytelling',
    type: 'video',
    aspect: '16/9',
    layout: 'h',
    description: 'Animated cinematic short with character-led storytelling.',
    thumbnail: 'assets/posters/my-cartoon.jpg',
    poster: 'assets/posters/my-cartoon.jpg',
    video: 'assets/videos/my-cartoon.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'night-beach-sequence',
    title: 'Night Beach Sequence',
    category: 'storytelling',
    type: 'video',
    aspect: '16/9',
    layout: 'h',
    description: 'Character-driven night exterior sequence with continuity lighting.',
    thumbnail: 'assets/posters/video-255524.jpg',
    poster: 'assets/posters/video-255524.jpg',
    video: 'assets/videos/video-255524.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 4 (4+4+4): Commercials Vertical Trio
  {
    id: 'akolisa-crane-limited',
    title: 'Akolisa Crane Limited',
    category: 'commercials',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Presenter-led vertical brand video with on-screen messaging.',
    thumbnail: 'assets/posters/akolisa-crane-limited.jpg',
    poster: 'assets/posters/akolisa-crane-limited.jpg',
    video: 'assets/videos/akolisa-crane-limited.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'e-commerce-ads',
    title: 'E-commerce Ads',
    category: 'commercials',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Studio presenter-led vertical commercial built for e-commerce campaigns.',
    thumbnail: 'assets/posters/e-commerce-ads.jpg',
    poster: 'assets/posters/e-commerce-ads.jpg',
    video: 'assets/videos/e-commerce-ads.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'ursa-major-ugc-ad',
    title: 'Ursa Major UGC Ad',
    category: 'commercials',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Product-focused skincare commercial combining product visuals with UGC pacing.',
    thumbnail: 'assets/posters/ursa-major-ugc-ad.jpg',
    poster: 'assets/posters/ursa-major-ugc-ad.jpg',
    video: 'assets/videos/ursa-major-ugc-ad.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 5 (12): Mid-Grid Featured Animated Film
  {
    id: 'imaginary-ones-new',
    title: 'Imaginary Ones',
    category: 'storytelling',
    type: 'video',
    aspect: '16/9',
    layout: 'f',
    description: 'Stylised 3D animated short film exploring creative imagination.',
    thumbnail: 'assets/posters/imaginary-ones-new.jpg',
    poster: 'assets/posters/imaginary-ones-new.jpg',
    video: 'assets/videos/imaginary-ones-new.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: true,
  },
  // Row 6 (4+4+4): UGC Studio Presenter Trio
  {
    id: 'book-ads-video',
    title: 'Book Ad',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Presenter-led book advertisement in a warm studio setting.',
    thumbnail: 'assets/posters/book-ads-video.jpg',
    poster: 'assets/posters/book-ads-video.jpg',
    video: 'assets/videos/book-ads-video.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'book-ads-2',
    title: 'Book Ad II',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Second presenter-led book advertisement.',
    thumbnail: 'assets/posters/book-ads-2.jpg',
    poster: 'assets/posters/book-ads-2.jpg',
    video: 'assets/videos/book-ads-2.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'my-avatar',
    title: 'My Avatar',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Studio talking-head video featuring a custom AI presenter.',
    thumbnail: 'assets/posters/my-avatar.jpg',
    poster: 'assets/posters/my-avatar.jpg',
    video: 'assets/videos/my-avatar.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 7 (6+6): Brand & Fashion Widescreen Duo
  {
    id: 'healthcare-ai',
    title: 'Healthcare AI',
    category: 'commercials',
    type: 'video',
    aspect: '16/9',
    layout: 'h',
    description: 'Presenter-led brand video set in a studio interview environment.',
    thumbnail: 'assets/posters/healthcare-ai.jpg',
    poster: 'assets/posters/healthcare-ai.jpg',
    video: 'assets/videos/healthcare-ai.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: true,
  },
  {
    id: 'eediot-wrld-sat-rollout',
    title: 'EEDIOT WRLD S.A.T Rollout',
    category: 'fashion',
    type: 'video',
    aspect: '16/10',
    layout: 'h',
    description: 'Studio streetwear rollout film featuring graphic apparel in motion.',
    thumbnail: 'assets/posters/eediot-wrld-sat-rollout.jpg',
    poster: 'assets/posters/eediot-wrld-sat-rollout.jpg',
    video: 'assets/videos/eediot-wrld-sat-rollout.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 8 (4+4+4): Virtual Influencer Character Consistency Trio
  {
    id: 'ai-influencer-video-again',
    title: 'AI Influencer — Studio',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Consistent AI virtual influencer delivered in a clean talking-head format.',
    thumbnail: 'assets/posters/ai-influencer-video-again.jpg',
    poster: 'assets/posters/ai-influencer-video-again.jpg',
    video: 'assets/videos/ai-influencer-video-again.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'elena-car-video',
    title: 'Elena — Car Scene',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Consistent AI character filmed in a natural daylight car setting.',
    thumbnail: 'assets/posters/elena-car-video.jpg',
    poster: 'assets/posters/elena-car-video.jpg',
    video: 'assets/videos/elena-car-video.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'ai-influencer-video',
    title: 'AI Influencer — Portrait',
    category: 'ugc',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Short-form virtual influencer clip with natural facial expression.',
    thumbnail: 'assets/posters/ai-influencer-video.jpg',
    poster: 'assets/posters/ai-influencer-video.jpg',
    video: 'assets/videos/ai-influencer-video.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 9 (4+4+4): Social Media Lifestyle Trio
  {
    id: 'china-travel-vlog',
    title: 'China Travel Vlog',
    category: 'social',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Short-form vertical travel content with bold title treatment.',
    thumbnail: 'assets/posters/china-travel-vlog.jpg',
    poster: 'assets/posters/china-travel-vlog.jpg',
    video: 'assets/videos/china-travel-vlog.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'rich-wellness-vibe',
    title: 'Rich Wellness Vibe',
    category: 'social',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Short-form daylight luxury lifestyle reel.',
    thumbnail: 'assets/posters/rich-wellness-vibe.jpg',
    poster: 'assets/posters/rich-wellness-vibe.jpg',
    video: 'assets/videos/rich-wellness-vibe.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'gym',
    title: 'Gym',
    category: 'social',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Short vertical lifestyle clip.',
    thumbnail: 'assets/posters/gym.jpg',
    poster: 'assets/posters/gym.jpg',
    video: 'assets/videos/gym.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  // Row 10 (4+4+4): Campaign & Creator Reels Trio
  {
    id: 'hadez-2',
    title: 'Hadez II',
    category: 'fashion',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Outdoor model-led streetwear product film.',
    thumbnail: 'assets/posters/hadez-2.jpg',
    poster: 'assets/posters/hadez-2.jpg',
    video: 'assets/videos/hadez-2.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'weight-loss-ad',
    title: 'Weight Loss Ad',
    category: 'commercials',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Vertical direct-response social advertisement with on-screen captions.',
    thumbnail: 'assets/posters/weight-loss-ad.jpg',
    poster: 'assets/posters/weight-loss-ad.jpg',
    video: 'assets/videos/weight-loss-ad.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
  {
    id: 'me',
    title: 'Creator Reel',
    category: 'social',
    type: 'video',
    aspect: '9/16',
    layout: 't',
    description: 'Vertical portrait showcase reel.',
    thumbnail: 'assets/posters/me.jpg',
    poster: 'assets/posters/me.jpg',
    video: 'assets/videos/me.mp4',
    role: [],
    tools: [],
    concept: '',
    direction: '',
    process: [],
    gallery: [],
    featured: false,
  },
];

// Visual Design & Image Creation section renders automatically once real images are added.
export const IMAGES: PortfolioImage[] = [];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: '01',
    title: 'Concept & Strategy',
    description:
      'Understanding the objective, developing the idea, establishing visual direction and planning the story.',
  },
  {
    number: '02',
    title: 'Visual Development',
    description:
      'Characters, environments, storyboards, references, compositions and production assets.',
  },
  {
    number: '03',
    title: 'AI Production',
    description:
      'Image and video generation with attention to consistency, camera movement, lighting and performance.',
  },
  {
    number: '04',
    title: 'Post-Production',
    description:
      'Editing, sequencing, sound design, dialogue refinement, pacing and visual polish.',
  },
  {
    number: '05',
    title: 'Final Delivery',
    description:
      'Finished assets prepared for campaigns, digital platforms, social media and brand communication.',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'AI Commercial & Advertisement Production',
    description: 'Concept to finished spot for brands and products.',
  },
  {
    number: '02',
    title: 'AI Fashion Films & Product Campaigns',
    description: 'Cinematic fashion visuals with model and garment consistency.',
  },
  {
    number: '03',
    title: 'AI Cinematic Storytelling',
    description: 'Scripted, multi-scene films with direction and continuity.',
  },
  {
    number: '04',
    title: 'AI UGC & Virtual Influencer Content',
    description: 'Consistent AI personalities for social and product content.',
  },
  {
    number: '05',
    title: 'AI Character Development & Consistency',
    description: 'Characters and worlds that hold across every scene.',
  },
  {
    number: '06',
    title: 'Creative Direction & Concept Development',
    description: 'Ideas, visual direction and storytelling strategy.',
  },
  {
    number: '07',
    title: 'AI Image Generation & Visual Production',
    description: 'Photorealistic and stylised imagery for campaigns.',
  },
  {
    number: '08',
    title: 'Graphic Design & Visual Communication',
    description: 'Flyers, brand graphics and social designs.',
  },
  {
    number: '09',
    title: 'Social Media Content Strategy',
    description: 'Content planning built around the platform and the story.',
  },
];

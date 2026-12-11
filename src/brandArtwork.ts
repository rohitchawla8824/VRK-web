import type { Language } from './i18n';

const artwork = {
  controlRoom: {
    file: '89445',
    width: 1536,
    height: 1398,
    variants: [480, 768, 1152, 1536],
    sizes: '(max-width: 860px) 90vw, (max-width: 1366px) 42vw, 570px',
    en: {
      alt: 'Illustration of uniformed Virtual Raksha Kavach operators reviewing CCTV monitors in a control room.',
    },
    hi: {
      alt: 'एक चित्र जिसमें Virtual Raksha Kavach की वर्दी पहने लोग निगरानी कक्ष में सीसीटीवी स्क्रीन देख रहे हैं।',
    },
  },
  jodhpur: {
    file: '89438',
    width: 1152,
    height: 1536,
    variants: [360, 576, 864, 1152],
    sizes: '(max-width: 520px) calc(100vw - 36px), (max-width: 760px) 460px, 400px',
    en: {
      alt: 'Concept art of winged cameras bearing the Virtual Raksha Kavach logo over Jodhpur, with Mehrangarh Fort and the Clock Tower below.',
    },
    hi: {
      alt: 'जोधपुर के ऊपर Virtual Raksha Kavach के लोगो वाले काल्पनिक पंखदार कैमरों का चित्र। नीचे मेहरानगढ़ किला और घंटाघर हैं।',
    },
  },
  installation: {
    file: '89462',
    width: 1536,
    height: 864,
    variants: [384, 640, 960, 1280, 1536],
    sizes: '(max-width: 760px) 85vw, (max-width: 1340px) 45vw, 610px',
    en: {
      alt: 'Illustration of a technician in a Virtual Raksha Kavach uniform installing a CCTV camera with Jodhpur in the background.',
    },
    hi: {
      alt: 'Virtual Raksha Kavach की वर्दी में सीसीटीवी कैमरा लगाते एक तकनीशियन का चित्र। पीछे जोधपुर शहर दिख रहा है।',
    },
  },
};

export function artworkFigure(key: keyof typeof artwork) {
  const { file, width, height, variants, sizes, en } = artwork[key];
  const path = `/brand-artwork/${file}`;
  const srcset = variants.map(size => `${path}-${size}.webp ${size}w`).join(', ');
  return `<figure class="brand-artwork reveal" data-artwork="${key}">
    <picture>
      <source type="image/webp" srcset="${srcset}" sizes="${sizes}">
      <img src="${path}.png" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${en.alt}">
    </picture>
  </figure>`;
}

export function applyArtworkLanguage(root: ParentNode, language: Language) {
  for (const [key, image] of Object.entries(artwork)) {
    const figure = root.querySelector(`[data-artwork="${key}"]`);
    figure?.querySelector('img')?.setAttribute('alt', image[language].alt);
  }
}

function buildSrcSet(rawUrl, widths, aspectRatio) {
  return widths
    .map((w) => {
      const h = aspectRatio ? Math.round(w * aspectRatio) : null;
      const params = [
        'auto=format',
        'fit=crop',
        `w=${w}`,
        h ? `h=${h}` : null,
        'q=80',
      ]
        .filter(Boolean)
        .join('&');
      const sep = rawUrl.includes('?') ? '&' : '?';
      return `${rawUrl}${sep}${params} ${w}w`;
    })
    .join(', ');
}

export function buildResponsiveImage(media, { isHero = false } = {}) {
  const desktopWidths = isHero ? [1024, 1440, 1920] : [640, 960, 1280];
  const mobileWidths = [480, 720, 960];

  const desktopBase = media.desktop.rawUrl;
  const mobileBase = media.mobile ? media.mobile.rawUrl : media.desktop.rawUrl;

  const desktopRatio = media.desktop.aspectRatio ?? (isHero ? 9 / 16 : 4 / 3);
  const mobileRatio = media.mobile?.aspectRatio ?? (isHero ? 1.45 : 1.25);

  const sep = desktopBase.includes('?') ? '&' : '?';
  const defaultSrc = `${desktopBase}${sep}auto=format&fit=crop&w=${isHero ? 1440 : 960}&h=${Math.round(
    (isHero ? 1440 : 960) * desktopRatio
  )}&q=80`;

  return {
    defaultSrc,
    desktopSrcSet: buildSrcSet(desktopBase, desktopWidths, desktopRatio),
    mobileSrcSet: buildSrcSet(mobileBase, mobileWidths, mobileRatio),
    fallbackSrc: media.fallbackSrc,
    alt: media.alt,
    credit: media.desktop.photographer,
    creditLink: media.desktop.photographerLink,
    mobileCredit: media.mobile?.photographer,
    mobileCreditLink: media.mobile?.photographerLink,
  };
}

export const UNSPLASH_MEDIA = {
  page1Hero: {
    alt: 'Shaam ki sunehri roshni mein khula metro station platform',
    fallbackSrc: '/images/metro-platform.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/uploads/1413387158190559d80f7/6108b580?ixlib=rb-4.1.0',
      aspectRatio: 9 / 16,
      photographer: 'Charles Forerunner',
      photographerLink: 'https://unsplash.com/@charles_forerunner',
    },
    mobile: {
      rawUrl:
        'https://images.unsplash.com/photo-1769839054893-d036980dc74b?ixlib=rb-4.1.0',
      aspectRatio: 1.5,
      photographer: 'Matthew Jackson',
      photographerLink: 'https://unsplash.com/@levijackson',
    },
  },

  trainWindow: {
    alt: 'Train ki khidki se dikhta hua shaam ka sunehra manzar',
    fallbackSrc: '/images/train-window.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/photo-1677779709844-65f8cd68ddc0?ixlib=rb-4.1.0',
      aspectRatio: 1.25,
      photographer: 'Konstantinos Spiliopoulos',
      photographerLink: 'https://unsplash.com/@konstantinos_spiliopoulos',
    },
    mobile: {
      rawUrl:
        'https://images.unsplash.com/photo-1677779709844-65f8cd68ddc0?ixlib=rb-4.1.0',
      aspectRatio: 1.25,
      photographer: 'Konstantinos Spiliopoulos',
      photographerLink: 'https://unsplash.com/@konstantinos_spiliopoulos',
    },
  },

  railwayBokeh: {
    alt: 'Shaam ke railway platform par chamakti halki sunehri roshni',
    fallbackSrc: '/images/train-window.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/photo-1544393675-b411170e91c2?ixlib=rb-4.1.0',
      aspectRatio: 1.2,
      photographer: 'Rico Reutimann',
      photographerLink: 'https://unsplash.com/@ricoreu',
    },
  },

  parkPathway: {
    alt: 'Pedon ke beech shaam ki dhoop mein chamakta shaant park ka raasta',
    fallbackSrc: '/images/park-pathway.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/photo-1779133073333-9d20cc0cd730?ixlib=rb-4.1.0',
      aspectRatio: 1.2,
      photographer: 'Aman Arshad',
      photographerLink: 'https://unsplash.com/@aman_raws',
    },
  },

  parkBench: {
    alt: 'Shaam ki dhoop mein pedon ke neeche rakhi park ki bench',
    fallbackSrc: '/images/park-pathway.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/photo-1730114323967-1a382fbf5fd0?ixlib=rb-4.1.0',
      aspectRatio: 1.2,
      photographer: 'Art Almighty',
      photographerLink: 'https://unsplash.com/@art_almighty',
    },
  },

  lettersFlowers: {
    alt: 'Halke candle light mein rakhe purane khat aur phool',
    fallbackSrc: '/images/flowers-paper.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/photo-1643377542165-9818a038c880?ixlib=rb-4.1.0',
      aspectRatio: 1.2,
      photographer: 'Mrika Selimi',
      photographerLink: 'https://unsplash.com/@mrika',
    },
  },

  page5SunsetHero: {
    alt: 'Shaam ke sunehre aur gulabi baadalon ke neeche shaant park ke ped',
    fallbackSrc: '/images/sunset-park.jpg',
    desktop: {
      rawUrl:
        'https://images.unsplash.com/photo-1789121225524-c9ec230f4245?ixlib=rb-4.1.0',
      aspectRatio: 9 / 16,
      photographer: 'Sebastian',
      photographerLink: 'https://unsplash.com/@gsebastian',
    },
    mobile: {
      rawUrl:
        'https://images.unsplash.com/photo-1779133070665-3b3e3669f2cb?ixlib=rb-4.1.0',
      aspectRatio: 1.35,
      photographer: 'Aman Arshad',
      photographerLink: 'https://unsplash.com/@aman_raws',
    },
  },
};

export const UNSPLASH_CREDITS = [
  { name: 'Charles Forerunner', url: 'https://unsplash.com/@charles_forerunner' },
  { name: 'Matthew Jackson', url: 'https://unsplash.com/@levijackson' },
  { name: 'Konstantinos Spiliopoulos', url: 'https://unsplash.com/@konstantinos_spiliopoulos' },
  { name: 'Rico Reutimann', url: 'https://unsplash.com/@ricoreu' },
  { name: 'Aman Arshad', url: 'https://unsplash.com/@aman_raws' },
  { name: 'Art Almighty', url: 'https://unsplash.com/@art_almighty' },
  { name: 'Mrika Selimi', url: 'https://unsplash.com/@mrika' },
  { name: 'Sebastian', url: 'https://unsplash.com/@gsebastian' },
];

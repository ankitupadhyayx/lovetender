import { useState } from 'react';
import { buildResponsiveImage } from '../../data/unsplashMedia';

export default function ResponsivePhoto({
  media,
  isHero = false,
  sizes = '(max-width: 767px) 100vw, 50vw',
  priority = false,
  className = '',
  imgClassName = '',
  altOverride,
}) {
  const resolved = buildResponsiveImage(media, { isHero });
  const [useFallback, setUseFallback] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <picture className={`block h-full w-full ${className}`}>
      {!useFallback && (
        <>
          <source
            media="(max-width: 767px)"
            srcSet={resolved.mobileSrcSet}
            sizes="100vw"
          />
          <source
            media="(min-width: 768px)"
            srcSet={resolved.desktopSrcSet}
            sizes={sizes}
          />
        </>
      )}
      <img
        src={useFallback ? resolved.fallbackSrc : resolved.defaultSrc}
        alt={altOverride || resolved.alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!useFallback) setUseFallback(true);
          setLoaded(true);
        }}
        className={`h-full w-full object-cover transition-opacity duration-700 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </picture>
  );
}

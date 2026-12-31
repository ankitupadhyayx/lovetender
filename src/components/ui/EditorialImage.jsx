import { motion } from 'framer-motion';
import ResponsivePhoto from './ResponsivePhoto';

export default function EditorialImage({
  media,
  src,
  alt,
  caption,
  sizes = '(max-width: 767px) 100vw, 45vw',
  aspectClass = 'aspect-[3/4]',
  className = '',
  priority = false,
}) {
  return (
    <figure className={`group relative overflow-hidden rounded-2xl bg-[#F7EFE5] ${className}`}>
      <div className={`relative w-full overflow-hidden ${aspectClass}`}>
        <motion.div
          whileHover={{ scale: 1.035 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full will-change-transform"
        >
          {media ? (
            <ResponsivePhoto media={media} sizes={sizes} priority={priority} altOverride={alt} />
          ) : (
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover"
            />
          )}
        </motion.div>

        <div
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#FFF8F0]/25"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#29252A]/35 via-transparent to-transparent opacity-80"
          aria-hidden="true"
        />
      </div>

      {caption && (
        <figcaption className="border-t border-[#D8BC91]/35 bg-[#FFFDF9] px-4 py-3 font-serif text-sm italic text-[#6A5D63]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

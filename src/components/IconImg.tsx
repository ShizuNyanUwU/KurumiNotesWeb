import { useEffect, useState } from 'react';
import { FALLBACK_ICON_DATA_URI } from '../db/constants';

export function IconImg({
  src,
  alt,
  className = '',
  fallback = FALLBACK_ICON_DATA_URI,
}: {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src || fallback);

  useEffect(() => {
    setImgSrc(src || fallback);
  }, [src, fallback]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
      }}
      className={className}
    />
  );
}

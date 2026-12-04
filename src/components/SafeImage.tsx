import React, { useState } from 'react';
import { UVMonogram } from './UVMonogram';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
  style?: React.CSSProperties;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  loading = 'lazy',
  style,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#E9E2D6] via-[#EFECE5] to-[#DFD7C8] text-[#171717] p-6 text-center"
      >
        <UVMonogram size={42} variant="dark" className="opacity-70" />
        <p className="mt-3 font-editorial text-lg text-[#171717] leading-snug">
          {fallbackLabel || alt}
        </p>
        <p className="mt-1 text-xs text-[#77766F]">UV COLLECTION Archive</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={style}
      className={className}
    />
  );
};

import React from 'react';

export const UV_BRAND_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.24.35_275bb0f1.jpeg';

interface UVMonogramProps {
  size?: number;
  variant?: 'dark' | 'light' | 'framed';
  className?: string;
}

/**
 * Official UV COLLECTION crest logo using the brand's attached gold crown & shield emblem.
 */
export const UVMonogram: React.FC<UVMonogramProps> = ({
  size = 38,
  variant = 'framed',
  className = '',
}) => {
  const borderStyle =
    variant === 'light'
      ? 'border border-[#E9E2D6]/30'
      : variant === 'dark'
        ? 'border border-[#171717]/20'
        : 'border border-[#C9A96E]/45';

  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center overflow-hidden bg-[#161719] shrink-0 ${borderStyle} ${className}`}
    >
      <img
        src={UV_BRAND_LOGO_SRC}
        alt="UV COLLECTION crest logo"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </span>
  );
};

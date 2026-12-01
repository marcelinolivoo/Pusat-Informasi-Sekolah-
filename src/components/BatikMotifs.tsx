import React from 'react';

/**
 * Authentic Indonesian Batik Motifs (SVG Vector Components)
 * - Batik Parang Rusak & Barong: Diagonal valor, continuous motion & resilience
 * - Batik Kawung: Four-petal sacred lotus / palm fruit harmony, wisdom & purity
 * - Batik Mega Mendung: Graceful sweeping cloud curves from Cirebon
 * - Batik Truntum: Guiding stars & love blossoming from Surakarta
 */

interface BatikProps {
  className?: string;
  opacity?: number;
}

// Subtle Batik Kawung Repeat Watermark Pattern
export const BatikKawungPattern: React.FC<BatikProps> = ({ className = '', opacity = 0.05 }) => {
  return (
    <svg
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity }}
      aria-hidden="true"
    >
      <defs>
        <pattern id="batik-kawung" width="56" height="56" patternUnits="userSpaceOnUse">
          {/* Central intersecting rings */}
          <circle cx="28" cy="28" r="15" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="28" cy="16" rx="7.5" ry="11" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="28" cy="40" rx="7.5" ry="11" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="16" cy="28" rx="11" ry="7.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="40" cy="28" rx="11" ry="7.5" fill="none" stroke="currentColor" strokeWidth="1" />
          {/* Inner cross dots */}
          <circle cx="28" cy="28" r="2.5" fill="currentColor" />
          <circle cx="28" cy="16" r="1.5" fill="currentColor" />
          <circle cx="28" cy="40" r="1.5" fill="currentColor" />
          <circle cx="16" cy="28" r="1.5" fill="currentColor" />
          <circle cx="40" cy="28" r="1.5" fill="currentColor" />
          {/* Corner quarter motifs */}
          <ellipse cx="0" cy="0" rx="7.5" ry="11" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="56" cy="0" rx="7.5" ry="11" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="0" cy="56" rx="7.5" ry="11" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="56" cy="56" rx="7.5" ry="11" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#batik-kawung)" />
    </svg>
  );
};

// Traditional Indonesian Symmetrical Motif Horizontal Border Ribbon (Lurus, Sejajar & Simetris Tanpa Miring)
export const BatikParangRibbon: React.FC<{ className?: string; height?: number }> = ({
  className = '',
  height = 5,
}) => {
  return (
    <div
      className={`w-full overflow-hidden shrink-0 select-none relative ${className}`}
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      {/* Straight horizontal gradient base line with warm gold and noble sapphire tones */}
      <div className="absolute inset-0 bg-gradient-to-r from-amber-600 via-amber-400 via-sky-600 to-amber-600" />

      {/* Symmetrical upright Indonesian geometric motif overlay (Strictly horizontal, no diagonal tilt) */}
      <svg
        className="w-full h-full relative z-10"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        viewBox="0 0 400 5"
      >
        <defs>
          <pattern id="batik-straight-ribbon" width="16" height="5" patternUnits="userSpaceOnUse">
            {/* Top and bottom subtle guide lines for clean straight horizontal alignment */}
            <line x1="0" y1="0.5" x2="16" y2="0.5" stroke="#fef3c7" strokeWidth="0.5" opacity="0.6" />
            <line x1="0" y1="4.5" x2="16" y2="4.5" stroke="#92400e" strokeWidth="0.5" opacity="0.4" />

            {/* Upright symmetrical diamond / Truntum flower medallion (100% level, upright & straight) */}
            <polygon points="8,1 12,2.5 8,4 4,2.5" fill="#fef9c3" opacity="0.95" />
            <circle cx="8" cy="2.5" r="0.75" fill="#d97706" />

            {/* Symmetrical horizontal connection pearls */}
            <circle cx="0" cy="2.5" r="0.6" fill="#fef08a" opacity="0.75" />
            <circle cx="16" cy="2.5" r="0.6" fill="#fef08a" opacity="0.75" />
          </pattern>
        </defs>
        <rect width="100%" height="5" fill="url(#batik-straight-ribbon)" />
      </svg>
    </div>
  );
};

// Elegant Batik Corner Ornament
export const BatikCornerOrnament: React.FC<{
  className?: string;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  size?: number;
}> = ({
  className = '',
  position = 'top-right',
  size = 72,
}) => {
  let posClass = 'top-0 right-0';
  if (position === 'top-left') posClass = 'top-0 left-0 -scale-x-100';
  if (position === 'bottom-right') posClass = 'bottom-0 right-0 -scale-y-100';
  if (position === 'bottom-left') posClass = 'bottom-0 left-0 -scale-x-100 -scale-y-100';

  return (
    <div
      className={`absolute pointer-events-none select-none ${posClass} ${className}`}
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M84 0C84 46.3919 46.3919 84 0 84V78C43.0782 78 78 43.0782 78 0H84Z"
          fill="currentColor"
          opacity="0.18"
        />
        <path
          d="M84 0C84 35.3462 55.3462 64 20 64V60C53.1371 60 80 33.1371 80 0H84Z"
          fill="currentColor"
          opacity="0.28"
        />
        <circle cx="58" cy="26" r="3" fill="currentColor" opacity="0.4" />
        <circle cx="42" cy="42" r="2.5" fill="currentColor" opacity="0.4" />
        <circle cx="26" cy="58" r="2" fill="currentColor" opacity="0.4" />
      </svg>
    </div>
  );
};

// Mega Mendung SVG Graphic Element (Cloud of calmness & wisdom)
export const BatikMegaMendung: React.FC<{ className?: string; width?: number; height?: number }> = ({
  className = '',
  width = 96,
  height = 36,
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 100 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M2 28 C 15 28, 22 18, 38 18 C 50 18, 56 8, 70 8 C 82 8, 88 18, 98 18 C 94 24, 84 26, 72 26 C 58 26, 52 34, 36 34 C 20 34, 12 28, 2 28 Z"
        fill="currentColor"
        opacity="0.15"
      />
      <path
        d="M12 26 C 22 26, 28 20, 40 20 C 50 20, 54 14, 66 14 C 74 14, 80 20, 88 20 C 82 24, 76 24, 68 24 C 56 24, 50 30, 38 30 C 26 30, 20 26, 12 26 Z"
        fill="currentColor"
        opacity="0.28"
      />
    </svg>
  );
};

// Indonesian Heritage Watermark Strip
export const BatikHeritageWatermark: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 opacity-4 pointer-events-none select-none bg-repeat">
        <BatikKawungPattern opacity={0.06} />
      </div>
    </div>
  );
};

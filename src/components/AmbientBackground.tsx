import React from 'react';
import type {WallpaperPrefs} from '../types';

interface AmbientBackgroundProps {
  wallpaperUrl: string | null;
  prefs: WallpaperPrefs;
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  wallpaperUrl,
  prefs,
}) => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
      style={{backgroundColor: 'var(--bg)'}}
    >
      {/* 3 GPU-only drifting gradient orbs (emerald, indigo, sky) */}
      <div className="ambient-orb orb-emerald" />
      <div className="ambient-orb orb-indigo" />
      <div className="ambient-orb orb-sky" />

      {/* Optional custom wallpaper (image/GIF stored in IndexedDB) */}
      {wallpaperUrl && (
        <>
          <img
            src={wallpaperUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              opacity: prefs.opacity,
              filter: `blur(${prefs.blur}px)`,
              transform: prefs.blur > 0 ? 'scale(1.06)' : undefined,
            }}
          />
          <div
            className="absolute inset-0"
            style={{backgroundColor: 'var(--wallpaper-veil)'}}
          />
        </>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { FloatIntensity, XboxThemeId } from '../types/hardware';

interface Props {
  theme: XboxThemeId;
  spotAccent?: string;
  floatIntensity: FloatIntensity;
}

const THEME_PALETTES: Record<
  XboxThemeId,
  { bg: string; orb1: string; orb2: string; orb3: string; mote: string }
> = {
  'xbox-emerald': {
    bg: '#0A0D0E',
    orb1: 'rgba(16, 124, 16, 0.36)',
    orb2: 'rgba(34, 197, 94, 0.22)',
    orb3: 'rgba(0, 229, 255, 0.14)',
    mote: '#4ADE80',
  },
  'obsidian-carbon': {
    bg: '#090A0D',
    orb1: 'rgba(148, 163, 184, 0.16)',
    orb2: 'rgba(34, 197, 94, 0.18)',
    orb3: 'rgba(59, 130, 246, 0.14)',
    mote: '#E2E8F0',
  },
  'rdna-crimson': {
    bg: '#0E090B',
    orb1: 'rgba(237, 28, 36, 0.32)',
    orb2: 'rgba(249, 115, 22, 0.2)',
    orb3: 'rgba(168, 85, 247, 0.14)',
    mote: '#FB7185',
  },
  'blackwell-cyber': {
    bg: '#070B12',
    orb1: 'rgba(0, 229, 255, 0.26)',
    orb2: 'rgba(139, 92, 246, 0.24)',
    orb3: 'rgba(16, 185, 129, 0.18)',
    mote: '#38BDF8',
  },
  'xeon-gold': {
    bg: '#0D0B08',
    orb1: 'rgba(245, 158, 11, 0.28)',
    orb2: 'rgba(234, 88, 12, 0.18)',
    orb3: 'rgba(34, 197, 94, 0.14)',
    mote: '#FBBF24',
  },
};

const MOTES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 7) % 96}%`,
  top: `${(i * 23 + 11) % 92}%`,
  size: 4 + (i % 5) * 3,
  duration: 7 + (i % 6) * 2.2,
  delay: (i % 5) * -1.8,
}));

export const XboxDynamicBg: React.FC<Props> = ({ theme, spotAccent, floatIntensity }) => {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES['xbox-emerald'];
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (floatIntensity === 'calm') {
      setParallax({ x: 0, y: 0 });
      return;
    }
    const factor = floatIntensity === 'ultra' ? 28 : 14;
    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      setParallax({ x: nx * factor, y: ny * factor });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [floatIntensity]);

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden transition-colors duration-700"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Dynamic Spot Backdrop Glow (Xbox Home hover morph) */}
      <div
        className="absolute -top-36 left-1/2 -translate-x-1/2 w-[1100px] h-[540px] rounded-full blur-[130px] opacity-50 transition-all duration-700"
        style={{
          background: spotAccent
            ? `radial-gradient(circle, ${spotAccent}45 0%, transparent 70%)`
            : `radial-gradient(circle, ${palette.orb1} 0%, transparent 70%)`,
          transform: `translate3d(${parallax.x * -0.8}px, ${parallax.y * -0.8}px, 0)`,
        }}
      />

      {/* Xbox Floating Ribbon Orbs */}
      <div
        className={`absolute -top-24 -left-24 w-[620px] h-[620px] rounded-full blur-[120px] ${
          floatIntensity !== 'calm' ? 'animate-xbox-wave' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.orb1} 0%, transparent 68%)`,
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      />
      <div
        className={`absolute top-1/3 -right-28 w-[640px] h-[640px] rounded-full blur-[130px] ${
          floatIntensity !== 'calm' ? 'animate-xbox-wave-rev' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.orb2} 0%, transparent 68%)`,
          transform: `translate3d(${parallax.x * -1.1}px, ${parallax.y * 0.9}px, 0)`,
        }}
      />
      <div
        className={`absolute -bottom-32 left-1/4 w-[580px] h-[580px] rounded-full blur-[125px] ${
          floatIntensity !== 'calm' ? 'animate-xbox-wave' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.orb3} 0%, transparent 70%)`,
        }}
      />

      {/* Floating Luminous Bokeh Motes (Xbox Series X Dynamic Motes) */}
      {floatIntensity !== 'calm' &&
        MOTES.map((m) => (
          <span
            key={m.id}
            className="absolute rounded-full pointer-events-none blur-[1px]"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              backgroundColor: spotAccent || palette.mote,
              opacity: floatIntensity === 'ultra' ? 0.35 : 0.18,
              animation: `xboxMote ${m.duration}s ease-in-out ${m.delay}s infinite`,
            }}
          />
        ))}

      {/* Subtle Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 35%, rgba(5, 7, 10, 0.72) 100%)',
        }}
      />
    </div>
  );
};

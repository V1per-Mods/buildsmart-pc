import React, { useEffect, useState } from 'react';
import { FloatIntensity, XboxThemeId } from '../types/hardware';

interface Props {
  theme: XboxThemeId;
  spotAccent?: string;
  floatIntensity: FloatIntensity;
}

const THEME_PALETTES: Record<
  XboxThemeId,
  { bg: string; orb1: string; orb2: string; orb3: string }
> = {
  'obsidian-pro': {
    bg: '#07080B',
    orb1: 'rgba(148, 163, 184, 0.10)',
    orb2: 'rgba(16, 185, 129, 0.09)',
    orb3: 'rgba(56, 189, 248, 0.07)',
  },
  'titanium-slate': {
    bg: '#090B10',
    orb1: 'rgba(203, 213, 225, 0.11)',
    orb2: 'rgba(99, 102, 241, 0.10)',
    orb3: 'rgba(14, 165, 233, 0.08)',
  },
  'emerald-studio': {
    bg: '#060A09',
    orb1: 'rgba(16, 185, 129, 0.14)',
    orb2: 'rgba(20, 184, 166, 0.10)',
    orb3: 'rgba(148, 163, 184, 0.07)',
  },
  'amber-precision': {
    bg: '#0A0806',
    orb1: 'rgba(245, 158, 11, 0.12)',
    orb2: 'rgba(217, 119, 6, 0.08)',
    orb3: 'rgba(148, 163, 184, 0.06)',
  },
  'crimson-workstation': {
    bg: '#0B0708',
    orb1: 'rgba(244, 63, 94, 0.12)',
    orb2: 'rgba(225, 29, 72, 0.08)',
    orb3: 'rgba(99, 102, 241, 0.07)',
  },
};

export const XboxDynamicBg: React.FC<Props> = ({ theme, spotAccent, floatIntensity }) => {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES['obsidian-pro'];
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (floatIntensity === 'calm') {
      setParallax({ x: 0, y: 0 });
      return;
    }
    const factor = floatIntensity === 'ultra' ? 20 : 10;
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
      {/* Architectural Precision Grid */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Refined Top Studio Light Cone */}
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[480px] rounded-full blur-[150px] opacity-55 transition-all duration-700"
        style={{
          background: spotAccent
            ? `radial-gradient(circle, ${spotAccent}26 0%, transparent 70%)`
            : `radial-gradient(circle, ${palette.orb1} 0%, transparent 70%)`,
          transform: `translate3d(${parallax.x * -0.6}px, ${parallax.y * -0.6}px, 0)`,
        }}
      />

      {/* Subtle Ambient Architectural Glows */}
      <div
        className={`absolute -top-32 -left-32 w-[680px] h-[680px] rounded-full blur-[150px] ${
          floatIntensity !== 'calm' ? 'animate-xbox-wave' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.orb1} 0%, transparent 70%)`,
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
        }}
      />
      <div
        className={`absolute top-1/3 -right-32 w-[680px] h-[680px] rounded-full blur-[160px] ${
          floatIntensity !== 'calm' ? 'animate-xbox-wave-rev' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.orb2} 0%, transparent 70%)`,
          transform: `translate3d(${parallax.x * -0.8}px, ${parallax.y * 0.7}px, 0)`,
        }}
      />
      <div
        className={`absolute -bottom-40 left-1/4 w-[620px] h-[620px] rounded-full blur-[160px] ${
          floatIntensity !== 'calm' ? 'animate-xbox-wave' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${palette.orb3} 0%, transparent 70%)`,
        }}
      />

      {/* Deep Studio Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, transparent 30%, rgba(4, 5, 8, 0.78) 100%)',
        }}
      />
    </div>
  );
};

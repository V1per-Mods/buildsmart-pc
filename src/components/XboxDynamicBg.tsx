import React, { useEffect, useState } from 'react';
import { FloatIntensity, XboxThemeId } from '../types/hardware';

interface Props {
  theme: XboxThemeId;
  spotAccent?: string;
  floatIntensity: FloatIntensity;
}

const THEME_PALETTES: Record<
  XboxThemeId,
  { bg: string; wave1: string; wave2: string; dust: string }
> = {
  'obsidian-pro': {
    bg: '#050814',
    wave1: 'rgba(37, 99, 235, 0.22)',
    wave2: 'rgba(14, 165, 233, 0.14)',
    dust: 'rgba(253, 230, 138, 0.55)',
  },
  'titanium-slate': {
    bg: '#080A0F',
    wave1: 'rgba(148, 163, 184, 0.16)',
    wave2: 'rgba(226, 232, 240, 0.10)',
    dust: 'rgba(255, 255, 255, 0.50)',
  },
  'emerald-studio': {
    bg: '#040C10',
    wave1: 'rgba(20, 184, 166, 0.18)',
    wave2: 'rgba(56, 189, 248, 0.12)',
    dust: 'rgba(167, 243, 208, 0.45)',
  },
  'amber-precision': {
    bg: '#0A0806',
    wave1: 'rgba(217, 119, 6, 0.16)',
    wave2: 'rgba(251, 191, 36, 0.10)',
    dust: 'rgba(253, 224, 71, 0.55)',
  },
  'crimson-workstation': {
    bg: '#0C060A',
    wave1: 'rgba(225, 29, 72, 0.16)',
    wave2: 'rgba(99, 102, 241, 0.12)',
    dust: 'rgba(253, 164, 175, 0.45)',
  },
};

const DUST_MOTES = [
  { left: '12%', top: '24%', size: 2, delay: '0s', dur: '11s' },
  { left: '26%', top: '62%', size: 3, delay: '2.2s', dur: '14s' },
  { left: '38%', top: '36%', size: 2, delay: '4.1s', dur: '12s' },
  { left: '54%', top: '74%', size: 2.5, delay: '1.3s', dur: '15s' },
  { left: '68%', top: '28%', size: 3, delay: '3.4s', dur: '13s' },
  { left: '79%', top: '58%', size: 2, delay: '5.5s', dur: '12s' },
  { left: '88%', top: '40%', size: 2.5, delay: '0.8s', dur: '16s' },
  { left: '44%', top: '18%', size: 2, delay: '6.2s', dur: '13s' },
  { left: '18%', top: '80%', size: 2, delay: '2.9s', dur: '14s' },
  { left: '63%', top: '84%', size: 2.5, delay: '4.8s', dur: '15s' },
];

export const XboxDynamicBg: React.FC<Props> = ({ theme, spotAccent, floatIntensity }) => {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES['obsidian-pro'];
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (floatIntensity === 'calm') {
      setParallax({ x: 0, y: 0 });
      return;
    }
    const factor = floatIntensity === 'ultra' ? 18 : 9;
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
      {/* Subtle Top-Right Silk Horizon Wave */}
      <div
        className={`absolute -top-40 right-[-10%] w-[980px] h-[640px] rounded-full blur-[160px] transition-all duration-700 ${
          floatIntensity !== 'calm' ? 'animate-silk-wave' : ''
        }`}
        style={{
          background: `radial-gradient(ellipse at center, ${palette.wave1} 0%, transparent 72%)`,
          transform: `translate3d(${parallax.x * -0.7}px, ${parallax.y * -0.7}px, 0)`,
        }}
      />

      {/* Secondary Flowing Ribbon Wave */}
      <div
        className={`absolute top-[28%] -left-48 w-[880px] h-[560px] rounded-full blur-[165px] ${
          floatIntensity !== 'calm' ? 'animate-silk-wave-rev' : ''
        }`}
        style={{
          background: spotAccent
            ? `radial-gradient(ellipse at center, ${spotAccent}1E 0%, ${palette.wave2} 45%, transparent 74%)`
            : `radial-gradient(ellipse at center, ${palette.wave2} 0%, transparent 74%)`,
          transform: `translate3d(${parallax.x * 0.8}px, ${parallax.y * 0.6}px, 0)`,
        }}
      />

      {/* Ambient Floating Golden-White Light Dust Motes */}
      {floatIntensity !== 'calm' && (
        <div className="absolute inset-0 pointer-events-none">
          {DUST_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="absolute rounded-full animate-dust"
              style={{
                left: m.left,
                top: m.top,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: palette.dust,
                boxShadow: `0 0 8px ${palette.dust}`,
                animationDelay: m.delay,
                animationDuration: m.dur,
              }}
            />
          ))}
        </div>
      )}

      {/* Atmospheric Horizon Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, transparent 22%, rgba(3, 5, 12, 0.82) 100%)',
        }}
      />
    </div>
  );
};

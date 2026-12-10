'use client';

import React from 'react';

interface MediTicketLogoProps {
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export function MediTicketIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="MediTicket Logo"
    >
      {/* Isotipo MediTicket: Cruz médica institucional con Checkmark integrado */}
      <defs>
        <linearGradient id="mediticketBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0055b3" />
        </linearGradient>
        <linearGradient id="mediticketTeal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>

      {/* Fondo redondeado tipo insignia hospitalaria */}
      <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#mediticketBlue)" />

      {/* Cruz médica estilizada en blanco */}
      <path
        d="M 27 14
           C 27 12.895 27.895 12 29 12
           L 35 12
           C 36.105 12 37 12.895 37 14
           L 37 25
           L 48 25
           C 49.105 25 50 25.895 50 27
           L 50 33
           C 50 34.105 49.105 35 48 35
           L 37 35
           L 37 46
           C 37 47.105 36.105 48 35 48
           L 29 48
           C 27.895 48 27 47.105 27 46
           L 27 35
           L 16 35
           C 14.895 35 14 34.105 14 33
           L 14 27
           C 14 25.895 14.895 25 16 25
           L 27 25
           Z"
        fill="#ffffff"
        fillOpacity="0.95"
      />

      {/* Sello Checkmark verde clínico en esquina inferior derecha */}
      <circle cx="46" cy="46" r="11" fill="url(#mediticketTeal)" stroke="#ffffff" strokeWidth="2.5" />
      <path
        d="M 41 46.2 L 44.3 49.5 L 51.2 42.5"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MediTicketLogo({
  theme = 'dark',
  size = 'md',
  showSubtitle = true,
  className = '',
}: MediTicketLogoProps) {
  const isDark = theme === 'dark';

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const subtitleSizes = {
    sm: 'text-[9px]',
    md: 'text-[11px]',
    lg: 'text-xs',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="shrink-0 flex items-center justify-center">
        <MediTicketIcon className={iconSizes[size]} />
      </div>
      <div className="flex flex-col justify-center">
        <div className={`font-black tracking-tight leading-none ${titleSizes[size]}`}>
          <span className="text-[#0284c7]">Medi</span>
          <span className={isDark ? 'text-slate-100 font-semibold' : 'text-slate-700 font-semibold'}>
            Ticket
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`font-medium tracking-wide mt-1 leading-none ${subtitleSizes[size]} ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Soporte TI Hospitalario
          </span>
        )}
      </div>
    </div>
  );
}

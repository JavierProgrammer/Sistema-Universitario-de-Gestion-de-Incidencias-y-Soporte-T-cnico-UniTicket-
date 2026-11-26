'use client';

import React from 'react';

interface UniTicketLogoProps {
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export function UniTicketIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="UniTicket Logo"
    >
      {/* Contenedor del Isotipo: U con Checkmark integrado */}
      <defs>
        <linearGradient id="uniticketBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0066cc" />
          <stop offset="100%" stopColor="#004e9a" />
        </linearGradient>
      </defs>

      {/* Brazo izquierdo de la U */}
      <path
        d="M 12 16
           L 18.5 16
           L 18.5 35
           C 18.5 40 22 43.5 27 43.5
           L 36 43.5
           C 41 43.5 44.5 40 44.5 35
           L 44.5 28
           L 51 28
           L 51 35
           C 51 44 44 50 35 50
           L 28 50
           C 19 50 12 44 12 35
           Z"
        fill="url(#uniticketBlue)"
      />

      {/* Checkmark integrado (trazo dinámico en ángulo) */}
      <path
        d="M 21.5 29
           L 27.5 35.5
           L 47.5 15
           L 53 20
           L 28.5 44.5
           C 27.5 45.5 26 45.5 25 44.5
           L 16 34.5
           Z"
        fill="url(#uniticketBlue)"
      />
    </svg>
  );
}

export function UniTicketLogo({
  theme = 'dark',
  size = 'md',
  showSubtitle = true,
  className = '',
}: UniTicketLogoProps) {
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
        <UniTicketIcon className={iconSizes[size]} />
      </div>
      <div className="flex flex-col justify-center">
        <div className={`font-black tracking-tight leading-none ${titleSizes[size]}`}>
          <span className="text-[#0066cc]">Uni</span>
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
            Soporte Universitario
          </span>
        )}
      </div>
    </div>
  );
}

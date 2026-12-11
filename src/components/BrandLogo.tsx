import React from 'react';
import { Flame } from 'lucide-react';

interface BrandLogoProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  text = 'FLAME & BUN',
  size = 'md',
  subtitle,
}) => {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };
  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSizes[size]} rounded-lg bg-gradient-to-br from-flame to-flame-dark flex items-center justify-center shadow-glow ring-1 ring-white/15`}
      >
        <Flame className="w-5 h-5 text-obsidian fill-obsidian/20" strokeWidth={2.4} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-wider uppercase text-white ${textSizes[size]}`}
        >
          {text}
        </span>
        {subtitle && (
          <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-muted mt-0.5">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

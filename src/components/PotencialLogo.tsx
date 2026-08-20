import React from 'react';

interface PotencialLogoProps {
  variant?: 'full' | 'horizontal' | 'icon' | 'badge';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTagline?: boolean;
}

export const PotencialLogo: React.FC<PotencialLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  className = '',
  showTagline = false
}) => {
  // SVG Icon representing the authentic Potencial Agro road / highway curved emblem
  const renderIcon = (iconSizeClass: string) => (
    <div className={`relative flex items-center justify-center shrink-0 ${iconSizeClass}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xs"
      >
        {/* Outer squircle border with green stroke */}
        <rect
          x="10"
          y="6"
          width="80"
          height="88"
          rx="22"
          fill="white"
          stroke="#00C067"
          strokeWidth="6"
        />
        {/* Potencial dynamic road curved motif */}
        {/* Left ascending curve */}
        <path
          d="M28 78C30 55 42 30 76 18C70 20 62 26 56 36C46 52 38 68 28 78Z"
          fill="#00C067"
        />
        {/* Right road segment with angled division */}
        <path
          d="M52 48L64 45L61 68L50 68L52 48Z"
          fill="#00C067"
        />
        {/* Middle separator curve accent */}
        <path
          d="M72 18L76 18L64 45L60 45L72 18Z"
          fill="#00C067"
        />
      </svg>
    </div>
  );

  if (variant === 'icon') {
    const sizeMap = {
      sm: 'w-7 h-7',
      md: 'w-10 h-10',
      lg: 'w-14 h-14',
      xl: 'w-20 h-20'
    };
    return (
      <div className={`inline-flex items-center ${className}`}>
        {renderIcon(sizeMap[size])}
      </div>
    );
  }

  if (variant === 'full') {
    // Vertical Stacked Logo (Matching exact uploaded image)
    const iconSizeMap = {
      sm: 'w-12 h-12',
      md: 'w-16 h-16',
      lg: 'w-24 h-24',
      xl: 'w-32 h-32'
    };
    const textPotencialMap = {
      sm: 'text-base',
      md: 'text-xl',
      lg: 'text-3xl',
      xl: 'text-4xl'
    };
    const textAgroMap = {
      sm: 'text-sm',
      md: 'text-lg',
      lg: 'text-2xl',
      xl: 'text-3xl'
    };

    return (
      <div className={`flex flex-col items-center select-none text-center ${className}`}>
        {renderIcon(iconSizeMap[size])}
        <div className="mt-1.5 flex flex-col items-center leading-none tracking-tight">
          <span
            className={`font-black italic text-[#1565C0] font-display uppercase ${textPotencialMap[size]}`}
            style={{ fontStyle: 'italic', letterSpacing: '-0.02em' }}
          >
            POTENCIAL
          </span>
          <span
            className={`font-black italic text-[#00C067] font-display uppercase ${textAgroMap[size]}`}
            style={{ fontStyle: 'italic', letterSpacing: '0.04em' }}
          >
            AGRO
          </span>
        </div>
        {showTagline && (
          <span className="text-[10px] sm:text-xs font-semibold text-zinc-500 mt-1 uppercase tracking-widest">
            Qualidade & Excelência Normativa
          </span>
        )}
      </div>
    );
  }

  // Horizontal variant (Ideal for Navbar & headers)
  const iconSizeMap = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textPotencialMap = {
    sm: 'text-xs',
    md: 'text-sm sm:text-base',
    lg: 'text-lg sm:text-xl',
    xl: 'text-2xl sm:text-3xl'
  };

  const textAgroMap = {
    sm: 'text-[10px]',
    md: 'text-xs sm:text-sm',
    lg: 'text-sm sm:text-base',
    xl: 'text-xl'
  };

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {renderIcon(iconSizeMap[size])}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline gap-1">
          <span
            className={`font-black italic text-[#1565C0] font-display uppercase tracking-tight ${textPotencialMap[size]}`}
          >
            POTENCIAL
          </span>
          <span
            className={`font-black italic text-[#00C067] font-display uppercase tracking-wide ${textAgroMap[size]}`}
          >
            AGRO
          </span>
        </div>
        {showTagline && (
          <span className="text-[9px] sm:text-[10px] font-bold text-zinc-500 uppercase tracking-wider mt-0.5">
            Qualidade & Segurança
          </span>
        )}
      </div>
    </div>
  );
};

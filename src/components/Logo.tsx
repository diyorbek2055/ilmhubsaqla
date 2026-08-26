import React from 'react';

interface LogoProps {
  size?: number | string;
  showText?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ size = 38, showText = true, className = '' }) => {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Official ILMHUBSAQLA Emblem */}
      <div 
        style={{ width: size, height: size }} 
        className="relative shrink-0 rounded-xl overflow-hidden shadow-sm flex items-center justify-center bg-[#1565FF] hover:opacity-95 transition-opacity"
      >
        <svg viewBox="0 0 512 512" fill="none" className="w-full h-full p-1.5">
          {/* Arch of Knowledge */}
          <path 
            d="M144 308V244C144 182.144 194.144 132 256 132C317.856 132 368 182.144 368 244V308H328V244C328 204.235 295.765 172 256 172C216.235 172 184 204.235 184 244V308H144Z" 
            fill="#FFFFFF"
          />
          {/* Open Book Base */}
          <path 
            d="M144 324C178 324 220 316 256 348C292 316 334 324 368 324C374.627 324 380 329.373 380 336C380 342.627 374.627 348 368 348C334 348 296 358 266 384C260 389 252 389 246 384C216 358 178 348 144 348C137.373 348 132 342.627 132 336C132 329.373 137.373 324 144 324Z" 
            fill="#FFFFFF"
          />
          {/* Golden Light Star */}
          <path 
            d="M256 220C256 238 270 252 288 252C270 252 256 266 256 284C256 266 242 252 224 252C242 252 256 238 256 220Z" 
            fill="#FFC400"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="font-extrabold tracking-tight text-lg md:text-xl text-[#1565FF] dark:text-white">
              ILMHUB
            </span>
            <span className="font-extrabold tracking-tight text-lg md:text-xl text-[#F59E0B] dark:text-[#FFC400]">
              SAQLA
            </span>
          </div>
          <span className="text-[10px] tracking-wider font-semibold text-slate-500 dark:text-slate-400 uppercase mt-0.5">
            Smart Downloader
          </span>
        </div>
      )}
    </div>
  );
};

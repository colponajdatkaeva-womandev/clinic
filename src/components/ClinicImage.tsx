import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export function ClinicImage({ src, alt, title, className = '' }: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#09303a] via-[#0d4552] to-[#0d6e66] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-white/75 mb-3" strokeWidth={1.5} />
        <span className="font-display text-lg font-medium text-white/95">
          {title || 'Aethera Med'}
        </span>
        <span className="text-xs text-white/70 mt-1">г. Бишкек · Медицинский центр</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

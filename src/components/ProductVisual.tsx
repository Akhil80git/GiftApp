import React, { useState } from 'react';
import { Gift } from 'lucide-react';

interface ProductVisualProps {
  imageSrc?: string;
  alt: string;
  accentHex?: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageSrc,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageSrc && !imgFailed) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-stone-100 flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <Gift className="w-8 h-8 text-emerald-900/60 mb-2" />
      <p className="font-display text-lg text-stone-700 line-clamp-2">{alt}</p>
    </div>
  );
};

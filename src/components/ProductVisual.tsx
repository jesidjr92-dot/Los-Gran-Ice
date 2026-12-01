import React, { useState } from 'react';

interface ProductVisualProps {
  image: string;
  name: string;
  accentHex: string;
  tintHex: string;
  size: string;
  aspectClass?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  image,
  name,
  accentHex,
  tintHex,
  size,
  aspectClass = 'aspect-[4/5]',
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative w-full ${aspectClass} rounded-xl overflow-hidden border border-stone-200/80 bg-[#F5EFE6]`}
      style={{ backgroundColor: tintHex }}
    >
      {!hasError ? (
        <img
          src={image}
          alt={`${name} (${size})`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#F5EFE6]">
          <div
            className="w-10 h-10 rounded-full mb-2 opacity-80"
            style={{ backgroundColor: accentHex }}
          />
          <span className="text-xs font-semibold text-stone-900">{name}</span>
          <span className="text-[11px] font-mono text-stone-500 mt-0.5">{size}</span>
        </div>
      )}
    </div>
  );
};

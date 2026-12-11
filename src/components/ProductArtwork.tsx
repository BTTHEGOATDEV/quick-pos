import React, { useState } from 'react';
import { Package } from 'lucide-react';
import type { ArtworkId } from '../types';

interface ProductArtworkProps {
  artwork: ArtworkId;
  imageUrl?: string;
  name: string;
  category?: string;
  className?: string;
  compact?: boolean;
}

/**
 * Renders either the generated studio product photograph (with zero-broken-image fallback)
 * or a bespoke studio vector product render seated on a warm cream travertine surface.
 * Zero emoji placeholders anywhere.
 */
export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  artwork,
  imageUrl,
  name,
  category,
  className = '',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EFE6D8] ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-b from-[#F5EFE5] via-[#EFE6D7] to-[#E6DAC7] flex items-center justify-center ${className}`}
      aria-label={name}
    >
      {/* Subtle studio travertine plinth shadow */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-[#DCCCB6]/75 to-transparent border-t border-[#D6C5AE]/40" />
      <div className="relative z-10 flex items-center justify-center w-full h-full p-3">
        {renderStudioSvg(artwork, compact)}
      </div>
      {imgFailed && category && (
        <span className="sr-only">
          {name} — {category}
        </span>
      )}
    </div>
  );
};

function renderStudioSvg(artwork: ArtworkId, compact: boolean) {
  const sizeClass = compact ? 'w-9 h-9' : 'w-[74%] h-[74%] max-w-[140px] max-h-[115px]';

  switch (artwork) {
    case 'svg-garri-pouch':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="88" rx="30" ry="5" fill="#C7B69E" opacity="0.55" />
          <path d="M34 16h52l4 64c0 4-4 7-8 7H38c-4 0-8-3-8-7l4-64Z" fill="#D5B286" stroke="#8C643C" strokeWidth="1.5" />
          <path d="M35 23h50" stroke="#9F784E" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="40" y="34" width="40" height="36" rx="3" fill="#FAF4E8" stroke="#C7A77E" strokeWidth="1" />
          <circle cx="60" cy="46" r="6" fill="#E3B23C" opacity="0.85" />
          <rect x="46" y="56" width="28" height="3.5" rx="1.5" fill="#2B1C12" />
          <rect x="50" y="62" width="20" height="2.5" rx="1" fill="#8A7260" />
        </svg>
      );

    case 'svg-palm-oil':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="22" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="53" y="12" width="14" height="9" rx="2" fill="#2E1E14" />
          <path d="M51 21h18l6 12v48c0 4-3 7-7 7H52c-4 0-7-3-7-7V33l6-12Z" fill="#C43D16" stroke="#8F2A0D" strokeWidth="1.5" />
          <path d="M49 35c3 12 3 32 0 44" stroke="#E06238" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          <rect x="46" y="42" width="28" height="26" rx="2" fill="#FAF4E8" />
          <circle cx="60" cy="51" r="4.5" fill="#C44D18" />
          <rect x="51" y="59" width="18" height="2.8" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-honey-jar':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="24" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="43" y="18" width="34" height="10" rx="3" fill="#6F4A2D" />
          <rect x="38" y="28" width="44" height="58" rx="10" fill="#D98A1E" stroke="#A6610C" strokeWidth="1.5" />
          <path d="M43 34c10-2 24-2 34 0v10c-10 3-24 3-34 0V34Z" fill="#F0B146" opacity="0.5" />
          <rect x="42" y="44" width="36" height="26" rx="3" fill="#FFFBF2" />
          <polygon points="60,48 65,51 65,56 60,59 55,56 55,51" fill="#D98A1E" />
          <rect x="49" y="62" width="22" height="2.8" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-yam-flour':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="29" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <path d="M36 18h48l3 62c0 5-4 8-9 8H42c-5 0-9-3-9-8l3-62Z" fill="#EDE3D2" stroke="#B6A58F" strokeWidth="1.5" />
          <rect x="42" y="34" width="36" height="34" rx="3" fill="#3D2B1F" />
          <rect x="48" y="42" width="24" height="3.5" rx="1.5" fill="#F8EFE2" />
          <rect x="51" y="49" width="18" height="2.5" rx="1" fill="#D2763F" />
          <circle cx="60" cy="59" r="4" fill="#E6C99E" />
        </svg>
      );

    case 'svg-groundnut-oil':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="22" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="54" y="10" width="12" height="10" rx="2" fill="#C44D18" />
          <path d="M53 20h14l7 15v45c0 4-3 7-7 7H53c-4 0-7-3-7-7V35l7-15Z" fill="#E7B84B" stroke="#BA8D24" strokeWidth="1.5" />
          <rect x="47" y="43" width="26" height="24" rx="2" fill="#FFFDF8" />
          <circle cx="57" cy="51" r="3" fill="#B57D2E" />
          <circle cx="63" cy="53" r="3" fill="#9E6820" />
          <rect x="51" y="59" width="18" height="2.5" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-ginger-drink':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="18" ry="4" fill="#C7B69E" opacity="0.55" />
          <rect x="54" y="14" width="12" height="8" rx="1.5" fill="#3B291E" />
          <path d="M52 22h16l5 14v43c0 4-3 7-7 7H54c-4 0-7-3-7-7V36l5-14Z" fill="#E99A2E" stroke="#B77114" strokeWidth="1.5" />
          <rect x="48" y="42" width="24" height="26" rx="2" fill="#FAF4E8" />
          <circle cx="60" cy="51" r="5" fill="#E99A2E" />
          <rect x="52" y="59" width="16" height="2.5" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-malt-can':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="30" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="33" y="24" width="24" height="60" rx="4" fill="#3A2218" stroke="#21120C" strokeWidth="1.4" />
          <rect x="63" y="24" width="24" height="60" rx="4" fill="#4D2D1E" stroke="#21120C" strokeWidth="1.4" />
          <rect x="48" y="19" width="24" height="66" rx="4" fill="#5D3521" stroke="#24140D" strokeWidth="1.5" />
          <rect x="48" y="19" width="24" height="5" rx="2" fill="#CFC6B8" />
          <rect x="51" y="38" width="18" height="24" rx="2" fill="#E39D2E" />
          <rect x="54" y="46" width="12" height="3" rx="1" fill="#24140D" />
        </svg>
      );

    case 'svg-arabica-coffee':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="26" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <path d="M38 18h44l3 63c0 4-3 6-7 6H42c-4 0-7-2-7-6l3-63Z" fill="#2B1D16" stroke="#180F0A" strokeWidth="1.5" />
          <rect x="43" y="34" width="34" height="36" rx="2" fill="#F5ECE0" />
          <ellipse cx="60" cy="46" rx="5" ry="7" fill="#4E3121" />
          <path d="M60 40c-1 4 1 8 0 12" stroke="#F5ECE0" strokeWidth="1.2" />
          <rect x="48" y="57" width="24" height="3" rx="1" fill="#2B1D16" />
          <rect x="51" y="62" width="18" height="2" rx="1" fill="#C44D18" />
        </svg>
      );

    case 'svg-tigernut-milk':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="20" ry="4" fill="#C7B69E" opacity="0.55" />
          <rect x="52" y="14" width="16" height="8" rx="2" fill="#8C5E3C" />
          <path d="M47 22h26l3 16v42c0 4-3 7-7 7H51c-4 0-7-3-7-7V38l3-16Z" fill="#EFE4CE" stroke="#C5B293" strokeWidth="1.5" />
          <rect x="46" y="43" width="28" height="24" rx="2" fill="#3D2B1F" />
          <circle cx="60" cy="51" r="4" fill="#D9B98A" />
          <rect x="51" y="58" width="18" height="2.5" rx="1" fill="#FBF7F0" />
        </svg>
      );

    case 'svg-power-bank':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="24" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="38" y="16" width="44" height="70" rx="8" fill="#2C221D" stroke="#19120F" strokeWidth="1.5" />
          <rect x="42" y="21" width="36" height="60" rx="5" fill="#3B2E27" />
          <circle cx="49" cy="29" r="2" fill="#C44D18" />
          <circle cx="55" cy="29" r="2" fill="#C44D18" />
          <circle cx="61" cy="29" r="2" fill="#E6D8C5" />
          <rect x="50" y="70" width="20" height="4" rx="2" fill="#7A6557" />
        </svg>
      );

    case 'svg-bt-speaker':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="88" rx="34" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="24" y="28" width="72" height="54" rx="14" fill="#4E3B30" stroke="#2B1E17" strokeWidth="1.6" />
          <rect x="30" y="34" width="60" height="42" rx="10" fill="#654F41" />
          <circle cx="46" cy="55" r="11" fill="#2E221B" stroke="#8D7565" strokeWidth="1.5" />
          <circle cx="74" cy="55" r="11" fill="#2E221B" stroke="#8D7565" strokeWidth="1.5" />
          <rect x="46" y="23" width="28" height="5" rx="2.5" fill="#C44D18" />
        </svg>
      );

    case 'svg-smartwatch':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="18" ry="4" fill="#C7B69E" opacity="0.55" />
          <rect x="49" y="12" width="22" height="74" rx="6" fill="#3B2B22" />
          <rect x="39" y="27" width="42" height="44" rx="11" fill="#201712" stroke="#9B7E6B" strokeWidth="2" />
          <rect x="44" y="32" width="32" height="34" rx="7" fill="#120E0B" />
          <path d="M52 51l5-7 5 4 6-8" stroke="#C44D18" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="81" y="42" width="4" height="10" rx="1.5" fill="#9B7E6B" />
        </svg>
      );

    case 'svg-usbc-hub':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="88" rx="30" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <circle cx="60" cy="50" r="24" stroke="#4F3C30" strokeWidth="6" />
          <circle cx="60" cy="50" r="18" stroke="#826754" strokeWidth="2" strokeDasharray="3 3" />
          <rect x="26" y="64" width="16" height="9" rx="2" fill="#C44D18" />
          <rect x="78" y="64" width="16" height="9" rx="2" fill="#C44D18" />
          <rect x="20" y="66" width="6" height="5" rx="1" fill="#B9B1A7" />
          <rect x="94" y="66" width="6" height="5" rx="1" fill="#B9B1A7" />
        </svg>
      );

    case 'svg-soy-candle':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="24" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="38" y="32" width="44" height="53" rx="6" fill="#7D4927" stroke="#532D14" strokeWidth="1.5" />
          <ellipse cx="60" cy="32" rx="22" ry="4" fill="#EFE4D2" />
          <path d="M60 15c3 4 4 7 4 9a4 4 0 1 1-8 0c0-2 1-5 4-9Z" fill="#E37B28" />
          <rect x="43" y="47" width="34" height="24" rx="2" fill="#FAF4E8" />
          <rect x="49" y="55" width="22" height="3" rx="1" fill="#2B1C12" />
          <rect x="52" y="61" width="16" height="2" rx="1" fill="#9D8370" />
        </svg>
      );

    case 'svg-desk-lamp':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="24" ry="4" fill="#C7B69E" opacity="0.55" />
          <path d="M36 42c0-13 11-22 24-22s24 9 24 22H36Z" fill="#B57B44" stroke="#7E5128" strokeWidth="1.5" />
          <rect x="57" y="42" width="6" height="38" fill="#8C5E32" />
          <rect x="42" y="80" width="36" height="7" rx="3.5" fill="#7E5128" />
          <ellipse cx="60" cy="45" rx="16" ry="3" fill="#FBE6B2" opacity="0.7" />
        </svg>
      );

    case 'svg-linen-throw':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="34" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="26" y="48" width="68" height="17" rx="4" fill="#D8C8B4" stroke="#A6937C" strokeWidth="1.4" />
          <rect x="26" y="63" width="68" height="17" rx="4" fill="#C44D18" stroke="#96360D" strokeWidth="1.4" />
          <rect x="30" y="34" width="60" height="16" rx="4" fill="#EFE6D6" stroke="#B7A691" strokeWidth="1.4" />
          <path d="M34 38v8M40 38v8M80 38v8M86 38v8" stroke="#B7A691" strokeWidth="1.3" />
        </svg>
      );

    case 'svg-black-soap':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="28" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="34" y="34" width="52" height="12" rx="4" fill="#2A1D16" />
          <rect x="36" y="46" width="48" height="39" rx="6" fill="#3D2B21" stroke="#221711" strokeWidth="1.5" />
          <rect x="42" y="54" width="36" height="22" rx="2" fill="#FAF4E8" />
          <circle cx="60" cy="61" r="3.5" fill="#D98A1E" />
          <rect x="48" y="68" width="24" height="2.5" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-beard-oil':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="18" ry="4" fill="#C7B69E" opacity="0.55" />
          <rect x="55" y="13" width="10" height="11" rx="4" fill="#1F1611" />
          <rect x="52" y="23" width="16" height="6" rx="1.5" fill="#7D563B" />
          <rect x="44" y="29" width="32" height="57" rx="5" fill="#5D3A1F" stroke="#3B2311" strokeWidth="1.5" />
          <rect x="47" y="42" width="26" height="30" rx="2" fill="#FAF4E8" />
          <rect x="51" y="50" width="18" height="3" rx="1" fill="#2B1C12" />
          <rect x="53" y="57" width="14" height="2.5" rx="1" fill="#6B7042" />
        </svg>
      );

    case 'svg-lip-balm':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="87" rx="28" ry="5" fill="#C7B69E" opacity="0.55" />
          <ellipse cx="60" cy="64" rx="26" ry="18" fill="#D8C4AE" stroke="#9B826B" strokeWidth="1.5" />
          <ellipse cx="60" cy="61" rx="22" ry="14" fill="#FAF4E8" />
          <circle cx="60" cy="61" r="6" fill="#C44D18" opacity="0.85" />
        </svg>
      );

    case 'svg-leather-slides':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="88" rx="34" ry="5" fill="#C7B69E" opacity="0.55" />
          <rect x="28" y="34" width="26" height="50" rx="13" fill="#4E2D1A" stroke="#2D180C" strokeWidth="1.5" />
          <rect x="64" y="26" width="26" height="50" rx="13" fill="#4E2D1A" stroke="#2D180C" strokeWidth="1.5" />
          <path d="M28 50l26 10M28 60l26-10" stroke="#9E5629" strokeWidth="7" strokeLinecap="round" />
          <path d="M64 42l26 10M64 52l26-10" stroke="#9E5629" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'svg-ankara-cap':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="86" rx="34" ry="5" fill="#C7B69E" opacity="0.55" />
          <path d="M28 62c0-18 14-31 32-31s32 13 32 31H28Z" fill="#2A4458" stroke="#182A38" strokeWidth="1.5" />
          <path d="M40 37l10 25M60 31v31M80 37L70 62" stroke="#D97D2E" strokeWidth="2.5" />
          <path d="M24 62h54c12 0 22 4 22 9 0 3-4 5-10 5H28c-4 0-6-6-4-14Z" fill="#1E3242" />
        </svg>
      );

    case 'svg-cotton-tee':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="28" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <path d="M42 20c5 5 13 5 18 5s13 0 18-5l18 12-9 17-9-5v40H42V44l-9 5-9-17 18-12Z" fill="#3B2920" stroke="#211610" strokeWidth="1.5" />
          <path d="M49 22c3 4 19 4 22 0" stroke="#6E5242" strokeWidth="2" />
        </svg>
      );

    case 'svg-plantain-chips':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="26" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="35" y="26" width="50" height="10" rx="3" fill="#C44D18" />
          <rect x="38" y="36" width="44" height="49" rx="6" fill="#F2CD5C" stroke="#C79F2B" strokeWidth="1.5" />
          <rect x="42" y="45" width="36" height="28" rx="3" fill="#FFFDF6" />
          <ellipse cx="60" cy="54" rx="7" ry="4" fill="#E3A528" transform="rotate(-15 60 54)" />
          <rect x="49" y="64" width="22" height="3" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-chin-chin':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="89" rx="24" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <rect x="42" y="18" width="36" height="9" rx="3" fill="#8C5B36" />
          <rect x="38" y="27" width="44" height="58" rx="9" fill="#E6C288" stroke="#B68B4C" strokeWidth="1.5" />
          <rect x="45" y="34" width="9" height="9" rx="2" fill="#C9924A" transform="rotate(10 45 34)" />
          <rect x="62" y="35" width="10" height="9" rx="2" fill="#BA8037" transform="rotate(-8 62 35)" />
          <rect x="43" y="47" width="34" height="24" rx="2" fill="#FFFBF2" />
          <rect x="49" y="55" width="22" height="3" rx="1" fill="#2B1C12" />
          <rect x="52" y="61" width="16" height="2" rx="1" fill="#C44D18" />
        </svg>
      );

    case 'svg-roasted-cashew':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="88" rx="28" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <path d="M35 18h50l4 62c0 4-3 7-8 7H39c-5 0-8-3-8-7l4-62Z" fill="#5A6E47" stroke="#3D4C2F" strokeWidth="1.5" />
          <rect x="41" y="34" width="38" height="36" rx="3" fill="#FAF4E8" />
          <path d="M55 46c0-4 6-6 9-2 2 3 0 8-4 8-3 0-5-3-5-6Z" fill="#D59A54" />
          <rect x="48" y="58" width="24" height="3" rx="1" fill="#2B1C12" />
        </svg>
      );

    case 'svg-kilishi-pack':
      return (
        <svg viewBox="0 0 120 100" className={sizeClass} fill="none">
          <ellipse cx="60" cy="88" rx="28" ry="4.5" fill="#C7B69E" opacity="0.55" />
          <path d="M34 18h52l3 62c0 4-3 7-7 7H38c-4 0-7-3-7-7l3-62Z" fill="#7D2918" stroke="#4F170C" strokeWidth="1.5" />
          <rect x="41" y="34" width="38" height="36" rx="3" fill="#FAF4E8" />
          <rect x="48" y="42" width="24" height="4" rx="1" fill="#7D2918" />
          <rect x="46" y="51" width="28" height="3" rx="1" fill="#2B1C12" />
          <rect x="51" y="58" width="18" height="2.5" rx="1" fill="#C44D18" />
        </svg>
      );

    default:
      return <Package className="w-10 h-10 text-[#6B574B]" strokeWidth={1.5} />;
  }
}

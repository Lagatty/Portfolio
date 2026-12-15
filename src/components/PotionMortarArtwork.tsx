import React from 'react';

export const PotionMortarArtwork: React.FC = () => {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070B13] select-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(56, 189, 248, 0.14) 0%, rgba(20, 184, 166, 0.08) 42%, rgba(6, 9, 15, 0.96) 100%)',
        }}
      />

      {/* Pixel-art alchemical mortar & potion flask illustration */}
      <svg
        viewBox="0 0 240 150"
        className="relative h-full w-full max-w-[360px]"
        shapeRendering="crispEdges"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle pixel star grid */}
        <rect x="28" y="26" width="4" height="4" fill="#38BDF8" fillOpacity="0.45" />
        <rect x="204" y="34" width="4" height="4" fill="#2DD4BF" fillOpacity="0.5" />
        <rect x="44" y="106" width="4" height="4" fill="#818CF8" fillOpacity="0.4" />
        <rect x="192" y="102" width="4" height="4" fill="#38BDF8" fillOpacity="0.35" />

        {/* Pestle (mazo) tilted into mortar */}
        <rect x="132" y="28" width="12" height="8" fill="#64748B" />
        <rect x="128" y="36" width="12" height="12" fill="#475569" />
        <rect x="124" y="48" width="12" height="14" fill="#334155" />
        <rect x="136" y="36" width="4" height="10" fill="#94A3B8" />

        {/* Rising glowing pixel potion sparks */}
        <rect x="108" y="32" width="4" height="4" fill="#7DD3FC" />
        <rect x="118" y="22" width="4" height="4" fill="#2DD4BF" />
        <rect x="98" y="44" width="4" height="4" fill="#38BDF8" fillOpacity="0.75" />
        <rect x="124" y="42" width="4" height="4" fill="#5EEAD4" fillOpacity="0.8" />

        {/* Mortar rim */}
        <rect x="76" y="60" width="88" height="10" fill="#334155" />
        <rect x="76" y="60" width="88" height="4" fill="#64748B" />
        {/* Glowing potion liquid inside rim */}
        <rect x="86" y="58" width="68" height="4" fill="#0EA5E9" />
        <rect x="96" y="56" width="24" height="4" fill="#38BDF8" />
        <rect x="124" y="56" width="16" height="4" fill="#2DD4BF" />

        {/* Mortar body (pixel cel-shaded stepped silhouette) */}
        <rect x="80" y="70" width="80" height="16" fill="#1E293B" />
        <rect x="80" y="70" width="18" height="16" fill="#334155" />
        <rect x="148" y="70" width="12" height="16" fill="#0F172A" />

        <rect x="86" y="86" width="68" height="14" fill="#1E293B" />
        <rect x="86" y="86" width="14" height="14" fill="#334155" />
        <rect x="142" y="86" width="12" height="14" fill="#0F172A" />

        {/* Glowing cyan rune on mortar front */}
        <rect x="116" y="76" width="8" height="4" fill="#38BDF8" />
        <rect x="112" y="80" width="4" height="8" fill="#38BDF8" />
        <rect x="124" y="80" width="4" height="8" fill="#38BDF8" />
        <rect x="116" y="88" width="8" height="4" fill="#2DD4BF" />

        {/* Mortar base */}
        <rect x="92" y="100" width="56" height="8" fill="#0F172A" />
        <rect x="84" y="108" width="72" height="8" fill="#1E293B" />
        <rect x="84" y="108" width="16" height="8" fill="#334155" />

        {/* Small side potion vial (left) */}
        <rect x="48" y="86" width="8" height="4" fill="#94A3B8" />
        <rect x="50" y="90" width="4" height="6" fill="#CBD5E1" />
        <rect x="44" y="96" width="16" height="20" fill="#0F172A" />
        <rect x="46" y="102" width="12" height="12" fill="#0EA5E9" />
        <rect x="48" y="104" width="4" height="6" fill="#7DD3FC" />

        {/* Ground pixel shadow */}
        <rect x="40" y="116" width="128" height="4" fill="#030508" fillOpacity="0.85" />
      </svg>

      <div className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between font-mono-tech text-[11px] text-slate-400">
        <span>VORACIUM STUDIOS</span>
        <span className="text-sky-400">ANDROID · MÓVIL</span>
      </div>
    </div>
  );
};

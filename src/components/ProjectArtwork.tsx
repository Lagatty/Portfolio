import React from 'react';

interface ProjectArtworkProps {
  variant: 'veldrak' | 'n8n';
}

export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({ variant }) => {
  if (variant === 'veldrak') {
    return (
      <div
        className="relative w-full h-full bg-[#090C14] overflow-hidden flex items-center justify-center select-none"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(56, 189, 248, 0.14) 0%, rgba(15, 23, 42, 0.45) 48%, rgba(6, 9, 15, 0.96) 100%)',
          }}
        />
        {/* Subtle geometric retro-arcane sigil */}
        <svg
          viewBox="0 0 400 225"
          className="relative w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="veldrak-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                stroke="rgba(148, 163, 184, 0.06)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="400" height="225" fill="url(#veldrak-grid)" />

          {/* Concentric arcane rings */}
          <circle
            cx="200"
            cy="108"
            r="64"
            stroke="rgba(56, 189, 248, 0.28)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle
            cx="200"
            cy="108"
            r="48"
            stroke="rgba(226, 232, 240, 0.16)"
            strokeWidth="1"
          />
          <polygon
            points="200,48 252,138 148,138"
            stroke="rgba(56, 189, 248, 0.45)"
            strokeWidth="1.25"
            fill="rgba(56, 189, 248, 0.04)"
          />
          <polygon
            points="200,162 245,84 155,84"
            stroke="rgba(148, 163, 184, 0.25)"
            strokeWidth="1"
          />
          {/* Central rune blade */}
          <path
            d="M200 64 L207 108 L200 152 L193 108 Z"
            fill="rgba(56, 189, 248, 0.25)"
            stroke="rgba(125, 211, 252, 0.7)"
            strokeWidth="1.2"
          />
          <circle cx="200" cy="108" r="5" fill="#38BDF8" />

          {/* Corner brackets */}
          <path d="M24 34 V20 H38" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.2" />
          <path d="M376 34 V20 H362" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.2" />
          <path d="M24 191 V205 H38" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.2" />
          <path d="M376 191 V205 H362" stroke="rgba(148, 163, 184, 0.35)" strokeWidth="1.2" />
        </svg>

        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono-tech text-slate-400">
          <span>VELDRAK · DARK REVENANT</span>
          <span className="text-sky-400/90">STEAM PC · UNREAL</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full bg-[#090D16] overflow-hidden flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 25% 30%, rgba(14, 165, 233, 0.1) 0%, transparent 55%), radial-gradient(circle at 80% 75%, rgba(99, 102, 241, 0.08) 0%, transparent 50%)',
        }}
      />
      <svg
        viewBox="0 0 400 225"
        className="relative w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="n8n-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1" fill="rgba(148, 163, 184, 0.14)" />
          </pattern>
        </defs>
        <rect width="400" height="225" fill="url(#n8n-dots)" />

        {/* Connection paths */}
        <path
          d="M114 112 C142 112, 146 82, 174 82"
          stroke="rgba(56, 189, 248, 0.45)"
          strokeWidth="1.5"
        />
        <path
          d="M114 112 C142 112, 146 142, 174 142"
          stroke="rgba(148, 163, 184, 0.35)"
          strokeWidth="1.5"
        />
        <path
          d="M242 82 C268 82, 272 112, 298 112"
          stroke="rgba(56, 189, 248, 0.45)"
          strokeWidth="1.5"
        />
        <path
          d="M242 142 C268 142, 272 112, 298 112"
          stroke="rgba(148, 163, 184, 0.35)"
          strokeWidth="1.5"
        />

        {/* Node 1: Trigger */}
        <rect
          x="44"
          y="92"
          width="70"
          height="40"
          rx="6"
          fill="#0F172A"
          stroke="rgba(148, 163, 184, 0.3)"
          strokeWidth="1.2"
        />
        <text
          x="79"
          y="116"
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Webhook
        </text>

        {/* Node 2: AI Agent */}
        <rect
          x="174"
          y="62"
          width="68"
          height="40"
          rx="6"
          fill="#0F172A"
          stroke="rgba(56, 189, 248, 0.65)"
          strokeWidth="1.2"
        />
        <text
          x="208"
          y="86"
          textAnchor="middle"
          fill="#7DD3FC"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Modelo IA
        </text>

        {/* Node 3: REST API */}
        <rect
          x="174"
          y="122"
          width="68"
          height="40"
          rx="6"
          fill="#0F172A"
          stroke="rgba(148, 163, 184, 0.3)"
          strokeWidth="1.2"
        />
        <text
          x="208"
          y="146"
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          API REST
        </text>

        {/* Node 4: Output */}
        <rect
          x="298"
          y="92"
          width="62"
          height="40"
          rx="6"
          fill="#0F172A"
          stroke="rgba(129, 140, 248, 0.5)"
          strokeWidth="1.2"
        />
        <text
          x="329"
          y="116"
          textAnchor="middle"
          fill="#C7D2FE"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          Acción
        </text>
      </svg>

      <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono-tech text-slate-400">
        <span>n8n · WORKFLOW AUTOMATION</span>
        <span className="text-indigo-300/90">EN DESARROLLO</span>
      </div>
    </div>
  );
};

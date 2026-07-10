import React from 'react';

interface InterpolLogoProps {
  className?: string;
  size?: number;
}

export default function InterpolLogo({ className = '', size = 80 }: InterpolLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} select-none`}
      aria-label="Official Interpol Emblem"
    >
      <defs>
        {/* Official Blue Gradients */}
        <radialGradient id="interpolBlue" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#005B94" />
          <stop offset="70%" stopColor="#002D54" />
          <stop offset="100%" stopColor="#001830" />
        </radialGradient>

        <linearGradient id="silverMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#E2E8F0" />
          <stop offset="70%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        <linearGradient id="lightBlueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00C4FF" />
          <stop offset="100%" stopColor="#0084D1" />
        </linearGradient>

        {/* Glow and shadow for authentic depth */}
        <filter id="emblemGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Main Dark Blue Circular Crest Background */}
      <circle cx="100" cy="100" r="92" fill="url(#interpolBlue)" stroke="#0091D6" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="86" stroke="#004C80" strokeWidth="1" opacity="0.6" />

      {/* Outer Interpol Flag Corners Red Accents (The four lightning elements) */}
      <g stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" opacity="0.95">
        {/* Top-Left Flash */}
        <path d="M 28,28 L 42,42 M 28,28 L 35,22 M 28,28 L 22,35" />
        {/* Top-Right Flash */}
        <path d="M 172,28 L 158,42 M 172,28 L 165,22 M 172,28 L 178,35" />
        {/* Bottom-Left Flash */}
        <path d="M 28,172 L 42,158 M 28,172 L 22,165 M 28,172 L 35,178" />
        {/* Bottom-Right Flash */}
        <path d="M 172,172 L 158,158 M 172,172 L 178,165 M 172,172 L 165,178" />
      </g>

      {/* Central Globe Circle */}
      <circle cx="100" cy="95" r="48" fill="#001F3D" stroke="url(#lightBlueGrad)" strokeWidth="2.5" />

      {/* Globe Latitudes & Longitudes */}
      <g stroke="#0091D6" strokeWidth="1" opacity="0.85">
        {/* Horizontal Parallels */}
        <line x1="54" y1="80" x2="146" y2="80" />
        <line x1="52" y1="95" x2="148" y2="95" />
        <line x1="54" y1="110" x2="146" y2="110" />
        <line x1="64" y1="65" x2="136" y2="65" />
        <line x1="64" y1="125" x2="136" y2="125" />

        {/* Vertical Meridians (Ellipses) */}
        <ellipse cx="100" cy="95" rx="32" ry="48" fill="none" />
        <ellipse cx="100" cy="95" rx="16" ry="48" fill="none" />
        <line x1="100" y1="47" x2="100" y2="143" />
      </g>

      {/* Symmetrical Olive Wreath (Surrounding the central globe) */}
      <g fill="url(#lightBlueGrad)" opacity="0.95">
        {/* Left Olive Branch Leaf Clusters */}
        <path d="M 54,128 C 42,118 38,102 42,82 C 44,72 48,64 53,56 C 51,62 50,68 50,75 C 46,95 50,115 60,128 Z" opacity="0.3" />
        <path d="M 44,75 Q 36,68 28,74 Q 37,82 44,75 Z" />
        <path d="M 41,92 Q 31,88 24,96 Q 34,101 41,92 Z" />
        <path d="M 43,109 Q 33,108 26,118 Q 36,120 43,109 Z" />
        <path d="M 48,124 Q 39,128 35,140 Q 44,138 48,124 Z" />

        {/* Right Olive Branch Leaf Clusters */}
        <path d="M 146,128 C 158,118 162,102 158,82 C 156,72 152,64 147,56 C 149,62 150,68 150,75 C 154,95 150,115 140,128 Z" opacity="0.3" />
        <path d="M 156,75 Q 164,68 172,74 Q 163,82 156,75 Z" />
        <path d="M 159,92 Q 169,88 176,96 Q 166,101 159,92 Z" />
        <path d="M 157,109 Q 167,108 174,118 Q 164,120 157,109 Z" />
        <path d="M 152,124 Q 161,128 165,140 Q 156,138 152,124 Z" />
      </g>

      {/* The Sword (Passing vertically through the center behind/over elements) */}
      <g filter="url(#emblemGlow)">
        {/* Blade */}
        <path d="M 98.5,22 L 101.5,22 L 101.5,152 L 98.5,152 Z" fill="url(#silverMetal)" />
        {/* Blade Tip */}
        <path d="M 98.5,22 L 100,12 L 101.5,22 Z" fill="#FFFFFF" />
        {/* Blade Shadow Center-line */}
        <line x1="100" y1="12" x2="100" y2="152" stroke="#475569" strokeWidth="0.5" />

        {/* Guard / Crossbar */}
        <path d="M 85,152 C 85,150 115,150 115,152 L 112,156 L 88,156 Z" fill="url(#silverMetal)" stroke="#334155" strokeWidth="0.5" />
        {/* Grip */}
        <rect x="97" y="156" width="6" height="18" rx="1" fill="#475569" stroke="url(#silverMetal)" strokeWidth="0.5" />
        {/* Pommel */}
        <circle cx="100" cy="178" r="4.5" fill="url(#silverMetal)" stroke="#334155" strokeWidth="0.5" />
      </g>

      {/* The Scales of Justice (Overlaid on center-upper portion) */}
      <g stroke="url(#silverMetal)" strokeWidth="1.5" fill="none" filter="url(#emblemGlow)">
        {/* Central Balance Beam (Crossbar) */}
        <path d="M 68,76 L 132,76" strokeWidth="2.2" strokeLinecap="round" />
        
        {/* Left Scale Strings */}
        <line x1="68" y1="76" x2="56" y2="102" strokeWidth="0.8" />
        <line x1="68" y1="76" x2="80" y2="102" strokeWidth="0.8" />
        {/* Left Pan */}
        <path d="M 52,102 L 84,102 C 82,109 54,109 52,102 Z" fill="url(#silverMetal)" strokeWidth="0.5" />

        {/* Right Scale Strings */}
        <line x1="132" y1="76" x2="120" y2="102" strokeWidth="0.8" />
        <line x1="132" y1="76" x2="144" y2="102" strokeWidth="0.8" />
        {/* Right Pan */}
        <path d="M 116,102 L 148,102 C 146,109 118,109 116,102 Z" fill="url(#silverMetal)" strokeWidth="0.5" />
        
        {/* Center Hanger Pivot */}
        <circle cx="100" cy="76" r="2" fill="#FFFFFF" stroke="none" />
      </g>

      {/* Arched Text: O.I.P.C. on left, I.C.P.O. on right */}
      {/* Curved paths specifically for text positioning */}
      <path id="leftTextPath" d="M 32,110 A 70,70 0 0,1 100,28" fill="none" />
      <path id="rightTextPath" d="M 100,28 A 70,70 0 0,1 168,110" fill="none" />
      <path id="bottomTextPath" d="M 40,150 A 68,68 0 0,0 160,150" fill="none" />

      <g fill="#FFFFFF" fontFamily="sans-serif" fontWeight="900" fontSize="10px" letterSpacing="0.8px" opacity="0.95">
        <text dy="-4">
          <textPath href="#leftTextPath" startOffset="10%">
            O.I.P.C.
          </textPath>
        </text>
        <text dy="-4">
          <textPath href="#rightTextPath" startOffset="50%">
            I.C.P.O.
          </textPath>
        </text>
      </g>

      {/* "INTERPOL" Text at the bottom center */}
      <g fill="#FFFFFF" fontFamily="sans-serif" fontWeight="900" fontSize="13px" letterSpacing="2px" filter="url(#emblemGlow)">
        <text dy="10">
          <textPath href="#bottomTextPath" startOffset="50%" textAnchor="middle">
            INTERPOL
          </textPath>
        </text>
      </g>
    </svg>
  );
}

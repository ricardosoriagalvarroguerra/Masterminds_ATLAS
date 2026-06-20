// Icon.tsx — chart-type glyphs for the indicator model (líneas / área /
// columnas / dispersión / tabla).

import type { ChartType } from "../types";

export function ChartIcon({ type, size = 17 }: { type: ChartType; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (type) {
    case "line":
      return (
        <svg {...common}>
          <polyline points="4,16 9,10 13,13 20,5" />
        </svg>
      );
    case "area":
      return (
        <svg {...common}>
          <polyline points="4,16 9,10 13,13 20,5" />
          <path d="M4 16 L9 10 L13 13 L20 5 L20 20 L4 20 Z" fill="currentColor" opacity={0.18} stroke="none" />
        </svg>
      );
    case "bar":
      return (
        <svg {...common}>
          <rect x={4} y={11} width={4} height={8} />
          <rect x={10} y={7} width={4} height={12} />
          <rect x={16} y={4} width={4} height={15} />
        </svg>
      );
    case "scatter":
      return (
        <svg {...common}>
          <circle cx={7} cy={15} r={1.6} />
          <circle cx={12} cy={9} r={1.6} />
          <circle cx={16} cy={14} r={1.6} />
          <circle cx={18} cy={7} r={1.6} />
        </svg>
      );
    case "table":
      return (
        <svg {...common}>
          <rect x={4} y={4} width={16} height={16} rx={1} />
          <line x1={4} y1={10} x2={20} y2={10} />
          <line x1={12} y1={4} x2={12} y2={20} />
        </svg>
      );
    default:
      return null;
  }
}

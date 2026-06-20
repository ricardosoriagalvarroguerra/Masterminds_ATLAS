// palettes.ts — chart color palettes. "brand" leads with the Masterminds cyan.

export interface Palette {
  key: string;
  label: string;
  colors: string[];
}

export const PALETTES: Record<string, Palette> = {
  brand: {
    key: "brand",
    label: "Ejecutiva",
    colors: ["#2E97A7", "#1C4E68", "#A6824A", "#3E875F", "#B65A41", "#5b6f9a", "#9a7bb0", "#C49A5A"],
  },
  cool: {
    key: "cool",
    label: "Azules",
    colors: ["#0F3445", "#1C4E68", "#2E7D8C", "#5BAEBC", "#8fb3bd", "#b9ccd2"],
  },
  warm: {
    key: "warm",
    label: "Cálida",
    colors: ["#6E4E26", "#A6824A", "#C49A5A", "#B65A41", "#C77D3A", "#8a948f"],
  },
  mono: {
    key: "mono",
    label: "Grises",
    colors: ["#1B2A33", "#3a4a54", "#5c6661", "#8a948f", "#aab2b0", "#cdd3d1"],
  },
  terminal: {
    key: "terminal",
    label: "Terminal",
    colors: ["#57C2D2", "#E8A33D", "#86C440", "#EC5B57", "#5B8FF9", "#B58CE0", "#D9C04A", "#7FD1B9"],
  },
};

export const PALETTE_KEYS = Object.keys(PALETTES);

export function paletteColors(key: string): string[] {
  return (PALETTES[key] || PALETTES.brand).colors;
}

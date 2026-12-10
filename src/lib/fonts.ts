import { Inter, Playfair_Display, Poppins } from "next/font/google";
import type { FONT_KEYS } from "./page-config";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });

export const FONT_VARS = [inter.variable, playfair.variable, poppins.variable].join(" ");

export const FONTS: Record<(typeof FONT_KEYS)[number], { label: string; family: string }> = {
  inter: { label: "Inter (clean sans-serif)", family: "var(--font-inter), system-ui, sans-serif" },
  playfair: { label: "Playfair Display (elegant serif)", family: "var(--font-playfair), Georgia, serif" },
  poppins: { label: "Poppins (friendly, rounded)", family: "var(--font-poppins), system-ui, sans-serif" },
};
/* Ce que l'app actuelle (src/c4c.js, window.__cadranModel) donne au cadran. */
export type Model = {
  now: number;
  rec: { in: string; lo: string; li: string; out: string };
  leave: string; workMin: number; target: number; workDay: boolean;
  step: { k: string; l: string } | null; due: string;
  events: { id: string; title: string; kind: string; col: string; time: string; dur: number }[];
  move: { v: number; g: number }; sess: { v: number; g: number }; steps: { v: number; g: number };
};

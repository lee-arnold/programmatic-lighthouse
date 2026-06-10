import config from "./config.json" with { type: "json" };

export type Config = typeof config;

type Stats = {
  performance: number[];
  seo: number[];
  lcp: number[];
  cls: number[];
  tbtMs: number[];
  fcpMs: number[];
  mainthreadWorkMs: number[];
  bootupTimeMs: number[];
  totalPageWeight: number[];
  speedIndexMs: number[];
};

type Pages = keyof Config["pages"];

export type Scores = Record<Pages, Stats>;

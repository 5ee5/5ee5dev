/**
 * Site themes: an easter egg behind the fastfetch colour blocks on the home
 * page. A pick lasts until the next full page load and is never saved. Each
 * theme sets every colour token from globals.css, plus the five blocks.
 * The first is the default, and must match the `@theme` block in globals.css.
 */
export const THEMES = [
  {
    name: "green",
    swatches: ["#052e16", "#166534", "#22c55e", "#4ade80", "#bbf7d0"],
    colors: {
      background: "#040a06",
      surface: "#06100a",
      raised: "#0a1a10",
      edge: "#1d4a2c",
      accent: "#166534",
      "accent-text": "#4ade80",
      "on-accent": "#d9ffe4",
      foreground: "#c6f6d3",
      muted: "#6fbf88",
      header: "#071209",
      "on-header": "#8ff0ad",
    },
  },
  {
    name: "gentoo",
    swatches: ["#1f1a33", "#54487a", "#7a6aa8", "#a89bd1", "#ddd9ec"],
    colors: {
      background: "#07060c",
      surface: "#0c0a14",
      raised: "#16131f",
      edge: "#3a3157",
      accent: "#54487a",
      "accent-text": "#b3a7dd",
      "on-accent": "#f0edfa",
      foreground: "#dcd6ee",
      muted: "#9286bb",
      header: "#0d0b16",
      "on-header": "#c9bfe9",
    },
  },
  {
    name: "arch",
    swatches: ["#08263a", "#0f5f8f", "#1793d1", "#5ab9ea", "#c4e6f7"],
    colors: {
      background: "#03090e",
      surface: "#051019",
      raised: "#0a1b28",
      edge: "#174a6b",
      accent: "#0f5f8f",
      "accent-text": "#5ab9ea",
      "on-accent": "#e0f3fd",
      foreground: "#c9e7f7",
      muted: "#6aa9cc",
      header: "#06121c",
      "on-header": "#8fd0f2",
    },
  },
  {
    name: "firefox",
    swatches: ["#3b1204", "#a8400f", "#ff7139", "#ffa45e", "#ffe0c7"],
    colors: {
      background: "#0d0502",
      surface: "#150904",
      raised: "#221008",
      edge: "#5a2410",
      accent: "#a8400f",
      "accent-text": "#ffa45e",
      "on-accent": "#fff0e3",
      foreground: "#fbdcc4",
      muted: "#d08a5c",
      header: "#170a05",
      "on-header": "#ffc08f",
    },
  },
  {
    // The Loopback 88x31 button: white on black with grey rules.
    name: "loopback",
    swatches: ["#000000", "#333333", "#777777", "#bbbbbb", "#ffffff"],
    colors: {
      background: "#000000",
      surface: "#050505",
      raised: "#141414",
      edge: "#4a4a4a",
      accent: "#ffffff",
      "accent-text": "#ffffff",
      "on-accent": "#000000",
      foreground: "#d4d4d4",
      muted: "#8c8c8c",
      header: "#000000",
      "on-header": "#ffffff",
    },
  },
  {
    // The pre1ude.dev 88x31 button: hot pink fading to pale pink on black and plum.
    name: "pre1ude",
    swatches: ["#402d3a", "#8f0049", "#e60076", "#f26bb0", "#e9cee1"],
    colors: {
      background: "#0a0508",
      surface: "#110810",
      raised: "#1c0f19",
      edge: "#4d2a42",
      accent: "#a3005a",
      "accent-text": "#ff4fa8",
      "on-accent": "#ffe6f3",
      foreground: "#f0dce9",
      muted: "#b67fa2",
      header: "#12080f",
      "on-header": "#ff8cc6",
    },
  },
] as const;

export type ThemeName = (typeof THEMES)[number]["name"];
export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME = THEMES[0];

/**
 * The colour overrides for every theme but the default, which @theme already
 * sets, and the rules that show only the current theme's copy of a ThemedImage.
 */
export const themeCss = [
  `:root:not([data-theme]) [data-themed]:not([data-themed="${DEFAULT_THEME.name}"]){display:none}`,
  ...THEMES.slice(1).map((t) => {
    const vars = [
      ...Object.entries(t.colors).map(([k, v]) => `--color-${k}:${v}`),
      ...t.swatches.map((v, i) => `--color-swatch-${i + 1}:${v}`),
    ];
    return (
      `:root[data-theme="${t.name}"]{${vars.join(";")}}` +
      `:root[data-theme="${t.name}"] [data-themed]:not([data-themed="${t.name}"]){display:none}`
    );
  }),
].join("");


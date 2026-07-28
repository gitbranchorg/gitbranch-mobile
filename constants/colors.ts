/**
 * Semantic design tokens for GitBranch Mobile.
 *
 * Mirrors the dark palette used by the gitbank web artifact's `.dark` theme
 * (artifacts/gitbank/src/index.css) so both artifacts share one visual identity.
 * The app is always dark, matching the DApp; `light` and `dark` intentionally
 * point at the same values.
 */

const dark = {
  text: "#d8e6f4",
  tint: "#4e72ff",

  background: "#090d17",
  foreground: "#d8e6f4",

  card: "#101828",
  cardForeground: "#d8e6f4",
  cardBorder: "#1c2737",

  popover: "#121a2b",
  popoverForeground: "#d8e6f4",

  primary: "#4e72ff",
  primaryForeground: "#ffffff",

  secondary: "#1a2232",
  secondaryForeground: "#a3bbd3",

  muted: "#161e2c",
  mutedForeground: "#6e8099",

  accent: "#1a2232",
  accentForeground: "#6682ff",

  destructive: "#d43535",
  destructiveForeground: "#fafafa",

  success: "#22c55e",
  warning: "#f0a732",

  border: "#212e40",
  input: "#1a2232",

  sidebar: "#060810",
  sidebarAccent: "#131b28",
};

const colors = {
  light: dark,
  dark,
  radius: 14,
};

export default colors;

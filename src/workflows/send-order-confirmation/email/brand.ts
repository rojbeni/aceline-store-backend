// Mirrors the storefront theme (aceline-store src/styles/globals.css, light mode).
// Email clients ignore CSS variables, so the values are inlined.
export const COLORS = {
  ink: "#101319",
  inkMuted: "#53565f",
  lime: "#c3f400",
  limeInk: "#3d4d00",
  page: "#f2f3f6",
  card: "#ffffff",
  panel: "#f7f8fa",
  border: "#e5e7eb",
  white: "#ffffff",
  footerText: "#c2c6d0",
  footerMuted: "#8b8f99",
} as const

// Barlow Condensed loads in Apple Mail and iOS; other clients fall back to a system condensed face
export const DISPLAY_FONT = "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif"
export const BODY_FONT = "Geist, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
export const FONTS_STYLESHEET_URL = "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=swap"

export const BRAND_NAME = "Match Point"

export const CONTACT = {
  phoneLabel: "+216 21 614 007",
  phoneUrl: "tel:+21621614007",
  whatsappUrl: "https://wa.me/21621614007",
  facebookUrl: "https://www.facebook.com/match.point.916051",
} as const

export const REASSURANCES = ["Inspecté en 20 points", "Livraison en 2 jours", "10 jours pour retourner"]

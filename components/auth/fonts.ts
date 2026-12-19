import localFont from "next/font/local";

/** Clean UI face for auth forms and supporting copy. */
export const authSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "400 800",
  variable: "--font-auth-sans",
  display: "swap",
});

/** Warm display face for brand headlines — hospitality + premium SaaS. */
export const authDisplay = localFont({
  src: [
    {
      path: "./fonts/fraunces-latin-wght-normal.woff2",
      weight: "500 700",
      style: "normal",
    },
    {
      path: "./fonts/fraunces-latin-wght-italic.woff2",
      weight: "500 700",
      style: "italic",
    },
  ],
  variable: "--font-auth-display",
  display: "swap",
});

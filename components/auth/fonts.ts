import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";

/** Clean UI face for auth forms and supporting copy. */
export const authSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-auth-sans",
  display: "swap",
});

/** Warm display face for brand headlines — hospitality + premium SaaS. */
export const authDisplay = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-auth-display",
  display: "swap",
});

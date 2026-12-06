import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { MotionConfig } from "@/components/ui/MotionConfig";
import "@/styles/globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "HabitUp", template: "%s · HabitUp" },
  description: "Small habits. Big glow-up. Check in daily, grow your streaks and hype up your friends.",
};

export const viewport: Viewport = {
  themeColor: "#7b4dff",
};

export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} antialiased`}>
      <body className="min-h-dvh bg-cream text-ink">
        <MotionConfig>
          {children}
          {modal}
        </MotionConfig>
      </body>
    </html>
  );
}

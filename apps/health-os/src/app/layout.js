import "../globals.css";
import { Toaster } from "sonner";
import { Plus_Jakarta_Sans, DM_Mono } from "next/font/google";

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--nf-jakarta",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--nf-mono",
});

export const metadata = {
  title: "ACME Anima",
  description:
    "Your personal life operating system. Health, finance, productivity, lifestyle — all in one place.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${jakartaSans.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased font-display">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}

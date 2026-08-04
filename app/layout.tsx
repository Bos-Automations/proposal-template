import type { Metadata } from "next";
import { Montserrat, Barlow } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

// TODO: swap fonts to match your brand if desired (next/font/google)
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE.projectTitle} | ${SITE.companyName}`,
  description: `${SITE.projectTitle} proposal for ${SITE.propertyAddress} — prepared by ${SITE.companyName}.`,
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          // Apply the saved (or system) theme before paint to avoid a flash.
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}if(t==='light'){document.documentElement.classList.add('light')}}catch(e){}})();",
          }}
        />
      </head>
      <body className={`${montserrat.variable} ${barlow.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}

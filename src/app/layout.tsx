import type {Metadata} from 'next';
import localFont from 'next/font/local';
import {description, site, title} from './site';
import './globals.css';
import './hero.css';
import './sections.css';
import './print.css';

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-sans',
});
const mono = localFont({
  src: '../../node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: site,
  title,
  description,
  alternates: {canonical: '/'},
  openGraph: {
    type: 'profile',
    title,
    description,
    url: '/',
    locale: 'en_MY',
    images: [{url: '/sky/night.webp', width: 1672, height: 941, alt: 'Illustrated skyline of Kuala Lumpur at dusk'}],
  },
  twitter: {card: 'summary_large_image', title, description, images: ['/sky/night.webp']},
};

// Start fetching just the selected artwork before CSS and hydration.
const initialTheme = `(() => {
  let light = false;
  try { light = localStorage.getItem("theme") === "light" } catch {}
  if (light) document.documentElement.dataset.theme = "light";
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.href = "/sky/" + (light ? "day" : "night") + (matchMedia("(max-width:720px)").matches ? "-mobile" : "") + ".webp";
  document.head.append(preload);
})();`;

export default function Layout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={sans.variable + ' ' + mono.variable}>
      <head>
        <script dangerouslySetInnerHTML={{__html: initialTheme}} />
      </head>
      <body>{children}</body>
    </html>
  );
}

import type {Metadata, Viewport} from 'next';
import localFont from 'next/font/local';
import {description, site, title} from './site';
import './globals.css';
import './scene.css';
import './sections.css';
import './print.css';

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2',
  weight: '200 900',
  declarations: [{prop: 'font-stretch', value: '75% 125%'}],
  variable: '--font-sans',
});
// Geist Pixel with each glyph’s squares merged into one outline. The original took over a second to lay out at simulated phone speed.
const pixel = localFont({
  src: '../fonts/pixel.woff2',
  weight: '400',
  variable: '--font-pixel',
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

export const viewport: Viewport = {
  themeColor: [{color: '#040826'}],
};

// Before first paint: restore the theme, decide whether the page may move, and fetch only the painting in use.
const boot = `(() => {
  const root = document.documentElement;
  let light = false;
  try { light = localStorage.getItem("theme") === "light" } catch {}
  if (light) root.dataset.theme = "light";
  if (matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 560px)").matches) root.classList.add("motion");
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "image";
  preload.fetchPriority = "high";
  preload.href = "/sky/" + (light ? "day" : "night") + (matchMedia("(max-aspect-ratio: 1/1)").matches ? "-mobile" : "") + ".webp";
  document.head.append(preload);
})();`;

export default function Layout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={sans.variable + ' ' + pixel.variable}>
      <head>
        <script dangerouslySetInnerHTML={{__html: boot}} />
      </head>
      <body>{children}</body>
    </html>
  );
}

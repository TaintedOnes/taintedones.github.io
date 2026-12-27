# Skyline artwork

The built-in ImageGen tool created the evening illustration, then used it as the reference for a matching morning scene. The skyline and character are original illustrations. The project previews are screenshots of the live sites, and the mining photographs are real.

The desktop backgrounds are [night.webp](../public/sky/night.webp) and [day.webp](../public/sky/day.webp). Smaller displays use [night-mobile.webp](../public/sky/night-mobile.webp) and [day-mobile.webp](../public/sky/day-mobile.webp). These are WebP encodings for the website. Keep the CSS media query and the early preload in `layout.tsx` in sync when changing them.

## The cat and the portrait

The cat on the ledge is Wilson’s ragdoll, drawn by hand on a 46 × 46 grid at two painting pixels per cell and painted into all four backgrounds. Its left ear starts at 1501, 663 in the painting’s own pixels.

[portrait-night.webp](../public/assets/portrait-night.webp) and [portrait-day.webp](../public/assets/portrait-day.webp) stand in for a photograph of Wilson. They keep the hair, jacket and T-shirt but use simplified features, with the same cat and a crop of the matching background. They are drawn on a 100 × 119 grid, saved at eight pixels per cell and lossless. [blink-night.webp](../public/assets/blink-night.webp) and [blink-day.webp](../public/assets/blink-day.webp) hold only the closed eyes and line up with them exactly.

## Files that depend on the paintings

These were traced over the two paintings. If a painting changes shape, they have to be redrawn. A change of colour alone does not affect them.

- [scene-map.webp](../public/sky/scene-map.webp) tells the shader how far away each pixel is. It is lossless and must stay that way.
  - Red is the layer in steps of 50: 0 sky, 50 hills and haze, 100 the landmark towers and tall blocks, 150 the nearer city, 200 the rooftop. An extra 20 marks pixels that carry the outline of something nearer.
  - Green is the distance along the expressway and blue is the lane, in steps of 60. They drive the moving traffic.
- [city-mask.webp](../public/sky/city-mask.webp) and [city-mask-mobile.webp](../public/sky/city-mask-mobile.webp) are the silhouettes that stand in front of the lettering when WebGL is unavailable.
- The shader also has the positions of the laptop, the sun or moon, the two meteors and the cat’s eyes, in the painting’s own 1672 × 941 pixels. They are at the top of `skyline.glsl.ts`, in `nightAt` and in `main`.

## Lettering and pixel font

[lettering.ts](../src/data/lettering.ts) holds the outlines of WILSON and LET’S TALK, exported from Mona Sans with a wide and a tall version of each.

[pixel.woff2](../src/fonts/pixel.woff2) is based on Geist Pixel. The original draws every pixel as a separate shape, which took over a second to lay out at simulated phone speed. This build merges the pixels of each letter into one outline. It covers basic Latin letters, digits and punctuation, plus the middle dot, dashes and curly apostrophe. Any other character falls back to a system font. The [licence](../src/fonts/pixel-LICENSE.txt) is the SIL Open Font License.

## Original generation prompt

```text
Landscape 16:9 full-bleed cinematic pixel art key visual, a beautiful pixel art night panorama of Kuala Lumpur at the end of blue hour. Artwork ONLY, no text or lettering. Designed to be a developer's portfolio wallpaper. Rich, crisp, sophisticated retro Japanese 16-bit game background aesthetic, a master pixel artist's deliberate clusters of tiny square pixels and stepped silhouettes, layered parallax, exquisite lighting, magical yet contemplative. A cohesive limited palette of dark midnight ink navy, saturated ultramarine, periwinkle, mauve lavender, apricot and coral pink highlights.
STRICT ASYMMETRICAL COMPOSITION: The entire left 48 percent is quiet very DARK ink navy negative space, mostly deep night sky, tiny sparse stars, a few very faint horizontal clouds and distant dark silhouettes of low hills and rooftops at the very bottom. No main objects on the left. The top edge is dark navy throughout. All the breathtaking visual interest is concentrated on the RIGHT half. The night sky there opens into glowing violet-blue and warm pink-peach strips of sunset on the horizon amidst dramatically lit sweeping, long pixel clouds, scattered glistening stars, a couple delicate diagonal shooting stars, a small luminous warm ivory crescent moon high over the city. On the right stand the unmistakable majestic luminous Petronas Twin Towers, both silver spires, bridge and ringed floors drawn accurately, rising up to y=25 percent, centered at x=76 percent of the canvas. Slim Menara KL tower at x=59 percent, shorter than Twin Towers. A dense atmospheric Malaysian skyline recedes into mist, tiny sparkling warm gold and cool white windows, vibrant ribbons of traffic.
A charming story in the lower right foreground: on a shadowy pixel-art rooftop ledge at x=82 percent, a small solitary young adult man with short messy black hair in a dark hoodie, viewed from behind, sitting casually with a glowing open laptop, looking out at the skyline. Subtle lilac rim light catching his edges. A tiny cat sits near him. Together occupy only the lower right quarter, not blocking the landmark spires. Frame the bottom edge with dark shadowy foliage and rooftop details in very deep ink blue. Top and bottom edges dark for smooth fading. Meticulous sharp blocky pixel art, nostalgic, celestial, immersive and tranquil. No text, no logo, no signature, no UI, no borders, no photography or soft digital painting.
```

## Morning variation prompt

```text
Use case: lighting-weather. Change only the time of day in the provided pixel art illustration to a luminous, beautiful, serene morning, keeping the exact original 16:9 composition and precise positions of the twin towers, the KL tower, the silhouette of the city, the expressway, the young man sitting behind his laptop, the cat and rooftop. Pixel art. The entire sky on the LEFT half should be very pale cool airy powder blue nearly white, clear open negative space, plain and light enough for very dark text to be put there later. Sky blue and soft white golden peach sunlit pixel clouds on the RIGHT, sunshine, a few distant tiny birds. Replace the moon with a small glowing soft gold sun disc, remove stars. Fresh periwinkle, sky blue and blush peach haze, sage green foliage. Soft azure, lavender blue shades to the shadows of the city. Keep the satisfying dark contrast in the foreground on the right. Retain the beautiful detailed pixel art style. NO letters, no text or UI.
```

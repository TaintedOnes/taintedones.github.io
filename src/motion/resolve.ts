/** Columns of blocks at each step, from a handful of squares to nearly sharp. */
const STEPS = [6, 10, 16, 26, 44, 80];
const BEAT = 95;

/** Brings a picture into focus the way the skyline is made: coarse pixels first. */
export function resolve(holder: HTMLElement) {
  // The portrait has a night and a day version, and only one of them is showing.
  const image = [...holder.querySelectorAll('img')].find(img => img.getClientRects().length);
  if (!image || holder.classList.contains('resolved')) return;
  const surface = document.createElement('canvas');
  const pen = surface.getContext('2d');
  const finish = () => {
    surface.remove();
    holder.classList.add('resolved');
  };
  image.loading = 'eager';
  image.decode().then(() => {
    if (!pen) return finish();
    const {width, height} = image.getBoundingClientRect();
    // Match object-fit: cover and object-position so the sharp photo lands exactly on the blocks.
    const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const [sw, sh] = [width / cover, height / cover];
    const [px, py] = getComputedStyle(image)
      .objectPosition.split(' ')
      .map(value => parseFloat(value) / 100);
    const sx = (image.naturalWidth - sw) * px;
    const sy = (image.naturalHeight - sh) * py;
    surface.setAttribute('aria-hidden', 'true');
    holder.append(surface);
    let step = 0;
    const paint = () => {
      if (step === STEPS.length) return finish();
      surface.width = STEPS[step];
      surface.height = Math.max(1, Math.round((STEPS[step] * height) / width));
      pen.imageSmoothingQuality = 'high';
      pen.drawImage(image, sx, sy, sw, sh, 0, 0, surface.width, surface.height);
      step++;
      setTimeout(paint, BEAT);
    };
    paint();
  }, finish);
}

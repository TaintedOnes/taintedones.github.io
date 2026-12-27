import {talk, wilson, type Drawing} from '../data/lettering';
import {fragment, vertex} from './skyline.glsl';

export type Camera = {
  scene: 'hero' | 'finale' | null;
  /** 0 = on the rooftop, 1 = inside the laptop screen. */
  dive: number;
  /** Finale only: how far the sun (or dusk) has come. */
  turn: number;
  /** 0 = title below the horizon, 1 = in place. */
  rise: number;
  /** 0 = before the lights come on, 1 = awake. */
  wake: number;
};

const NAMES = [
  'uView', 'uCentre', 'uPointer', 'uArt', 'uCrop', 'uTitleBox', 'uNight', 'uDay', 'uMap', 'uTitle', 'uScale', 'uTime',
  'uPush', 'uDive', 'uCentred', 'uPage', 'uDawn', 'uWake', 'uTitleDrop', 'uTitleOn', 'uFade', 'uPaper',
  'uGround',
  'uFrom',
] as const; // prettier-ignore

const UPRIGHT = '(max-aspect-ratio: 1/1)';
// The upright painting is a crop of the wide one, scaled to 752 px tall.
const CROPS = {wide: [0, 0, 1, 1], tall: [721 / 1672, 0, 951 / 1672, 1]} as const;
const PAD = 0.1;

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** The page background as 0–1 channels. Mid-transition browsers report either rgb() or color(srgb …). */
function colour(element: Element) {
  const value = getComputedStyle(element).getPropertyValue('--bg');
  const channels = value
    .match(/[\d.]+/g)!
    .map(Number)
    .slice(0, 3);
  return value.includes('srgb') ? channels : channels.map(channel => channel / 255);
}

/** A bitmap uploads without being decoded a second time on the main thread. */
async function picture(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return createImageBitmap(image, {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
}

export async function createSkyline(canvas: HTMLCanvasElement, camera: Camera, onLost: () => void) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, powerPreference: 'low-power'});
  if (!gl) throw new Error('WebGL 2 is not available');
  const root = document.documentElement;
  const isDay = () => root.dataset.theme === 'light';
  const shape = matchMedia(UPRIGHT).matches ? 'tall' : 'wide';
  const file = (day: boolean) => `/sky/${day ? 'day' : 'night'}${shape === 'tall' ? '-mobile' : ''}.webp`;

  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    return shader;
  }
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);

  const [map, first] = await Promise.all([picture('/sky/scene-map.webp'), picture(file(isDay()))]);
  // Asking for the result too early would block the page until the driver has finished compiling.
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR))
    await new Promise(resume => setTimeout(resume, 16));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) || 'The skyline shader did not link');
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  const uniform = Object.fromEntries(NAMES.map(name => [name, gl.getUniformLocation(program, name)])) as Record<
    (typeof NAMES)[number],
    WebGLUniformLocation | null
  >;

  function texture(source: TexImageSource, filter: number, mipmap = false) {
    const id = gl!.createTexture();
    gl!.bindTexture(gl!.TEXTURE_2D, id);
    gl!.pixelStorei(gl!.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl!.NONE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, source);
    if (mipmap) gl!.generateMipmap(gl!.TEXTURE_2D);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, mipmap ? gl!.LINEAR_MIPMAP_LINEAR : filter);
    return id;
  }

  // Letters are drawn once, large, with room around them for the glow.
  function letters(drawing: Drawing) {
    const width = 2048;
    const scale = (width * (1 - 2 * PAD)) / drawing.width;
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = Math.round((drawing.height * scale) / (1 - 2 * PAD));
    const pen = surface.getContext('2d')!;
    pen.translate(width * PAD, surface.height * PAD);
    pen.scale(scale, scale);
    pen.fillStyle = '#fff';
    for (const letter of drawing.letters) pen.fill(new Path2D(letter));
    return texture(surface, gl!.LINEAR, true);
  }

  const maps = texture(map, gl.NEAREST);
  const titles: {hero: WebGLTexture | null; finale?: WebGLTexture | null} = {hero: letters(wilson[shape])};
  const paintings: {day?: WebGLTexture | null; night?: WebGLTexture | null} = {};
  paintings[isDay() ? 'day' : 'night'] = texture(first, gl.LINEAR);
  // The other time of day and the closing words can wait until the first frame is up.
  let ended = false;
  picture(file(!isDay())).then(image => {
    if (ended || gl.isContextLost()) return;
    paintings[paintings.day ? 'night' : 'day'] = texture(image, gl.LINEAR);
    titles.finale ??= letters(talk[shape]);
  }, onLost);

  type Layout = {art: number[]; title: number[]; centre: number[]; fade: number; height: number};
  const layouts: Partial<Record<'hero' | 'finale', Layout>> = {};
  let view = [0, 0];
  let scale = 1;

  function measure() {
    const box = canvas.getBoundingClientRect();
    view = [box.width, box.height];
    scale = Math.min(devicePixelRatio, 2);
    scale *= Math.min(1, Math.sqrt(3_600_000 / (view[0] * view[1] * scale * scale)));
    canvas.width = Math.round(view[0] * scale);
    canvas.height = Math.round(view[1] * scale);
    scale = canvas.width / view[0];
    gl!.viewport(0, 0, canvas.width, canvas.height);
    for (const [name, selector] of [
      ['hero', '#hero'],
      ['finale', '#contact'],
    ] as const) {
      const stage = document.querySelector(selector + ' .stage')!.getBoundingClientRect();
      const sky = document.querySelector<HTMLElement>(selector + ' .sky')!;
      const frame = sky.getBoundingClientRect();
      const [fx, fy] = getComputedStyle(sky)
        .backgroundPosition.split(' ')
        .map(value => parseFloat(value) / 100);
      // The same arithmetic as background-size: cover, then widened from the crop to the full painting.
      const [iw, ih] = [first.width, first.height];
      const cover = Math.max(frame.width / iw, frame.height / ih);
      const [cx, cy, cw, ch] = CROPS[shape];
      const full = [(iw * cover) / cw, (ih * cover) / ch];
      const x = frame.left - stage.left + (frame.width - iw * cover) * fx - cx * full[0];
      const y = frame.top - stage.top + (frame.height - ih * cover) * fy - cy * full[1];
      const word = [...document.querySelectorAll(selector + ' .lettering')]
        .map(svg => svg.getBoundingClientRect())
        .find(rect => rect.width > 0)!;
      const wide = word.width / (1 - 2 * PAD);
      const high = word.height / (1 - 2 * PAD);
      layouts[name] = {
        art: [x, y, ...full],
        title: [word.left - stage.left - wide * PAD, word.top - stage.top - high * PAD, wide, high],
        centre: [stage.width / 2, stage.height / 2],
        fade: shape === 'tall' ? 1 : 0,
        height: stage.height,
      };
    }
  }

  const aim = [0, 0];
  const pointer = [0, 0];
  const follow = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    aim[0] = (event.clientX / innerWidth) * 2 - 1;
    aim[1] = (event.clientY / innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', follow, {passive: true});
  window.addEventListener('resize', measure);
  canvas.addEventListener('webglcontextlost', onLost);
  measure();

  let theme = isDay() ? 1 : 0;
  let clock = 0;
  let last = performance.now();
  let shown = false;

  function draw() {
    const now = performance.now();
    const delta = Math.min(0.1, (now - last) / 1000);
    last = now;
    const layout = camera.scene && layouts[camera.scene];
    // Hidden between the two scenes. At full depth the screen is plain page colour anyway.
    const visible = !!layout && !document.hidden && !(camera.scene === 'hero' && camera.dive >= 0.999);
    if (visible !== shown) canvas.classList.toggle('on', (shown = visible));
    const goal = isDay() ? 1 : 0;
    if (!visible) {
      theme = goal;
      return;
    }
    const paused = root.hasAttribute('data-paused');
    if (!paused) clock += delta;
    if (paintings.day && paintings.night) theme += clamp(goal - theme, -delta / 1.5, delta / 1.5);
    const ease = 1 - Math.exp(-delta * 3.5);
    for (const axis of [0, 1]) pointer[axis] += ((paused ? 0 : aim[axis]) - pointer[axis]) * ease;

    const opening = camera.scene === 'hero';
    const {art, title, centre, fade, height} = layout;
    const turn = camera.turn;
    const dawn = theme + (1 - 2 * theme) * turn;
    const both = paintings.day && paintings.night;
    const deep = Math.pow(clamp(camera.dive / 0.94), 1.7);
    // Colours come from the live tokens, so the scene’s edges match the page exactly.
    const paper = colour(root);
    const ground = opening ? paper : colour(document.querySelector('.finale')!);

    gl!.uniform2f(uniform.uView, view[0], view[1]);
    gl!.uniform2f(uniform.uCentre, centre[0], centre[1]);
    gl!.uniform2f(uniform.uPointer, pointer[0] * camera.wake, pointer[1] * camera.wake);
    gl!.uniform4f(uniform.uArt, art[0], art[1], art[2], art[3]);
    const [cx, cy, cw, ch] = CROPS[shape];
    gl!.uniform4f(uniform.uCrop, cx, cy, cw, ch);
    gl!.uniform4f(uniform.uTitleBox, title[0], title[1], title[2], title[3]);
    gl!.uniform1f(uniform.uScale, scale);
    gl!.uniform1f(uniform.uTime, clock);
    gl!.uniform1f(uniform.uPush, 1 + 0.03 * camera.wake);
    gl!.uniform1f(uniform.uDive, Math.exp(deep * Math.log(52)));
    gl!.uniform1f(uniform.uCentred, smooth(0, 0.7, camera.dive));
    gl!.uniform1f(uniform.uPage, smooth(0.62, 0.97, camera.dive));
    gl!.uniform1f(uniform.uDawn, both ? dawn : theme);
    gl!.uniform1f(uniform.uWake, camera.wake);
    gl!.uniform1f(uniform.uTitleDrop, opening ? 0 : (1 - camera.rise) * height * 0.75);
    gl!.uniform1f(uniform.uTitleOn, opening || camera.rise > 0 ? 1 : 0);
    gl!.uniform1f(uniform.uFade, fade);
    gl!.uniform3fv(uniform.uPaper, paper);
    gl!.uniform3fv(uniform.uGround, ground);
    gl!.uniform1f(uniform.uFrom, theme);
    const bound = [
      [uniform.uNight, paintings.night ?? paintings.day],
      [uniform.uDay, paintings.day ?? paintings.night],
      [uniform.uMap, maps],
      [uniform.uTitle, opening ? titles.hero : (titles.finale ??= letters(talk[shape]))],
    ] as const;
    bound.forEach(([location, id], unitIndex) => {
      gl!.activeTexture(gl!.TEXTURE0 + unitIndex);
      gl!.bindTexture(gl!.TEXTURE_2D, id!);
      gl!.uniform1i(location, unitIndex);
    });
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  return {
    draw,
    measure,
    destroy() {
      ended = true;
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('resize', measure);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.classList.remove('on');
      gl.deleteProgram(program);
      for (const id of [maps, titles.hero, titles.finale, paintings.day, paintings.night]) if (id) gl.deleteTexture(id);
    },
  };
}

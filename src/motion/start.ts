import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {SplitText} from 'gsap/SplitText';
import {resolve} from './resolve';
import {createSkyline, type Camera} from './skyline';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) =>
  Array.from(scope.querySelectorAll<T>(selector));
const one = <T extends Element = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

/** Starts everything that moves and returns a function that puts the page back as it was. */
export function start() {
  const root = document.documentElement;
  const cleanups: (() => void)[] = [];
  const listen = <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) => {
    window.addEventListener(type, handler);
    cleanups.push(() => window.removeEventListener(type, handler));
  };

  const context = gsap.context(() => {});
  const parts = [
    () => skyline(cleanups),
    headings,
    () => career(listen),
    projects,
    () => keyboard(listen),
    () => magnets(cleanups),
  ];
  let stopped = false;
  // One part per task, so the page keeps responding while everything is wired up.
  (async () => {
    for (const part of parts) {
      if (stopped) return;
      context.add(part);
      await new Promise(resume => setTimeout(resume));
    }
    // Lettering and images settle after first layout.
    await document.fonts.ready;
    if (!stopped) ScrollTrigger.refresh();
  })();

  return () => {
    stopped = true;
    cleanups.forEach(cleanup => cleanup());
    context.revert();
    root.classList.remove('gl', 'still');
    root.removeAttribute('data-tone');
    root.removeAttribute('data-scene');
    all('[data-resolve]').forEach(holder => holder.classList.add('resolved'));
  };
}

/* ---- The skyline: dive into the laptop, then back out at the other end of the day ---- */

function skyline(cleanups: (() => void)[]) {
  const root = document.documentElement;
  const canvas = one<HTMLCanvasElement>('canvas.skyline');
  const camera: Camera = {scene: 'hero', dive: 0, turn: 0, rise: 1, wake: 0};
  const hero = {dive: 0};
  const finale = {dive: 1, turn: 0, rise: 0};
  const clock = one('.scene-clock');
  let where: Camera['scene'] = null;
  let arrived = false;
  let ended = false;

  const heroTimeline = gsap
    .timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 0.35},
    })
    .to(hero, {dive: 1, duration: 1}, 0)
    .to('#hero .stage-top, #hero .place, #hero .stage-copy', {opacity: 0, y: -36, duration: 0.2}, 0.02)
    .to('#hero .scrim, #hero .pause', {opacity: 0, duration: 0.3}, 0)
    // Faded links stay reachable by keyboard, but must not catch clicks.
    .set('#hero .stage-copy, #hero .pause', {pointerEvents: 'none'}, 0.2);
  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: self => (where = self.isActive ? 'hero' : where === 'hero' ? null : where),
  });

  gsap.set('.finale .scrim, .finale .stage-copy', {opacity: 0});
  gsap.set('.finale .stage-copy', {pointerEvents: 'none'});
  const finaleTimeline = gsap
    .timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: '.finale', start: 'top top', end: 'bottom bottom', scrub: 0.35},
    })
    .to(finale, {dive: 0, duration: 0.58}, 0)
    .fromTo('.finale .place', {opacity: 0}, {opacity: 1, duration: 0.1}, 0.3)
    .to(finale, {turn: 1, duration: 0.44}, 0.4)
    .to(finale, {rise: 1, duration: 0.34, ease: 'power2.out'}, 0.58)
    .to('.finale .scrim', {opacity: 1, duration: 0.14}, 0.78)
    .fromTo('.finale .stage-copy', {y: 40}, {opacity: 1, y: 0, duration: 0.14, ease: 'power1.out'}, 0.85)
    .set('.finale .stage-copy', {pointerEvents: 'auto'}, 0.92);
  ScrollTrigger.create({
    trigger: '.finale',
    start: 'top bottom',
    end: 'bottom top-=1',
    onToggle: self => (where = self.isActive ? 'finale' : where === 'finale' ? null : where),
  });
  // The header only changes with the finale once the finale is actually behind it.
  ScrollTrigger.create({
    trigger: '.finale',
    start: 'top 40px',
    end: 'bottom top-=1',
    onToggle: self => (arrived = self.isActive),
  });

  // Keyboard focus can land on copy that is faded out mid-scene. Bring the camera to it.
  const reveal = (selector: string, top: () => number) => {
    const copy = one(selector);
    const handler = () => {
      if (Number(getComputedStyle(copy).opacity) < 0.95) window.scrollTo({top: top(), behavior: 'instant'});
    };
    copy.addEventListener('focusin', handler);
    cleanups.push(() => copy.removeEventListener('focusin', handler));
  };
  reveal('#hero .stage-copy', () => 0);
  reveal('.finale .stage-copy', () => document.documentElement.scrollHeight);

  let scene: Awaited<ReturnType<typeof createSkyline>> | undefined;
  let time = '';
  const frame = () => {
    camera.scene = where;
    if (where === 'hero') Object.assign(camera, hero, {turn: 0, rise: 1});
    else if (where === 'finale') Object.assign(camera, finale);
    root.toggleAttribute('data-scene', arrived || (where === 'hero' && !!scene && hero.dive < 0.98));
    const flipped = arrived && finale.turn > 0.55;
    if (flipped !== root.hasAttribute('data-tone')) {
      if (flipped) root.dataset.tone = 'flip';
      else root.removeAttribute('data-tone');
    }
    if (where === 'finale') {
      // From sunset to sunrise in Kuala Lumpur, or the reverse in the daytime theme.
      const [from, length] = root.dataset.theme === 'light' ? [430, 730] : [1160, 710];
      const minutes = Math.round(from + length * finale.turn) % 1440;
      const next = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      if (next !== time) clock.textContent = time = next;
    }
    scene?.draw();
  };
  gsap.ticker.add(frame);

  const giveUp = () => {
    scene?.destroy();
    scene = undefined;
    if (ended) return;
    // No WebGL: the layered painting stays, without the runway the dive would need.
    root.classList.remove('gl');
    root.classList.add('still');
    heroTimeline.scrollTrigger?.kill();
    heroTimeline.progress(0).kill();
    finaleTimeline.scrollTrigger?.kill();
    finaleTimeline.progress(1).kill();
    ScrollTrigger.refresh();
  };
  createSkyline(canvas, camera, giveUp).then(async created => {
    scene = created;
    if (ended) return created.destroy();
    // Let the name finish rising before the canvas takes over in the same position.
    const rising = document
      .getAnimations()
      .filter(animation => (animation as CSSAnimation).animationName === 'ascend')
      .map(animation => animation.finished);
    await Promise.allSettled(rising);
    if (ended || !scene) return;
    root.classList.add('gl');
    scene.measure();
    gsap.to(camera, {wake: 1, duration: 2.8, ease: 'power1.inOut', overwrite: true});
  }, giveUp);

  cleanups.push(() => {
    ended = true;
    gsap.ticker.remove(frame);
    scene?.destroy();
  });
}

/* ---- Type and photographs ---- */

function headings() {
  for (const heading of all('[data-lines]')) {
    SplitText.create(heading, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'line',
      autoSplit: true,
      aria: 'none',
      onSplit: split =>
        gsap.from(split.lines, {
          yPercent: 112,
          duration: 1.15,
          stagger: 0.09,
          ease: 'expo.out',
          scrollTrigger: {trigger: heading, start: 'top 86%', once: true},
        }),
    });
  }
  // The introduction lights up word by word as it is read.
  SplitText.create('[data-kindle]', {
    type: 'words',
    autoSplit: true,
    aria: 'none',
    onSplit: split =>
      gsap.from(split.words, {
        // Still readable for anyone ahead of the light: at least 3:1 in both themes at this size.
        opacity: 0.5,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: {trigger: '[data-kindle]', start: 'top 80%', end: 'bottom 52%', scrub: 0.4},
      }),
  });
  gsap.from('.about-more > *', {
    y: 34,
    opacity: 0,
    duration: 1,
    stagger: 0.12,
    ease: 'expo.out',
    scrollTrigger: {trigger: '.about-more', start: 'top 88%', once: true},
  });
  all('[data-resolve]').forEach((holder, index) => {
    ScrollTrigger.create({
      trigger: holder,
      start: 'top 84%',
      once: true,
      onEnter: () => gsap.delayedCall(holder.closest('.racks') ? (index % 4) * 0.13 : 0, resolve, [holder]),
    });
  });
}

/* ---- Career street ---- */

function career(
  listen: <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) => void,
) {
  const media = gsap.matchMedia();
  const build = (stop: HTMLElement, scrollTrigger: ScrollTrigger.Vars) => {
    const tower = stop.querySelector('.tower')!;
    gsap
      .timeline({scrollTrigger})
      .fromTo(
        tower,
        {clipPath: 'inset(100% 0% 0% 0%)'},
        {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'steps(14)'},
      )
      .from(stop.querySelector('.year'), {yPercent: 40, opacity: 0, duration: 0.8, ease: 'expo.out'}, 0.1)
      .from(
        all(':scope > .stop-text > :not(.year)', stop),
        {y: 26, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out'},
        0.2,
      )
      .from(
        all<SVGPathElement>('.tower-lit', stop),
        {opacity: 0, duration: 0.05, stagger: {each: 0.1, from: 'random'}},
        0.75,
      );
  };

  media.add('(min-width: 1000px) and (min-height: 640px)', () => {
    const section = one('.journey');
    const track = one('.journey-track');
    const travel = () => track.scrollWidth - document.documentElement.clientWidth;
    const walk = gsap.to(track, {
      x: () => -travel(),
      ease: 'none',
      scrollTrigger: {trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true},
    });
    gsap.to('.rooftops', {
      x: () => -travel() * 0.32,
      ease: 'none',
      scrollTrigger: {trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true},
    });
    gsap.fromTo(
      '.road i',
      {scaleX: 0},
      {scaleX: 1, ease: 'none', scrollTrigger: {trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35}},
    );
    const sky = {trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true};
    gsap.to('.stars', {x: () => -innerWidth * 0.07, ease: 'none', scrollTrigger: sky});
    // The moon climbs, then starts down again by the time the street reaches today.
    gsap.fromTo('.orb', {x: () => innerWidth * 0.78}, {x: () => innerWidth * 0.88, ease: 'none', scrollTrigger: sky});
    gsap
      .timeline({scrollTrigger: sky})
      .fromTo('.orb', {y: () => innerHeight * 0.25}, {y: () => innerHeight * 0.13, ease: 'sine.out', duration: 0.6})
      .to('.orb', {y: () => innerHeight * 0.17, ease: 'sine.in', duration: 0.4});
    ScrollTrigger.create({trigger: section, start: 'top bottom', end: 'bottom top', toggleClass: 'near'});
    all('.stop').forEach((stop, index) =>
      build(
        stop,
        // The first stop is already in view when the street arrives.
        index === 0
          ? {trigger: section, start: 'top 45%', once: true}
          : {trigger: stop, containerAnimation: walk, start: 'left 84%', toggleActions: 'play none none none'},
      ),
    );

    // Links to a single role have to be walked to, since the street moves sideways.
    const visit = (hash: string, behavior: ScrollBehavior) => {
      const stop = /^#(role|study)-/.test(hash) && document.getElementById(hash.slice(1));
      if (!stop || !walk.scrollTrigger) return false;
      const {start, end} = walk.scrollTrigger;
      const left = stop.offsetLeft + (stop.offsetParent === track ? 0 : (stop.parentElement?.offsetLeft ?? 0));
      const share = gsap.utils.clamp(0, 1, (left - innerWidth * 0.12) / travel());
      window.scrollTo({top: start + (end - start) * share, behavior});
      return true;
    };
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const hash = link.getAttribute('href')!;
      if (visit(hash, 'smooth')) {
        event.preventDefault();
        history.pushState(null, '', hash);
      }
    };
    document.addEventListener('click', click);
    listen('popstate', () => visit(location.hash, 'instant'));
    if (location.hash) requestAnimationFrame(() => visit(location.hash, 'instant'));
    return () => document.removeEventListener('click', click);
  });
  media.add('(max-width: 999.98px), (max-height: 639.98px)', () => {
    all('.stop').forEach(stop => build(stop, {trigger: stop, start: 'top 76%', once: true}));
  });
}

/* ---- Projects ---- */

function projects() {
  for (const project of all('.project')) {
    gsap.from(all('.summary, .tags li, .project-links, .case > div', project), {
      y: 34,
      opacity: 0,
      duration: 1,
      stagger: 0.07,
      ease: 'expo.out',
      scrollTrigger: {trigger: project.querySelector('.project-head'), start: 'top 76%', once: true},
    });
  }
  // Screens tip up to face the reader, like opening a lid.
  for (const preview of all('.screen:not(#gouzi-tv) .preview')) {
    gsap.from(preview, {
      rotateX: 46,
      scale: 0.84,
      y: () => Math.min(90, innerWidth * 0.07),
      transformOrigin: '50% 100%',
      ease: 'none',
      scrollTrigger: {trigger: preview.parentElement, start: 'top 96%', end: 'top 26%', scrub: 0.5},
    });
  }
  // GouziTV’s screen switches on: a point, a line, then the picture, with the glow behind it coming up last.
  const tv = one('#gouzi-tv .project-visual');
  const screen = one('#gouzi-tv .frame');
  gsap
    .timeline({scrollTrigger: {trigger: tv, start: 'top 58%', once: true}})
    .fromTo(
      screen,
      {'--shut-x': '49.7%', '--shut-y': '49.7%', '--flash': 0.9},
      {'--shut-x': '0%', duration: 0.32, ease: 'power3.in'},
    )
    .to(screen, {'--shut-y': '0%', duration: 0.55, ease: 'expo.out'})
    .to(screen, {'--flash': 0, duration: 0.95, ease: 'power2.out'}, '<0.06')
    .fromTo(tv, {'--lit': 0}, {'--lit': 1, duration: 1.8, ease: 'power2.out'}, '<');
  const media = gsap.matchMedia();
  media.add('(min-width: 981px)', () => {
    // The transfer tool’s screenshot stays put and moves in on the part each paragraph describes.
    const look = (x: number, y: number, scale: number) => {
      const limit = gsap.utils.clamp((-(scale - 1) / 2) * 100, ((scale - 1) / 2) * 100);
      return {scale, xPercent: limit((0.5 - x) * scale * 100), yPercent: limit((0.5 - y) * scale * 100)};
    };
    const shots = [look(0.72, 0.4, 1.75), look(0.72, 0.16, 2.05), look(0.21, 0.72, 1.95)];
    all('#transfers .case > div').forEach((step, index) => {
      gsap.to('#transfers .frame img', {
        ...shots[index],
        ease: 'power1.inOut',
        immediateRender: false,
        scrollTrigger: {trigger: step, start: 'top 74%', end: 'top 46%', scrub: 0.6},
      });
    });
    all('.racks .preview').forEach((preview, index) => {
      gsap.fromTo(
        preview,
        {y: [60, 150, 30, 190][index]},
        {
          y: [-30, -70, -10, -110][index],
          ease: 'none',
          scrollTrigger: {trigger: '.racks .project-visual', start: 'top bottom', end: 'bottom top', scrub: 0.5},
        },
      );
    });
  });
}

/* ---- Skills keyboard ---- */

function keyboard(
  listen: <K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void) => void,
) {
  const board = one('.keyboard');
  const keys = all('.key', board);
  let near = false;
  const press = (key: HTMLElement) => {
    key.classList.add('down');
    gsap.delayedCall(0.16, () => key.classList.remove('down'));
  };
  gsap.from(board, {
    rotateX: 58,
    rotateZ: -5,
    scale: 0.8,
    y: 60,
    ease: 'none',
    scrollTrigger: {trigger: '.desk', start: 'top bottom', end: 'top 30%', scrub: 0.5},
  });
  ScrollTrigger.create({
    trigger: board,
    start: 'top 46%',
    once: true,
    onEnter: () => keys.forEach((key, index) => gsap.delayedCall(index * 0.055, press, [key])),
  });
  ScrollTrigger.create({
    trigger: '.desk',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: self => (near = self.isActive),
  });
  // Type on a real keyboard and the matching technologies go down with it.
  listen('keydown', event => {
    if (!near || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
    const letter = event.key.toLowerCase();
    keys.filter(key => key.dataset.letter === letter).forEach(key => key.classList.add('down'));
  });
  listen('keyup', event => {
    const letter = event.key.toLowerCase();
    keys.filter(key => key.dataset.letter === letter).forEach(key => key.classList.remove('down'));
  });
}

/* ---- Buttons lean towards the pointer ---- */

function magnets(cleanups: (() => void)[]) {
  if (!matchMedia('(pointer: fine)').matches) return;
  for (const button of all('.button, .talk')) {
    const x = gsap.quickTo(button, 'x', {duration: 0.6, ease: 'power3'});
    const y = gsap.quickTo(button, 'y', {duration: 0.6, ease: 'power3'});
    const move = (event: PointerEvent) => {
      const box = button.getBoundingClientRect();
      x((event.clientX - box.left - box.width / 2) * 0.22);
      y((event.clientY - box.top - box.height / 2) * 0.3);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    button.addEventListener('pointermove', move);
    button.addEventListener('pointerleave', leave);
    cleanups.push(() => {
      button.removeEventListener('pointermove', move);
      button.removeEventListener('pointerleave', leave);
    });
  }
}

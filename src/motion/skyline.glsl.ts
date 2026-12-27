export const vertex = `#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(p, 0., 1.);
}`;

/*
 * The painting is cut into five depths by a small map (red = layer, green = distance along the road, blue = lane).
 * Each layer is looked up at its own offset and zoom, front to back, so the towers pass in front of the lettering
 * and the rooftop moves faster than the hills. All positions are in the painting’s own pixels, 1672 x 941.
 */
export const fragment = `#version 300 es
precision highp float;
uniform vec2 uView, uCentre, uPointer;
uniform vec4 uArt, uCrop, uTitleBox;
uniform sampler2D uNight, uDay, uMap, uTitle;
uniform float uScale, uTime, uPush, uDive, uCentred, uPage, uDawn, uWake, uTitleDrop, uTitleOn, uFade, uFrom;
uniform vec3 uPaper, uGround;
out vec4 result;

const vec2 ART = vec2(1672., 941.);
const vec2 LAPTOP = vec2(1351., 692.);
const vec2 SUN = vec2(1404., 111.);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Where a screen position lands on one layer. Near layers scale faster than far ones as the camera moves in.
vec2 place(vec2 px, float depth, float drift, float push) {
  float zoom = push * pow(uDive, depth);
  vec2 centre = (uCentre - uArt.xy) / uArt.zw * ART;
  vec2 at = LAPTOP + (centre - LAPTOP) * (1. - uCentred) / zoom;
  return at + (px - uCentre) / uArt.zw * ART / zoom + uPointer * vec2(drift, drift * .45) / zoom;
}
// Pixels hugging a nearer silhouette carry its outline, so they only count while that silhouette is still over them.
bool stale(vec2 at, vec2 home) {
  return fract(texture(uMap, at / ART).r * 5.1) > .2 && distance(at, home) > 4.;
}
int layerAt(vec2 at) {
  return at.y > ART.y || at.y < 0. ? 0 : int(texture(uMap, at / ART).r * 5.1 + .5);
}
vec2 crop(vec2 at) {
  return clamp((at / ART - uCrop.xy) / uCrop.zw, .001, .999);
}

vec3 nightAt(vec2 at, int layer) {
  vec3 col = texture(uNight, crop(at)).rgb;
  if (layer == 0) {
    // The two painted meteors become moving ones: hide each, then reveal it again along its path.
    for (int i = 0; i < 2; i++) {
      vec2 head = i == 0 ? vec2(1036., 183.) : vec2(1117., 266.);
      vec2 tail = i == 0 ? vec2(1146., 118.) : vec2(1186., 226.);
      vec2 dir = head - tail;
      float along = dot(at - tail, dir) / dot(dir, dir);
      float off = abs((at.x - tail.x) * dir.y - (at.y - tail.y) * dir.x) / length(dir);
      if (off < 9. && along > -.08 && along < 1.12) {
        float flight = fract(uTime / 8.5 + float(i) * .37) * 8.5;
        float tip = flight / .75;
        float shown = smoothstep(tip + .02, tip - .02, along) * smoothstep(tip - 1.5, tip - .5, along);
        vec2 beside = vec2(-dir.y, dir.x) / length(dir) * (off + 13.);
        vec3 empty = .5 * (texture(uNight, crop(at + beside)).rgb + texture(uNight, crop(at - beside)).rgb);
        col = mix(empty, col * 1.15, shown);
      }
    }
    // Stars are the only things up here with this much green in them; the clouds are pink and violet.
    float cloud = smoothstep(.02, .3, col.r - col.b);
    vec2 cell = floor(at / 9.);
    float beat = sin(uTime * (.7 + hash(cell) * 2.4) + hash(cell + 4.) * 40.);
    col *= 1. - .62 * smoothstep(.55, .82, col.g) * (1. - cloud) * step(at.y, 330.) * step(46., distance(at, SUN)) * smoothstep(-.1, .9, beat);
  } else if (layer < 4) {
    vec4 map = texture(uMap, at / ART);
    float warm = smoothstep(.1, .34, col.r - col.b) * smoothstep(.35, .6, col.r);
    vec2 cell = floor(at / vec2(7., 6.));
    float seed = hash(cell);
    float rest = sin(uTime * (.12 + seed * .3) + seed * 90.);
    if (map.g > .002) {
      // Traffic: head and tail lights running opposite ways on neighbouring lanes.
      float lane = floor(map.b * 4.25 + .5);
      float way = lane < 2.5 ? 1. : -1.;
      float run = fract(map.g * 9. + way * uTime * .22 + lane * .31);
      float spark = smoothstep(.12, .0, abs(run - .5)) + .55 * smoothstep(.05, .0, abs(run - .82));
      col = col * .72 + mix(vec3(1., .22, .2), vec3(1., .86, .62), step(0., way)) * spark * .85;
    } else {
      if (layer != 2) col *= 1. - .4 * warm * step(.6, seed) * smoothstep(.72, .8, rest);
      col += col * warm * .3 * smoothstep(.9, 1., sin(uTime * .9 + seed * 60.));
    }
  } else {
    // Light from the laptop, never quite steady.
    float near = exp(-dot((at - LAPTOP) * vec2(1., 1.25), (at - LAPTOP) * vec2(1., 1.25)) / 3400.);
    col += vec3(.16, .3, .44) * near * (.62 + .2 * sin(uTime * 2.3) + .12 * sin(uTime * 7.1));
  }
  return col;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x / uScale, uView.y - gl_FragCoord.y / uScale);

  // Up close, snap to the painting’s pixels so the screen breaks into clean squares.
  float snap = smoothstep(3., 5., uDive);

  vec2 at;
  int layer = -1;
  at = place(px, 1., 20., uPush);
  vec2 home = at;
  if (layerAt(at) == 4) layer = 4;
  if (layer < 0) { at = place(px, .95, 10., uPush); if (layerAt(at) == 3 && !stale(at, home)) layer = 3; }
  if (layer < 0) { at = place(px, .91, 6., uPush); if (layerAt(at) == 2) layer = 2; }
  if (layer < 0) { at = place(px, .88, 4., uPush); if (layerAt(at) == 1 && !stale(at, home)) layer = 1; }
  if (layer < 0) {
    at = place(px, .74, 1.5, uPush);
    if (layerAt(at) == 0 && !stale(at, home)) layer = 0;
  }
  if (layer < 0) {
    // Something near has moved off this spot. Borrow from beside the gap, or above it, instead of repeating the object.
    vec2 from = place(px, .89, 5., uPush);
    float side = from.x < LAPTOP.x ? -1. : 1.;
    at = from;
    layer = layerAt(at);
    for (int i = 1; i <= 28 && (layer == 4 || layer == 2 || stale(at, home)); i++) {
      at = i <= 18 ? from + vec2(side * float(i) * 11., 0.) : from - vec2(0., float(i - 18) * 14.);
      layer = layerAt(at);
    }
  }
  if (snap > .5) at = (floor(at / 2.) + .5) * 2.;

  // The cat blinks: for a moment the fur and the dark rim above its eyes cover them.
  if (layer == 4 && at.y > 681. && at.y < 687. && min(abs(at.x - 1510.), abs(at.x - 1528.)) < 3. && fract(uTime / 5.3) > .966)
    at.y = abs(at.y - 684.) < 1. ? 680. : 677.;

  vec3 night = nightAt(at, layer);
  vec3 day = texture(uDay, crop(at)).rgb;

  // The city comes on block by block.
  vec2 block = floor(at / 14.);
  float turn = hash(block) * .55 + .4 * clamp(at.x / ART.x, 0., 1.);
  float lit = layer == 0 || layer == 4 ? smoothstep(0., 1., uWake) : smoothstep(turn, turn + .04, uWake);
  float grey = dot(night, vec3(.3, .59, .11));
  night = mix(mix(vec3(grey), night, .8) * .42, night, lit);
  if (layer > 0 && layer < 4) night += night * smoothstep(.12, 0., abs(uWake - turn - .03)) * smoothstep(1., .95, uWake) * .9;

  // Sunrise spreads out from the sun in blocks.
  vec2 cell = floor(at / 8.);
  float reach = distance(cell * 8., SUN) / 1650. * .8 + hash(cell) * .2;
  float risen = step(reach, uDawn * 1.04 - .02);
  vec3 col = mix(night, day, risen);
  float edge = smoothstep(.09, 0., abs(reach - uDawn * 1.04)) * step(.001, uDawn) * step(uDawn, .999);
  col += vec3(1., .62, .34) * edge * mix(.12, .5, risen);

  // The name hangs in the sky, behind everything that has a silhouette.
  vec4 name = vec4(0.);
  if (layer == 0 && uTitleOn > 0.) {
    vec2 sky = place(px, .7, 4., 1.);
    vec2 rest = uArt.xy + sky / ART * uArt.zw;
    vec2 t = (rest - uTitleBox.xy - vec2(0., uTitleDrop)) / uTitleBox.zw;
    if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {
      float glow = textureLod(uTitle, t, 5.).a;
      float ink = texture(uTitle, t).a;
      float span = clamp((t.y - .1) / .8, 0., 1.);
      vec3 paint = mix(
        mix(vec3(1., .965, .91), vec3(1., .788, .627), smoothstep(.2, 1., span)),
        mix(vec3(.075, .102, .298), vec3(.2, .25, .62), smoothstep(.2, 1., span)),
        risen);
      col = mix(col, mix(col * .5, mix(col, vec3(1.), .4), risen), glow * .55 * uWake * uTitleOn);
      name = vec4(paint, ink * uTitleOn);
    }
  }

  // Below the painting, on upright screens, there is only the page.
  vec2 frame = (px - uArt.xy) / uArt.zw;
  float ground = uFade * smoothstep(.72, .98, frame.y) * smoothstep(4., 1., uDive);
  if (frame.y > 1. && uDive < 1.6 && uFade > .5) ground = 1.;
  if (uFade > .5) ground = max(ground, smoothstep(.07, -.03, frame.y) * smoothstep(2., 1., uDive) * .9);
  col = mix(col, mix(uPaper, uGround, uDawn > .999 || uDawn < .001 ? 1. : abs(risen - uFrom)), ground);
  col = mix(col, name.rgb, name.a);

  // At the end of the dive the laptop’s light breaks up into the page itself.
  vec2 tile = floor((px - uCentre) / 26.);
  float order = hash(tile + 7.) * .5 + .5 * length(tile * 26.) / length(uView * .5);
  col = mix(col, uPaper, step(order, uPage * 1.02 - .01));
  result = vec4(col, 1.);
}`;

const HEAD = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float seconds, amount, dark, variant;
uniform vec4 area;
uniform vec3 ink;
uniform sampler2D first, second;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  float low = mix(hash(i), hash(i + vec2(1, 0)), f.x);
  return mix(low, mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float cloudy(vec2 p, int octaves, float gain) {
  float height = .56, sum = 0.;
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < octaves; i++) {
    sum += height * noise(p);
    p = turn * p + 3.1;
    height *= gain;
  }
  return sum;
}

float fractal(vec2 p) {
  float height = .5, sum = 0.;
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) {
    sum += height * noise(p);
    p = turn * p + 3.1;
    height *= .5;
  }
  return sum;
}

vec2 place() { return vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size; }
`;

const FOG = `${HEAD}
void main() {
  vec2 p = place(), q = p * vec2(1.7, 2.1);
  float t = seconds * .17;
  vec2 bend = vec2(cloudy(q + vec2(t, .3), 4, .44), cloudy(q + vec2(5.2 - t * .7, 1.3 + t * .4), 4, .44));
  vec2 v = q * 1.15 + .85 * bend + vec2(-t * 1.6, t * .2);
  float body = cloudy(v, 4, .44), lee = cloudy(v + vec2(-.16, -.24), 4, .44);
  float wide = cloudy(v * .55 + vec2(9. - t, 2.), 4, .44);
  float front = smoothstep(0., 1., amount * 2.3 - p.x - (1. - body) * .62 + .02);
  float alpha = clamp(front * (.86 + .6 * (body - .3)) + front * front * .35, 0., 1.);
  float light = clamp(.58 + (body - lee) * 2. + (wide - .5) * .9 + (.5 - p.y) * .16, 0., 1.);
  light = light * light * (3. - 2. * light);
  vec3 low = mix(vec3(.70, .755, .82), vec3(.19, .235, .29), dark);
  vec3 high = mix(vec3(.975, .982, .992), vec3(.50, .56, .635), dark);
  color = vec4(mix(low, high, light) * alpha, alpha);
}`;

const PUFF = `${HEAD}
float density(vec2 q, float t) {
  vec2 v = q * 1.25 + variant * 7.;
  vec2 bend = vec2(cloudy(v + vec2(t, 0), 5, .46), cloudy(v + vec2(3., -t), 5, .46));
  return 1.02 - length(q) * 1.05 + (cloudy(v * 1.15 + bend * .7, 5, .46) - .5) * 1.25;
}

void main() {
  vec2 q = (place() - .5) / .34;
  float t = seconds * .4, body = density(q, t);
  if (body < .02) { color = vec4(0); return; }
  float lee = density(q + vec2(-.20, -.26), t), near = density(q + vec2(-.07, -.10), t);
  float alpha = smoothstep(.10, .52, body);
  alpha *= 2. - alpha;
  float light = clamp(.60 + (body - lee) * .95 + (body - near) * 1.2 - max(lee - .55, 0.) * .30 - q.y * .10, 0., 1.);
  light = light * light * (3. - 2. * light);
  vec3 low = mix(vec3(.64, .70, .78), vec3(.25, .30, .37), dark);
  vec3 high = mix(vec3(.985, .99, .996), vec3(.70, .755, .82), dark);
  vec3 c = mix(low, high, light);
  if (amount > .5) c = mix(c * vec3(.58, .56, .57), c * vec3(.80, .77, .76), light);
  color = vec4(c * alpha, alpha);
}`;

const FIRE = `${HEAD}
const vec4 DIGIT = vec4(.413, .393, .18, .22);

float mask(vec2 p) { return texture(first, p).r; }

float threshold(vec2 p) {
  vec2 q = (p - DIGIT.xy) / DIGIT.zw;
  return clamp(.18 + .384 * (1. - q.y) + .62 * (fractal(p * 15.) - .32) + .16 * noise(p * 62.), 0., 1.);
}

float reach() { return mix(-.12, 1.28, amount); }

float band(vec2 p) {
  float k = reach() - threshold(p);
  return mask(p) * smoothstep(-.10, .0, k) * smoothstep(.20, .02, k);
}

void main() {
  vec2 p = place();
  float m = mask(p), k = reach() - threshold(p);
  float alive = m * (1. - smoothstep(-.005, .012, k));
  vec4 c = vec4(mix(ink, vec3(.085, .06, .05), smoothstep(-.17, -.03, k)) * alive, alive);
  float ember = m * smoothstep(-.055, -.004, k) * (1. - smoothstep(.0, .05, k));
  c = mix(c, vec4(mix(vec3(.80, .27, .07), vec3(1., .80, .42), smoothstep(-.03, .006, k)), 1.), ember);
  float ash = m * smoothstep(.0, .03, k) * (1. - smoothstep(.10, .42, k));
  vec3 grey = mix(vec3(.45, .43, .42), vec3(.36, .36, .37), dark);
  c += vec4(grey, 1.) * ash * .42 * (.5 + .7 * noise(p * 90.)) * (1. - c.a);

  float flame = 0., jitter = hash(gl_FragCoord.xy);
  for (int i = 1; i < 44; i++) {
    float y = (float(i) - jitter) * .0060;
    float wave = (noise(vec2(p.x * 17. + 3., p.y * 13. + seconds * 4.6)) - .5) * .10 * float(i) / 22.;
    float flick = (noise(vec2(p.x * 40., p.y * 30. + seconds * 8.)) - .5) * .026;
    flame += band(p + vec2(wave + flick, y)) * pow(1. - float(i) / 44., 1.35);
  }
  flame *= .125 * (.70 + .6 * noise(vec2(p.x * 24., p.y * 15. + seconds * 6.)));
  flame = max(flame - .035, 0.) * smoothstep(0., .10, amount) * (1. - smoothstep(.86, 1., amount));
  float alpha = smoothstep(.02, .42, flame);
  vec3 hot = mix(vec3(.76, .25, .07), vec3(.95, .52, .15), smoothstep(.05, .40, flame));
  hot = mix(hot, vec3(1., .90, .62), smoothstep(.36, .95, flame));
  color = vec4(hot * alpha + c.rgb * (1. - alpha), alpha + c.a * (1. - alpha));
}`;

const FLAMES = `${HEAD}
void main() {
  vec2 p = place();
  float ratio = size.x / size.y, up = 1. - p.y, x = p.x * ratio;
  float sway = (cloudy(vec2(x * .8, up * 1.1 - seconds * .9), 3, .5) - .5) * .5 * up;
  float tongues = .10 + .95 * cloudy(vec2((x + sway) * 1.5 + 7., seconds * .42), 3, .5);
  float body = cloudy(vec2((x + sway) * 2.6, up * 1.3 - seconds * 1.7), 5, .52);
  float fine = noise(vec2((x + sway) * 9., up * 4.5 - seconds * 4.2));
  float heat = tongues * (.52 + .95 * body) + (fine - .5) * .22 - up * 1.02;
  float ends = smoothstep(0., .35, min(x, ratio - x));
  heat = heat * mix(.75, 1., ends) - (1. - amount) * .9;
  float alpha = smoothstep(.02, .36, heat);
  vec3 c = mix(vec3(.76, .25, .07), vec3(.95, .52, .15), smoothstep(.04, .34, heat));
  c = mix(c, vec3(1., .88, .58), smoothstep(.34, .80, heat));
  alpha *= .92;
  color = vec4(c * alpha, alpha);
}`;

const FROST = `${HEAD}
float height(vec2 p) {
  vec4 grown = texture(first, p);
  return smoothstep(amount + .015, amount - .05, grown.r) * (.30 + .70 * grown.g);
}

void main() {
  vec2 p = place(), e = vec2(1.) / size;
  float h = height(p);
  vec2 slope = vec2(height(p + vec2(e.x, 0)) - height(p - vec2(e.x, 0)), height(p + vec2(0, e.y)) - height(p - vec2(0, e.y)));
  float wide = 0.;
  for (int i = 0; i < 12; i++) {
    vec2 way = vec2(cos(float(i) * .5236), sin(float(i) * .5236));
    wide += height(p + way * .016) + height(p + way * .034) + height(p + way * .060);
  }
  wide /= 36.;
  float film = smoothstep(.15, .95, amount), mist = fractal(p * 4. + 3.);
  vec3 ice = mix(vec3(.80, .875, .945), vec3(.25, .35, .46), dark);
  vec3 white = mix(vec3(1.), vec3(.86, .93, 1.), dark);
  float veil = clamp(film * (.36 + .26 * mist) + wide * .34, 0., 1.);
  float light = clamp(.55 - (slope.x + slope.y) * 1.25, 0., 1.);
  vec3 crystal = mix(mix(vec3(.56, .68, .81), vec3(.24, .35, .47), dark), white, light * light * (3. - 2. * light));
  float solid = smoothstep(.06, .6, h) * .72;
  float alpha = solid + veil * (1. - solid);
  vec3 c = crystal * solid + ice * veil * (1. - solid);
  vec2 grain = floor(p * size / 2.);
  float glint = step(.9965, hash(grain)) * smoothstep(.1, .4, h + film * .15);
  glint *= .5 + .5 * sin(seconds * 4. + hash(grain + 7.) * 40.);
  color = vec4(min(c + glint * .7, 1.), max(alpha, glint * .7));
}`;

const ICE = `${HEAD}
void lay(inout vec4 under, vec3 c, float alpha) {
  alpha = clamp(alpha, 0., 1.);
  under = vec4(c * alpha + under.rgb * (1. - alpha), alpha + under.a * (1. - alpha));
}

void main() {
  vec2 p = place(), e = vec2(1.2) / size;
  float crack = texture(first, p).r, plate = texture(first, p).g - .5;
  vec2 slope = vec2(texture(first, p + vec2(e.x, 0)).r - texture(first, p - vec2(e.x, 0)).r, texture(first, p + vec2(0, e.y)).r - texture(first, p - vec2(0, e.y)).r);
  vec3 tint = mix(vec3(.74, .85, .925), vec3(.36, .47, .58), dark);
  float deep = fractal(p * 3. + 2.);
  vec4 c = vec4(0);
  lay(c, tint, mix(.30, .20, dark) + .34 * smoothstep(.45, .75, deep));
  lay(c, vec3(step(0., plate)), abs(plate) * .22 * variant);
  float shine = smoothstep(.035, .0, abs(p.x * .8 + p.y * .62 - .44 + .02 * noise(p * 6.)));
  shine += .6 * smoothstep(.014, .0, abs(p.x * .8 + p.y * .62 - .55));
  lay(c, vec3(1), shine * mix(.42, .13, dark));
  vec2 rim = max(smoothstep(.035, .0, p), smoothstep(.965, 1., p));
  lay(c, mix(vec3(1), vec3(.62, .74, .85), dark), max(rim.x, rim.y) * .5);
  float light = clamp(.5 - (slope.x + slope.y) * .9, 0., 1.);
  vec3 cut = mix(mix(vec3(.36, .50, .64), vec3(.10, .16, .23), dark), mix(vec3(1), vec3(.86, .94, 1.), dark), light);
  lay(c, cut, smoothstep(.10, .75, crack));
  float bubble = 0.;
  for (int i = 0; i < 2; i++) {
    vec2 grid = p * (i == 0 ? 15. : 27.), k = floor(grid);
    vec2 center = vec2(hash(k + 3.), hash(k + 8.)) * .6 + .2;
    float away = length(grid - k - center), radius = .05 + .16 * hash(k + 5.);
    if (hash(k + float(i) * 9.) > .72) bubble = max(bubble, smoothstep(radius, radius * .72, away) * (.35 + .65 * smoothstep(radius * .35, radius * .9, away)));
  }
  lay(c, vec3(1), bubble * mix(.5, .16, dark));
  color = c * amount;
}`;

const BEAM = `${HEAD}
void main() {
  vec2 p = place(), lamp = area.xy, way = area.zw - lamp;
  float reach = length(way);
  vec2 along = way / reach, q = p - lamp;
  float t = dot(q, along), s = dot(q, vec2(-along.y, along.x));
  float width = mix(.035, .165, clamp(t / reach, 0., 1.4)) * variant;
  float cone = smoothstep(1., .25, abs(s) / width) * smoothstep(-.01, .05, t) * (1. - smoothstep(reach * .98, reach * 1.16, t));
  vec2 z = p - area.zw;
  float pool = smoothstep(1., .35, length(z * vec2(1., 1.12)) / (.205 * variant));
  float halo = exp(-dot(z, z) * 16. / (variant * variant));
  float lit = clamp(pool + halo * .30, 0., 1.);
  float shade = (1. - lit) * mix(.42, .46, dark);
  vec3 night = mix(vec3(.10, .14, .20), vec3(.02, .03, .05), dark);
  float dust = .75 + .5 * fractal(p * 9. + vec2(seconds * .2, -seconds * .12));
  float glow = cone * (1. - pool * .8) * .46 * dust * (1. - .35 * clamp(t / reach, 0., 1.)) + pool * mix(.20, .22, dark);
  glow = clamp(glow, 0., 1.);
  vec3 warm = vec3(1., .87, .62);
  color = vec4(night * shade * (1. - glow) + warm * glow, glow + shade * (1. - glow)) * amount;
}`;

const SNOWCAP = `${HEAD}
void main() {
  vec2 p = place();
  float inside = texture(first, p).a;
  float depth = amount * (.030 + .030 * noise(vec2(p.x * 22., 1.)) + .012 * noise(vec2(p.x * 60., 4.)));
  float alpha = 0., q = 0.;
  for (int i = 1; i < 26; i++) {
    if (texture(first, p + vec2(0, float(i) / 25. * depth)).a > .5) { alpha = 1.; q = float(i) / 25.; break; }
  }
  alpha *= 1. - smoothstep(.4, .6, texture(first, p - vec2(0, .012)).a * step(.5, inside));
  vec3 shade = mix(vec3(.70, .78, .87), vec3(.60, .69, .80), dark);
  color = vec4(mix(shade, vec3(1), clamp(.55 + q * .6, 0., 1.)) * alpha, alpha);
}`;

const GOLD = `${HEAD}
void main() {
  vec2 q = place(), b = abs(q - .5);
  float edge = length(max(b - .40, 0.)) - .075, alpha = smoothstep(.012, -.012, edge);
  if (alpha <= 0.) { color = vec4(0); return; }
  vec2 slope = normalize(q - .5 + 1e-4) * smoothstep(-.085, -.01, edge);
  float brushed = noise(vec2(q.x * 4., q.y * 110.)) * .5 + noise(vec2(q.x * 9., q.y * 240.)) * .5;
  float light = .60 + .20 * (fractal(q * 5. + 3.) - .5) + .12 * (brushed - .5) - (slope.x + slope.y) * .36 + .16 * (.5 - q.y);
  light += smoothstep(.20, .0, abs(q.x * .8 + q.y * .6 - seconds)) * .55;
  vec3 c = mix(vec3(.46, .27, .09), vec3(.80, .55, .24), smoothstep(.15, .52, light));
  c = mix(c, vec3(1., .90, .66), smoothstep(.50, 1.05, light));
  color = vec4(c * alpha, alpha) * amount;
}`;

export const SHADERS = {
  fog: FOG,
  puff: PUFF,
  fire: FIRE,
  flames: FLAMES,
  frost: FROST,
  ice: ICE,
  beam: BEAM,
  snowcap: SNOWCAP,
  gold: GOLD,
};

export type ShaderName = keyof typeof SHADERS;

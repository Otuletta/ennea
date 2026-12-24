#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

uniform vec2 resolution;
uniform vec2 jitter;
uniform float dark;
uniform vec2 look;
uniform vec2 angle;
uniform float zoom;
uniform vec2 shift;
uniform vec4 beacons[2];
uniform sampler2D columns;
uniform sampler2D numerals;

out vec4 color;

const float GAP = 0.2;
const float SIDE = 9.0 + 2.0 * GAP;
const float TALLEST = 3.4;
const float FOCAL = 4.4;
const float DISTANCE = 26.0;
const float NEAREST = 16.0;
const float FARTHEST = 42.0;

struct Column {
  float height;
  float digit;
  float glow;
};

vec2 cellAt(float x) {
  float block = clamp(floor(x / (3.0 + GAP)), 0.0, 2.0);
  float inner = clamp(floor(x - block * (3.0 + GAP)), 0.0, 2.0);
  return vec2(block * 3.0 + inner, block * (3.0 + GAP) + inner + 0.5);
}

Column columnAt(vec2 x, vec2 z) {
  vec3 data = texelFetch(columns, ivec2(int(z.x * 9.0 + x.x + 0.5), 0), 0).xyz;
  return Column(data.x, data.y, data.z);
}

float box(vec3 p, vec3 size, float radius) {
  vec3 q = abs(p) - size + radius;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - radius;
}

float columnDistance(vec3 p, vec2 x, vec2 z) {
  float middle = columnAt(x, z).height * 0.5;
  return box(p - vec3(x.y, middle, z.y), vec3(0.452, middle, 0.452), 0.075);
}

float sceneDistance(vec3 p) {
  vec3 q = p + vec3(SIDE * 0.5, 0.0, SIDE * 0.5);
  vec2 x0 = cellAt(q.x - 0.5);
  vec2 x1 = cellAt(q.x + 0.5);
  vec2 z0 = cellAt(q.z - 0.5);
  vec2 z1 = cellAt(q.z + 0.5);
  float tops = min(
    min(columnDistance(q, x0, z0), columnDistance(q, x1, z0)),
    min(columnDistance(q, x0, z1), columnDistance(q, x1, z1))
  );
  float tray = box(p + vec3(0.0, 0.28, 0.0), vec3(SIDE * 0.5 + 0.18, 0.24, SIDE * 0.5 + 0.18), 0.14);
  return min(min(tops, tray), max(0.42, p.y - TALLEST));
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0015, -0.0015);
  return normalize(
    e.xyy * sceneDistance(p + e.xyy) +
    e.yyx * sceneDistance(p + e.yyx) +
    e.yxy * sceneDistance(p + e.yxy) +
    e.xxx * sceneDistance(p + e.xxx)
  );
}

float sunlight(vec3 p, vec3 sun) {
  float t = 0.03;
  float light = 1.0;
  for (int i = 0; i < 44; i++) {
    float d = sceneDistance(p + sun * t);
    light = min(light, 9.0 * d / t);
    t += clamp(d, 0.03, 0.4);
    if (light < 0.01 || t > 9.0) break;
  }
  return clamp(light, 0.0, 1.0);
}

float openness(vec3 p, vec3 normal) {
  float hidden = 0.0;
  float weight = 1.0;
  for (int i = 1; i <= 5; i++) {
    float reach = 0.11 * float(i);
    hidden += (reach - sceneDistance(p + normal * reach)) * weight;
    weight *= 0.72;
  }
  return clamp(1.0 - 0.95 * hidden, 0.0, 1.0);
}

float march(vec3 origin, vec3 ray) {
  float t = NEAREST;
  for (int i = 0; i < 190; i++) {
    float d = sceneDistance(origin + ray * t);
    if (d < 0.00012 * t + 0.0006) return t;
    t += d * 0.92;
    if (t > FARTHEST) break;
  }
  return -1.0;
}

vec3 beaconLight(vec3 p, vec3 normal) {
  vec3 light = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec3 path = beacons[i].xyz - p;
    float facing = max(dot(normal, normalize(path)), 0.0) * 0.8 + 0.2;
    light += beacons[i].w * facing / (1.0 + 1.1 * dot(path, path));
  }
  return light * mix(vec3(0.02, 0.10, 0.13), vec3(0.12, 0.62, 0.78), dark);
}

vec4 trace(vec2 pixel) {
  vec2 uv = ((pixel - 0.5 * resolution) / resolution.y * 2.0 - shift) / zoom;
  float yaw = angle.x + look.x * 0.05;
  float pitch = angle.y + look.y * 0.03;
  vec3 back = vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), back));
  vec3 up = cross(back, right);
  vec3 origin = back * DISTANCE;
  vec3 ray = normalize(right * uv.x + up * uv.y - back * FOCAL);

  float t = march(origin, ray);
  if (t < 0.0) return vec4(0.0);

  vec3 p = origin + ray * t;
  vec3 normal = normalAt(p);
  vec3 sun = normalize(mix(vec3(-0.66, 0.86, -0.20), vec3(-0.62, 0.72, -0.42), dark));
  float lit = max(dot(normal, sun), 0.0) * sunlight(p + normal * 0.012, sun);
  float open = openness(p, normal);

  vec2 q = p.xz + SIDE * 0.5;
  vec2 x = cellAt(q.x);
  vec2 z = cellAt(q.y);
  vec2 offset = q - vec2(x.y, z.y);
  Column column = columnAt(x, z);
  bool isTray = p.y < -0.02 || max(abs(offset.x), abs(offset.y)) > 0.47;
  float rise = clamp(column.height / 2.9, 0.0, 1.0);
  float glow = isTray ? 0.0 : column.glow;
  float top = smoothstep(0.75, 0.98, normal.y);

  vec3 shade;
  if (isTray) {
    vec3 tone = mix(vec3(0.66, 0.76, 0.79), vec3(0.008, 0.024, 0.036), dark);
    shade = tone * (mix(0.55, 0.50, dark) * open + mix(0.62, 0.50, dark) * lit);
  } else {
    vec3 low = mix(vec3(0.86, 0.92, 0.935), vec3(0.010, 0.050, 0.070), dark);
    vec3 high = mix(vec3(1.0), vec3(0.70, 0.94, 1.0), dark);
    vec3 accent = mix(vec3(0.05, 0.44, 0.56), vec3(0.22, 0.80, 0.95), dark);
    vec3 tone = mix(mix(low, high, pow(rise, mix(0.7, 2.0, dark))), accent, glow);
    vec3 ambient = mix(vec3(0.62, 0.72, 0.77), vec3(0.07, 0.27, 0.37), dark);
    vec3 direct = mix(vec3(0.62, 0.58, 0.52), vec3(1.02, 1.10, 1.12), dark);
    float along = clamp(p.y / max(column.height, 0.01), 0.0, 1.0);
    float side = 1.0 - top;
    vec3 through = vec3(0.14, 0.55, 0.70) * (0.5 + 0.5 * open);

    shade = tone * (ambient * open * (0.55 + 0.45 * normal.y) + direct * lit);
    shade += tone * through * dark * side * rise * pow(along, 2.2);
    shade += tone * (1.0 - dark) * side * along * 0.10;
    shade += accent * glow * mix(0.18, 0.85, dark) * (top + 0.55 * side * pow(along, 1.4));
  }
  shade += beaconLight(p, normal) * open;

  vec3 mirrored = reflect(ray, normal);
  float fresnel = pow(1.0 - max(dot(normal, -ray), 0.0), 4.0);
  vec3 sky = mix(vec3(1.0), vec3(0.25, 0.55, 0.66), dark) * smoothstep(-0.1, 0.9, mirrored.y);
  float strip = smoothstep(0.86, 0.97, dot(mirrored, normalize(vec3(-0.35, 0.5, -0.8))));
  float gloss = mix(0.05, 0.30, dark) * (isTray ? 0.2 : 0.25 + 0.75 * rise);
  shade += sky * fresnel * open * mix(0.19, 0.55, dark);
  shade += vec3(0.55, 0.95, 1.0) * strip * gloss * open;

  float haze = smoothstep(0.52, 0.95, smoothstep(16.0, 38.0, t)) * 0.75;
  shade = mix(shade, mix(vec3(0.80, 0.86, 0.88), vec3(0.004, 0.012, 0.020), dark), haze);

  vec2 stamp = offset / 0.66 + 0.5;
  bool isStamped = !isTray && column.digit > 0.5 && top > 0.5;
  if (isStamped && all(greaterThan(stamp, vec2(0.0))) && all(lessThan(stamp, vec2(1.0)))) {
    float ink = textureLod(numerals, vec2((column.digit - 1.0 + stamp.x) / 9.0, stamp.y), 0.0).r;
    float bright = smoothstep(0.30, 0.42, max(rise, glow));
    vec3 onDark = mix(vec3(0.42, 0.80, 0.90), vec3(0.004, 0.035, 0.052), bright);
    vec3 onLight = mix(vec3(0.012, 0.12, 0.165), vec3(1.0), glow);
    shade = mix(shade, mix(onLight, onDark, dark), ink * 0.97);
  }
  return vec4(shade, 1.0);
}

void main() {
  vec4 traced = trace(gl_FragCoord.xy + jitter);
  float seed = dot(gl_FragCoord.xy + jitter * 97.0, vec2(12.9898, 78.233));
  float grain = fract(sin(seed) * 43758.5453) - 0.5;
  vec3 encoded = pow(clamp(traced.rgb, 0.0, 1.0), vec3(1.0 / 2.2)) + grain * 0.011;
  color = vec4(encoded * traced.a, traced.a);
}

// Adapted from https://github.com/Faboolea/shaders-on-scroll (MIT, see LICENSE).
export const surfaceVertex = `
// GLSL textureless classic 3D noise "cnoise",
// with an RSL-style periodic variant "pnoise".
// Author:  Stefan Gustavson (stefan.gustavson@liu.se)
// Version: 2011-10-11
//
// Many thanks to Ian McEwan of Ashima Arts for the
// ideas for permutation and gradient selection.
//
// Copyright (c) 2011 Stefan Gustavson. All rights reserved.
// Distributed under the MIT license. See LICENSE file.
// https://github.com/ashima/webgl-noise
//
vec3 mod289(vec3 x)
{
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 mod289(vec4 x)
{
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x)
{
  return mod289(((x*34.0)+1.0)*x);
}

vec4 taylorInvSqrt(vec4 r)
{
  return 1.79284291400159 - 0.85373472095314 * r;
}

vec3 fade(vec3 t) {
  return t*t*t*(t*(t*6.0-15.0)+10.0);
}

// Classic Perlin noise, periodic variant
float pnoise(vec3 P, vec3 rep)
{
  vec3 Pi0 = mod(floor(P), rep); // Integer part, modulo period
  vec3 Pi1 = mod(Pi0 + vec3(1.0), rep); // Integer part + 1, mod period
  Pi0 = mod289(Pi0);
  Pi1 = mod289(Pi1);
  vec3 Pf0 = fract(P); // Fractional part for interpolation
  vec3 Pf1 = Pf0 - vec3(1.0); // Fractional part - 1.0
  vec4 ix = vec4(Pi0.x, Pi1.x, Pi0.x, Pi1.x);
  vec4 iy = vec4(Pi0.yy, Pi1.yy);
  vec4 iz0 = Pi0.zzzz;
  vec4 iz1 = Pi1.zzzz;

  vec4 ixy = permute(permute(ix) + iy);
  vec4 ixy0 = permute(ixy + iz0);
  vec4 ixy1 = permute(ixy + iz1);

  vec4 gx0 = ixy0 * (1.0 / 7.0);
  vec4 gy0 = fract(floor(gx0) * (1.0 / 7.0)) - 0.5;
  gx0 = fract(gx0);
  vec4 gz0 = vec4(0.5) - abs(gx0) - abs(gy0);
  vec4 sz0 = step(gz0, vec4(0.0));
  gx0 -= sz0 * (step(0.0, gx0) - 0.5);
  gy0 -= sz0 * (step(0.0, gy0) - 0.5);

  vec4 gx1 = ixy1 * (1.0 / 7.0);
  vec4 gy1 = fract(floor(gx1) * (1.0 / 7.0)) - 0.5;
  gx1 = fract(gx1);
  vec4 gz1 = vec4(0.5) - abs(gx1) - abs(gy1);
  vec4 sz1 = step(gz1, vec4(0.0));
  gx1 -= sz1 * (step(0.0, gx1) - 0.5);
  gy1 -= sz1 * (step(0.0, gy1) - 0.5);

  vec3 g000 = vec3(gx0.x,gy0.x,gz0.x);
  vec3 g100 = vec3(gx0.y,gy0.y,gz0.y);
  vec3 g010 = vec3(gx0.z,gy0.z,gz0.z);
  vec3 g110 = vec3(gx0.w,gy0.w,gz0.w);
  vec3 g001 = vec3(gx1.x,gy1.x,gz1.x);
  vec3 g101 = vec3(gx1.y,gy1.y,gz1.y);
  vec3 g011 = vec3(gx1.z,gy1.z,gz1.z);
  vec3 g111 = vec3(gx1.w,gy1.w,gz1.w);

  vec4 norm0 = taylorInvSqrt(vec4(dot(g000, g000), dot(g010, g010), dot(g100, g100), dot(g110, g110)));
  g000 *= norm0.x;
  g010 *= norm0.y;
  g100 *= norm0.z;
  g110 *= norm0.w;
  vec4 norm1 = taylorInvSqrt(vec4(dot(g001, g001), dot(g011, g011), dot(g101, g101), dot(g111, g111)));
  g001 *= norm1.x;
  g011 *= norm1.y;
  g101 *= norm1.z;
  g111 *= norm1.w;

  float n000 = dot(g000, Pf0);
  float n100 = dot(g100, vec3(Pf1.x, Pf0.yz));
  float n010 = dot(g010, vec3(Pf0.x, Pf1.y, Pf0.z));
  float n110 = dot(g110, vec3(Pf1.xy, Pf0.z));
  float n001 = dot(g001, vec3(Pf0.xy, Pf1.z));
  float n101 = dot(g101, vec3(Pf1.x, Pf0.y, Pf1.z));
  float n011 = dot(g011, vec3(Pf0.x, Pf1.yz));
  float n111 = dot(g111, Pf1);

  vec3 fade_xyz = fade(Pf0);
  vec4 n_z = mix(vec4(n000, n100, n010, n110), vec4(n001, n101, n011, n111), fade_xyz.z);
  vec2 n_yz = mix(n_z.xy, n_z.zw, fade_xyz.y);
  float n_xyz = mix(n_yz.x, n_yz.y, fade_xyz.x);
  return 2.2 * n_xyz;
}

// https://github.com/dmnsgn/glsl-rotate
mat3 rotation3dY(float angle) {
    float s = sin(angle);
    float c = cos(angle);

    return mat3(
      c, 0.0, -s,
      0.0, 1.0, 0.0,
      s, 0.0, c
    );
  }

vec3 rotateY(vec3 v, float angle) {
  return rotation3dY(angle) * v;
}

uniform float uFrequency;
uniform float uAmplitude;
uniform float uDensity;
uniform float uStrength;

varying vec3 vNormal;
varying vec3 vView;

// Move a point on the unit sphere to the twisted, displaced surface.
vec3 surface(vec3 n) {
  vec3 pos = n * (1. + pnoise(n * uDensity, vec3(10.)) * uStrength);
  float height = .5 + asin(clamp(n.y, -1., 1.)) / 3.14159265;
  return rotateY(pos, sin(height * uFrequency) * uAmplitude);
}

void main() {
  vec3 n = normalize(position);
  vec3 pos = surface(n);

  // Normals come from the displaced surface itself, so no facets show.
  vec3 tangent = normalize(cross(abs(n.y) < .9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.), n));
  vec3 bitangent = cross(n, tangent);
  const float e = .006;
  vec3 du = surface(normalize(n + tangent * e)) - surface(normalize(n - tangent * e));
  vec3 dv = surface(normalize(n + bitangent * e)) - surface(normalize(n - bitangent * e));
  vNormal = normalMatrix * cross(du, dv);

  vView = (modelViewMatrix * vec4(pos, 1.)).xyz;
  gl_Position = projectionMatrix * vec4(vView, 1.);
}
`;

// First pass: normals and depth of the inside walls, read by the glass pass.
export const insideFragment = `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  gl_FragColor = vec4(normalize(vNormal), vView.z);
}
`;

// Second pass: bend the view through the front and back walls and look up a
// light that orbits the glass.
export const glassFragment = `
varying vec3 vNormal;
varying vec3 vView;
uniform sampler2D uInside;
uniform vec2 uResolution;
uniform float uAngle;
uniform float uLight;  // 1 on the light theme, 0 on the dark theme.

// The site's palette: ember, signal orange, amber, peach, then warm white.
vec3 spectrum(float t) {
  vec3 c = mix(vec3(.30, .05, .015), vec3(.86, .20, .04), smoothstep(0., .22, t));
  c = mix(c, vec3(1., .34, .10), smoothstep(.2, .44, t));
  c = mix(c, vec3(1., .56, .26), smoothstep(.44, .68, t));
  c = mix(c, vec3(1., .78, .58), smoothstep(.66, .86, t));
  return mix(c, vec3(1., .94, .88), smoothstep(.86, 1., t));
}

// The surroundings seen through the glass: a white-hot core with an orange arc.
vec3 lightField(vec3 dir) {
  vec3 source = normalize(vec3(sin(uAngle), cos(uAngle), -.55));
  float d = dot(dir, source);
  float t = (d - .18) / .62;
  vec3 arc = spectrum(clamp(t, 0., 1.)) * smoothstep(-.12, .12, t) * (1. - smoothstep(.95, 1.3, t));
  vec3 core = vec3(1., .94, .88) * (smoothstep(.9, 1., d) * 1.6 + pow(max(d, 0.), 10.) * .5);
  float fill = pow(max(dot(dir, -source), 0.), 3.);
  return arc * .85 + core + vec3(.50, .13, .04) * fill * .5;
}

vec3 through(vec3 eye, vec3 n, float ior) {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 ray = refract(eye, n, 1. / ior);
  float depth = clamp(vView.z - texture2D(uInside, uv).w, 0., 2.);
  vec4 inside = texture2D(uInside, uv + (ray.xy - eye.xy) * depth * .22);
  // Ease toward the front wall where the inside is missing or folds sharply.
  vec3 wall = normalize(mix(n, -inside.xyz, .62 * smoothstep(.1, .9, length(inside.xyz))) + eye * -.001);
  vec3 leaving = refract(ray, wall, ior);
  // Past the critical angle the wall mirrors the ray instead; blend to avoid a hard edge.
  float cosine = max(dot(-ray, wall), 0.);
  float k = 1. - ior * ior * (1. - cosine * cosine);
  return normalize(mix(reflect(ray, wall), dot(leaving, leaving) > 0. ? leaving : ray, smoothstep(0., .5, k)));
}

void main() {
  vec3 eye = normalize(vView);
  vec3 n = normalize(vNormal);
  if (dot(n, eye) > 0.) n = normalize(n - eye * dot(n, eye) * 1.02);
  float facing = clamp(-dot(n, eye), 0., 1.);
  float fresnel = pow(1. - facing, 3.);

  vec3 glow = lightField(through(eye, n, 1.235));

  vec3 mirror = reflect(eye, n);
  vec3 key = normalize(vec3(sin(uAngle) * .7, cos(uAngle) * .7, .75));
  float shine = max(dot(mirror, key), 0.);
  vec3 film = spectrum(fract(facing * 1.5 + n.y * .25 + .1));
  glow += film * fresnel * .55;
  glow += vec3(1., .97, .93) * (pow(shine, 90.) * 1.1 + pow(shine, 12.) * .16);
  glow += vec3(1., .74, .54) * pow(1. - facing, 6.) * .55;
  glow = 1. - exp(-glow * 1.35);

  float peak = max(glow.r, max(glow.g, glow.b));
  vec3 dark = glow + vec3(.040, .024, .018);
  float darkAlpha = max(peak, .55);

  // Light cannot glow on white, so the glass carries a smoky tint there.
  float smoke = mix(.88, .42, smoothstep(.1, .95, 1. - facing));
  vec3 tint = mix(vec3(.15, .075, .05), vec3(.98, .60, .42), smoothstep(.1, .95, 1. - facing));
  float grey = dot(glow, vec3(.3, .5, .2));
  vec3 rich = clamp(mix(vec3(grey), glow, 1.35), 0., 1.);
  float paleAlpha = max(smoke, peak);
  vec3 pale = (tint * (1. - rich) + rich) * paleAlpha;

  gl_FragColor = clamp(vec4(mix(dark, pale, uLight), mix(darkAlpha, paleAlpha, uLight)), 0., 1.);
}
`;

export const screenVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}
`;

export const blurFragment = `
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uStep;
void main() {
  vec4 sum = vec4(0.);
  float total = 0.;
  for (int i = -8; i <= 8; i++) {
    float w = exp(-float(i * i) / 24.);
    sum += texture2D(uImage, vUv + uStep * float(i)) * w;
    total += w;
  }
  gl_FragColor = sum / total;
}
`;

// Lay the sharp glass over its own blurred light.
export const compositeFragment = `
varying vec2 vUv;
uniform sampler2D uGlass;
uniform sampler2D uTight;
uniform sampler2D uWide;
uniform float uLight;
void main() {
  vec4 glass = texture2D(uGlass, vUv);
  vec4 blur = texture2D(uTight, vUv) * .5 + texture2D(uWide, vUv) * .55;
  float edge = 1. - smoothstep(.72, 1., length(vUv * 2. - 1.));
  float grey = dot(blur.rgb, vec3(.3, .5, .2));
  vec3 light = max(mix(vec3(grey), blur.rgb, 1.7), 0.) * edge;
  vec4 dark = vec4(light * .9, max(light.r, max(light.g, light.b)) * .5);
  // On white the halo becomes a colored cast.
  float spill = blur.a * edge * .42;
  vec3 hue = blur.rgb / max(blur.a, .001);
  // Hold the cast near the signal orange (#ff5e1f) instead of drifting to yellow.
  hue = mix(hue, vec3(1., .46, .20), .8);
  vec4 halo = mix(dark, vec4(hue * spill, spill), uLight);
  vec4 color = glass + halo * (1. - glass.a);
  color.rgb += blur.rgb * .12 * glass.a * (1. - uLight);
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5;
  color += noise / 255. * step(1e-4, color.a);
  gl_FragColor = clamp(color, 0., 1.);
}
`;

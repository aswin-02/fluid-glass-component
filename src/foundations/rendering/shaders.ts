/**
 * Core Fluid Glass WebGL shaders powering GlassSurface, GlassLens, and all
 * downstream components.
 *
 * Cross-browser & performance notes:
 * - Uses `highp float` when supported to prevent UV stepping on tall scrolled backdrops.
 * - Analytic normals avoid derivatives, extra texture reads and WebGL extensions.
 * - Outputs premultiplied alpha matching WebGL `premultipliedAlpha: true` for fast
 *   GPU-accelerated blitting across Chrome, Safari, and Firefox.
 * - Uses a 9-tap hardware-bilinear kernel + 2-tap rim dispersion (up to 7x fewer
 *   texture fetches than a 5x5 per-channel loop).
 */

export const FLUID_GLASS_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const FLUID_GLASS_FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 v_uv;

uniform sampler2D u_texture;
uniform vec2 u_resolution;
uniform vec2 u_cssSize;
uniform vec4 u_backdropRect;
uniform float u_cornerRadius;
uniform vec2 u_pointer;
uniform float u_pointerActive;
uniform float u_press;
uniform float u_blur;
uniform float u_refraction;
uniform float u_dispersion;
uniform float u_specular;
uniform float u_magnification;
uniform vec4 u_tint;

vec2 toBackdropUV(vec2 localUv) {
  return clamp(mix(u_backdropRect.xy, u_backdropRect.zw, localUv), 0.001, 0.999);
}

void main() {
  vec2 halfSize = u_cssSize * 0.5;
  vec2 p = (v_uv - 0.5) * u_cssSize;

  // Signed distance in CSS pixels, matching the CSS border radius.
  float minHalf = min(halfSize.x, halfSize.y);
  float radius = clamp(u_cornerRadius, 0.0, minHalf);
  vec2 q = abs(p) - halfSize + radius;
  float sdf = length(max(q, 0.0) / minHalf) * minHalf + min(max(q.x, q.y), 0.0) - radius;
  float shapeMask = 1.0 - smoothstep(-1.0, 0.6, sdf);
  if (shapeMask <= 0.001) discard;

  // Cap the bevel on large panels. A rounded inset gives a continuous
  // outward direction even at tight corners and on long straight sides.
  float innerDist = max(-sdf, 0.0);
  float bevel = min(0.84 * minHalf, 44.0);
  float edge = 1.0 - min(innerDist / bevel, 1.0);
  vec2 inset = max(abs(p) - (halfSize - max(radius, bevel)), 0.0) / minHalf;
  vec2 outward = sign(p) * inset / max(length(inset), 0.001);

  // Blend in a shallow dome so details start curving before the pill ends.
  vec2 axis = p / halfSize;
  float rimSlope = edge * edge * (0.72 + 0.26 * edge);
  vec2 squared = axis * axis;
  float dome = dot(squared, squared);
  // Fade the dome on large panels to keep their interiors undistorted.
  float shoulder = min(0.85 * dome, 0.85) * (bevel / minHalf);
  vec2 tilt = outward * rimSlope + axis * shoulder * (1.0 - rimSlope);
  float slope = length(tilt);
  tilt *= min(1.0, 0.98 / max(slope, 0.001));
  slope = min(slope, 0.98);
  vec3 normal = vec3(tilt, sqrt(1.0 - slope * slope));

  float rb1 = smoothstep(0.0, 2.5, innerDist);
  float rb2 = smoothstep(0.15, 1.2, innerDist) - smoothstep(1.6, 3.8, innerDist);
  rb2 = clamp(rb2, 0.0, 1.0);
  float rb3 = smoothstep(0.0, 2.2, innerDist) - smoothstep(4.5, 13.0, innerDist);
  rb3 = clamp(rb3, 0.0, 1.0);

  float pressBoost = 1.0 + u_press * 0.28 + u_pointerActive * 0.08;
  // Orthographic view, air to glass (IOR 1.5). Project the transmitted
  // ray onto a virtual background plane. Bound travel at high strengths.
  vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.5);
  float depth = bevel * min(max(u_refraction, 0.0) * pressBoost, 1.6);
  vec2 offsetPx = ray.xy * (depth / -ray.z);
  vec2 lensLocal = 0.5 + (p + offsetPx) / (u_cssSize * max(u_magnification, 0.25));

  vec3 refractedColor;

  if (u_blur <= 0.02) {
    refractedColor = texture2D(u_texture, toBackdropUV(lensLocal)).rgb;
  } else {
    // 9-tap hardware-bilinear Gaussian-weighted kernel
    vec2 blurStep = (1.15 * u_blur) / max(u_cssSize, vec2(1.0));
    vec3 sum = vec3(0.0);
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2(-1.0, -1.0) * blurStep)).rgb * 0.075;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2( 0.0, -1.0) * blurStep)).rgb * 0.125;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2( 1.0, -1.0) * blurStep)).rgb * 0.075;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2(-1.0,  0.0) * blurStep)).rgb * 0.125;
    sum += texture2D(u_texture, toBackdropUV(lensLocal)).rgb * 0.200;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2( 1.0,  0.0) * blurStep)).rgb * 0.125;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2(-1.0,  1.0) * blurStep)).rgb * 0.075;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2( 0.0,  1.0) * blurStep)).rgb * 0.125;
    sum += texture2D(u_texture, toBackdropUV(lensLocal + vec2( 1.0,  1.0) * blurStep)).rgb * 0.075;
    refractedColor = sum;
  }

  // Rim-only chromatic dispersion (2 extra taps only along the curved meniscus)
  if (u_dispersion > 0.01 && slope > 0.02) {
    vec2 dispOffset = normal.xy * (1.5 * u_dispersion * pressBoost) / u_cssSize;
    float r = texture2D(u_texture, toBackdropUV(lensLocal + dispOffset)).r;
    float b = texture2D(u_texture, toBackdropUV(lensLocal - dispOffset)).b;
    refractedColor.r = mix(refractedColor.r, r, clamp(slope * 1.4, 0.0, 1.0));
    refractedColor.b = mix(refractedColor.b, b, clamp(slope * 1.4, 0.0, 1.0));
  }

  float luma = dot(refractedColor, vec3(0.299, 0.587, 0.114));
  refractedColor = mix(vec3(luma), refractedColor, 1.14);

  float ny = p.y / max(halfSize.y, 1.0);
  float topSheen = clamp((ny * 0.25 + 0.1) * 0.55, 0.0, 0.35);
  float bottomCaustic = clamp((-ny) * 0.45, 0.0, 1.0) * rb3 * 0.42;

  vec2 pointerDelta = v_uv - vec2(u_pointer.x, 1.0 - u_pointer.y);
  pointerDelta.x *= u_cssSize.x / max(u_cssSize.y, 1.0);
  float pointerDist = length(pointerDelta);
  float pointerGlow = exp(-pointerDist * pointerDist * 3.8) * u_pointerActive * 0.22;

  vec3 tinted = mix(refractedColor, u_tint.rgb, u_tint.a);

  // Schlick reflectance for the same air/glass interface (F0 = 0.04).
  float grazing = 1.0 - normal.z;
  float g2 = grazing * grazing;
  float fresnel = 0.04 + 0.96 * g2 * g2 * grazing;
  float specScale = u_specular * (1.0 + u_pointerActive * 0.22);
  vec3 lighting = tinted
    + vec3(rb1) * (topSheen * 0.36 + pointerGlow) * specScale
    + vec3(bottomCaustic) * specScale
    + vec3(rb2 * (0.15 + 0.16 * abs(normal.y)) + fresnel * slope) * specScale;

  lighting *= (1.0 - u_press * 0.05);

  vec3 finalRgb = clamp(lighting, 0.0, 1.0) * shapeMask;
  gl_FragColor = vec4(finalRgb, shapeMask);
}
`;

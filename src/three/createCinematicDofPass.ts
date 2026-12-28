import * as THREE from "three";
import { Pass, FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

export interface CinematicDofPassParams {
  focusDistance: number;
  focusRange: number;
  aperture: number;
  maxBlur: number;
  bokehBoost: number;
  /** Render target resolution scale for depth pre-pass (0.5 on software GL, 1.0 on GPU) */
  depthScale?: number;
  /** Fewer golden-angle bokeh taps on software WebGL for smooth responsiveness */
  sampleCount?: 12 | 20;
}

const DOF_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DOF_FRAGMENT_SHADER = /* glsl */ `
  #include <common>
  #include <packing>

  varying vec2 vUv;

  uniform sampler2D tColor;
  uniform sampler2D tDepth;
  uniform float focusDistance;
  uniform float focusRange;
  uniform float aperture;
  uniform float maxBlur;
  uniform float bokehBoost;
  uniform float nearClip;
  uniform float farClip;
  uniform float aspect;

  #ifndef DOF_SAMPLES
  #define DOF_SAMPLES 20
  #endif

  float readLinearDist(vec2 uv) {
    float packed = unpackRGBAToDepth(texture2D(tDepth, uv));
    float viewZ = perspectiveDepthToViewZ(packed, nearClip, farClip);
    return -viewZ;
  }

  float computeCoc(float dist) {
    float delta = dist - focusDistance;
    float absDelta = abs(delta);
    // Edge-preserving deadband keeps the full focused animal body razor-sharp
    float excess = max(0.0, absDelta - focusRange);
    float signedCoc = sign(delta) * excess * aperture;
    return clamp(signedCoc, -maxBlur, maxBlur);
  }

  void main() {
    vec4 centerColor = texture2D(tColor, vUv);
    float centerDist = readLinearDist(vUv);
    float centerCoc = computeCoc(centerDist);
    float absCenterCoc = abs(centerCoc);

    // Subtle fast exit when pixel is cleanly inside the focal plane
    if (absCenterCoc < 0.00035 && maxBlur < 0.0005) {
      gl_FragColor = centerColor;
      return;
    }

    vec2 aspectFix = vec2(1.0 / max(aspect, 0.25), 1.0);
    // Use a slightly expanded gather radius so defocused foreground/background blurs smoothly
    float gatherRadius = max(absCenterCoc, maxBlur * 0.22);

    vec3 accum = centerColor.rgb;
    float totalWeight = 1.0;

    // Golden-angle Vogel spiral disk for smooth round cinema bokeh without banding rings
    const float GOLDEN_ANGLE = 2.39996323;

    for (int i = 1; i <= DOF_SAMPLES; i++) {
      float fi = float(i);
      float r = sqrt(fi / float(DOF_SAMPLES));
      float theta = fi * GOLDEN_ANGLE;
      vec2 offset = vec2(cos(theta), sin(theta)) * r * gatherRadius * aspectFix;
      vec2 sampleUv = clamp(vUv + offset, vec2(0.001), vec2(0.999));

      float sampleDist = readLinearDist(sampleUv);
      float sampleCoc = computeCoc(sampleDist);
      float absSampleCoc = abs(sampleCoc);

      // Weight sample so sharp focused deer/elephant silhouettes reject blurry background bleed
      float radiusWorld = r * gatherRadius;
      float w = smoothstep(radiusWorld - 0.0012, radiusWorld + 0.0016, max(absSampleCoc, absCenterCoc * 0.72));

      // Extra protection when center is sharp & sample is far behind
      if (absCenterCoc < 0.0012 && sampleDist > focusDistance + focusRange * 0.6) {
        w *= 0.12;
      }

      // Soften bright golden specular highlights into subtle Pixar-style bokeh orbs when blurred
      vec3 sCol = texture2D(tColor, sampleUv).rgb;
      float lum = dot(sCol, vec3(0.2126, 0.7152, 0.0722));
      float bokehEnergy = 1.0 + bokehBoost * smoothstep(0.68, 1.35, lum) * smoothstep(0.0015, maxBlur, absSampleCoc);

      float finalW = max(0.0001, w * bokehEnergy);
      accum += sCol * finalW;
      totalWeight += finalW;
    }

    vec3 blurred = accum / totalWeight;
    // Gentle linear mix by pixel CoC so focal plane remains crisp while midground/bg bloom softly
    float mixFactor = smoothstep(0.0002, 0.0032, absCenterCoc);
    vec3 outColor = mix(centerColor.rgb, blurred, mixFactor);

    gl_FragColor = vec4(outColor, centerColor.a);
  }
`;

/**
 * Custom CoC-weighted Vogel-disk Depth-of-Field post-processing pass.
 * Keeps focused walking deer and drinking elephant silhouettes sharp while melting
 * foreground reeds and distant misty lake trees into smooth golden bokeh.
 */
export class CinematicDofPass extends Pass {
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly depthTarget: THREE.WebGLRenderTarget;
  private readonly depthMaterial: THREE.MeshDepthMaterial;
  private readonly dofMaterial: THREE.ShaderMaterial;
  private readonly fsQuad: FullScreenQuad;
  private readonly oldClearColor = new THREE.Color();
  private readonly depthScale: number;

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    params: CinematicDofPassParams
  ) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.depthScale = Math.max(0.25, Math.min(1, params.depthScale ?? 1));

    // RGBA8 depth packing avoids HalfFloat framebuffer issues on software WebGL
    this.depthTarget = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
      stencilBuffer: false,
    });
    this.depthTarget.texture.name = "CinematicDofPass.depth";

    this.depthMaterial = new THREE.MeshDepthMaterial();
    this.depthMaterial.depthPacking = THREE.RGBADepthPacking;
    this.depthMaterial.blending = THREE.NoBlending;

    this.dofMaterial = new THREE.ShaderMaterial({
      defines: {
        DOF_SAMPLES: params.sampleCount ?? 20,
      },
      uniforms: {
        tColor: { value: null },
        tDepth: { value: this.depthTarget.texture },
        focusDistance: { value: params.focusDistance },
        focusRange: { value: params.focusRange },
        aperture: { value: params.aperture },
        maxBlur: { value: params.maxBlur },
        bokehBoost: { value: params.bokehBoost },
        nearClip: { value: camera.near },
        farClip: { value: camera.far },
        aspect: { value: camera.aspect },
      },
      vertexShader: DOF_VERTEX_SHADER,
      fragmentShader: DOF_FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });

    this.fsQuad = new FullScreenQuad(this.dofMaterial);
  }

  public updateOpticalParams(params: {
    focusDistance: number;
    focusRange: number;
    aperture: number;
    maxBlur: number;
    bokehBoost: number;
  }): void {
    const u = this.dofMaterial.uniforms;
    u.focusDistance.value = params.focusDistance;
    u.focusRange.value = params.focusRange;
    u.aperture.value = params.aperture;
    u.maxBlur.value = params.maxBlur;
    u.bokehBoost.value = params.bokehBoost;
  }

  public override render(
    renderer: THREE.WebGLRenderer,
    writeBuffer: THREE.WebGLRenderTarget,
    readBuffer: THREE.WebGLRenderTarget
  ): void {
    // 1. Render packed RGBA linear depth pre-pass
    const prevOverride = this.scene.overrideMaterial;
    const prevFog = this.scene.fog;
    const prevShadowAutoUpdate = renderer.shadowMap.autoUpdate;
    this.scene.overrideMaterial = this.depthMaterial;
    this.scene.fog = null;
    renderer.shadowMap.autoUpdate = false;

    renderer.getClearColor(this.oldClearColor);
    const oldClearAlpha = renderer.getClearAlpha();
    const oldAutoClear = renderer.autoClear;
    renderer.autoClear = false;

    renderer.setClearColor(0xffffff);
    renderer.setClearAlpha(1.0);
    renderer.setRenderTarget(this.depthTarget);
    renderer.clear();
    renderer.render(this.scene, this.camera);

    renderer.shadowMap.autoUpdate = prevShadowAutoUpdate;
    this.scene.overrideMaterial = prevOverride;
    this.scene.fog = prevFog;

    // 2. Composite golden-angle CoC-weighted bokeh pass
    const u = this.dofMaterial.uniforms;
    u.tColor.value = readBuffer.texture;
    u.nearClip.value = this.camera.near;
    u.farClip.value = this.camera.far;
    u.aspect.value = this.camera.aspect;

    if (this.renderToScreen) {
      renderer.setRenderTarget(null);
      this.fsQuad.render(renderer);
    } else {
      renderer.setRenderTarget(writeBuffer);
      renderer.clear();
      this.fsQuad.render(renderer);
    }

    renderer.setClearColor(this.oldClearColor);
    renderer.setClearAlpha(oldClearAlpha);
    renderer.autoClear = oldAutoClear;
  }

  public override setSize(width: number, height: number): void {
    const dw = Math.max(160, Math.round(width * this.depthScale));
    const dh = Math.max(90, Math.round(height * this.depthScale));
    this.depthTarget.setSize(dw, dh);
    this.dofMaterial.uniforms.aspect.value = width / Math.max(1, height);
  }

  public override dispose(): void {
    this.depthTarget.dispose();
    this.depthMaterial.dispose();
    this.dofMaterial.dispose();
    this.fsQuad.dispose();
  }
}

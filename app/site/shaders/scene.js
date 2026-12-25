import {
  BackSide, HalfFloatType, Mesh, NoBlending, PerspectiveCamera, PlaneGeometry, Scene,
  ShaderMaterial, SphereGeometry, Vector2, WebGLRenderer, WebGLRenderTarget,
} from "three";
import {
  surfaceVertex, insideFragment, glassFragment, screenVertex, blurFragment, compositeFragment,
} from "./material";

const MAX_SIZE = 1600;
const GLOW_SIZE = 160;
// The inside walls are drawn small and blurred so refraction has no hard edges.
const INSIDE_SIZE = 320;
// Seconds for the light to travel once around the glass without scrolling.
const ORBIT = 24;

export function createScene(canvas) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const camera = new PerspectiveCamera(57, 1, .1, 20);
  camera.position.z = 3.85;

  const target = (size, options) => new WebGLRenderTarget(size, size, { type: HalfFloatType, ...options });
  const inside = target(INSIDE_SIZE);
  const insideSwap = target(INSIDE_SIZE, { depthBuffer: false });
  const glass = target(1, { samples: 4 });
  const [tight, wide, swap] = [0, 1, 2].map(() => target(GLOW_SIZE, { depthBuffer: false }));

  const shape = {
    uFrequency: { value: 0 },
    uAmplitude: { value: 4 },
    uDensity: { value: 1 },
    uStrength: { value: 0 },
  };
  const light = { value: 1 };
  const insideMaterial = new ShaderMaterial({
    vertexShader: surfaceVertex, fragmentShader: insideFragment, uniforms: shape,
    side: BackSide, blending: NoBlending,
  });
  const glassMaterial = new ShaderMaterial({
    vertexShader: surfaceVertex, fragmentShader: glassFragment, blending: NoBlending,
    uniforms: {
      ...shape, uInside: { value: inside.texture }, uResolution: { value: new Vector2() },
      uAngle: { value: 0 }, uLight: light,
    },
  });
  const screen = (fragmentShader, uniforms) => new ShaderMaterial({
    vertexShader: screenVertex, fragmentShader, uniforms,
    blending: NoBlending, depthTest: false, depthWrite: false,
  });
  const blurMaterial = screen(blurFragment, { uImage: { value: null }, uStep: { value: new Vector2() } });
  const compositeMaterial = screen(compositeFragment, {
    uGlass: { value: glass.texture }, uTight: { value: tight.texture },
    uWide: { value: wide.texture }, uLight: light,
  });

  const geometry = new SphereGeometry(1, 256, 160);
  const scene = new Scene();
  const mesh = new Mesh(geometry, glassMaterial);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const plane = new PlaneGeometry(2, 2);
  const screenScene = new Scene();
  const quad = new Mesh(plane, blurMaterial);
  quad.frustumCulled = false;
  screenScene.add(quad);

  function pass(material, output) {
    quad.material = material;
    renderer.setRenderTarget(output);
    renderer.render(screenScene, camera);
  }

  function blur(source, output, spread, between = swap) {
    const { uImage, uStep } = blurMaterial.uniforms;
    uImage.value = source.texture;
    uStep.value.set(spread / between.width, 0);
    pass(blurMaterial, between);
    uImage.value = between.texture;
    uStep.value.set(0, spread / between.width);
    pass(blurMaterial, output);
  }

  return {
    render(progress, seconds) {
      const size = Math.max(1, Math.min(MAX_SIZE, Math.round(canvas.clientWidth * devicePixelRatio)));
      if (canvas.width !== size) renderer.setSize(size, size, false);
      if (glass.width !== size) {
        glass.setSize(size, size);
        glassMaterial.uniforms.uResolution.value.set(size, size);
      }
      const wave = Math.sin(progress * Math.PI);
      shape.uFrequency.value = progress * 4;
      shape.uStrength.value = .18 + .86 * wave;
      shape.uDensity.value = 1 + .55 * wave;
      scene.rotation.set(.4 + progress * 1.8, progress * 5, -progress * 1.5);
      glassMaterial.uniforms.uAngle.value = (progress * 1.5 + seconds / ORBIT) * Math.PI * 2;
      light.value = document.documentElement.dataset.theme === "dark" ? 0 : 1;

      mesh.material = insideMaterial;
      renderer.setRenderTarget(inside);
      renderer.render(scene, camera);
      blur(inside, inside, 1.4, insideSwap);
      mesh.material = glassMaterial;
      renderer.setRenderTarget(glass);
      renderer.render(scene, camera);
      blur(glass, tight, .8);
      blur(tight, wide, 2.4);
      pass(compositeMaterial, null);
    },
    dispose() {
      for (const item of [
        inside, insideSwap, glass, tight, wide, swap, geometry, plane,
        insideMaterial, glassMaterial, blurMaterial, compositeMaterial, renderer,
      ]) item.dispose();
    },
  };
}

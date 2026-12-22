import {
  IcosahedronGeometry, Mesh, PerspectiveCamera, Scene, ShaderMaterial, WebGLRenderer,
} from "three";
import { vertexShader, fragmentShader } from "./material";

export function createScene(canvas) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const camera = new PerspectiveCamera(57, 1, .1, 20);
  camera.position.z = 3.85;
  const scene = new Scene();
  const geometry = new IcosahedronGeometry(1, 48);
  const uniforms = {
    uFrequency: { value: 0 },
    uAmplitude: { value: 4 },
    uDensity: { value: 1 },
    uStrength: { value: 0 },
  };
  const surface = new ShaderMaterial({
    vertexShader, fragmentShader, uniforms: { ...uniforms, uWire: { value: false } },
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  });
  const wire = new ShaderMaterial({
    vertexShader, fragmentShader, uniforms: { ...uniforms, uWire: { value: true } },
    transparent: true, wireframe: true, depthWrite: false,
  });
  scene.add(new Mesh(geometry, surface), new Mesh(geometry, wire));

  return {
    render(progress) {
      const size = Math.min(1600, Math.round(canvas.clientWidth * devicePixelRatio));
      if (canvas.width !== size) renderer.setSize(size, size, false);
      const wave = Math.sin(progress * Math.PI);
      uniforms.uFrequency.value = progress * 4;
      uniforms.uStrength.value = .18 + .86 * wave;
      uniforms.uDensity.value = 1 + .55 * wave;
      scene.rotation.set(.4 + progress * 1.8, progress * 5, -progress * 1.5);
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      surface.dispose();
      wire.dispose();
      renderer.dispose();
    },
  };
}

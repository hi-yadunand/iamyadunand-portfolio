import { fragmentSource } from "./hero-waves-shader.js";

const canvas = document.querySelector(".helix-hero__waves");
const gl = canvas?.getContext("webgl", { alpha: false, antialias: false, depth: false });
if (gl) initWaves(canvas, gl);

function createRenderer(gl) {
  const program = gl.createProgram();
  if (!program) return null;

  function attach(type, source) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  attach(gl.VERTEX_SHADER, `
    attribute vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `);
  attach(gl.FRAGMENT_SHADER, fragmentSource);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const position = gl.getAttribLocation(program, "position");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = name => gl.getUniformLocation(program, name);
  const scene = uniform("u_scene");
  const space = uniform("u_space");
  const cursor = uniform("u_cursor");
  gl.uniform3fv(uniform("u_colors[0]"), [1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  gl.uniform4f(uniform("u_shape"), 1.32, 0.49, 0.84, 0.01);
  gl.uniform4f(uniform("u_surface"), 1.73, 1.08, 0.11, 2);
  gl.uniform3f(uniform("u_finish"), 2.27, 0, 0.12);
  gl.uniform4f(uniform("u_transform"), 4984, 3.37, 0.4, 1);

  return (seconds, pointerX, pointerY, presence) => {
    gl.uniform4f(scene, gl.drawingBufferWidth, gl.drawingBufferHeight, seconds * -0.67, 4);
    gl.uniform4f(space, -0.13, 0.05, pointerX, pointerY);
    gl.uniform4f(cursor, presence, 2, 0.54, 0.56);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function initWaves(canvas, gl) {
  const stage = canvas.parentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let render = createRenderer(gl);
  let visible = false;
  let frame = 0;
  let previousTime = 0;
  // Start at the frame used by the hero-wave.webp preview.
  let seconds = 1.6;
  let pointerX = 0;
  let pointerY = 0;
  let presence = 0;
  let hovering = false;
  // Adapt supersampling only. Never trade the grain for a tiny stretched buffer.
  const maxPixels = 4500000;
  let density = 2;
  let slowFrames = 0;
  let fastFrames = 0;

  function adaptResolution(ms) {
    slowFrames = ms > 24 ? slowFrames + 1 : 0;
    fastFrames = ms < 20 ? fastFrames + 1 : 0;
    if (slowFrames >= 5 && density > 1) {
      density = Math.max(1, density - .5);
    } else if (fastFrames >= 120 && density < 2) {
      density += .5;
    } else return;
    slowFrames = fastFrames = 0;
    resizeBuffer();
  }

  function draw(now) {
    if (previousTime && !motion.matches) adaptResolution(now - previousTime);
    const elapsed = previousTime ? Math.min((now - previousTime) / 1000, 0.1) : 0;
    previousTime = now;
    seconds += elapsed;
    presence += (Number(hovering) - presence) * (1 - Math.exp(-elapsed * 8));
    render(seconds, pointerX, pointerY, motion.matches ? 0 : presence);
    if (!stage.hasAttribute("data-waves-ready")) stage.setAttribute("data-waves-ready", "");
    frame = motion.matches ? 0 : requestAnimationFrame(draw);
  }

  function resizeBuffer() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return false;
    const pixelLimit = Math.sqrt(maxPixels / (clientWidth * clientHeight));
    const ratio = Math.min(devicePixelRatio, motion.matches ? 2 : density, pixelLimit);
    const width = Math.max(1, Math.round(clientWidth * ratio));
    const height = Math.max(1, Math.round(clientHeight * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    return true;
  }

  function sync() {
    cancelAnimationFrame(frame);
    previousTime = slowFrames = fastFrames = 0;
    if (!visible || document.hidden || !render || !resizeBuffer()) return;
    frame = requestAnimationFrame(draw);
  }

  stage.addEventListener("pointermove", event => {
    if (motion.matches || event.pointerType === "touch") return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pointerX = 2 * (event.clientX - bounds.left) / bounds.width - 1;
    pointerY = 1 - 2 * (event.clientY - bounds.top) / bounds.height;
    hovering = true;
  }, { passive: true });
  const leave = () => { hovering = false; };
  stage.addEventListener("pointerleave", leave);
  stage.addEventListener("pointercancel", leave);
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    render = null;
    stage.removeAttribute("data-waves-ready");
    sync();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    render = createRenderer(gl);
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  new ResizeObserver(sync).observe(stage);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
}

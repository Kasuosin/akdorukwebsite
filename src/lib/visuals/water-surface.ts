/**
 * Kodla üretilen su yüzeyi: yukarıdan bakılan, ışığın tabanda kırıldığı durgun bir kaynak havuzu.
 * WebGL1 fragment shader, düşük çözünürlükte çizilip CSS ile büyütülür (su zaten yumuşak).
 *
 * Performans kuralları:
 *  - Çizim çözünürlüğü masaüstünde %50, mobilde %35; cihaz piksel oranı 1.5 ile sınırlı.
 *  - Ekran dışındayken ya da sekme gizliyken çizim durur.
 *  - Hareketi azaltma tercihi açıksa tek kare çizilir, döngü kurulmaz.
 *  - WebGL yoksa canvas gizli kalır; CSS zemin degradesi görünür.
 */

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;

// Marka tonları (tokens.css ile aynı değerler)
const vec3 DEEP_DARK = vec3(0.031, 0.129, 0.161); // #082129
const vec3 DEEP      = vec3(0.055, 0.204, 0.251); // #0E3440
const vec3 ICE       = vec3(0.812, 0.886, 0.894); // #CFE2E4

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
}

// Kırılmış ışık ağı: alan kaydırmalı sinüs katmanlarından ince parlak çizgiler.
float lightNet(vec2 p, float t) {
  vec2 q = p;
  float acc = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    q += vec2(
      sin(q.y * 1.35 + t * 0.55 + fi * 1.7),
      cos(q.x * 1.20 - t * 0.47 + fi * 2.3)
    ) * (0.55 / (1.0 + fi * 0.5));
    float w = sin(q.x * 1.6) * sin(q.y * 1.45);
    acc += pow(1.0 - abs(w), 14.0) / (1.0 + fi * 0.8);
  }
  return acc;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = gl_FragCoord.xy / uRes.y * 3.6;
  float t = uTime * 0.22;

  // Derinlik: ışık sağ üstten gelir, metnin durduğu sol alt daha koyudur.
  float depth = smoothstep(-0.15, 1.15, uv.y * 0.75 + uv.x * 0.45);
  vec3 col = mix(DEEP_DARK, DEEP, depth);

  // Işık ağı derinlikle birlikte güçlenir.
  float net = lightNet(p + vec2(t * 0.15, -t * 0.08), t);
  col += ICE * net * 0.16 * (0.25 + depth);

  // Yüzeyden süzülen geniş, yavaş ışık huzmesi.
  float shaft = sin(uv.x * 2.2 + uv.y * 1.1 - t * 0.6) * 0.5 + 0.5;
  col += ICE * 0.035 * shaft * depth;

  // Kenar kararması ve bant oluşmasını önleyen ince grenli doku.
  float vignette = smoothstep(1.25, 0.35, length(uv - vec2(0.62, 0.6)));
  col *= mix(0.72, 1.0, vignette);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.012;

  gl_FragColor = vec4(col, 1.0);
}
`;

interface Options {
  reducedMotion: boolean;
  mobile: boolean;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Canvas'a su yüzeyini kurar. Başarısız olursa false döner, canvas gizli kalır. */
export function mountWaterSurface(canvas: HTMLCanvasElement, { reducedMotion, mobile }: Options): boolean {
  const gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'low-power',
    preserveDrawingBuffer: false,
  });
  if (!gl) return false;

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return false;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'uRes');
  const uTime = gl.getUniformLocation(program, 'uTime');

  const scale = (mobile ? 0.35 : 0.5) * Math.min(window.devicePixelRatio || 1, 1.5);
  // Sabit kare için kompozisyonu güzel duran bir an.
  const stillTime = 18;

  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
  };

  const draw = (seconds: number) => {
    gl.uniform1f(uTime, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let visible = true;
  let frame = 0;
  let elapsed = stillTime;
  let last = 0;

  const loop = (now: number) => {
    if (last) elapsed += Math.min((now - last) / 1000, 0.1);
    last = now;
    draw(elapsed);
    frame = requestAnimationFrame(loop);
  };

  const start = () => {
    if (reducedMotion || frame || !visible || document.hidden) return;
    last = 0;
    frame = requestAnimationFrame(loop);
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (!frame) draw(elapsed);
  });
  ro.observe(canvas);

  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) start();
    else stop();
  });
  io.observe(canvas);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  resize();
  draw(elapsed);
  canvas.dataset.ready = 'true';
  start();
  return true;
}

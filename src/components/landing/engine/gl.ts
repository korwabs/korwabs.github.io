/* 화면 전체를 덮는 삼각형 하나에 그리는 셰이더 판 */
const VERTEX =
  "#version 300 es\nin vec2 a;out vec2 p;void main(){p=a*.5+.5;gl_Position=vec4(a,0.,1.);}";

/** 판을 연다. 브라우저가 열어 둘 수 있는 판의 수에는 한도가 있다.
    페이지를 떠날 때 돌려주지 않으면 몇 번 오간 뒤 첫 화면이 검게 나온다 */
export function openContext(canvas: HTMLCanvasElement, signal: AbortSignal, attributes: WebGLContextAttributes) {
  const gl = canvas.getContext("webgl2", attributes);
  if (gl) {
    const release = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
    signal.addEventListener("abort", release, { once: true });
  }
  return gl;
}

export interface Plate {
  gl: WebGL2RenderingContext;
  u: (name: string) => WebGLUniformLocation | null;
}

export function createPlate(gl: WebGL2RenderingContext, fragment: string): Plate {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      console.error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const found = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
    return found.get(name)!;
  };
  return { gl, u };
}

export function createTexture(gl: WebGL2RenderingContext, slot: number, filter: number) {
  const texture = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0 + slot);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, k, filter);
  }
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  }
  return texture;
}

/** 휴대폰은 화면을 오래 떠나 있으면 그래픽 메모리를 거둬 간다. 돌아오면 판을 다시 만든다 */
export function onRestore(canvas: HTMLCanvasElement, signal: AbortSignal, rebuild: () => void) {
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault(), { signal });
  canvas.addEventListener("webglcontextrestored", rebuild, { signal });
}

/** 판의 크기를 화면 크기에 맞춘다 */
export function onResize(canvas: HTMLCanvasElement, signal: AbortSignal, resize: () => void) {
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  signal.addEventListener("abort", () => observer.disconnect());
}

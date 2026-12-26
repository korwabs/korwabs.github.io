/* 유체 계산으로 렌더링한 장면을 이어 재생한다.
   스크롤은 다음 장면을 시작시키는 신호이고, 물은 제 시간대로 흐르다 천천히 멈춘다 */
import { createDroplet, DROPLET_GLSL, type Body } from "./droplet";
import { streamFrames } from "./frames";
import { createPlate, createTexture, onResize, onRestore } from "./gl";
import { clamp, ease, type Vec2, type Vec3, type Vec4 } from "./math";

const FRAGMENT = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform float t,as,f,on,vb;uniform sampler2D A,B;uniform vec4 dr[8],R,C,V;uniform vec3 bg;
${DROPLET_GLSL}
vec2 rip(vec2 q){vec2 g=vec2(0.);for(int i=0;i<8;i++){vec4 d=dr[i];float a=t-d.z;if(d.w<=0.||a<0.||a>5.)continue;vec2 v=q-d.xy;float l=length(v)+1e-4,u=l-.20*a,e=exp(-u*u*170.)*d.w*exp(-a*.8)*min(1.,a*5.);g+=v/l*e*sin(u*62.);}return g;}
void main(){
  /* 물방울이 직접 반응하는 동안에는 금속 바닥까지 물결치지 않는다 */
  vec2 g=rip(vec2(p.x*as,p.y))*(1.-min(1.,jK*2.));
  vec2 q=(p-R.xy)/(R.zw-R.xy)-g*vec2(1./as,1.)*.010,uv=C.xy+(q-.5)*C.zw;uv.y=1.-uv.y;uv=clamp(uv,0.,1.);
  vec4 jl=jelly(uv);uv=clamp(jl.xy,0.,1.);
  vec3 c=mix(texture(A,uv).rgb,texture(B,uv).rgb,f)*jl.w+jl.z*vec3(.80,1.,.96);c+=dot(g,vec2(-.6,.8))*.16;
  c=mix(c,bg,V.x*smoothstep(.56,.06,p.x));c=mix(c,bg,V.y*smoothstep(.84,1.,p.y));c=mix(c,bg,V.z*smoothstep(.46,.94,p.x));c=mix(c,bg,vb*smoothstep(.30,.0,p.y));
  float m=V.w>0.?smoothstep(R.w,R.w-V.w,p.y):1.;if(R.x>0.)m*=smoothstep(R.x,R.x+.2,p.x)*smoothstep(R.y,R.y+.12,p.y);o=vec4(mix(bg,c,m*on),1.);
}`;

const IMAGE_ASPECT = 16 / 9;
/** 풀어 둔 그림을 몇 장까지 들고 있을지 */
const KEEP = 44;
const AHEAD = 14;

export interface Reel {
  /** 지금 프레임과 향하는 프레임 */
  frame: number;
  goal: number;
  rate: number;
  /** 좁은 화면에서 그림의 어디를 가운데 둘지(0..1) */
  focus: number;
  /** 바탕색으로 덮는 정도: 왼쪽, 위, 오른쪽 */
  veil: Vec3;
  /** 아래쪽을 덮는 정도 */
  foot: number;
  /** 그림을 놓을 창(왼쪽, 아래, 오른쪽, 위). null이면 화면 전체 */
  win: Vec4 | null;
  /** 첫 그림이 도착했거나, 그림 없이 보여 주기로 했는지 */
  ready: boolean;
  jump(frame: number): void;
  rest(): void;
  tick(dt: number, now: number): void;
}

interface ReelOptions {
  src: string;
  frames: number;
  fps: number;
  background: Vec3;
  area: HTMLElement;
  bodies?: Body[];
  still: boolean;
  signal: AbortSignal;
}

export function createReel(canvas: HTMLCanvasElement, options: ReelOptions): Reel {
  const { src, frames, fps, background, area, still, signal } = options;
  const me: Reel = {
    frame: 0,
    goal: 0,
    rate: 1,
    focus: 0.5,
    veil: [0, 0, 0],
    foot: 0,
    win: null,
    ready: false,
    jump: (i) => (me.frame = i),
    rest: () => {},
    tick: () => (me.frame = me.goal),
  };
  const gl = canvas.getContext("webgl2", { antialias: false });
  /* 그릴 수 없는 기기에서는 글만으로 이야기가 이어진다 */
  if (!gl) {
    me.ready = true;
    return me;
  }

  let plate = createPlate(gl, FRAGMENT);
  let textures: WebGLTexture[] = [];
  /** 두 판에 올라가 있는 프레임 */
  const loaded = [-1, -1];
  let shown: Vec3 | null = null;
  const build = () => {
    textures = [0, 1].map((slot) => createTexture(gl, slot, gl.LINEAR));
    loaded.fill(-1);
    shown = null;
  };
  build();
  onRestore(canvas, signal, () => {
    plate = createPlate(gl, FRAGMENT);
    build();
    gl.viewport(0, 0, canvas.width, canvas.height);
  });

  /* 받은 그림과 풀어 둔 그림 */
  const packed: Blob[] = [];
  const cache = new Map<number, ImageBitmap>();
  const pending = new Set<number>();
  let asked = false;
  const load = () => {
    if (asked) return;
    asked = true;
    streamFrames(src, signal, (i, frame) => {
      packed[i] = frame;
      me.ready = true;
    }).catch((error) => {
      if (signal.aborted) return;
      console.error(error);
      me.ready = true;
    });
  };
  const get = (i: number) => {
    const hit = cache.get(i);
    if (hit) {
      cache.delete(i);
      cache.set(i, hit);
      return hit;
    }
    if (packed[i] && !pending.has(i)) {
      pending.add(i);
      createImageBitmap(packed[i])
        .then((bitmap) => {
          cache.set(i, bitmap);
          if (cache.size > KEEP) {
            const [oldest, old] = cache.entries().next().value as [number, ImageBitmap];
            old.close();
            cache.delete(oldest);
          }
        })
        .catch((error) => console.error(error))
        .finally(() => pending.delete(i));
    }
    return null;
  };
  /** 프레임을 판에 올리고 판 번호를 준다. pinned가 올라간 판은 건드리지 않는다 */
  const upload = (i: number, pinned: number) => {
    const at = loaded.indexOf(i);
    if (at >= 0) return at;
    const bitmap = get(i);
    if (!bitmap) return -1;
    const slot = loaded.indexOf(pinned) === 0 ? 1 : 0;
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, textures[slot]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
    loaded[slot] = i;
    return slot;
  };

  let width = 1;
  let height = 1;
  let aspect = 1;
  onResize(canvas, signal, () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    aspect = width / height;
    const density = Math.min(devicePixelRatio, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    gl.viewport(0, 0, canvas.width, canvas.height);
  });

  /** 그림에서 화면에 보일 부분: 가운데 x·y, 너비, 높이 */
  const view = (): Vec4 => {
    const w = Math.min(1, aspect / IMAGE_ASPECT);
    if (me.win) {
      const windowAspect = (aspect * (me.win[2] - me.win[0])) / (me.win[3] - me.win[1]);
      const vh = Math.min(1, IMAGE_ASPECT / windowAspect);
      const vw = (vh * windowAspect) / IMAGE_ASPECT;
      return [clamp(me.focus, vw / 2, 1 - vw / 2), 0.5, vw, vh];
    }
    if (aspect > IMAGE_ASPECT) return [0.5, 0.5, 1, IMAGE_ASPECT / aspect];
    return [clamp(me.focus, w / 2, 1 - w / 2), 0.5, w, 1];
  };

  /* 마우스가 지나간 자리의 물결 */
  const drops = new Float32Array(32);
  for (let i = 2; i < 32; i += 4) drops[i] = -99;
  let dropCount = 0;
  let lastDrop = 0;
  let clock = 0;
  let on = 0;
  let from = -1;
  let fade = 1;

  const droplet = options.bodies && !still ? createDroplet(options.bodies) : null;
  if (!still) {
    area.addEventListener(
      "pointermove",
      (e) => {
        const now = performance.now();
        if (now - lastDrop <= 150) return;
        lastDrop = now;
        const box = canvas.getBoundingClientRect();
        const x = (e.clientX - box.left) / width;
        const y = (e.clientY - box.top) / height;
        drops.set([x * aspect, 1 - y, clock, 0.6], (dropCount++ % 8) * 4);
      },
      { passive: true, signal },
    );
  }
  if (droplet) {
    /** 화면의 한 점을 물 위의 좌표로 */
    const on = (e: PointerEvent): Vec2 => {
      const box = canvas.getBoundingClientRect();
      const R = me.win || [0, 0, 1, 1];
      const C = view();
      const x = ((e.clientX - box.left) / width - R[0]) / (R[2] - R[0]);
      const y = (1 - (e.clientY - box.top) / height - R[1]) / (R[3] - R[1]);
      const { center, radius } = droplet.body;
      return [
        (C[0] + (x - 0.5) * C[2] - center[0]) / radius[0],
        -(1 - (C[1] + (y - 0.5) * C[3]) - center[1]) / radius[1],
      ];
    };
    const listen = { passive: true, signal };
    area.addEventListener("pointermove", (e) => droplet.move(...on(e), performance.now()), listen);
    area.addEventListener("pointerdown", (e) => droplet.press(...on(e)), listen);
    area.addEventListener("pointerleave", () => droplet.leave(), listen);
    area.addEventListener("pointercancel", () => droplet.leave(), listen);
  }

  me.jump = (i) => {
    if (still) {
      me.frame = me.goal = i;
      return;
    }
    from = Math.floor(me.frame);
    me.frame = i;
    fade = 0;
  };
  /* 화면에서 멀어지면 풀어 둔 그림을 버린다 */
  me.rest = () => {
    cache.forEach((bitmap) => bitmap.close());
    cache.clear();
  };

  me.tick = (dt, now) => {
    load();
    const { u } = plate;
    clock = still ? 3 : (now / 1000) % 4000;
    if (!packed[0]) {
      gl.uniform1f(u("on"), 0);
      gl.uniform3fv(u("bg"), background);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }

    if (still) {
      me.frame = me.goal;
      fade = 1;
    } else if (me.frame < me.goal && fade >= 1) {
      const speed = fps * me.rate * clamp((me.goal - me.frame) / 11, 0.1, 1);
      const next = Math.min(me.goal, me.frame + dt * speed);
      if (get(Math.min(frames - 1, Math.ceil(next)))) me.frame = next;
    }
    fade = Math.min(1, fade + dt / 0.6);

    let a = Math.floor(me.frame);
    let f = me.frame - a;
    let b = Math.min(frames - 1, a + 1);
    if (fade < 1 && from >= 0) {
      a = from;
      b = Math.floor(me.frame);
      f = ease(0, 1, fade);
    }
    const slotA = upload(a, b);
    const slotB = f > 0.001 ? upload(b, a) : slotA;
    for (let d = 1; d < AHEAD; d++) if (a + d < frames && a + d <= me.goal + 1) get(a + d);
    if (slotA >= 0 && slotB >= 0) {
      shown = [slotA, slotB, f];
      on = still ? 1 : Math.min(1, on + dt * 1.8);
    }
    const [first, second, blend] = shown ?? [0, 1, 0];
    const R = me.win || [0, 0, 1, 1];

    droplet?.step(dt, fade < 1 ? -99 : me.frame);
    if (droplet) droplet.bind(gl, u);
    gl.uniform1i(u("A"), 0);
    gl.uniform1i(u("B"), 1);
    gl.uniform1f(u("f"), first === second ? first : first === 0 ? blend : 1 - blend);
    gl.uniform1f(u("on"), on);
    gl.uniform4fv(u("dr"), drops);
    gl.uniform4fv(u("R"), R);
    gl.uniform4fv(u("C"), view());
    gl.uniform4f(u("V"), ...me.veil, me.win ? 0.14 : 0);
    gl.uniform1f(u("vb"), me.foot);
    gl.uniform3fv(u("bg"), background);
    gl.uniform1f(u("t"), clock);
    gl.uniform1f(u("as"), aspect);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return me;
}

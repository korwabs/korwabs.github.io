/* 마지막 그릇의 물. 그림을 비트는 것이 아니라 물을 계산한다
   1) 수면의 높이: 그릇 모양의 깊이를 가진 얕은 물 방정식. 물의 양은 늘거나 줄지 않는다
   2) 빛: 점마다 시선이 수면에서 꺾여 그릇 바닥에 닿는 곳을 구하고, 지나온 길이만큼 물빛을 입힌다.
      반사는 장면에 놓인 조명을 그대로 비춘다
   빈 그릇과 그릇 바깥은 Blender로 미리 그린 그림이다. 카메라와 조명 값도 그 장면에서 가져온다 */
import { createPlate, createTexture, onResize, onRestore } from "./gl";
import { clamp, type Vec2, type Vec3, type Vec4 } from "./math";

/** Blender 장면의 카메라(cam, D, M), 물이 닿는 반지름과 높이(r0, z0), 조명 셋의 자리와 색(l) */
const SCENE = {
  cam: [1.924451, -4.763182, 3.852436],
  D0: [-0.623772, 0.513372, -0.716502],
  DU: [0.535822, 0.216486, 0],
  DV: [-0.071577, 0.177158, 0.262987],
  M0: [3.091804, 1.542348, -0.197496, 2.157298],
  M1: [-1.348313, 3.337193, 4.953979, -0.594472],
  M3: [-0.303063, 0.750107, -0.587785, 6.420534],
  r0: 0.66,
  z0: 0.16675807723124692,
  lp: [-2.8, 2.2, 2.6, 2.6, 2.8, 2.2, -0.6, -3, 4.2],
  lx: [-0.27802, -0.353843, 0, -0.219838, 0.204135, 0, 0.588348, -0.11767, 0],
  ly: [0.602791, -0.473622, 1.049917, -0.40743, -0.438771, 1.039943, 0.095111, 0.475556, 0.35327],
  lc: [16.323585, 16.078731, 15.507405, 6.366197, 7.957747, 7.639436, 5.703052, 6.631455, 6.432512],
};
const { r0, z0 } = SCENE;

/** 물을 나누어 셈하는 칸 수(한 변)와 그 칸이 덮는 넓이의 절반 */
const N = 144;
const HALF = 0.8;
const CELL = (2 * HALF) / N;
const GRAVITY = 8.6;
const IMAGE_ASPECT = 16 / 9;

/** 그릇 안쪽 면의 높이 */
const wall = (r: number) => 0.46 * Math.max(0, r - 0.1) ** 1.75;

const FRAGMENT = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D W,E,N;uniform vec4 R,C,V;uniform vec3 bg,cam,D0,DU,DV;uniform vec4 M0,M1,M3;uniform float on,vb,z0,r0,L;uniform vec3 lp[3],lx[3],ly[3],lc[3];
float zf(float r){return .46*pow(max(r-.10,0.),1.75);}
float sl(float r){return .805*pow(max(r-.10,0.),.75);}
vec2 pj(vec3 q){vec4 h=vec4(q,1.);return vec2(dot(M0,h),dot(M1,h))/dot(M3,h)*.5+.5;}
vec3 dry(vec3 q){vec2 u=pj(q);vec3 c=texture(E,vec2(u.x,1.-u.y)).rgb;return c*c*4.;}
/* 높이와 기울기: 네 번 읽는 3차 보간이라 격자가 드러나지 않는다 */
vec4 wv(vec2 x){vec2 g=(x/L*.5+.5)*${N}.-.5,i=floor(g),f=g-i,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(i-.5)/${N}.,t3=(i+2.5)/${N}.,t12=(i+.5+w2/w12)/${N}.;
 return (texture(N,vec2(t12.x,t0.y))*w12.x*w0.y+texture(N,vec2(t0.x,t12.y))*w0.x*w12.y+texture(N,t12)*w12.x*w12.y+texture(N,vec2(t3.x,t12.y))*w3.x*w12.y+texture(N,vec2(t12.x,t3.y))*w12.x*w3.y)/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y);}
vec3 env(vec3 P,vec3 d){vec3 c=vec3(.050,.098,.103)*(.7+.9*max(d.z,0.));
 for(int i=0;i<3;i++){vec3 n=cross(lx[i],ly[i])/dot(lx[i],lx[i]);float k=dot(d,n);if(abs(k)<1e-4)continue;float s=dot(lp[i]-P,n)/k;if(s<=0.)continue;vec3 q=P+d*s-lp[i];vec2 e=abs(vec2(dot(q,lx[i])/dot(lx[i],lx[i]),dot(q,ly[i])/dot(ly[i],ly[i])));vec2 m=1.-smoothstep(vec2(.78,.90),vec2(1.16,1.08),e);c+=lc[i]*m.x*m.y;}
 /* 맞은편 높은 창. 잔잔하면 물 앞쪽에 창 아래 가장자리가 걸리고, 물결이 지나가면 그 선이 일렁인다 */ float el=degrees(asin(clamp(d.z,-1.,1.))),az=degrees(atan(d.y,d.x))-112.;float win=smoothstep(39.,43.5,el)*smoothstep(66.,56.,el)*smoothstep(31.,20.,abs(az));win*=1.-.75*smoothstep(1.6,.7,abs(abs(az)-9.));float bar=smoothstep(29.,30.4,el)*smoothstep(33.2,31.8,el)*smoothstep(24.,12.,abs(az));c+=vec3(5.4,6.3,6.1)*win+vec3(2.6,3.4,3.2)*bar;return c;}
vec3 sr(vec3 c){c=max(c,0.);return mix(12.92*c,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 q=(p-R.xy)/(R.zw-R.xy),uv=C.xy+(q-.5)*C.zw;vec3 d=normalize(D0+DU*uv.x+DV*uv.y);vec3 c=texture(W,vec2(uv.x,1.-uv.y)).rgb;
 float t=(z0-cam.z)/d.z;vec3 P=cam+d*t;float r=length(P.xy);
 if(r<r0+.12){vec4 w=wv(P.xy);for(int i=0;i<4;i++){t=(z0+w.x-cam.z)/d.z;P=cam+d*t;w=wv(P.xy);}
  r=length(P.xy);float dp=P.z-zf(r),aa=fwidth(dp)*.8+1e-5,wet=smoothstep(-aa,aa,dp);vec2 er=P.xy/max(r,1e-4);
  /* 마른 벽: 처음 물이 닿아 있던 곳은 빈 그릇 그림으로 바꾼다 */
  float tb=t,f=0.;for(int i=0;i<5;i++){vec3 b=cam+d*tb;float rb=length(b.xy);f=b.z-zf(rb);tb+=f/max(-d.z+sl(rb)*dot(b.xy,d.xy)/max(rb,1e-4),.2);}
  vec3 B=cam+d*tb;float rb=length(B.xy),old=1.-smoothstep(r0+.003,r0+.011,rb);vec3 wall=sr(dry(B)*mix(1.,.80,old));c=mix(c,wall,old);
  if(wet>0.){float ds=max(dp,0.)/max(sl(r),.05);vec2 g=w.yz+er*.55*exp(-ds/.0075);vec3 n=normalize(vec3(-g,1.)),T=refract(d,n,1./1.33);
   float s=max(dp,0.)/max(-T.z+sl(r)*dot(er,T.xy),.25);for(int i=0;i<5;i++){vec3 b=P+T*s;float rr=length(b.xy);s+=(b.z-zf(rr))/max(-T.z+sl(rr)*dot(b.xy,T.xy)/max(rr,1e-4),.25);s=max(s,0.);}
   vec3 Q=P+T*s;vec4 wq=wv(Q.xy);float h=max(z0+wq.x-Q.z,0.),foc=clamp(1./max(1.+wq.w*h*.95,.30),.55,2.6);
   float len=s+h*1.28;vec3 col=dry(Q)*foc*exp(-vec3(5.4,1.55,1.80)*len)+vec3(.010,.088,.083)*(1.-exp(-4.2*len))*(.65+.35*foc);
   vec3 rf=reflect(d,n);rf.z=abs(rf.z);float F=.02+.98*pow(1.-clamp(dot(-d,n),0.,1.),5.);vec3 e;
   /* 낮게 튀는 반사는 맞은편 그릇 벽을 비춘다 */
   float A=dot(rf.xy,rf.xy),Bq=dot(P.xy,rf.xy),sq=(-Bq+sqrt(max(Bq*Bq+A*(1.-r*r),0.)))/max(A,1e-5);if(P.z+rf.z*sq<.383){float a=0.,b=sq;for(int i=0;i<7;i++){float m=.5*(a+b);vec3 x=P+rf*m;if(x.z>zf(length(x.xy)))a=m;else b=m;}e=dry(P+rf*a);}else e=env(P,rf);
   col=mix(col,e,F);col+=vec3(.55,.75,.72)*.10*exp(-ds/.004)*(1.-smoothstep(0.,.9,n.z-.2));c=mix(c,sr(col),wet);}
 }
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
 c=mix(c,bg,V.x*smoothstep(.56,.06,p.x));c=mix(c,bg,V.y*smoothstep(.84,1.,p.y));c=mix(c,bg,vb*smoothstep(.30,.0,p.y));
 float m=V.w>0.?smoothstep(R.w,R.w-V.w,p.y):1.;if(R.x>0.)m*=smoothstep(R.x,R.x+.2,p.x)*smoothstep(R.y,R.y+.12,p.y);o=vec4(mix(bg,c,m*on),1.);}`;

/** 그릇에 담긴 물의 높이를 셈한다 */
function createWater() {
  const h = new Float32Array(N * N);
  const v = new Float32Array(N * N);
  const force = new Float32Array(N * N);
  const depth = new Float32Array(N * N);
  const X = new Float32Array(N * N);
  const Y = new Float32Array(N * N);
  const drag = new Float32Array(N * N);
  const smooth = new Float32Array(N * N);
  /** 셰이더에 넘기는 높이, 기울기 x·y, 굽은 정도 */
  const field = new Float32Array(N * N * 4);
  const wet: number[] = [];
  const rim: { cell: number; from: number; x: number; y: number; mix: number }[] = [];

  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = j * N + i;
      X[k] = (i + 0.5) * CELL - HALF;
      Y[k] = (j + 0.5) * CELL - HALF;
      const r = Math.hypot(X[k], Y[k]);
      depth[k] = Math.max(0, z0 - wall(r));
      drag[k] = 0.0008 + 0.0075 * Math.exp(-depth[k] / 0.016);
      if (i && j && i < N - 1 && j < N - 1 && r < r0) wet.push(k);
    }
  }
  /* 물가 바깥은 가장 가까운 물의 높이를 잇는다 */
  for (let k = 0; k < N * N; k++) {
    const r = Math.hypot(X[k], Y[k]);
    if (r < r0 - CELL * 7 || r >= r0 + 0.12) continue;
    const q = clamp((r - r0 + CELL * 7) / CELL / 4);
    const s = (r0 - CELL * 6.5) / r;
    const a = (X[k] * s + HALF) / CELL - 0.5;
    const b = (Y[k] * s + HALF) / CELL - 0.5;
    const i = Math.floor(a);
    const j = Math.floor(b);
    rim.push({ cell: k, from: j * N + i, x: a - i, y: b - j, mix: q * q * (3 - 2 * q) });
  }

  return {
    field,
    /** ax, ay: 탁자가 흔들리는 힘 */
    step(dt: number, ax: number, ay: number) {
      for (const k of wet) {
        const c = h[k];
        const d = depth[k];
        const a = depth[k + 1];
        const b = depth[k - 1];
        const e = depth[k + N];
        const f = depth[k - N];
        let s = 0;
        let spread = 0;
        if (a) {
          s += (d + a) * (h[k + 1] - c);
          spread += v[k + 1] - v[k];
        }
        if (b) {
          s += (d + b) * (h[k - 1] - c);
          spread += v[k - 1] - v[k];
        }
        if (e) {
          s += (d + e) * (h[k + N] - c);
          spread += v[k + N] - v[k];
        }
        if (f) {
          s += (d + f) * (h[k - N] - c);
          spread += v[k - N] - v[k];
        }
        force[k] =
          (GRAVITY * 0.5 * s) / CELL / CELL -
          (ax * (a - b) + ay * (e - f)) / 2 / CELL +
          (drag[k] * spread) / CELL / CELL -
          0.42 * v[k];
      }
      let mean = 0;
      for (const k of wet) {
        v[k] += force[k] * dt;
        h[k] += v[k] * dt;
        mean += h[k];
      }
      mean /= wet.length;
      for (const k of wet) h[k] -= mean;
    },
    /** 물가 몇 칸은 얕아서 값이 튄다. 그 안쪽 높이를 이어 그리고, 한 번 부드럽게 고른다 */
    paint() {
      const S = smooth;
      S.set(h);
      for (const { cell, from: a, x, y, mix } of rim) {
        const inner = (h[a] * (1 - x) + h[a + 1] * x) * (1 - y) + (h[a + N] * (1 - x) + h[a + N + 1] * x) * y;
        S[cell] = h[cell] * (1 - mix) + mix * inner;
      }
      for (let j = 2; j < N - 2; j++) {
        for (let i = 2; i < N - 2; i++) {
          const k = j * N + i;
          const o = k * 4;
          const gx = (S[k + 1] - S[k - 1]) * 2 + S[k + 1 + N] - S[k - 1 + N] + S[k + 1 - N] - S[k - 1 - N];
          const gy = (S[k + N] - S[k - N]) * 2 + S[k + N + 1] - S[k - N + 1] + S[k + N - 1] - S[k - N - 1];
          field[o] = S[k];
          field[o + 1] = gx / 8 / CELL;
          field[o + 2] = gy / 8 / CELL;
          field[o + 3] = (S[k + 1] + S[k - 1] + S[k + N] + S[k - N] - 4 * S[k]) / CELL / CELL;
        }
      }
    },
    /** 손끝이 물을 밀면 앞쪽은 솟고 뒤쪽은 꺼진다. 합은 0이다 */
    push(x: number, y: number, vx: number, vy: number, size: number) {
      for (const k of wet) {
        const a = X[k] - x;
        const b = Y[k] - y;
        const e = Math.exp(-(a * a + b * b) / size / size);
        if (e > 0.002) v[k] += (e * (a * vx + b * vy)) / size;
      }
    },
    /** 물방울 하나가 떨어진 자국 */
    drip(x: number, y: number, amount = 0.9, size = 0.045) {
      for (const k of wet) {
        const e = ((X[k] - x) ** 2 + (Y[k] - y) ** 2) / size / size;
        if (e < 9) v[k] -= amount * (1 - e) * Math.exp(-e);
      }
    },
  };
}

export interface Bowl {
  focus: number;
  /** 바탕색으로 덮는 정도: 왼쪽, 위 */
  veil: Vec2;
  win: Vec4 | null;
  drop(x: number, y: number, amount: number): void;
  tick(dt: number): void;
}

interface BowlOptions {
  /** 물이 담긴 그릇과 빈 그릇 그림 */
  images: [string, string];
  background: Vec3;
  still: boolean;
  signal: AbortSignal;
}

export function createBowl(canvas: HTMLCanvasElement, options: BowlOptions): Bowl {
  const { images, background, still, signal } = options;
  const me: Bowl = { focus: 0.5, veil: [0, 0], win: null, drop: () => {}, tick: () => {} };
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return me;

  let water: ReturnType<typeof createWater> | null = null;
  let plate = createPlate(gl, FRAGMENT);
  let ready = false;
  let asked = false;
  let on = 0;
  let time = 0;
  let idle = 0;
  let last: Vec3 | null = null;

  const setup = () => {
    [0, 1, 2].forEach((slot) => createTexture(gl, slot, gl.LINEAR));
    ["W", "E", "N"].forEach((name, i) => gl.uniform1i(plate.u(name), i));
  };
  setup();
  onRestore(canvas, signal, () => {
    plate = createPlate(gl, FRAGMENT);
    setup();
    gl.viewport(0, 0, canvas.width, canvas.height);
    ready = asked = false;
  });

  const paint = () => {
    water!.paint();
    gl.activeTexture(gl.TEXTURE2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, N, N, 0, gl.RGBA, gl.FLOAT, water!.field);
  };
  const load = async () => {
    if (asked) return;
    asked = true;
    water ??= createWater();
    await Promise.all(
      images.map(async (src, slot) => {
        const response = await fetch(src, { signal });
        if (!response.ok) throw new Error(`그릇 그림을 받지 못했습니다: ${src} ${response.status}`);
        const bitmap = await createImageBitmap(await response.blob());
        gl.activeTexture(gl.TEXTURE0 + slot);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        bitmap.close();
      }),
    );
    const { u } = plate;
    for (const k of ["cam", "D0", "DU", "DV"] as const) gl.uniform3fv(u(k), SCENE[k]);
    for (const k of ["M0", "M1", "M3"] as const) gl.uniform4fv(u(k), SCENE[k]);
    for (const k of ["lp", "lx", "ly", "lc"] as const) gl.uniform3fv(u(`${k}[0]`), SCENE[k]);
    gl.uniform1f(u("z0"), z0);
    gl.uniform1f(u("r0"), r0);
    gl.uniform1f(u("L"), HALF);
    paint();
    ready = true;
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

  /** 그림을 놓을 창과, 그림에서 보일 부분 */
  const view = (): [Vec4, Vec4] => {
    const R: Vec4 = me.win || [0, 0, 1, 1];
    const windowAspect = (aspect * (R[2] - R[0])) / (R[3] - R[1]);
    const vh = Math.min(1, IMAGE_ASPECT / windowAspect);
    const vw = (vh * windowAspect) / IMAGE_ASPECT;
    return [R, [clamp(me.focus, vw / 2, 1 - vw / 2), 0.5, vw, vh]];
  };
  /** 화면의 한 점이 수면의 어디인지 */
  const hit = (e: PointerEvent): Vec2 | null => {
    if (!ready) return null;
    const box = canvas.getBoundingClientRect();
    const [R, C] = view();
    const x = ((e.clientX - box.left) / width - R[0]) / (R[2] - R[0]);
    const y = (1 - (e.clientY - box.top) / height - R[1]) / (R[3] - R[1]);
    const a = C[0] + (x - 0.5) * C[2];
    const b = C[1] + (y - 0.5) * C[3];
    const d = [0, 1, 2].map((i) => SCENE.D0[i] + SCENE.DU[i] * a + SCENE.DV[i] * b);
    const t = (z0 - SCENE.cam[2]) / d[2];
    return [SCENE.cam[0] + d[0] * t, SCENE.cam[1] + d[1] * t];
  };

  if (!still) {
    const area = canvas.parentElement!;
    const listen = { passive: true, signal };
    area.addEventListener(
      "pointermove",
      (e) => {
        const at = hit(e);
        const now = performance.now();
        if (!at || !water) return;
        if (last && now - last[2] < 120 && now > last[2]) {
          const rate = 1000 / (now - last[2]);
          const dx = at[0] - last[0];
          const dy = at[1] - last[1];
          const c = Math.min(1, 3.2 / Math.max(Math.hypot(dx, dy) * rate, 0.01)) * rate;
          if (Math.hypot(...at) < r0 + 0.06) water.push(at[0], at[1], dx * c * 0.17, dy * c * 0.17, 0.062);
        }
        last = [at[0], at[1], now];
      },
      listen,
    );
    area.addEventListener(
      "pointerdown",
      (e) => {
        const at = hit(e);
        if (at && Math.hypot(...at) < r0) water?.drip(at[0], at[1]);
      },
      listen,
    );
  }
  me.drop = (x, y, amount) => {
    if (ready && !still) water?.drip(x, y, amount);
  };

  me.tick = (dt) => {
    load().catch((error) => {
      if (!signal.aborted) console.error(error);
    });
    const { u } = plate;
    gl.uniform1f(u("on"), on);
    gl.uniform3fv(u("bg"), background);
    if (!ready || !water) {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    on = still ? 1 : Math.min(1, on + dt * 1.8);
    gl.uniform1f(u("on"), on);
    if (!still) {
      /* 탁자가 아주 조금씩 흔들린다. 그릇에 담긴 물은 제 박자로 따라 흔들린다 */
      time += dt;
      const m = 1 + 0.45 * Math.sin(time * 0.23);
      const ax = 0.04 * m * (Math.sin(time * 2.21) + 0.5 * Math.sin(time * 1.37 + 1));
      const ay = 0.033 * m * (Math.sin(time * 2.47 + 0.9) + 0.5 * Math.sin(time * 1.71 + 2.2));
      if ((idle -= dt) < 0) {
        idle = 2.6 + Math.random() * 2.6;
        const a = Math.random() * 2 * Math.PI;
        const r = Math.sqrt(Math.random()) * 0.5;
        water.drip(Math.cos(a) * r, Math.sin(a) * r, 0.1, 0.06);
      }
      const n = Math.max(1, Math.ceil(dt / 0.0046));
      for (let i = 0; i < n; i++) water.step(dt / n, ax, ay);
      paint();
    }
    const [R, C] = view();
    gl.uniform4fv(u("R"), R);
    gl.uniform4fv(u("C"), C);
    gl.uniform4f(u("V"), me.veil[0], me.veil[1], 0, me.win ? 0.14 : 0);
    gl.uniform1f(u("vb"), 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return me;
}

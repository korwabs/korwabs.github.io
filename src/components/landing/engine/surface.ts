/* 구역의 경계가 되는 실시간 수면. 높이를 파동식으로 계산하고 앞뒤 두 가장자리로 그린다.
   light: 자기색 물이 어두운 장면 위로, dark: 짙은 물이 밝은 면 위로.
   그리는 판은 하나를 나눠 쓴다. 빛은 점마다 계산한다:
   잔물결의 기울기, 비스듬히 볼수록 강해지는 반사, 깊어질수록 짙어지는 색, 물가의 얇은 막 */
import { createPlate, createTexture, onResize, onRestore, openContext, type Plate } from "./gl";
import { clamp, type Vec3 } from "./math";

const FRAGMENT = `#version 300 es
precision highp float; in vec2 p; out vec4 o; uniform vec2 S; uniform float t, y0, th, dk; uniform sampler2D D; uniform vec3 body, top, deepc, sky, shade;
vec2 smp(float x){ float k=clamp(x,0.,1.)*149.; float i=floor(k),f=k-i; vec2 a=texelFetch(D,ivec2(max(i-1.,0.),0),0).xy,b=texelFetch(D,ivec2(i,0),0).xy,c=texelFetch(D,ivec2(min(i+1.,149.),0),0).xy,d=texelFetch(D,ivec2(min(i+2.,149.),0),0).xy; return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f); }
float hs(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
/* 자기색 물 뒤에는 늘 어두운 장면이 있다. 바탕색만 섞고 막아서, 물에 잠긴 글자가 비치지 않게 한다 */
vec4 lay(vec3 w,float al){ return dk>.5?vec4(w*al,al):vec4(mix(vec3(.043,.149,.161),w,al),1.); }
vec3 ns(vec2 q){ vec2 i=floor(q),f=fract(q),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.); float a=hs(i),b=hs(i+vec2(1,0)),c=hs(i+vec2(0,1)),e=hs(i+vec2(1,1)); return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y, d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx)); }
void main(){ float x=p.x*S.x,y=(1.-p.y)*S.y; vec2 h=smp(p.x),hr=smp(p.x+6./S.x),hl=smp(p.x-6./S.x); float yf=y0+h.x, yb=y0-th+h.y*.6, sf=(hr.x-hl.x)/12., sb=(hr.y-hl.y)/12.*.6;
  vec4 c=vec4(0.);
  float ab=smoothstep(-.7,.7,y-min(yb,yf));
  if(y<yf+1.5 && yf>yb){ float a=clamp((y-yb)/max(yf-yb,1.),0.,1.); float z=1./(.16+a*.84); /* 멀수록 촘촘하게 */ vec2 q=vec2((x-S.x*.5)*z*.0075,z*7.5);
    vec3 n1=ns(q*vec2(.55,1.)+vec2(t*.10,-t*.34)),n2=ns(q*vec2(1.3,1.9)+vec2(-t*.17,-t*.42)+9.),n3=ns(q*vec2(2.9,3.6)+vec2(t*.23,-t*.5)+31.); vec2 g=(n1.yz*.50+n2.yz*.30+n3.yz*.14)*mix(.13,1.,a); g.x+=mix(sb,sf,a)*2.2;
    vec3 n=normalize(vec3(-g.x*.34,1.,-g.y*.26)),v=normalize(vec3((p.x-.5)*.9*min(1.,S.x/1100.),-(.20+.34*a),1.)); /* 좁은 화면은 그만큼 좁은 각도만 본다. 반사된 빛이 뚝 끊기지 않는다 */ vec3 r=reflect(v,n); float fr=.06+.94*pow(1.-clamp(dot(n,-v),0.,1.),2.6);
    float up=clamp(r.y,0.,1.); vec3 env=mix(shade,sky,smoothstep(.10,.66,up)); env+=sky*.8*smoothstep(.93,.995,dot(normalize(r),normalize(vec3(-.30,.46,.84)))); /* 창에서 드는 빛 */
    vec3 in_=mix(deepc,top,.32+.5*a+g.y*.10); vec3 s=mix(in_,env,clamp(fr*1.25,0.,1.)); c=lay(s,mix(.90,.97,a))*ab; }
  float fa=smoothstep(-.7,.7,y-yf);
  if(fa>0.){ float d=y-yf, k=1.-exp(-d/(S.y*.16)); vec3 w=mix(top,body,smoothstep(0.,1.,k)); /* 물속으로 드는 빛줄기 */ float ry=ns(vec2(x*.010+d*.004-t*.12,t*.16)).x*ns(vec2(x*.021+d*.007+t*.08,3.+t*.11)).x; w+=(sky-w)*smoothstep(.26,.62,ry)*.42*exp(-d/(S.y*.17))*smoothstep(1.,.7,y/S.y); /* 판의 아래 끝에서는 남김없이 잦아든다 */
    /* 유리에 붙은 물가의 막: 밝은 선, 바로 아래 어두운 선 */ float rim=exp(-pow((d-1.4)/1.3,2.)), dl=exp(-pow((d-6.)/3.4,2.)); w=mix(w,deepc,dl*mix(.30,.45,dk)); w=mix(w,sky,rim*(.75+.25*clamp(-sf*4.,-1.,1.)));
    vec4 l=lay(w,mix(.90,1.,smoothstep(0.,S.y*.30,d))); c=mix(c,l+c*(1.-l.a),fa); }
  o=c; }`;

export type SurfaceKind = "light" | "dark";

const LOOK: Record<SurfaceKind, { body: Vec3; top: Vec3; deepc: Vec3; sky: Vec3; shade: Vec3; dark: number }> = {
  light: { body: [244, 247, 245], top: [205, 225, 217], deepc: [104, 152, 143], sky: [255, 255, 255], shade: [74, 118, 113], dark: 0 },
  dark: { body: [11, 38, 41], top: [24, 82, 84], deepc: [8, 48, 51], sky: [226, 243, 238], shade: [66, 118, 115], dark: 1 },
};
const COLORS = ["body", "top", "deepc", "sky", "shade"] as const;

/** 물결을 나누어 셈하는 칸 수. 셰이더의 149, 150과 맞춘다 */
const CELLS = 150;

export type SharedPlate = { canvas: HTMLCanvasElement; plate: Plate } | null;

/** 모든 수면이 나눠 쓰는 판. 수면마다 만들면 휴대폰의 그래픽 판 개수 한도에 걸린다 */
export function createSharedPlate(signal: AbortSignal): SharedPlate {
  const canvas = document.createElement("canvas");
  const gl = openContext(canvas, signal, { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const build = () => {
    const plate = createPlate(gl, FRAGMENT);
    createTexture(gl, 0, gl.NEAREST);
    return plate;
  };
  const shared = { canvas, plate: build() };
  onRestore(canvas, signal, () => (shared.plate = build()));
  return shared;
}

/** 줄 위의 파동. k는 당기는 힘, drag는 잦아드는 정도 */
function step(h: Float32Array, v: Float32Array, dt: number, k: number, drag: number) {
  const n = Math.max(1, Math.ceil(dt / 0.006));
  const q = dt / n;
  for (let s = 0; s < n; s++) {
    for (let i = 0; i < CELLS; i++) {
      const a = h[Math.max(0, i - 1)];
      const b = h[Math.min(CELLS - 1, i + 1)];
      v[i] += (k * (a + b - 2 * h[i]) - 5 * h[i]) * q;
      v[i] *= 1 - drag * q;
    }
    for (let i = 0; i < CELLS; i++) h[i] += v[i] * q;
  }
  /* 물의 양은 늘거나 줄지 않는다 */
  let mean = 0;
  for (let i = 0; i < CELLS; i++) mean += h[i];
  mean /= CELLS;
  for (let i = 0; i < CELLS; i++) h[i] -= mean;
}

const soften = (a: number) => 38 * Math.tanh(a / 38);

export function createSurface(
  canvas: HTMLCanvasElement,
  kind: SurfaceKind,
  shared: SharedPlate,
  { still, signal }: { still: boolean; signal: AbortSignal },
) {
  const pen = canvas.getContext("2d");
  const look = LOOK[kind];
  const front = new Float32Array(CELLS);
  const frontV = new Float32Array(CELLS);
  const back = new Float32Array(CELLS);
  const backV = new Float32Array(CELLS);
  const data = new Float32Array(CELLS * 2);
  let width = 1;
  let height = 1;
  let t = Math.random() * 50;
  onResize(canvas, signal, () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    const density = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
  });
  const base = () => height * 0.4;

  if (!still) {
    addEventListener(
      "pointermove",
      (e) => {
        const box = canvas.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        const d = e.clientY - box.top - base();
        if (Math.abs(d) >= 90) return;
        const push = clamp(e.movementY * 5 + Math.abs(e.movementX) * 2.2, -110, 110) * Math.exp((-d * d) / 4000);
        const at = ((e.clientX - box.left) / width) * (CELLS - 1);
        for (let i = 0; i < CELLS; i++) {
          const near = Math.exp(-(((i - at) / 5) ** 2));
          frontV[i] += push * near;
          backV[i] += push * near * 0.55;
        }
      },
      { passive: true, signal },
    );
  }

  return {
    /** scroll: 이번 순간의 스크롤 빠르기. 통이 흔들리면 물이 한쪽으로 쏠렸다 돌아온다 */
    tick(dt: number, scroll: number) {
      const box = canvas.getBoundingClientRect();
      if (!shared || !pen || box.bottom < -40 || box.top > innerHeight + 40) return;
      t += dt;
      const level = base();
      if (!still) {
        const a = clamp(scroll, -60, 60);
        if (Math.abs(a) > 0.5) {
          for (let i = 0; i < CELLS; i++) {
            const f = i / (CELLS - 1);
            frontV[i] -= a * (0.3 * Math.cos(f * 6.1 + t * 0.9) + 0.2 * Math.sin(f * 14 - t * 1.7));
            backV[i] -= a * (0.28 * Math.cos(f * 5.2 + t * 0.8 + 0.7) + 0.18 * Math.sin(f * 11 - t));
          }
        }
        for (let i = 0; i < CELLS; i++) {
          const f = i / CELLS;
          frontV[i] += dt * (24 * Math.sin(f * 9 + t * 1.1) + 20 * Math.sin(f * 23 - t * 1.6));
          backV[i] += dt * (22 * Math.sin(f * 8 + t + 1.3) + 14 * Math.sin(f * 17 - t * 1.3));
        }
        step(front, frontV, dt, 900, 1.6);
        step(back, backV, dt, 900, 1.7);
      }
      for (let i = 0; i < CELLS; i++) {
        data[i * 2] = soften(front[i]);
        data[i * 2 + 1] = soften(back[i]);
      }

      /* 눈높이보다 낮은 수면은 윗면이 보이고, 눈높이에 오면 얇아진다 */
      const eye = innerHeight * 0.26;
      const thickness = 6 + clamp((box.top + level - eye) / innerHeight) * innerHeight * 0.17;
      const { canvas: board, plate } = shared;
      const { gl, u } = plate;
      const w = canvas.width;
      const h = canvas.height;
      if (board.width < w || board.height < h) {
        board.width = Math.max(board.width, w);
        board.height = Math.max(board.height, h);
      }
      gl.viewport(0, board.height - h, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, CELLS, 1, 0, gl.RG, gl.FLOAT, data);
      gl.uniform2f(u("S"), width, height);
      gl.uniform1f(u("t"), t);
      gl.uniform1f(u("y0"), level);
      gl.uniform1f(u("th"), thickness);
      gl.uniform1f(u("dk"), look.dark);
      for (const name of COLORS) gl.uniform3f(u(name), look[name][0] / 255, look[name][1] / 255, look[name][2] / 255);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      pen.clearRect(0, 0, w, h);
      pen.drawImage(board, 0, 0, w, h, 0, 0, w, h);
    },
  };
}

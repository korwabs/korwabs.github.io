/* 금속 위에 앉은 물방울의 출렁임
   물방울 표면이 눌렸다 놓이면 구면 조화 모양으로 떤다(레일리).
   모양마다 진동수는 sqrt(l(l-1)(l+2)), 감쇠는 (l-1)(2l+1)에 비례한다(램).
   그래서 짧은 물결은 먼저 사라지고 긴 출렁임이 남는다. 바닥에 붙은 가장자리는 움직이지 않는다.

   그림은 새로 그리지 않는다. 표면이 옮겨 간 만큼, 꺾인 빛이 닿는 곳이 바뀐 만큼만 다른 점을 읽는다.
   볼록한 물결은 빛을 모으고 오목한 물결은 흩는다. 떨림이 없으면 원래 그림과 같다 */
import { clamp, type Vec2, type Vec3 } from "./math";

const TOUCHES = 10;
const MODES = 8;
const PITCH = 3.3;
const VISCOSITY = 0.105;
/** 손끝의 넓이(라디안) */
const FINGER = 0.3;

const MODE = Array.from({ length: MODES }, (_, i) => {
  const l = i + 2;
  const w = PITCH * Math.sqrt(l * (l - 1) * (l + 2));
  return {
    w,
    decay: VISCOSITY * (l - 1) * (2 * l + 1),
    gain: (l * (2 * l + 1) * Math.exp((-l * l * FINGER * FINGER) / 2)) / w,
  };
});

/* jB 화면 속 타원, jP 누르고 있는 손끝, jT 닿은 점, jA 점마다 모양별 크기, jS 쏠림과 납작함, jK 세기 */
export const DROPLET_GLSL = `uniform vec4 jB,jP,jT[${TOUCHES}],jA[${TOUCHES * 2}];uniform vec3 jS;uniform float jK;
/* 표면의 높이 u, 기울기 g, 굽은 정도 v. 손이 닿은 점마다 르장드르 다항식을 더한다 */
void jf(vec3 d,out float u,out vec3 g,out float v){
  u=0.;v=0.;g=vec3(0.);
  for(int i=0;i<${TOUCHES};i++){
    if(jT[i].w<=0.)continue;
    float c=dot(d,jT[i].xyz),p0=1.,p1=c,q1=1.,s=0.,k=0.;
    for(int l=2;l<${MODES + 2};l++){
      float f=float(l),p2=((2.*f-1.)*c*p1-(f-1.)*p0)/f,q2=f*p1+c*q1,a=jA[i*2+(l-2)/4][(l-2)&3];
      s+=a*p2;k+=a*q2;v-=f*(f+1.)*a*p2;p0=p1;p1=p2;q1=q2;
    }
    u+=s;g+=k*(jT[i].xyz-c*d);
  }
  /* 지금 누르고 있는 손끝: 가운데는 꺼지고 둘레는 솟는다 */
  float c=dot(d,jP.xyz),x=(1.-c)/.075,e=exp(-x);
  u-=jP.w*(1.-x)*e;v+=jP.w*(2.-4.*x+x*x)*e*2./.075;g+=jP.w*(2.-x)*e/.075*-(jP.xyz-c*d);
  float m=.13,t=tanh(u/m);g*=1.-t*t;v*=1.-t*t;u=m*t;
}
/* uv(위가 0)를 받아 원래 그림에서 읽을 곳(xy), 더할 빛(z), 곱할 빛(w)을 준다 */
vec4 jelly(vec2 uv){
  vec2 q=(uv-jB.xy)/jB.zw;q.y=-q.y;float r=length(q);
  if(jK<=0.||r>1.75)return vec4(uv,0.,1.);
  vec3 d=r<1.?vec3(q,sqrt(1.-r*r)):vec3(q/r,0.),g;float u,v;jf(d,u,g,v);
  float h=dot(d,vec3(0.,.81,.59)),w=smoothstep(-.80,.30,h)*jK,ex=r<1.?1.:exp(-(r-1.)*(r-1.)*14.);
  vec2 o=q-(d.xy*(u+jS.z*(h-.1))+jS.xy*(h+.8)*.6)*w*ex;
  float e=1.-dot(o,o),li=0.,fo=1.;
  if(e>0.){
    e=smoothstep(0.,.55,sqrt(e))*w;o+=g.xy*.30*e;
    vec3 n=normalize(d-g*.9),L=normalize(vec3(-.30,.72,.62)),M=normalize(vec3(.55,.35,.75));
    li=((pow(max(dot(n,L),0.),26.)-pow(max(dot(d,L),0.),26.))*.42+(pow(max(dot(n,M),0.),40.)-pow(max(dot(d,M),0.),40.))*.30)*e;
    fo=mix(1.,clamp(1./max(1.+v*.17,.3),.62,1.75),e);
  }
  o.y=-o.y;return vec4(jB.xy+o*jB.zw,li,fo);
}`;

/** 멈춘 장면마다 물이 놓인 자리. center와 radius는 그림을 1로 본 값이다 */
export interface Body {
  /** 물이 가라앉아 멈추는 프레임 */
  at: number;
  /** 멈추기 몇 프레임 전부터 반응하기 시작하는지 */
  lead: number;
  center: Vec2;
  radius: Vec2;
  strength: number;
}

const lift = (x: number, y: number): Vec3 => {
  const r = Math.hypot(x, y);
  return r < 1 ? [x, y, Math.sqrt(1 - r * r)] : [x / r, y / r, 0];
};
const soften = (v: number) => 0.16 * Math.tanh(v / 0.16);

export function createDroplet(bodies: Body[]) {
  const touches = Array.from({ length: TOUCHES }, () => ({ dir: [0, 0, 1] as Vec3, time: -99, size: 0 }));
  const dirs = new Float32Array(TOUCHES * 4);
  const sizes = new Float32Array(TOUCHES * MODES);
  /** 덩어리 전체의 움직임: 옆으로 쏠림 x·y, 납작해짐 z */
  const sway = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  const finger = { dir: [0, 0, 1] as Vec3, goal: [0, 0, 1] as Vec3, depth: 0, on: false };
  let count = 0;
  let time = 0;
  let idle = 1.2;
  let body = bodies[0];
  let strength = 0;
  let last: Vec3 | null = null;
  let lastHit = 0;

  const hit = (x: number, y: number, size: number) => {
    touches[count++ % TOUCHES] = { dir: lift(x, y), time, size };
  };
  /** 손끝을 떼면 눌려 있던 자리가 튀어 오른다 */
  const release = () => {
    if (finger.on) hit(finger.dir[0], finger.dir[1], 0.6 * finger.depth);
    finger.on = false;
    last = null;
  };

  return {
    get body() {
      return body;
    },
    /** 물 위의 좌표로 받는다. 가운데가 0, 가장자리가 1, 위가 + */
    move(x: number, y: number, now: number) {
      const r = Math.hypot(x, y);
      if (strength < 0.3 || r > 1.22) return release();
      const near = r < 1 ? 1 : 1 - (r - 1) / 0.22;
      const dt = last ? (now - last[2]) / 1000 : 0;
      finger.goal = lift(x, y);
      if (!finger.on) {
        finger.on = true;
        finger.dir = finger.goal;
        hit(x, y, -0.02 * near);
      }
      if (last && dt > 0 && dt < 0.15) {
        const vx = (x - last[0]) / dt;
        const vy = (y - last[1]) / dt;
        const v = Math.hypot(vx, vy);
        const c = Math.min(1, 7 / Math.max(v, 0.01)) * near * Math.min(1, dt * 30);
        sway.vx += vx * c * 0.085;
        sway.vy += vy * c * 0.06;
        if (now - lastHit > 55 && v > 0.25) {
          lastHit = now;
          hit(x, y, -(0.008 + 0.024 * Math.min(1, v / 5)) * near);
        }
      }
      last = [x, y, now];
    },
    leave: release,
    press(x: number, y: number) {
      if (strength <= 0.3 || Math.hypot(x, y) >= 1.15) return;
      hit(x, y, -0.085);
      sway.vz -= 0.9;
    },
    step(dt: number, frame: number) {
      time += dt;
      let nearest = bodies[0];
      let most = 0;
      for (const b of bodies) {
        const e = clamp(frame < b.at ? 1 - (b.at - frame) / b.lead : 1 - (frame - b.at) / 7);
        if (e > most) {
          most = e;
          nearest = b;
        }
      }
      if (nearest !== body && most > 0) {
        body = nearest;
        touches.forEach((t) => (t.size = 0));
        finger.on = false;
        finger.depth = 0;
      }
      strength = most * most * (3 - 2 * most) * body.strength;

      /* 가만히 두어도 아주 조금씩 떤다 */
      if ((idle -= dt) < 0) {
        idle = 2.4 + Math.random() * 2.4;
        const a = Math.random() * 2 * Math.PI;
        const r = 0.2 + 0.6 * Math.random();
        hit(Math.cos(a) * r, Math.sin(a) * r, -0.006);
      }

      /* 옆으로 쏠렸다 돌아오고, 눌리면 납작해졌다 돌아온다 */
      const n = Math.max(1, Math.ceil(dt / 0.008));
      const s = dt / n;
      for (let i = 0; i < n; i++) {
        sway.vx += (-62 * sway.x - 2.5 * sway.vx + Math.sin(time * 1.9) + 0.7 * Math.sin(time * 3.1 + 1)) * s;
        sway.vy += (-70 * sway.y - 2.7 * sway.vy + 0.5 * Math.sin(time * 2.3 + 2)) * s;
        sway.vz += (-96 * sway.z - 2.9 * sway.vz + 0.55 * Math.sin(time * 2.7)) * s;
        sway.x += sway.vx * s;
        sway.y += sway.vy * s;
        sway.z += sway.vz * s;
      }

      /* 눌린 자리는 물의 끈기만큼 늦게 손끝을 따라온다 */
      const follow = 1 - Math.exp(-dt * 14);
      const dir = finger.dir.map((v, i) => v + (finger.goal[i] - v) * follow);
      const length = Math.hypot(...dir) || 1;
      finger.dir = dir.map((v) => v / length) as Vec3;
      finger.depth += ((finger.on ? 0.075 : 0) - finger.depth) * (1 - Math.exp(-dt * (finger.on ? 9 : 26)));

      touches.forEach((touch, i) => {
        const age = time - touch.time;
        const alive = touch.size !== 0 && age < 6;
        dirs.set([...touch.dir, alive ? 1 : 0], i * 4);
        if (alive) {
          MODE.forEach((m, l) => {
            sizes[i * MODES + l] = touch.size * m.gain * Math.sin(m.w * age) * Math.exp(-m.decay * age);
          });
        }
      });
    },
    bind(gl: WebGL2RenderingContext, u: (name: string) => WebGLUniformLocation | null) {
      gl.uniform1f(u("jK"), strength);
      if (strength <= 0) return;
      gl.uniform4f(u("jB"), ...body.center, ...body.radius);
      gl.uniform3f(u("jS"), soften(sway.x), soften(sway.y), soften(sway.z));
      gl.uniform4f(u("jP"), ...finger.dir, finger.depth);
      gl.uniform4fv(u("jT[0]"), dirs);
      gl.uniform4fv(u("jA[0]"), sizes);
    },
  };
}

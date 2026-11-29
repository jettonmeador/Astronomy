export const NOISE = /* glsl */`
float hash(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
`;

export const starVert = /* glsl */`
attribute float mag; attribute vec3 color;
uniform float uScale; uniform float uLimit; uniform float uTime; uniform float uTwinkle; uniform float uDay; uniform float uDim;
varying vec3 vColor; varying float vAlpha; varying float vSpike;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_Position = projectionMatrix * mv;
  float b = uLimit - mag;               // magnitudes above the limit
  float tw = 1.0;
  if (uTwinkle > 0.5) { float s = fract(sin(dot(position.xy, vec2(12.9898,78.233)))*43758.5453);
    float low = 1.0 - clamp(position.z/1000.0, 0.0, 1.0); // more twinkle near the horizon
    tw = 1.0 + (0.18 + 0.25*low) * sin(uTime*(3.0+s*5.0) + s*40.0); }
  float size = clamp(1.6 + b*1.25, 0.0, 16.0) * uScale * tw * (1.0 - uDim*0.3);
  vAlpha = clamp(0.25 + b*0.35, 0.0, 1.0) * (b < 0.0 ? 0.0 : 1.0) * (1.0 - uDay*0.35) * (1.0 - uDim*0.7);
  vSpike = smoothstep(4.5, 7.0, b) * uTwinkle;
  gl_PointSize = size * (1.0 + vSpike*1.6);
  vColor = color;
}`;
export const starFrag = /* glsl */`
varying vec3 vColor; varying float vAlpha; varying float vSpike;
void main(){
  vec2 c = gl_PointCoord*2.0-1.0; float r = length(c);
  float s = 1.0 + vSpike*1.6;
  float core = smoothstep(1.0/s, 0.0, r);
  float glow = exp(-r*r*6.0*s) ;
  float spike = vSpike * (max(0.0, 1.0-abs(c.x)*18.0) + max(0.0, 1.0-abs(c.y)*18.0)) * (1.0-r);
  float a = clamp(core*0.9 + glow*0.6 + spike*0.8, 0.0, 1.0) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(vColor, vec3(1.0), core*0.55), a);
}`;

export const planetVert = /* glsl */`
varying vec3 vN; varying vec2 vUv; varying vec3 vObjN; varying vec3 vView;
void main(){ vUv = uv; vObjN = normal; vN = normalize(mat3(modelMatrix)*normal);
  vec4 wp = modelMatrix*vec4(position,1.0); vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix*viewMatrix*wp; }`;

export const planetFrag = /* glsl */`
uniform vec3 uSun; uniform int uType; uniform sampler2D uMap; uniform float uHasMap; uniform float uTime; uniform vec3 uTint;
varying vec3 vN; varying vec2 vUv; varying vec3 vObjN; varying vec3 vView;
${NOISE}
vec3 surface(){
  float lat = (vUv.y-0.5)*3.14159; vec3 p = vObjN;
  if (uHasMap > 0.5) return texture2D(uMap, vUv).rgb;
  if (uType==1){ // Jupiter
    float t = lat*9.0 + fbm(p*vec3(3.0,14.0,3.0))*2.2;
    vec3 a=vec3(0.93,0.86,0.76), b=vec3(0.72,0.53,0.38), c=vec3(0.98,0.95,0.9);
    vec3 col = mix(a,b, 0.5+0.5*sin(t)); col = mix(col, c, smoothstep(0.75,1.0,sin(t*0.5+1.0))*0.6);
    // Great Red Spot near 22S
    vec2 d = vec2((vUv.x-0.35)*3.0, (lat+0.38)*7.0); float grs = smoothstep(0.35,0.15,length(d));
    return mix(col, vec3(0.78,0.36,0.24), grs);
  }
  if (uType==2){ float t = lat*14.0 + fbm(p*vec3(2.0,10.0,2.0))*0.8;
    return mix(vec3(0.93,0.84,0.62), vec3(0.78,0.66,0.44), 0.5+0.5*sin(t)); } // Saturn
  if (uType==3){ float n = fbm(p*3.5); vec3 col = mix(vec3(0.76,0.36,0.2), vec3(0.45,0.22,0.14), smoothstep(0.45,0.7,n));
    col = mix(col, vec3(0.95,0.95,0.97), smoothstep(0.68,0.75,abs(vUv.y-0.5)*2.0)); return col; } // Mars
  if (uType==4){ float n = fbm(p*2.5+vec3(uTime*0.01)); float b = fbm(p*vec3(2.0,7.0,2.0) + vec3(n*1.5)); float y = sin(lat*4.0 + abs(p.z)*2.0 + b*3.0);
    return mix(mix(vec3(0.99,0.93,0.76), vec3(0.86,0.74,0.5), n), vec3(0.8,0.68,0.46), 0.35*smoothstep(0.2,0.9,y)); } // Venus
  if (uType==5){ float n = fbm(p*6.0); return vec3(0.55,0.52,0.5)*(0.7+0.5*n); } // Mercury
  if (uType==6){ return mix(vec3(0.62,0.88,0.9), vec3(0.7,0.93,0.95), 0.5+0.5*sin(lat*6.0)); } // Uranus
  if (uType==8){ // the Sun: boiling granulation, faculae and two sunspot groups
    float g = smoothstep(0.3,0.7,fbm(p*70.0 + vec3(uTime*0.05))); float big = smoothstep(0.35,0.75,fbm(p*9.0 - vec3(uTime*0.02)));
    vec3 col = mix(vec3(0.95,0.5,0.12), vec3(1.0,0.9,0.6), g*0.55 + big*0.45);
    vec3 s1 = vec3(cos(0.26)*cos(0.35), sin(0.26), -cos(0.26)*sin(0.35)); vec3 s2 = vec3(cos(-0.21)*cos(-0.52), sin(-0.21), -cos(-0.21)*sin(-0.52));
    float d1 = 1.0-dot(p,s1), d2 = 1.0-dot(p,s2); float wob = fbm(p*30.0)*0.0015;
    float um = smoothstep(0.0016,0.0008,d1+wob) + smoothstep(0.0011,0.0005,d2+wob) + smoothstep(0.0007,0.0003,1.0-dot(p,normalize(s1+vec3(0.0,-0.01,0.05))));
    float pen = smoothstep(0.004,0.0022,d1+wob) + smoothstep(0.003,0.0015,d2+wob);
    col = mix(col, col*0.45, clamp(pen,0.0,1.0)); col = mix(col, vec3(0.18,0.06,0.02), clamp(um,0.0,1.0)); return col; }
  if (uType==7){ float t = lat*8.0 + fbm(p*vec3(3.0,9.0,3.0))*1.5; return mix(vec3(0.25,0.4,0.95), vec3(0.18,0.3,0.8), 0.5+0.5*sin(t)); } // Neptune
  return uTint;
}
void main(){
  vec3 N = normalize(vN); float d = dot(N, normalize(uSun));
  if (uType==8){ float mu = max(dot(N, vView), 0.0); float limb = 0.3+0.7*pow(mu,0.6); vec3 sc = surface()*limb*1.15; sc.b *= mix(0.5,1.0,mu); gl_FragColor = vec4(sc, 1.0); return; }
  float lit = smoothstep(-0.02, 0.12, d) * (0.35 + 0.65*max(d,0.0));
  vec3 col = surface();
  float amb = uType==0 ? 0.035 : 0.015; // Moon gets a hint of earthshine
  vec3 c = col*(lit + amb) * (uType==0 ? 1.6 : 1.0);
  float rim = pow(1.0 - max(dot(N, vView), 0.0), 3.0);
  if (uType==4 || uType==1 || uType==2 || uType==6 || uType==7) c += uTint*rim*0.35*smoothstep(-0.2,0.3,d);
  gl_FragColor = vec4(c, 1.0);
}`;

export const ringFrag = /* glsl */`
uniform vec3 uSun; uniform vec3 uPlanetPos; uniform float uPlanetR;
varying vec2 vUv; varying vec3 vWorld;
${NOISE}
void main(){
  float r = vUv.x; // 0 inner (1.24 R) .. 1 outer (2.27 R)
  float R = mix(1.24, 2.27, r);
  float dens = 0.0;
  dens += smoothstep(1.24,1.30,R)*(1.0-smoothstep(1.50,1.53,R))*0.25;   // C ring
  dens += smoothstep(1.52,1.56,R)*(1.0-smoothstep(1.94,1.95,R))*0.95;   // B ring
  dens += smoothstep(2.02,2.03,R)*(1.0-smoothstep(2.26,2.27,R))*0.6;    // A ring
  dens *= 0.75 + 0.25*noise(vec3(R*120.0,0.0,0.0));
  // planet shadow on rings
  vec3 L = normalize(uSun); vec3 p = vWorld - uPlanetPos; float t = dot(p, -L);
  float sh = (t > 0.0 && length(p + L*t) < uPlanetR) ? 0.15 : 1.0;
  vec3 col = mix(vec3(0.85,0.76,0.6), vec3(0.95,0.9,0.8), noise(vec3(R*40.0)));
  gl_FragColor = vec4(col*sh, dens);
}`;
export const ringVert = /* glsl */`
varying vec2 vUv; varying vec3 vWorld;
void main(){ vUv = uv; vec4 wp = modelMatrix*vec4(position,1.0); vWorld = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`;

export const sunFrag = /* glsl */`
uniform float uTime; uniform float uCore; varying vec2 vUv;
${NOISE}
void main(){
  vec2 c = vUv*2.0-1.0; float r = length(c); float ang = atan(c.y,c.x);
  float core = smoothstep(uCore, uCore*0.92, r);
  float rays = fbm(vec3(cos(ang)*3.0, sin(ang)*3.0, uTime*0.15)) ;
  float corona = exp(-(r-uCore)*5.0) * (0.55 + 0.6*rays) * step(uCore*0.9, r);
  float halo = exp(-r*3.0)*0.35;
  vec3 col = vec3(1.0,0.97,0.88)*core + vec3(1.0,0.75,0.35)*corona + vec3(1.0,0.85,0.5)*halo;
  float a = clamp(core + corona*0.9 + halo, 0.0, 1.0) * smoothstep(1.0, 0.85, r);
  gl_FragColor = vec4(col, a);
}`;
export const quadVert = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;

export const groundFrag = /* glsl */`
varying vec3 vDir;
void main(){
  float d = -normalize(vDir).z;  // 0 at horizon, 1 at nadir
  if (d < 0.0) discard;
  float a = 0.38 + 0.25*smoothstep(0.0, 0.5, d);
  gl_FragColor = vec4(mix(vec3(0.05,0.09,0.07), vec3(0.02,0.03,0.03), d), a);
}`;
export const groundVert = /* glsl */`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;

export const glowFrag = /* glsl */`
uniform vec3 uColor; uniform float uIntensity; varying vec2 vUv;
void main(){ float r = length(vUv*2.0-1.0); float a = exp(-r*r*5.0)*uIntensity*smoothstep(1.0,0.7,r); gl_FragColor = vec4(uColor, a); }`;

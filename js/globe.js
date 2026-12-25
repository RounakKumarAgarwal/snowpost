import * as T from 'three';
import {floats,build,heightOf,mats,KINDS} from './models.js';
export const SKIES={night:{n:'Night',top:'#0c1746',low:'#3d62a8',hill:'#182a63',hemi:['#9db8ff','#e9f0ff',1.15],sun:['#cfdcff',1.5],gain:.85,stars:1},dusk:{n:'Dusk',top:'#5b3f8f',low:'#ffb08a',hill:'#6d4a86',hemi:['#ffd0c4','#ffeef0',1.35],sun:['#ffc79b',2.1],gain:.65,stars:.45},morning:{n:'Morning',top:'#6fb7e4',low:'#eaf7fb',hill:'#8fbfd0',hemi:['#e4f4ff','#ffffff',1.7],sun:['#fff1d6',2.5],gain:.35,stars:0}};
export const SNOWS={flakes:'Snow',gold:'Gold glitter',hearts:'Hearts',stars:'Stars',code:'Code symbols'};
export const BASES={oak:{n:'Walnut',c:'#5f341f',r:.5,m:0},brass:{n:'Brass',c:'#c9923a',r:.28,m:.95},red:{n:'Red lacquer',c:'#b3142c',r:.2,m:.05},china:{n:'White china',c:'#f2f4f6',r:.22,m:0},green:{n:'Green lacquer',c:'#0d5a42',r:.2,m:.05}};
const R=2,TAU=Math.PI*2,rnd=Math.random;
export const groundY=r=>-.72-.05*r*r;
export const RMAX=1.38,AIR=1.42;
export function createGlobe(canvas,{reduce}){
  const ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=.92;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.5,60),root=new T.Group();scene.add(root);
  // soft studio reflections
  {const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:'#5b4a4a',side:T.BackSide})));const q=(w,h,p,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);e.add(m)};q(8,10,[-9,6,8],9);q(4,10,[10,3,5],4);q(14,5,[0,13,0],5);const pm=new T.PMREMGenerator(ren);scene.environment=pm.fromScene(e,.03).texture;scene.environmentIntensity=.55;pm.dispose()}
  const hemi=new T.HemisphereLight('#fff','#fff',1),sun=new T.DirectionalLight('#fff',2);sun.position.set(3.2,5.5,4.2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-2.2,right:2.2,top:2.4,bottom:-2.4,near:2,far:14});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=4;scene.add(hemi,sun);
  const lamp=new T.PointLight('#ffb861',2,5,1.6);lamp.position.set(0,.2,.6);root.add(lamp);
  // sky inside the ball
  const skyU={top:{value:new T.Color()},low:{value:new T.Color()},hill:{value:new T.Color()},stars:{value:1},t:{value:0}};
  const sky=new T.Mesh(new T.SphereGeometry(1.965,48,32),new T.ShaderMaterial({side:T.BackSide,uniforms:skyU,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 top,low,hill;uniform float stars,t;varying vec3 p;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
void main(){float y=p.y/1.965;vec3 c=mix(low,top,smoothstep(-.35,.75,y));float a=atan(p.z,p.x);
vec2 g=vec2(a*9.,y*18.);vec2 id=floor(g),f=fract(g)-.5;float r=h(id);vec2 o=vec2(h(id+3.),h(id+7.))*.6-.3;
c+=stars*step(.72,r)*smoothstep(.12,.0,length((f-o)*vec2(sqrt(max(.05,1.-y*y)),1.)))*(.55+.45*sin(t*1.5+r*50.))*smoothstep(-.1,.25,y);
float h1=-.30+.05*sin(a*3.+1.)+.03*sin(a*7.);c=mix(c,mix(low,hill,.45),smoothstep(.012,-.012,y-h1));
float k=a*14.,w=abs(fract(k)-.5)*2.;float h2=-.37+.03*sin(a*2.+2.)+(1.-w)*(.05+.06*h(vec2(floor(k),2.)));c=mix(c,hill,smoothstep(.008,-.008,y-h2));
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));root.add(sky);
  // snow bank
  {const pts=[];for(let i=0;i<=24;i++){const r=i/24*1.76;pts.push(new T.Vector2(r,groundY(r)))}for(let i=1;i<=10;i++){const y=groundY(1.76)-i*.07;pts.push(new T.Vector2(Math.sqrt(Math.max(0,1.955**2-y*y)),y))}
   const g=new T.LatheGeometry(pts.reverse(),64);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#f4f9ff',roughness:.85,envMapIntensity:.25}));m.receiveShadow=true;root.add(m)}
  // base
  const baseMat=new T.MeshPhysicalMaterial({clearcoat:.7,clearcoatRoughness:.2}),rimMat=new T.MeshStandardMaterial({color:'#d9a546',metalness:.95,roughness:.28});
  const lathe=a=>new T.LatheGeometry(a.map(q=>new T.Vector2(...q)),80);
  {const b=new T.Mesh(lathe([[0,-2.78],[1.86,-2.78],[1.92,-2.74],[1.93,-2.66],[1.9,-2.6],[1.8,-2.56],[1.77,-2.5],[1.74,-1.92],[1.7,-1.84],[1.6,-1.76],[1.56,-1.66],[1.5,-1.56],[1.35,-1.5]]),baseMat),ring=new T.Mesh(new T.TorusGeometry(1.555,.055,14,80),rimMat);ring.rotation.x=Math.PI/2;ring.position.y=-1.42;b.castShadow=true;root.add(b,ring)}
  const pc=document.createElement('canvas');pc.width=1024;pc.height=232;const pt=new T.CanvasTexture(pc);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
  const plq=new T.Mesh(new T.CylinderGeometry(1.762,1.79,.42,40,1,true,-.52,1.04),new T.MeshStandardMaterial({map:pt,transparent:true,roughness:.36,metalness:.35}));plq.position.y=-2.2;root.add(plq);
  function plaque(s){const x=pc.getContext('2d');x.clearRect(0,0,1024,232);const g=x.createLinearGradient(0,0,1024,232);g.addColorStop(0,'#f6d38a');g.addColorStop(.5,'#ffe9b4');g.addColorStop(1,'#dca548');x.fillStyle=g;x.beginPath();x.roundRect(6,6,1012,220,110);x.fill();x.lineWidth=5;x.strokeStyle='#9c6a22';x.beginPath();x.roundRect(22,22,980,188,94);x.stroke();
    let z=112;do{x.font=`${z}px Caprasimo, Georgia, serif`;z-=4}while(x.measureText(s).width>850&&z>30);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff6d8';x.fillText(s,512,124);x.fillStyle='#5a3410';x.fillText(s,512,121);pt.needsUpdate=true}
  // glass, with frost that shaking clears
  const gU={frost:{value:0}};
  const glass=new T.Mesh(new T.SphereGeometry(R,72,54),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:gU,vertexShader:`varying vec3 n,v,o;void main(){o=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform float frost;varying vec3 n,v,o;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 N=normalize(n),V=normalize(v);float f=pow(1.-max(dot(N,V),0.),3.2);vec3 r=reflect(-V,N);
float w=smoothstep(.0,.03,.17-abs(r.x+.52))*smoothstep(.0,.03,.24-abs(r.y-.55))*step(.0,r.z);w*=1.-.8*smoothstep(.012,.004,abs(r.x+.52))-.0;w*=1.-.8*smoothstep(.012,.004,abs(r.y-.55));
float s=smoothstep(.93,.99,dot(r,normalize(vec3(.75,.35,.55))));float a=f*.62+w*.5+s*.16;vec3 c=vec3(1.);
if(frost>.001){vec3 p1=o.yzx*.8+o*.6,p2=vec3(o.x*.8-o.y*.6,o.x*.6+o.y*.8,o.z)+ns(o*2.)*.7;float q=ns(p1*2.7)*.5+ns(p2*7.3)*.32+ns(p1*19.+p2*6.)*.18;float k=smoothstep(-.02,.2,frost*1.25-q);vec3 fc=mix(vec3(.72,.83,.93),vec3(.97,.99,1.),ns(p2*5.)*.35+ns(p1*23.+p2*9.)*.25+N.y*.4+.1);c=mix(c,fc,k);a=max(a,k*.97);}
gl_FragColor=vec4(c,a);}`}));glass.renderOrder=6;root.add(glass);
  // contact shadow
  {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,22,64,64,64);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.55,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const m=new T.Mesh(new T.PlaneGeometry(6.6,6.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=-2.79;m.renderOrder=-1;scene.add(m)}
  // flakes
  const N=innerWidth<700?800:1200,P=new Float32Array(N*3),V=new Float32Array(N*3),rest=new Float32Array(N),K=new Float32Array(N*3),Z=new Float32Array(N),Q=new Float32Array(N);
  const spawn=(i,any)=>{let x,y,z;do{x=rnd()*2-1;y=any?rnd()*1.7-.7:rnd()*.6+.35;z=rnd()*2-1}while(x*x+y*y+z*z>.9);P[i*3]=x*R*.95;P[i*3+1]=y*R*.95;P[i*3+2]=z*R*.95;V[i*3]=V[i*3+2]=0;V[i*3+1]=-.2;rest[i]=0};
  const land=(i)=>{const a=rnd()*TAU,r=Math.sqrt(rnd())*1.7;P[i*3]=Math.cos(a)*r;P[i*3+2]=Math.sin(a)*r;P[i*3+1]=groundY(r)+.004;rest[i]=1+rnd()*9};
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(P,3));fg.setAttribute('color',new T.BufferAttribute(K,3));fg.setAttribute('size',new T.BufferAttribute(Z,1));fg.setAttribute('cell',new T.BufferAttribute(Q,1));
  const atlas=(()=>{const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';const g=x.createRadialGradient(32,32,4,32,32,30);g.addColorStop(0,'#fff');g.addColorStop(.5,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle='#fff';x.beginPath();x.moveTo(96,6);x.lineTo(112,32);x.lineTo(96,58);x.lineTo(80,32);x.fill();
    x.beginPath();x.moveTo(160,54);x.bezierCurveTo(120,30,134,4,160,20);x.bezierCurveTo(186,4,200,30,160,54);x.fill();x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?11:28;x.lineTo(224+Math.cos(a)*r,33+Math.sin(a)*r)}x.fill();x.font='700 50px ui-monospace,Menlo,Consolas,monospace';x.textAlign='center';x.textBaseline='middle';['{','}','#',';'].forEach((s,i)=>x.fillText(s,288+i*64,33));const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t})();
  const fU={map:{value:atlas},px:{value:900},t:{value:0},spark:{value:0}};
  const flakes=new T.Points(fg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:fU,vertexShader:`uniform float px,t,spark;attribute vec3 color;attribute float size,cell;varying vec3 c;varying float a,q;void main(){vec4 m=modelViewMatrix*vec4(position,1.);c=color;q=cell;a=1.-spark*.6*(.5+.5*sin(t*5.+size*4000.+position.y*9.));gl_PointSize=max(1.6,size*px/-m.z);gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform sampler2D map;varying vec3 c;varying float a,q;void main(){float k=texture2D(map,vec2((gl_PointCoord.x+floor(q+.5))*.125,gl_PointCoord.y)).a;if(k<.02)discard;gl_FragColor=vec4(c,k*a);
#include <colorspace_fragment>
}`}));flakes.frustumCulled=false;flakes.renderOrder=4;root.add(flakes);
  let snowKind='',amt=2,swirl=0;for(let i=0;i<N;i++)i<N*.35?spawn(i,true):land(i);
  function paint(k){if(k===snowKind)return;snowKind=k;const pal={flakes:['#ffffff','#eaf4ff'],gold:['#ffd35c','#fff0b8','#f0a62c'],hearts:['#ff5876','#ffb3c1','#ffffff'],stars:['#ffe27a','#ffffff','#a9d4ff'],code:['#ffffff','#8fe6ff','#ffffff','#ffe08a','#9dffb6']}[k].map(c=>new T.Color(c)),base={flakes:.04,gold:.034,hearts:.07,stars:.066,code:.085}[k];fU.spark.value=k==='gold'||k==='stars'?1:0;
    for(let i=0;i<N;i++){const c=pal[i%pal.length];K.set([c.r,c.g,c.b],i*3);if(k==='code'&&i%3){K.set([1,1,1],i*3);Z[i]=.036*(.6+rnd()*.9);Q[i]=0}else{Z[i]=base*(.6+rnd()*.9);Q[i]=k==='code'?4+Math.floor(rnd()*4):{flakes:0,gold:1,hearts:2,stars:3}[k]}}fg.attributes.cell.needsUpdate=true;fg.attributes.color.needsUpdate=fg.attributes.size.needsUpdate=true}
  function burst(e){swirl=Math.max(-5,Math.min(5,swirl+(rnd()<.5?-1:1)*e*2.2));for(let i=0;i<N;i++){const a=rnd()*TAU,u=rnd();V[i*3]+=Math.cos(a)*u*e*2.4;V[i*3+1]+=(1.2+rnd()*3.4)*e;V[i*3+2]+=Math.sin(a)*u*e*2.4;rest[i]=0}}
  function sim(dt,t){swirl*=Math.exp(-.55*dt);const drag=Math.exp(-1.7*dt),rate=[0,.12,.45,1.6][amt];
    for(let i=0;i<N;i++){const j=i*3;if(rest[i]>0){if(rate){rest[i]-=dt*rate;if(rest[i]<=0)spawn(i)}continue}
      let x=P[j],y=P[j+1],z=P[j+2],a=V[j]*drag,b=V[j+1]*drag-.62*dt,c=V[j+2]*drag;a+=(-z*swirl*.9+Math.sin(t*.9+i)*.12)*dt;c+=(x*swirl*.9+Math.cos(t*.8+i*1.7)*.12)*dt;b+=Math.abs(swirl)*.22*dt*Math.sin(i+t*2);
      x+=a*dt;y+=b*dt;z+=c*dt;const d=x*x+y*y+z*z;if(d>3.65){const q=1.91/Math.sqrt(d);x*=q;y*=q;z*=q;const n=(a*x+b*y+c*z)/3.65;if(n>0){a-=n*x*1.2;b-=n*y*1.2;c-=n*z*1.2}}
      const r=Math.hypot(x,z),g=groundY(Math.min(r,1.76));if(y<g){y=g+.004;if(Math.abs(b)<1.2){rest[i]=.5+rnd()*9;a=b=c=0}else b=Math.abs(b)*.2}
      P[j]=x;P[j+1]=y;P[j+2]=z;V[j]=a;V[j+1]=b;V[j+2]=c}fg.attributes.position.needsUpdate=true}
  // items
  const items=new T.Group();root.add(items);const ring=new T.Mesh(new T.TorusGeometry(1,.022,8,64),new T.MeshBasicMaterial({color:'#ffc23d',toneMapped:false}));ring.rotation.x=Math.PI/2;ring.visible=false;root.add(ring);
  let data=[],sel=-1;const seen=new Set();
  let posts=false;const inAir=o=>floats(o.k)||(o.k==='tag'&&!posts),midOf=o=>floats(o.k)?0:.6;
  const scaleOf=o=>{if(floats(o.k))return o.s*1.05;if(inAir(o)&&o.y!=null)return o.s;const r=Math.hypot(o.x,o.z),h=heightOf(o.k);return Math.min(o.s,(Math.sqrt(1.86*1.86-r*r)-groundY(r))/h)};
  function place(m,o){if(inAir(o)&&o.y!=null){const s=scaleOf(o),u=m.userData;u.s=s;u.y=o.y-midOf(o)*s;u.r=o.r;u.h=(o.id*2.4)%6.283;m.position.set(o.x,u.y,o.z);m.rotation.y=o.r;return}const r=Math.hypot(o.x,o.z),s=scaleOf(o);m.position.set(o.x,groundY(r)-.015,o.z);m.rotation.y=o.r;m.userData.s=s;
    // floating signs hover at a height set by their name, kept clear of the glass
    if(m.userData.f){const g=groundY(r),e=Math.min(1.8,r+.46*s),room=Math.sqrt(1.86*1.86-e*e)-g-.93*s,h=[...(o.t||'Code')].reduce((a,q)=>a+q.codePointAt(0),0)*.618%1;m.userData.y=g+Math.max(0,Math.min(room,.12+h*.85));m.userData.r=o.r;m.userData.h=h*6.283;m.position.y=m.userData.y}}
  function sync(g,picked=-1){const S=SKIES[g.sky];skyU.top.value.set(S.top);skyU.low.value.set(S.low);skyU.hill.value.set(S.hill);skyU.stars.value=S.stars;hemi.color.set(S.hemi[0]);hemi.groundColor.set(S.hemi[1]);hemi.intensity=S.hemi[2];sun.color.set(S.sun[0]);sun.intensity=S.sun[1];mats.halo.uniforms.gain.value=S.gain;lamp.intensity=S.gain*2.2;paint(g.snow);amt=g.amt;
    const b=BASES[g.base];baseMat.color.set(b.c);baseMat.roughness=b.r;baseMat.metalness=b.m;if(plaque.s!==g.plaque){plaque.s=g.plaque;plaque(g.plaque||' ')}plq.visible=!!g.plaque;
    data=g.items;posts=g.float==='post';sel=picked;while(items.children.length>data.length)items.remove(items.children.at(-1));
    data.forEach((o,i)=>{let m=items.children[i];const f=inAir(o);if(!m||m.userData.id!==o.id||m.userData.f!==f){const n=build(f&&o.k==='tag'?'tagfloat':o.k,o.t);n.userData={id:o.id,f,pop:seen.has(o.id)||reduce?1:0};seen.add(o.id);if(m){items.remove(m);items.add(n);items.children.splice(items.children.indexOf(n),1);items.children.splice(i,0,n)}else items.add(n);m=n}m.userData.i=i;place(m,o)});dirty=true}
  // camera and motion
  let W=1,H=1,rect={x:0,y:0,w:1,h:1},cur=null,yaw=0,vy=0,pitch=.17,shakeT=9,dirty=true,time=0,frostTo=0,idle=true;
  let filmSize=0;const resize=()=>{if(filmSize)return;W=innerWidth;H=innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.setSize(W,H,false);cam.aspect=W/H};
  const fit=(w,h,hh)=>5.75/2/Math.tan(cam.fov*Math.PI/360)*hh/Math.min(h,w*1.12);
  function aim(d){cam.position.set(0,Math.sin(pitch)*d-.5,Math.cos(pitch)*d);cam.lookAt(0,-.5,0)}
  function step(dt){time+=dt;const t={x:rect.x+rect.w/2,y:rect.y+rect.h/2,d:fit(rect.w,rect.h,H)};if(!cur||reduce)cur=t;else{const k=1-Math.exp(-6*dt);for(const q in t)cur[q]+=(t[q]-cur[q])*k}
    yaw+=vy*dt;vy*=Math.exp(-2.6*dt);if(idle&&!reduce)yaw+=Math.sin(time*.25)*.0009*60*dt;
    shakeT+=dt;const e=shakeT<.9&&!reduce?Math.sin(shakeT/.9*Math.PI):0;root.rotation.set(0,yaw,Math.sin(shakeT*27)*.13*e);root.position.set(Math.sin(shakeT*27+.6)*.3*e,Math.abs(Math.sin(shakeT*13))*.22*e,0);
    gU.frost.value+=(frostTo-gU.frost.value)*(1-Math.exp(-2.4*dt));if(frostTo===0&&gU.frost.value<.01)gU.frost.value=0;
    sim(dt,time);skyU.t.value=fU.t.value=mats.halo.uniforms.t.value=time;
    items.children.forEach((m,i)=>{const u=m.userData;u.pop=Math.min(1,u.pop+dt*2.6);const p=u.pop,q=p<1?1+2.7*(p-1)**3+1.7*(p-1)**2:1;m.scale.setScalar(Math.max(.01,u.s*q));if(u.f&&!reduce){m.position.y=u.y+Math.sin(time*.9+u.h)*.045;m.rotation.y=u.r+Math.sin(time*.6+u.h)*.12;m.rotation.z=Math.sin(time*1.7+u.h)*(.025+Math.abs(swirl)*.04)}});
    const o=data[sel];ring.visible=!!o;if(o){const s=scaleOf(o);ring.scale.setScalar(.38*s+.1);ring.position.set(o.x,inAir(o)&&o.y!=null?o.y:groundY(Math.hypot(o.x,o.z))+.03,o.z)}}
  function draw(){cam.clearViewOffset();aim(cur.d);cam.setViewOffset(W,H,W/2-cur.x,H/2-cur.y,W,H);cam.updateProjectionMatrix();const px=ren.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));fU.px.value=mats.halo.uniforms.px.value=px;ren.render(scene,cam)}
  const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),.76),hit=new T.Vector3();
  const cast=(x,y)=>{ndc.set(x/W*2-1,1-y/H*2);ray.setFromCamera(ndc,cam)};
  return{sync,burst,draw,step,resize,
    setRect:r=>rect=r,snap:()=>cur=null,setIdle:v=>idle=v,
    face(){yaw=0;vy=0},turn(dx,dy){yaw+=dx*.008;vy=dx*.008*30;pitch=Math.max(.02,Math.min(.55,pitch+dy*.003));swirl=Math.max(-4,Math.min(4,swirl-dx*.012));if(Math.abs(dx)>26)burst(.12)},
    shake(){shakeT=0;burst(1)},frost(v,now){frostTo=v;if(now)gU.frost.value=v},
    pick(x,y){cast(x,y);const h=ray.intersectObjects(items.children,true)[0];if(!h)return-1;let o=h.object;while(o.parent!==items)o=o.parent;return o.userData.i},
    ground(x,y,i=-1){cast(x,y);const m=items.children[i];plane.constant=m?.userData.f?-Math.max(-.76,Math.min(m.userData.y+.6*m.userData.s,cam.position.y-.6)):.76;if(!ray.ray.intersectPlane(plane,hit))return null;root.worldToLocal(hit);const r=Math.hypot(hit.x,hit.z),k=r>RMAX?RMAX/r:1;return[hit.x*k,hit.z*k]},
    // floating things move on a sheet facing the viewer, so dragging up lifts them
    air(x,y,o){cast(x,y);root.updateMatrixWorld();const w=root.localToWorld(new T.Vector3(o.x,o.y,o.z)),p=new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(new T.Vector3()),w);if(!ray.ray.intersectPlane(p,hit))return null;root.worldToLocal(hit);if(hit.length()>AIR)hit.setLength(AIR);return[hit.x,Math.max(-.4,hit.y),hit.z]},
    onGlobe(x,y){cast(x,y);return ray.intersectObject(glass).length>0},
    thumbs(size=176){const out={},s=new T.Scene(),c=new T.PerspectiveCamera(24,1,.1,20),cv=document.createElement('canvas');s.environment=scene.environment;s.environmentIntensity=.6;s.add(new T.HemisphereLight('#fff','#ffe9e0',2));const d=new T.DirectionalLight('#fff',2.6);d.position.set(2,3,3);s.add(d);ren.setPixelRatio(1);ren.setSize(size,size,false);mats.halo.uniforms.px.value=size/(2*Math.tan(.2094));mats.halo.uniforms.gain.value=.5;
      for(const k of KINDS){const o=build(k);if(floats(k))o.position.y=heightOf(k)/2;o.rotation.y=floats(k)?.35:k==='auto'||k==='sleigh'||k==='reindeer'?.8:.4;s.add(o);const h=Math.max(heightOf(k),k==='cabin'||k==='ginger'||k==='auto'?1.45:.8),D=h*3.1;c.position.set(0,heightOf(k)*.5+D*.2,D);c.lookAt(k==='lantern'?.12:0,heightOf(k)*.48,0);ren.render(s,c);cv.width=cv.height=size;cv.getContext('2d').drawImage(canvas,0,0);out[k]=cv.toDataURL();s.remove(o)}resize();return out},
    // draws the globe at an exact size for pictures and video, with room under it for the address
    film(w,h){for(const m of items.children)if(m.userData.pop<1){m.userData.pop=1;m.scale.setScalar(m.userData.s)}if(!filmSize){filmSize=1;ren.setPixelRatio(1);ren.setSize(w,h,false)}const r=ring.visible;ring.visible=false;cam.aspect=w/h;cam.clearViewOffset();aim(fit(w,h,h)*1.07);cam.setViewOffset(w,h,0,h*.032,w,h);cam.updateProjectionMatrix();fU.px.value=mats.halo.uniforms.px.value=h/(2*Math.tan(cam.fov*Math.PI/360));ren.render(scene,cam);ring.visible=r;return canvas},
    endFilm(){filmSize=0;resize()},pose(y){yaw=y;vy=0}}
}

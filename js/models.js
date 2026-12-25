import * as T from 'three';
// Every item is baked into one mesh, plus one for glowing parts and one for light halos.
const C = {snow:'#f6fbff',green:'#1f6b47',green2:'#2a8055',bark:'#6b4129',red:'#d0263a',gold:'#f2b632',wood:'#9a5b34',wood2:'#7c4527',dark:'#22242e',cream:'#ffe9c9',warm:'#ffc868',ginger:'#b8692f',pink:'#ff8fa8',blue:'#4a8fd6',grey:'#8c93a3',orange:'#f08a2c'};
class B {
  constructor(){this.s={p:[],n:[],c:[]};this.g={p:[],n:[],c:[]};this.l=[]}
  add(geo,color,pos=[0,0,0],rot=[0,0,0],scl=1,glow=false){
    pos=pos||[0,0,0];rot=rot||[0,0,0];
    const m=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),Array.isArray(scl)?new T.Vector3(...scl):new T.Vector3(scl,scl,scl));
    const g=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(m),o=glow?this.g:this.s,k=new T.Color(color);
    const p=g.attributes.position.array,n=g.attributes.normal.array;
    for(let i=0;i<p.length;i++){o.p.push(p[i]);o.n.push(n[i])}
    for(let i=0;i<p.length/3;i++)o.c.push(k.r,k.g,k.b);
    return this}
  sph(r,c,p,s,glow){return this.add(new T.SphereGeometry(r,18,14),c,p,[0,0,0],s||1,glow)}
  cyl(a,b,h,c,p,r,seg=14,glow){return this.add(new T.CylinderGeometry(a,b,h,seg),c,p,r,1,glow)}
  cone(r,h,c,p,rt,seg=14){return this.add(new T.ConeGeometry(r,h,seg),c,p,rt)}
  box(w,h,d,c,p,r,glow){return this.add(new T.BoxGeometry(w,h,d),c,p,r,1,glow)}
  tor(r,t,c,p,rot,arc=Math.PI*2){return this.add(new T.TorusGeometry(r,t,8,24,arc),c,p,rot)}
  ext(pts,d,c,p,r,bevel=0,glow){const s=new T.Shape(pts.map(q=>new T.Vector2(...q)));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3});g.translate(0,0,-d/2);return this.add(g,c,p,r,1,glow)}
  light(x,y,z,c,s=.3){this.l.push([x,y,z,c,s]);return this}
  bulb(x,y,z,c,r=.022,s=.17){return this.sph(r,c,[x,y,z],1,true).light(x,y,z,c,s)}
  star(R,r,d,c,p,glow){const v=[];const pt=i=>{const a=i*Math.PI/5+Math.PI/2,q=i%2?r:R;return[Math.cos(a)*q,Math.sin(a)*q,0]};
    for(let i=0;i<10;i++){v.push(...pt(i),...pt(i+1),0,0,d);v.push(...pt(i+1),...pt(i),0,0,-d)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return this.add(g,c,p,[0,0,0],1,glow)}
  tier(r,h,y,c,snow=.6){const mk=(r,h,wave)=>{const g=new T.ConeGeometry(r,h,20,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const x=p.getX(i),z=p.getZ(i),q=Math.hypot(x,z);if(q>.01){const a=Math.round((Math.atan2(z,x)/(Math.PI*2))*20),w=a%2?1:1-wave;p.setX(i,x*w);p.setZ(i,z*w);if(a%2)p.setY(i,p.getY(i)-h*.09)}}g.computeVertexNormals();return g};
    this.add(mk(r,h,.17),c,[0,y+h/2,0]);if(snow)this.add(mk(r*snow,h*snow,.3),C.snow,[0,y+h-h*snow/2+.018,0]);return this}
  roof(w,d,h,y,c,over=.08,t=.07){const a=Math.atan2(h,w/2),L=Math.hypot(w/2,h)+over;for(const s of[-1,1])this.box(L,t,d+over*2,c,[s*(Math.cos(a)*(L/2)),y+h-Math.sin(a)*(L/2)+t*.35,0],[0,0,-s*a]);return this}
}
const pine=(b,H,R,n,snow)=>{b.cyl(.05*H,.065*H,.22*H,C.bark,[0,.1*H,0]);for(let i=0;i<n;i++){const t=i/n;b.tier(R*(1-t*.72),H*.5*(1-t*.25),H*(.14+t*.56),i%2?C.green2:C.green,snow)}};
const hat=(b,x,y,z,s=1)=>b.cone(.12*s,.24*s,C.red,[x,y+.12*s,z],[0,0,-.12]).tor(.115*s,.03*s,C.snow,[x,y+.01,z],[Math.PI/2,0,0]).sph(.036*s,C.snow,[x+.015*s,y+.25*s,z]);
const M={
tree:['Christmas tree',1.75,b=>{pine(b,1.6,.62,5,.42);const cs=[C.red,C.gold,C.blue,C.pink];
  for(let i=0;i<34;i++){const t=i/34,a=i*1.05,y=.32+t*1.05,r=.6*(1-t*.8);b.bulb(Math.cos(a)*r,y,Math.sin(a)*r,i%2?C.warm:cs[i%4],.02,.16)}
  for(let i=0;i<20;i++){const t=i/20,a=i*2.4,y=.27+t*.95,r=.6*(1-t*.78);b.sph(.045,cs[i%4],[Math.cos(a)*r,y,Math.sin(a)*r])}
  b.star(.15,.065,.05,C.gold,[0,1.68,0],true).light(0,1.68,0,C.warm,.75)}],
cabin:['Cabin',1.05,b=>{for(let i=0;i<5;i++){const y=.07+i*.115;for(const z of[-.36,.36])b.cyl(.062,.062,1.06,i%2?C.wood:C.wood2,[0,y,z],[0,0,Math.PI/2],8);for(const x of[-.44,.44])b.cyl(.062,.062,.86,i%2?C.wood2:C.wood,[x,y,0],[Math.PI/2,0,0],8)}
  b.ext([[-.44,0],[.44,0],[0,.4]],.72,C.wood2,[0,.58,0]);b.roof(.96,.84,.42,.58,C.wood2,.1,.05);b.roof(.94,.86,.46,.6,C.snow,.09,.09);
  b.box(.2,.36,.05,'#5a2f1b',[0,.2,.42]).sph(.015,C.gold,[.06,.2,.455]).tor(.06,.018,C.green2,[0,.29,.455]);
  for(const x of[-.28,.28]){b.box(.17,.17,.03,C.warm,[x,.32,.425],0,true).box(.02,.19,.03,C.cream,[x,.32,.437]).box(.19,.02,.03,C.cream,[x,.32,.437]).box(.21,.035,.07,C.snow,[x,.225,.44]).light(x,.32,.5,C.warm,.55)}
  b.box(.16,.42,.16,'#8f4a3c',[.25,.98,-.15]).box(.2,.06,.2,C.snow,[.25,1.2,-.15])}],
chapel:['Chapel',1.6,b=>{b.box(.62,.5,.8,'#f3e6dc',[0,.25,-.08]);b.ext([[-.31,0],[.31,0],[0,.32]],.8,'#f3e6dc',[0,.5,-.08]);b.roof(.64,.82,.34,.5,C.snow,.07,.07);
  b.box(.3,.95,.3,'#f3e6dc',[0,.475,.4]).add(new T.ConeGeometry(.27,.52,4),'#33577c',[0,1.2,.4],[0,Math.PI/4,0]).add(new T.ConeGeometry(.15,.29,4),C.snow,[0,1.33,.4],[0,Math.PI/4,0]);
  b.box(.022,.17,.022,C.gold,[0,1.53,.4]).box(.1,.022,.022,C.gold,[0,1.55,.4]);
  b.box(.14,.24,.03,C.wood2,[0,.12,.555]).cyl(.07,.07,.03,C.wood2,[0,.24,.555],[Math.PI/2,0,0]);
  b.cyl(.07,.07,.02,C.warm,[0,.52,.555],[Math.PI/2,0,0],16,true).light(0,.52,.62,C.warm,.5).box(.12,.16,.02,C.warm,[0,.79,.552],0,true).light(0,.79,.6,C.warm,.35);
  for(const s of[-1,1])for(const z of[-.32,0])b.box(.02,.22,.1,C.warm,[s*.312,.28,z],0,true).light(s*.36,.28,z,C.warm,.35)}],
ginger:['Gingerbread house',1.05,b=>{b.box(.74,.5,.6,C.ginger,[0,.25,0]);b.ext([[-.37,0],[.37,0],[0,.38]],.6,C.ginger,[0,.5,0]);b.roof(.76,.62,.4,.5,'#7a3f1d',.09,.07);
  for(const s of[-1,1])for(let i=0;i<4;i++)for(let j=0;j<4;j++){const t=.15+i*.25;b.sph(.034,[C.pink,C.gold,'#7fd6b0',C.snow][(i+j)%4],[s*t*.44,.985-t*.45,-.27+j*.18])}
  for(let i=0;i<7;i++){const t=i/6;for(const s of[-1,1])b.sph(.034,C.snow,[s*t*.45,.96-t*.46,.38])}
  b.box(.17,.3,.03,'#7a3f1d',[0,.15,.305]).tor(.095,.018,C.snow,[0,.29,.31],0,Math.PI).sph(.015,C.red,[.05,.14,.33]);
  for(const x of[-.24,.24])b.box(.13,.13,.02,C.warm,[x,.3,.305],0,true).tor(.085,.016,C.snow,[x,.3,.31]).light(x,.3,.36,C.warm,.4);
  for(const x of[-.37,.37])for(let i=0;i<5;i++)b.sph(.036,i%2?C.red:C.snow,[x,.04+i*.105,.3]);b.sph(.055,C.red,[0,.62,.31]).tor(.07,.014,C.snow,[0,.62,.31])}],
snowman:['Snowman',1.2,b=>{b.sph(.32,C.snow,[0,.28,0]).sph(.235,C.snow,[0,.68,0]).sph(.17,C.snow,[0,.98,0]);
  b.cone(.03,.2,C.orange,[0,.98,.24],[Math.PI/2,0,0],8);for(const x of[-.06,.06])b.sph(.02,C.dark,[x,1.03,.155]);for(let i=0;i<5;i++)b.sph(.011,C.dark,[(i-2)*.032,.905+Math.abs(i-2)*.012,.153]);
  for(const y of[.6,.7,.8])b.sph(.022,C.dark,[0,y,.232-Math.abs(y-.68)*.12]);b.tor(.155,.045,C.red,[0,.85,0],[Math.PI/2,0,0]).box(.09,.26,.035,C.red,[.1,.72,.215],[-.1,0,.12]);
  b.cyl(.21,.21,.025,C.dark,[0,1.11,0]).cyl(.13,.14,.2,C.dark,[0,1.21,0]).cyl(.143,.146,.045,C.red,[0,1.145,0]);
  for(const s of[-1,1])b.cyl(.012,.016,.36,C.bark,[s*.36,.79,0],[0,0,-s*.95],6).cyl(.008,.01,.1,C.bark,[s*.47,.9,0],[0,0,s*.1],6)}],
pine:['Snowy pine',1.35,b=>pine(b,1.25,.4,4,.66)],
reindeer:['Reindeer',1.05,b=>{const f='#a5683d',f2='#7d4a2a';b.sph(.2,f,[0,.46,0],[.85,.85,1.45]).sph(.13,'#e8cfae',[0,.42,.17],[.9,.9,.8]);for(const x of[-.09,.09])for(const z of[-.19,.19])b.cyl(.032,.024,.36,f,[x,.2,z],0,8).cyl(.028,.03,.05,C.dark,[x,.03,z],0,8);
  b.cyl(.06,.1,.3,f,[0,.65,.25],[.45,0,0]).sph(.105,f,[0,.83,.34],[.9,.9,1.15]).sph(.065,'#e8cfae',[0,.8,.45]).sph(.034,C.red,[0,.825,.515],1,true).light(0,.825,.53,C.red,.35);
  for(const s of[-1,1]){b.sph(.05,f,[s*.12,.88,.29],[1.3,.6,.5]).sph(.014,C.dark,[s*.05,.87,.435]).cyl(.012,.017,.24,f2,[s*.09,1,.29],[0,0,-s*.45],6).cyl(.009,.012,.13,f2,[s*.18,1.03,.29],[0,0,-s*1.1],6).cyl(.009,.012,.14,f2,[s*.13,1.12,.29],[0,0,s*.15],6)}
  b.tor(.092,.026,C.red,[0,.7,.28],[1.1,0,0]).sph(.03,C.gold,[0,.64,.375]).sph(.05,'#e8cfae',[0,.56,-.28])}],
penguin:['Penguin',.75,b=>{b.sph(.2,'#26344f',[0,.27,0],[1,1.3,.92]).sph(.17,C.snow,[0,.25,.055],[.9,1.2,.88]).sph(.145,'#26344f',[0,.55,0]).sph(.07,C.snow,[-.045,.54,.08]).sph(.07,C.snow,[.045,.54,.08]).cone(.03,.09,C.orange,[0,.52,.17],[Math.PI/2,0,0],8);
  for(const s of[-1,1])b.sph(.016,C.dark,[s*.045,.56,.147]).sph(.06,C.orange,[s*.08,.025,.09],[1,.4,1.5]).add(new T.SphereGeometry(.1,12,10),'#26344f',[s*.2,.3,0],[0,0,s*.45],[.35,1.35,.7]);
  b.cone(.125,.22,C.red,[0,.73,0],[0,0,-.12]).tor(.12,.03,C.snow,[0,.635,0],[Math.PI/2,0,0]).sph(.038,C.snow,[.014,.85,0])}],
cat:['Cat in a scarf',.72,b=>{const o='#ef9b4e',w='#fff3e4';b.sph(.19,o,[0,.2,0],[.9,1.15,1]).sph(.12,w,[0,.2,.095],[.85,1.2,.8]).sph(.155,o,[0,.52,.05],[1.1,.92,.95]).sph(.055,w,[0,.475,.18],[1.3,.8,.8]).sph(.015,C.pink,[0,.5,.225]);
  for(const s of[-1,1])b.cone(.062,.13,o,[s*.095,.66,.04],[0,0,-s*.25],4).cone(.034,.075,C.pink,[s*.095,.652,.066],[0,0,-s*.25],4).sph(.018,C.dark,[s*.06,.54,.195]).sph(.055,w,[s*.075,.04,.17],[.9,.7,1.3]);
  b.tor(.13,.042,'#1f7a66',[0,.38,.03],[Math.PI/2,0,0]).box(.07,.17,.03,'#1f7a66',[.08,.29,.19],[-.15,0,.15]).tor(.17,.036,o,[.12,.07,-.1],[Math.PI/2,0,1.2],3.4);for(let i=0;i<3;i++)b.box(.02,.05,.05,'#c9702a',[(i-1)*.045,.65,.08],[-.7,0,0])}],
auto:['Auto-rickshaw',1.15,b=>{const y='#f7c21c',g='#187a4a';b.ext([[-.5,.12],[.36,.12],[.52,.2],[.55,.36],[.42,.42],[-.5,.42]],.5,g,0,[0,-Math.PI/2,0],.03);
  b.ext([[-.52,.74],[-.54,.42],[-.4,.42],[-.4,.7],[.24,.7],[.42,.42],[.48,.42],[.3,.78],[.2,.82],[-.42,.82]],.52,y,0,[0,-Math.PI/2,0],.025);
  b.box(.44,.1,.24,'#5a2434',[0,.45,-.25]).box(.44,.25,.06,'#5a2434',[0,.56,-.4]).box(.2,.09,.16,'#5a2434',[0,.46,.1]).box(.5,.3,.02,C.dark,[0,.57,-.5]);
  for(const[x,z]of[[-.27,-.34],[.27,-.34],[0,.45]])b.cyl(.125,.125,.08,C.dark,[x,.125,z],[0,0,Math.PI/2],18).cyl(.055,.055,.09,C.grey,[x,.125,z],[0,0,Math.PI/2],12);
  b.box(.18,.06,.2,g,[0,.27,.5]).sph(.055,C.warm,[0,.35,.585],1,true).light(0,.35,.62,C.warm,.55).box(.52,.022,.02,C.snow,[0,.38,.02]);
  for(let i=0;i<8;i++)b.bulb(-.24+i*.07,.735,.35-Math.abs(i-3.5)*.006,[C.red,C.warm][i%2],.016,.13);b.sph(.2,C.snow,[0,.84,-.1],[1.2,.18,1.9]);
  b.cyl(.025,.03,.1,C.bark,[0,.92,-.4],[Math.PI/2,0,0]);for(let i=0;i<3;i++)b.add(new T.ConeGeometry(.16-i*.035,.24,12),i%2?C.green2:C.green,[0,.95,-.24+i*.16],[Math.PI/2,0,0]);b.tor(.165,.013,C.red,[0,.9,-.16])}],
lantern:['Star lantern',1.4,b=>{b.cyl(.026,.036,1.3,C.wood2,[0,.65,0],0,8).cyl(.017,.017,.4,C.wood2,[.17,1.26,0],[0,0,Math.PI/2],8).cyl(.006,.006,.1,C.dark,[.33,1.21,0],0,5);
  b.star(.24,.11,.1,'#ff5a36',[.33,.95,0],true).star(.13,.06,.115,'#ffd261',[.33,.95,0],true).light(.33,.95,0,'#ff8a40',1.05);for(let i=0;i<5;i++)b.box(.014,.2+.03*(i%2),.008,i%2?C.gold:C.red,[.25+i*.04,.7,0]);b.sph(.16,C.snow,[0,.02,0],[1,.45,1])}],
lamp:['Street lamp',1.3,b=>{b.cyl(.09,.12,.1,C.dark,[0,.05,0]).cyl(.026,.036,.98,C.dark,[0,.55,0],0,10).cyl(.05,.05,.03,C.dark,[0,.9,0]).cyl(.1,.065,.19,C.warm,[0,1.13,0],0,6,true).light(0,1.13,0,C.warm,1.05).cyl(.075,.075,.025,C.dark,[0,1.03,0]).cone(.14,.1,C.dark,[0,1.27,0],0,6).cone(.11,.085,C.snow,[0,1.3,0],0,6);
  b.tor(.085,.026,C.green2,[0,.78,.035]).sph(.028,C.red,[0,.7,.065])}],
present:['Present',.55,b=>{b.box(.4,.32,.4,'#e8415a',[0,.16,0]).box(.43,.08,.43,'#c92d47',[0,.34,0]).box(.08,.385,.44,C.cream,[0,.195,0]).box(.44,.385,.08,C.cream,[0,.195,0]);for(const s of[-1,1])b.add(new T.TorusGeometry(.075,.024,8,18),C.cream,[s*.075,.44,0],[0,.3*s,s*.35],[1.15,.8,1]);b.sph(.036,C.cream,[0,.4,0])}],
cane:['Candy cane',.95,b=>{const N=20,pt=t=>t<.62?new T.Vector3(0,t/.62*.66,0):(a=>new T.Vector3(.14-Math.cos(a)*.14,.66+Math.sin(a)*.14,0))((t-.62)/.38*Math.PI*1.08);
  for(let i=0;i<N;i++){const a=pt(i/N),c=pt((i+1)/N),d=c.clone().sub(a),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));b.cyl(.052,.052,d.length()*1.18,i%2?C.red:C.snow,a.add(c).multiplyScalar(.5).toArray(),[e.x,e.y,e.z],12)}
  b.sph(.053,C.red,pt(1).toArray()).sph(.12,C.snow,[0,.01,0],[1.2,.45,1.2]).tor(.056,.018,C.green2,[0,.5,0],[Math.PI/2,0,0]);for(const s of[-1,1])b.sph(.05,C.green2,[s*.06,.5,.05],[1.2,.7,.5])}],
sleigh:['Sleigh',.8,b=>{b.ext([[-.45,.2],[.3,.2],[.44,.32],[.5,.5],[.42,.5],[.3,.4],[.02,.38],[-.16,.42],[-.3,.7],[-.46,.74],[-.52,.68]],.4,C.red,0,[0,-Math.PI/2,0],.025);
  for(const x of[-.18,.18]){b.box(.03,.03,.86,C.gold,[x,.05,-.02]).tor(.12,.016,C.gold,[x,.17,.41],[0,Math.PI/2,Math.PI*1.5],Math.PI);for(const z of[-.28,.18])b.cyl(.014,.014,.16,C.gold,[x,.13,z],0,6)}
  b.sph(.19,'#7a4a2c',[0,.55,-.1],[.95,1.05,.9]).tor(.075,.02,C.gold,[0,.74,-.1],[Math.PI/2,0,0]).box(.15,.15,.15,C.blue,[-.08,.49,.13],[0,.4,0]).box(.13,.12,.13,C.gold,[.1,.47,.15],[0,-.3,0]).box(.03,.155,.155,C.snow,[-.08,.49,.13],[0,.4,0])}],
computer:['Retro computer',1,b=>{const c='#e6d6b8',d='#cbb793';b.box(.68,.1,.5,d,[0,.06,-.1]).box(.62,.54,.46,c,[0,.38,-.1]).box(.5,.38,.02,d,[0,.41,.135]).box(.45,.33,.02,'#10261d',[0,.41,.142]);
  for(const[x,w,y,k]of[[-.19,.13,.53,C.pink],[-.04,.11,.53,'#7dffb0'],[-.14,.2,.475,'#7dffb0'],[-.14,.1,.42,C.warm],[-.02,.15,.42,'#7dffb0'],[-.14,.16,.365,'#7fd4ff'],[-.19,.06,.31,C.pink],[-.1,.03,.31,C.snow]])b.box(w,.026,.012,k,[x+w/2,y,.154],0,true);b.light(0,.42,.2,'#5fe89a',.6);
  b.box(.6,.05,.22,c,[0,.03,.31]);for(let i=0;i<3;i++)for(let j=0;j<9;j++)b.box(.046,.022,.046,i===1&&j===8?C.red:C.snow,[(j-4)*.06,.062,.25+i*.06]);
  b.sph(.012,'#7dffb0',[.25,.17,.135],1,true).sph(.3,C.snow,[0,.65,-.1],[1,.17,.74]);hat(b,.17,.7,-.08)}],
robot:['Robot',1.08,b=>{const c='#d3deec',d='#7f8da6';for(const s of[-1,1])b.cyl(.04,.04,.16,d,[s*.09,.14,0]).box(.13,.07,.2,c,[s*.09,.04,.03]).cyl(.032,.032,.24,d,[s*.24,.4,.02],[0,0,s*.4]).sph(.055,C.red,[s*.29,.28,.03]).cyl(.06,.06,.05,C.red,[s*.23,.74,0],[0,0,Math.PI/2]);
  b.box(.36,.32,.27,c,[0,.36,0]).box(.2,.13,.02,d,[0,.34,.14]);for(let i=0;i<3;i++)b.bulb(-.055+i*.055,.34,.158,['#7dffb0',C.warm,C.red][i],.018,.13);
  b.box(.43,.32,.32,c,[0,.74,0]).box(.35,.22,.02,'#17233a',[0,.74,.163]);for(const s of[-1,1])b.bulb(s*.08,.77,.178,'#7fe6ff',.036,.28);for(const s of[-1,1])b.box(.06,.018,.012,'#7fe6ff',[s*.026,.68,.178],[0,0,s*.35],true);
  b.tor(.14,.042,C.green2,[0,.55,0],[Math.PI/2,0,0]).box(.08,.2,.03,C.green2,[.1,.45,.17],[-.1,0,.12]).cyl(.01,.01,.12,d,[0,.95,0],0,8).bulb(0,1.03,0,C.red,.036,.35)}],
server:['Server rack',1.2,b=>{b.box(.54,1.06,.44,'#2b3246',[0,.55,0]);for(let i=0;i<6;i++){const y=.15+i*.155;b.box(.46,.125,.03,'#4b566f',[0,y,.22]);for(let j=0;j<3;j++)b.box(.2,.012,.012,'#20263a',[.09,y-.03+j*.03,.238]);b.bulb(-.18,y,.24,'#6dffa5',.014,.13).bulb(-.13,y,.24,[C.warm,'#7fd4ff',C.red][i%3],.014,.13)}
  for(let i=0;i<11;i++){const t=i/10;b.bulb(-.27+t*.54,1.02-Math.sin(t*Math.PI)*.16,.25,[C.red,C.gold,C.blue,C.pink][i%4],.02,.14)}
  b.box(.58,.05,.48,C.snow,[0,1.09,0]).sph(.27,C.snow,[0,1.1,0],[1,.26,.84]);for(let i=0;i<6;i++)b.cone(.022,.07+.05*(i%2),C.snow,[-.23+i*.092,1.04-.02*(i%2),.235],[Math.PI,0,0],8)}],
rocket:['Rocket',1.28,b=>{b.cyl(.1,.15,.12,C.dark,[0,.13,0]).cyl(.17,.19,.62,C.snow,[0,.5,0],0,24).cone(.17,.36,C.red,[0,.99,0],0,24).sph(.03,C.gold,[0,1.18,0]).light(0,1.18,0,C.warm,.4).cyl(.194,.197,.06,C.red,[0,.26,0],0,24).cyl(.177,.178,.035,C.gold,[0,.77,0],0,24);
  b.cyl(.075,.075,.03,C.warm,[0,.58,.175],[Math.PI/2,0,0],20,true).tor(.08,.018,C.gold,[0,.58,.188]).light(0,.58,.24,C.warm,.45);
  for(let i=0;i<3;i++)b.ext([[.15,.5],[.34,.2],[.36,0],[.15,.2]],.04,C.red,0,[0,Math.PI/2+i*Math.PI*2/3,0],.008);b.sph(.24,C.snow,[0,.02,0],[1.1,.28,1.1])}],
duck:['Rubber duck',.84,b=>{const y='#ffd02e';b.sph(.22,y,[0,.19,0],[.95,.82,1.2]).cone(.09,.18,y,[0,.31,-.24],[-.7,0,0]).sph(.155,y,[0,.46,.12]).sph(.065,C.orange,[0,.44,.27],[1.2,.42,1]);
  for(const s of[-1,1])b.sph(.021,C.dark,[s*.062,.5,.25]).sph(.12,'#f5b91c',[s*.18,.22,-.02],[.4,.65,1.1]);hat(b,0,.575,.1,.95)}],
mug:['Coffee mug',.6,b=>{b.cyl(.2,.17,.38,C.red,[0,.2,0],0,28).tor(.19,.02,C.snow,[0,.39,0],[Math.PI/2,0,0]).cyl(.18,.18,.012,'#4a2413',[0,.392,0],0,28).tor(.1,.028,C.red,[.22,.21,0]);
  for(const[x,z,r]of[[-.07,.04,.3],[.05,.07,1],[.02,-.07,.6]])b.box(.075,.07,.075,C.snow,[x,.42,z],[.15,r,.1]);
  for(const s of[-1,1])for(const q of[-1,1])b.box(.068,.018,.03,C.cream,[s*.088,.21+q*.018,.168],[0,s*.45,-s*q*.6]);b.box(.017,.12,.03,C.cream,[0,.21,.185],[0,0,-.3])}],
tagfloat:['Tech sign',.86,b=>{b.box(.88,.37,.08,C.wood,[0,.6,0]).box(.92,.055,.14,C.snow,[0,.805,0]).sph(.14,C.snow,[-.2,.82,0],[1.6,.22,.55]).sph(.12,C.snow,[.2,.82,0],[1.6,.22,.55]);
  for(let i=0;i<7;i++)b.bulb(-.36+i*.12,.395,.045,[C.warm,C.red,C.gold][i%3],.016,.13)}],
tag:['Tech sign',.86,b=>{for(const s of[-1,1])b.cyl(.03,.036,.5,C.wood2,[s*.27,.25,0],0,8).sph(.1,C.snow,[s*.27,.01,0],[1.2,.45,1.2]);
  b.box(.88,.37,.08,C.wood,[0,.6,0]).box(.92,.055,.14,C.snow,[0,.805,0]).sph(.14,C.snow,[-.2,.82,0],[1.6,.22,.55]).sph(.12,C.snow,[.2,.82,0],[1.6,.22,.55]);
  for(let i=0;i<7;i++)b.bulb(-.36+i*.12,.395,.045,[C.warm,C.red,C.gold][i%3],.016,.13)}],
// Tech icons that float, centred on their own middle
codetag:['Code tag',.5,b=>{const c='#5fd8ff',k=(x,s)=>{for(const y of[-1,1])b.box(.25,.065,.07,c,[x,y*.075,0],[0,0,y*s*.66],true)};k(-.27,1);k(.27,-1);b.box(.065,.46,.07,C.gold,[0,0,0],[0,0,-.3],true).light(-.27,0,.05,c,.5).light(.27,0,.05,c,.5).light(0,0,.05,C.warm,.4)}],
braces:['Pair of braces',.55,b=>{for(const s of[-1,1]){const q=[[.1,.25],[.19,.2],[.19,.07],[.27,0],[.19,-.07],[.19,-.2],[.1,-.25]].map(p=>new T.Vector3(p[0]*s,p[1],0));b.add(new T.TubeGeometry(new T.CatmullRomCurve3(q),28,.034,8),'#ff7d9c',0,0,1,true).light(.2*s,0,.05,'#ff7d9c',.6)}b.sph(.04,C.snow,[0,.08,0]).sph(.04,C.snow,[0,-.08,0])}],
terminal:['Terminal',.55,b=>{const g='#7dff9b';b.box(.68,.48,.07,'#2b3350',0).box(.68,.09,.075,'#d8deee',[0,.2,.002]).box(.62,.33,.01,'#0c1226',[0,-.02,.036]);[C.red,C.gold,'#3cc27a'].forEach((c,i)=>b.sph(.022,c,[-.28+i*.06,.2,.042]));for(const y of[-1,1])b.box(.12,.032,.02,g,[-.2,.035+y*.035,.046],[0,0,-y*.62],true);b.box(.15,.03,.02,g,[-.03,-.03,.046],0,true).box(.3,.022,.02,'#7fb4ff',[-.1,-.11,.046],0,true).light(-.15,.03,.08,g,.45);b.sph(.1,C.snow,[-.16,.25,0],[1.9,.35,.5]).sph(.1,C.snow,[.17,.25,0],[1.5,.28,.5])}],
chip:['Chip',.55,b=>{b.box(.42,.42,.07,'#1d5b46',0).box(.24,.24,.09,'#20283c',0).box(.1,.1,.1,C.warm,0,0,true).light(0,0,.09,C.warm,.55);for(let i=-2;i<=2;i++)for(const s of[-1,1])b.box(.03,.1,.03,C.gold,[i*.075,s*.25,0]).box(.1,.03,.03,C.gold,[s*.25,i*.075,0])}],
branch:['Code branch',.6,b=>{const c='#b9a4ff',t=q=>b.add(new T.TubeGeometry(new T.CatmullRomCurve3(q.map(p=>new T.Vector3(p[0],p[1],0))),20,.025,8),C.snow);t([[-.14,-.2],[-.14,.2]]);t([[-.14,-.16],[-.1,-.03],[.1,.03],[.16,.16]]);for(const[x,y,k]of[[-.14,-.23,c],[-.14,.23,c],[.16,.2,'#6ff0c0']])b.sph(.075,k,[x,y,0],1,true).light(x,y,.05,k,.45)}],
bug:['Friendly bug',.5,b=>{b.sph(.2,'#43b581',0,[.85,1.05,.6]).sph(.1,'#23364c',[0,.2,.02],[1.15,.8,.9]).box(.014,.36,.02,'#23364c',[0,-.02,.118]);for(const s of[-1,1]){b.sph(.03,C.snow,[s*.045,.22,.09]).sph(.014,C.dark,[s*.045,.22,.117]);for(const y of[.08,-.03,-.13])b.cyl(.011,.011,.17,'#23364c',[s*.22,y,0],[0,0,Math.PI/2+s*(y-.02)*2.4],6);for(const y of[.05,-.09])b.sph(.032,'#23364c',[s*.085,y,.1],[1,1,.4])}b.cone(.085,.17,C.red,[0,.34,.01],[0,0,-.15]).tor(.08,.022,C.snow,[0,.265,.01],[Math.PI/2,0,0]).sph(.028,C.snow,[.013,.43,.01])}],
cloud:['Cloud',.5,b=>{const w='#eef5ff';b.sph(.17,w,[0,.05,0],[1,1,.7]).sph(.13,w,[-.18,-.02,0],[1,1,.75]).sph(.12,w,[.18,-.02,0],[1,1,.75]).box(.36,.12,.18,w,[0,-.085,0]).box(.05,.15,.03,C.orange,[0,-.05,.13],0,true);for(const s of[-1,1])b.box(.12,.045,.03,C.orange,[s*.036,.035,.13],[0,0,-s*.8],true);b.light(0,0,.16,C.orange,.45)}],
laptop:['Laptop',.55,b=>{b.box(.62,.035,.4,'#c3ccdc',[0,-.2,.1]).box(.52,.01,.2,'#4b566e',[0,-.18,.06]).box(.6,.4,.03,'#c3ccdc',[0,.01,-.13],[-.2,0,0]).box(.55,.34,.01,'#16295c',[0,.014,-.113],[-.2,0,0]);for(let i=0;i<3;i++)b.add(new T.ConeGeometry(.075-i*.016,.09,3),'#6ff0a8',[0,-.055+i*.055,-.095-i*.012],[0,Math.PI/6*0,0],[1,1,.15],true);b.light(0,.03,-.05,'#6ff0a8',.5)}]
};
export const TECH=['codetag','braces','terminal','chip','branch','bug','cloud','laptop'],floats=k=>TECH.includes(k);
export const KINDS=['tree','cabin','chapel','ginger','snowman','pine','reindeer','penguin','cat','auto','lantern','lamp','present','cane','sleigh','computer','robot','server','rocket','duck','mug','tag',...TECH]; // sent links store positions in this list, so only ever add to the end
// The order people see in the picker
export const SHELF=['tree','computer','robot','cabin','snowman','duck','auto','rocket','server','mug','ginger','reindeer','penguin','cat','chapel','pine','lantern','lamp','present','cane','sleigh'];
export const nameOf=k=>M[k][0], heightOf=k=>M[k][1];
// Ready-made signs: background and lettering colour. Anything else typed in gets a colour from SPARE.
export const TAGS={'GitHub':['#24292f','#ffffff'],'X':['#0b0b0d','#ffffff'],'JavaScript':['#f7df1e','#22200a'],'TypeScript':['#2f6fb8','#ffffff'],'React':['#17303b','#7fe3ff'],'Next.js':['#0b0b0d','#ffffff'],'Node.js':['#2f7434','#ffffff'],'EJS':['#a3204f','#ffffff'],'Python':['#2b5b84','#ffd94d'],'Java':['#b4471f','#ffffff'],'Go':['#007a99','#ffffff'],'Rust':['#7d3a1c','#ffeadb'],'Blockchain':['#5a3a9e','#ffffff'],'Solidity':['#3a3d52','#ffffff'],'Ethereum':['#4a62c9','#ffffff'],'Web3':['#8a2f86','#ffffff'],'AI':['#0f6b5c','#ffffff'],'Docker':['#1769b8','#ffffff'],'AWS':['#232f3e','#ffad33'],'Linux':['#f2c230','#1d1a10'],'SQL':['#275d7a','#ffffff'],'Flutter':['#0a5c9e','#ffffff']};
const SPARE=[['#a3204f','#ffffff'],['#2f7434','#ffffff'],['#4a62c9','#ffffff'],['#b4471f','#ffffff'],['#0f6b5c','#ffffff'],['#5a3a9e','#ffffff']];
const faces={},faceGeo=new T.PlaneGeometry(.8,.29);
function face(t){if(faces[t])return faces[t];const c=document.createElement('canvas');c.width=640;c.height=232;const x=c.getContext('2d'),[bg,ink]=Object.hasOwn(TAGS,t)?TAGS[t]:SPARE[[...t].reduce((a,q)=>a+q.codePointAt(0),0)%SPARE.length],m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;
  const paint=()=>{x.fillStyle=bg;x.fillRect(0,0,640,232);let z=150;do{x.font=`800 ${z}px 'Hanken Grotesk', system-ui, sans-serif`;z-=4}while(x.measureText(t).width>570&&z>30);x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.fillText(t,320,122);m.needsUpdate=true};
  paint();document.fonts.load("800 60px 'Hanken Grotesk'").then(paint,()=>{});
  return faces[t]=new T.MeshStandardMaterial({map:m,roughness:.6,envMapIntensity:.3,emissive:'#ffffff',emissiveMap:m,emissiveIntensity:.35})}
const cache={},halo=(()=>({uniforms:{t:{value:0},px:{value:900},gain:{value:1}},vertexShader:`uniform float t,px;attribute vec3 color;attribute float size;varying vec3 c;varying float a;void main(){vec4 m=modelViewMatrix*vec4(position,1.);float s=length(modelMatrix[0].xyz);c=color;a=.72+.28*sin(t*2.1+position.x*37.+position.y*23.+position.z*31.);gl_PointSize=size*s*px/-m.z;gl_Position=projectionMatrix*m;gl_Position.z-=.004*gl_Position.w;}`,fragmentShader:`uniform float gain;varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(0.,1.-d),2.4);gl_FragColor=vec4(c*k*a*gain,0.);
#include <colorspace_fragment>
gl_FragColor.a=0.;}`}))();
export const mats={solid:new T.MeshStandardMaterial({vertexColors:true,roughness:.62,envMapIntensity:.35}),glow:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),halo:new T.ShaderMaterial({...halo,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,premultipliedAlpha:true})};
const geo=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.computeBoundingSphere();return g};
export function build(kind,label){
  if(!cache[kind]){const b=new B();M[kind][2](b);const h=new T.BufferGeometry(),k=new T.Color();
    if(b.l.length){h.setAttribute('position',new T.Float32BufferAttribute(b.l.flatMap(q=>q.slice(0,3)),3));h.setAttribute('color',new T.Float32BufferAttribute(b.l.flatMap(q=>(k.set(q[3]),[k.r*.55,k.g*.55,k.b*.55])),3));h.setAttribute('size',new T.Float32BufferAttribute(b.l.map(q=>q[4]*1.25),1))}
    cache[kind]={s:geo(b.s),g:b.g.p.length?geo(b.g):null,h:b.l.length?h:null}}
  const c=cache[kind],o=new T.Group(),s=new T.Mesh(c.s,mats.solid);s.castShadow=s.receiveShadow=true;o.add(s);
  if(c.g)o.add(new T.Mesh(c.g,mats.glow));if(c.h){const p=new T.Points(c.h,mats.halo);p.renderOrder=3;p.raycast=()=>{};o.add(p)}
  if(kind==='tag'||kind==='tagfloat')for(const q of[1,-1]){const f=new T.Mesh(faceGeo,face(label||'Code'));f.position.set(0,.6,q*.043);if(q<0)f.rotation.y=Math.PI;f.receiveShadow=true;o.add(f)}
  return o}

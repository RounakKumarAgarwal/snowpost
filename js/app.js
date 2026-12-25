import {createGlobe,SKIES,SNOWS,BASES,RMAX,AIR} from './globe.js';
import {KINDS,SHELF,TAGS,TECH,floats,nameOf,heightOf} from './models.js';
import {createMusic,TUNES} from './music.js';
const $=i=>document.getElementById(i),cfg=window.SNOWPOST||{},body=document.body;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,preview=!!window.claude||/claude/.test(location.hostname);
const WRAPS={cranberry:['Cranberry','#a5142b'],pine:['Pine','#0f5c45'],midnight:['Midnight','#21347f'],frost:['Frost','#b4d8e6']};
const LISTS={sky:Object.keys(SKIES),snow:Object.keys(SNOWS),base:Object.keys(BASES),wrap:Object.keys(WRAPS),tune:Object.keys(TUNES),float:['float','post']};
const MAX=18,GUESTS=10;let nid=1;
const it=(k,x,z,r=0,s=1,by='',note='',t='',y=null)=>({id:nid++,k,x,z,r,s,by,note,t,y});
const starter=()=>({sky:'night',snow:'flakes',amt:2,base:'oak',wrap:'cranberry',tune:'wish',float:'float',plaque:'Merry Christmas',to:'',from:'',msg:'',items:[it('tree',.05,-.5),it('auto',-.62,.5,1.05,.85),it('snowman',.85,.25,-.4,.8),it('lantern',-1.05,-.35,.5,.9),it('present',.32,.62,.4,.8),it('pine',.95,-.75,0,.85),it('robot',-.06,1.08,.1,.7)]});

/* ---- link format: a compact list, deflated, in the part of the address browsers never send to a server ---- */
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const pipe=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
const pack=g=>[1,...['sky','snow','base','wrap','tune'].map(k=>LISTS[k].indexOf(g[k])),g.amt,g.plaque,g.to,g.from,g.msg,g.items.map(o=>{const a=[KINDS.indexOf(o.k),Math.round(o.x*50),Math.round(o.z*50),Math.round(o.r*20),Math.round(o.s*20)];if(o.by||o.note||o.t||o.y!=null)a.push(o.by,o.note);if(o.t||o.y!=null)a.push(o.t);if(o.y!=null)a.push(Math.round(o.y*50));return a}),LISTS.float.indexOf(g.float)];
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,a,b)=>Math.min(b,Math.max(a,Number.isFinite(v)?v:0));
function unpack(a){if(!Array.isArray(a)||a[0]!==1||!Array.isArray(a[11]))throw 0;const g={};['sky','snow','base','wrap','tune'].forEach((k,i)=>g[k]=LISTS[k][a[i+1]]||LISTS[k][0]);g.float=LISTS.float[a[12]]||'float';g.amt=Math.round(num(a[6],0,3));g.plaque=str(a[7],26);g.to=str(a[8],30);g.from=str(a[9],30);g.msg=str(a[10],400);
  g.items=a[11].slice(0,MAX+GUESTS).filter(o=>Array.isArray(o)&&KINDS[o[0]]).map(o=>{let x=num(o[1]/50,-2,2),z=num(o[2]/50,-2,2);const r=Math.hypot(x,z);if(r>RMAX){x*=RMAX/r;z*=RMAX/r}const k=KINDS[o[0]];let y=null;if(floats(k)||(k==='tag'&&Number.isFinite(o[8]))){y=num(o[8]/50,-.4,AIR);const d=Math.hypot(x,y,z);if(d>AIR){x*=AIR/d;y*=AIR/d;z*=AIR/d}}return it(k,x,z,num(o[3]/20,-50,50),num(o[4]/20,.4,1.8),str(o[5],30),str(o[6],120),KINDS[o[0]]==='tag'?str(o[7],14)||'Code':'',y)});return g}
const encode=async g=>'g-'+b64(await pipe(new TextEncoder().encode(JSON.stringify(pack(g))),new CompressionStream('deflate-raw')));
async function decode(s){if(!s.startsWith('g-')||s.length>9000)throw 0;const u=Uint8Array.from(atob(s.slice(2).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return unpack(JSON.parse(new TextDecoder().decode(await pipe(u,new DecompressionStream('deflate-raw')))))}

let g=starter(),mine=null,view='home',sel=-1,undo=[],guest=null,left=0,thumbs={},globe;
const music=createMusic();
try{globe=createGlobe($('c'),{reduce})}catch(e){$('home').querySelector('p').textContent="This browser can't draw 3D graphics (WebGL is off), so the globe won't show. Try Chrome, Safari or Firefox with hardware acceleration on.";$('start').disabled=true;throw e}
const say=t=>{const o=$('toast');o.textContent=t;o.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>o.classList.remove('on'),2600)};
const save=()=>{if(view==='make')try{localStorage.setItem('snowpost',JSON.stringify(pack(g)))}catch{}};
const draft=()=>{try{return unpack(JSON.parse(localStorage.getItem('snowpost')))}catch{return null}};
const snap=()=>{undo.push(JSON.stringify(g));if(undo.length>40)undo.shift();$('undo').disabled=false};

function layout(){const W=innerWidth,H=innerHeight,m=W<=820;let r;
  if(view==='home'){const h=$('home').getBoundingClientRect();r=m?{x:0,y:70,w:W,h:Math.max(140,h.top-76)}:{x:h.right+10,y:80,w:W-h.right-40,h:H-104}}
  else if(view==='open'){const h=$('open').getBoundingClientRect();r={x:0,y:74,w:W,h:Math.max(150,h.top-86)}}
  else{const p=$(view).getBoundingClientRect();r=m?{x:0,y:70,w:W,h:p.top-124}:{x:0,y:80,w:p.left,h:H-152}}
  globe.setRect(r);const cx=r.x+r.w/2,y=r.y+r.h+4;body.style.setProperty('--gx',cx+'px');body.style.setProperty('--gy',r.y+r.h*.42+'px');for(const i of['shake','tools']){$(i).style.left=cx+'px';$(i).style.top=y+'px'}}
function refresh(){body.dataset.wrap=g.wrap;globe.sync(g,sel);const can=sel>=0&&(view==='make'||view==='add');$('tools').hidden=!can;$('shake').hidden=can;
  for(const k in LISTS)for(const b of $(k).children)b.setAttribute('aria-pressed',b.dataset.v===g[k]);
  $('amt').value=g.amt;for(const k of['plaque','to','from','msg'])if($(k).value!==g[k])$(k).value=g[k];$('count').textContent=`${400-g.msg.length} characters left`;
  const n=g.items.length;$('fillhint').textContent=n>=MAX?`The globe is full. Remove something to add more.`:'Tap to add. Drag things around inside the globe.';$('taghint').textContent=n>=MAX?'The globe is full. Remove something to add more.':'Tap to put up a sign for what you work with.';for(const b of[...$('kinds').children,...$('tags').children,...$('tech').children,$('tagadd'),$('techset')])b.disabled=n>=MAX;$('undo').disabled=!undo.length;save()}
function show(v){view=v;body.dataset.view=v;sel=-1;$('tools').hidden=true;globe.setIdle(v==='home'||v==='open');if(v==='make'||v==='add')globe.face();layout();refresh()}
function tab(t){for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',b.dataset.tab===t);for(const p of document.querySelectorAll('[data-pane]'))p.hidden=p.dataset.pane!==t;$('surprise').hidden=t==='note'}

function free(){let best=[0,0],d=-1;for(let i=0;i<60;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*1.15,x=Math.cos(a)*r,z=Math.sin(a)*r;const m=Math.min(9,...g.items.map(o=>Math.hypot(o.x-x,o.z-z)))+z*.12;if(m>d){d=m;best=[x,z]}}return best}
const up=o=>floats(o.k)||(o.k==='tag'&&g.float!=='post'&&o.y!=null);
// an empty spot in the air, towards the front so the tree doesn't hide it
function freeAir(){let best=[0,.4,.5],d=-9;for(let i=0;i<200;i++){const x=Math.random()*2.6-1.3,y=Math.random()*1.35-.05,z=.1+Math.random()*.45;if(Math.hypot(x*1.12,y,z)>1.36)continue;const m=Math.min(2,...g.items.map(o=>Math.hypot((o.x-x)*.75,((up(o)?o.y:-.75+heightOf(o.k)*o.s*.5)-y)*(up(o)?1.3:.8))));if(m>d){d=m;best=[x,z,y]}}return best}
const make=(k,t='',s=1)=>{const air=floats(k)||k==='tag',[x,z,y]=air&&(floats(k)||g.float!=='post')?freeAir():free();return it(k,x,z,air?0:(Math.random()-.5)*.8,k==='tag'&&g.float!=='post'?.7:s,'','',t,air?y??.5:null)};
// switching between floating and posts finds every sign a clear spot
function reseat(){const signs=g.items.filter(o=>o.k==='tag');g.items=g.items.filter(o=>o.k!=='tag');for(const o of signs){if(g.float==='post')[o.x,o.z]=free();else[o.x,o.z,o.y]=freeAir();g.items.push(o)}sel=-1}
function techSet(){snap();g.snow='code';for(const k of TECH)if(g.items.length<MAX&&!g.items.some(o=>o.k===k))g.items.push(make(k,'',.8));sel=-1;music.blip();refresh();globe.burst(.6)}
const mark=()=>{for(const b of[...$('kinds2').children,...$('tags2').children])b.setAttribute('aria-pressed',!!guest&&(b.dataset.t?b.dataset.t===guest.t:b.dataset.k===guest.k))};
function addTag(i){const v=$(i).value.trim();if(!v)return $(i).focus();addItem('tag',Object.keys(TAGS).find(t=>t.toLowerCase()===v.toLowerCase())||v);$(i).value=''}
function addItem(k,t=''){if(view==='add'){if(guest)g.items=g.items.filter(o=>o!==guest);guest=make(k,t);g.items.push(guest);sel=g.items.length-1;checkPass()}else{if(g.items.length>=MAX)return;snap();g.items.push(make(k,t));sel=g.items.length-1}
  music.blip();refresh();mark()}
function tool(t){const o=g.items[sel];if(!o)return;if(view==='make')snap();if(t==='left')o.r-=.4;if(t==='right')o.r+=.4;if(t==='small')o.s=Math.max(.5,o.s-.12);if(t==='big')o.s=Math.min(1.6,o.s+.12);if(t==='del'){g.items.splice(sel,1);if(view==='add'){guest=null;checkPass();mark()}sel=-1}refresh()}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function surprise(){snap();for(const k of['sky','snow','base','wrap'])g[k]=pick(LISTS[k]);g.items=[];const big=pick(['tree','cabin','chapel','ginger']);g.items.push(it(big,(Math.random()-.5)*.5,-.4,(Math.random()-.5)*.5));const rest=SHELF.filter(k=>k!==big).sort(()=>Math.random()-.5).slice(0,4);for(const k of rest){const[x,z]=free();g.items.push(it(k,x,z,(Math.random()-.5),.8+Math.random()*.2))}for(const k of[...TECH].sort(()=>Math.random()-.5).slice(0,3))g.items.push(make(k,'',.8));sel=-1;refresh();globe.burst(.7)}

const base=()=>(cfg.siteUrl||location.origin+location.pathname).replace(/#.*$/,'');
let shot=null;
// phones hand the picture straight to an app; computers copy it, then open the site ready to paste
async function sharePic(k,text,url,link=''){if(!shot)return;const n=$('sharenote'),tell=t=>{n.textContent=t;n.hidden=false;n.scrollIntoView({block:'nearest'});say(t)};track('globe-shared');
  if(!preview&&matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[shot]})){if(link)navigator.clipboard?.writeText(link).catch(()=>{});try{await navigator.share({files:[shot],text});if(link)tell('If the link is missing from your message, paste it. It is already copied.')}catch(e){if(e.name!=='AbortError'){await keep(shot,'snow-globe.png','Picture saved');tell('Picture saved. Add it to your post.')}}return}
  openNet(url,k)}
// computers: sites can't be handed a picture, so show it, copy it and act out where it goes
// name, can the picture be pasted, what its post box says, what to do there
const NETS={
instagram:['Instagram',0,'Create','On the bar at the left, click Create, then Select from computer, and choose snow-globe.png.'],
x:['X',1,"What's happening?",'Click in the post box and press KEY.'],
linkedin:['LinkedIn',1,'Start a post','Click Start a post, then press KEY.'],
facebook:['Facebook',1,"What's on your mind?","Click What's on your mind, then press KEY."],
telegram:['Telegram',1,'Message','Choose a chat, click in the message box and press KEY.'],
reddit:['Reddit',0,'Upload','Choose a community, click Upload and choose snow-globe.png.'],
whatsapp:['WhatsApp',1,'Type a message','Choose a chat, click in the message box and press KEY.']};
const MAC=/Mac/.test(navigator.platform);
async function copyShot(){try{await navigator.clipboard.write([new ClipboardItem({'image/png':shot})]);return true}catch{return false}}
function demo(k,paste){const[n,,label]=NETS[k];$('demo').className=paste?'paste':'pickfile';$('demobar').textContent=n;$('demobox').textContent=label;$('demokey').textContent=MAC?'Cmd':'Ctrl';$('demopic').src=$('shot').src}
async function openNet(url,k){const[n,canPaste,,how]=NETS[k],touch=matchMedia('(pointer:coarse)').matches,box=$('netbox');$('netpic').src=$('shot').src;$('neth').textContent=`Share on ${n}`;$('netgo').href=url;$('netgo').textContent=`Open ${n}`;box.classList.remove('beside');$('netopen').hidden=true;
  $('demo').hidden=touch;$('netpic').hidden=!touch;$('netcap').hidden=!['instagram','facebook'].includes(k);$('netcap').textContent=canPaste?'Copy caption (after pasting the picture)':'Copy caption';box.showModal();
  const step=(a,b)=>{$('net1').textContent=a;$('net2').textContent=b},first=saved=>{$('netsave').classList.toggle('main',!saved);$('netsave').classList.toggle('quiet',saved);$('netgo').classList.toggle('main',saved);$('netgo').classList.toggle('quiet',!saved)};
  const viaFile=()=>{demo(k,false);step(touch?'Save the picture, or press and hold it above.':'Save the picture. It goes to your Downloads.',canPaste?`Open ${n}, start a post and add snow-globe.png from your Downloads.`:how);first(false)};
  $('netsave').onclick=async()=>{await keep(shot,'snow-globe.png','Picture saved');first(true)};
  $('netcap').onclick=async()=>{try{await navigator.clipboard.writeText(caption());$('netcap').textContent='Caption copied'}catch{$('netcap').textContent="Couldn't copy"}};
  // a window beside this one keeps the steps in view; if it is blocked, the link opens a tab as usual
  $('netgo').onclick=e=>{if(preview||touch||innerWidth<1000)return;const w=Math.min(760,Math.round(screen.availWidth*.5)),h=screen.availHeight-40,p=window.open(url,'snowshare',`popup,width=${w},height=${h},left=${(screen.availLeft||0)+screen.availWidth-w},top=${screen.availTop||0}`);if(p){e.preventDefault();try{p.opener=null}catch{}p.focus();box.classList.add('beside');$('netopen').textContent=`${n} is open on the right. Follow step 2 there.`;$('netopen').hidden=false}};
  if(!canPaste||touch)return viaFile();demo(k,true);step('Copying your picture.','');if(await copyShot()){step('Your picture is copied.',how.replace('KEY',MAC?'Cmd+V':'Ctrl+V'));first(true)}else viaFile()}
function toNet(k){const e=encodeURIComponent,t=caption(),u=site?`https://${site}`:base();sharePic(k,t,{instagram:'https://www.instagram.com/',x:`https://x.com/intent/post?text=${e(t)}`,linkedin:`https://www.linkedin.com/feed/?shareActive=true&text=${e(t)}`,facebook:'https://www.facebook.com/',telegram:`https://t.me/share/url?url=${e(u)}&text=${e(t)}`,reddit:`https://www.reddit.com/submit?type=IMAGE&title=${e(t)}`}[k])}
async function toSend(passed){const link=base()+'#'+await encode(g);$('url').value=link;const who=g.to&&!passed?` for ${g.to}`:'';const text=passed?`I added something to this snow globe. Shake it to see:`:`I made a snow globe${who}. Shake it to read what's inside:`;
  const full=text+' '+link;$('wa').onclick=()=>sharePic('whatsapp',full,'https://wa.me/?text='+encodeURIComponent(full),link);$('share').hidden=!navigator.share||preview;$('share').onclick=()=>navigator.share({text,url:link}).catch(()=>{});$('sharenote').hidden=true;
  $('sendh').textContent=passed?'Now pass it on':g.to?`Ready for ${g.to}`:"It's ready to send";$('sendp').textContent=passed?'This new link has everyone\'s additions, including yours. Send it to the next person, or back to whoever sent it to you.':'They get the picture and a link to shake it open. Anyone with the link can read the note.';
  $('edit').hidden=passed;$('previewnote').hidden=!preview;show('send');$('send').querySelector('.body').scrollTop=0;globe.face();shot=null;$('shot').removeAttribute('src');const b=await picture();shot=new File([b],'snow-globe.png',{type:'image/png'});$('shot').src=shot.u=URL.createObjectURL(b)}
function receive(x){mine=null;g=x;guest=null;undo=[];left=reduce?1:3;show('open');globe.frost(1,true);const f=g.from||'Someone';$('openh').textContent=g.to?`${g.to}, this is for you`:'This is for you';$('openp').textContent=`${f} sent you a snow globe, but it's frosted over.`;$('reveal').textContent='Shake it';layout()}
function shakeOpen(){music.unlock();music.play(g.tune);sound();music.jingle();globe.shake();left--;globe.frost(left<=0?0:left===1?.42:.56);
  if(left<=0){$('reveal').disabled=true;setTimeout(()=>{$('reveal').disabled=false;if(view==='open')toRead()},reduce?200:1500)}else{$('reveal').textContent='Again';$('openp').textContent=left===2?'The frost is coming off.':'Nearly there.'}}
function toRead(){music.chime();$('rto').textContent=g.to?`Dear ${g.to},`:'';$('rmsg').textContent=g.msg||`${g.plaque||'Happy holidays'}!`;$('rfrom').textContent=g.from?`From ${g.from}`:'';
  const a=$('added');a.replaceChildren();g.items.forEach((o,i)=>{if(!o.by&&!o.note)return;const b=document.createElement('button'),m=new Image(),d=document.createElement('span'),n=document.createElement('b');m.src=thumbs[o.k];m.alt='';const nm=o.t?`${o.t} sign`:nameOf(o.k).toLowerCase();n.textContent=`${o.by||'Someone'} added ${/^([aeiou]|x )/i.test(nm)?'an':'a'} ${nm}`;d.append(n,o.note);b.append(m,d);b.onclick=()=>{sel=i;globe.sync(g,i)};a.append(b)});
  const gs=g.items.filter(o=>o.by||o.note).length;$('addmine').hidden=gs>=GUESTS;show('read')}
const checkPass=()=>$('pass').disabled=!guest||!$('gname').value.trim();

/* ---- pictures and videos to post: the globe with the site's address under it, never the note ---- */
const site=preview||/^(localhost|127\.)/.test(location.hostname)?'':base().replace(/^https?:\/\//,'').replace(/(index\.html)?\/?$/,'');
const css=k=>getComputedStyle(body).getPropertyValue(k);
function paper(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),k=w/1080;x.fillStyle=css('--bg');x.fillRect(0,0,w,h);x.scale(k,k);x.fillStyle=css('--motif');for(let r=0;r<8;r++)for(let q=0;q<7;q++){const X=q*180+(r%2?90:0),Y=r*180+50;x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R=i%2?9:21;x.lineTo(X+Math.cos(a)*R,Y+Math.sin(a)*R)}x.fill()}return c}
function compose(c,back){const x=c.getContext('2d'),w=c.width,h=c.height,k=w/1080;x.drawImage(back,0,0);x.drawImage(globe.film(w,h),0,0);x.save();x.scale(k,k);x.fillStyle=css('--ink');x.textAlign='center';x.font='46px Caprasimo, Georgia, serif';x.fillText('Snowpost',540,site?1268:1300);if(site){let z=34;do{x.font=`700 ${z}px 'Hanken Grotesk', system-ui, sans-serif`;z-=2}while(x.measureText(site).width>980&&z>18);x.fillText(site,540,1316)}x.restore()}
async function picture(){const c=document.createElement('canvas');c.width=1080;c.height=1350;compose(c,paper(1080,1350));if(!filming)globe.endFilm();return new Promise(r=>c.toBlob(r,'image/png'))}
async function keep(blob,name,done){
  if(window.claude?.use){const d=await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(r,6000,null))]);if(!d)return say("Saving isn't available here");try{await d.save({filename:name,data:blob})}catch{say('Not saved')}return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);say(done)}
const photo=async()=>keep(await picture(),'snow-globe.png','Picture saved');
const SECS=6,MIME=window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)):'';
let filming=null,clip=null;
const caption=()=>{const t=[...new Set(g.items.map(o=>o.t).filter(Boolean))].slice(0,4);return(t.length?`I put ${t.length>1?t.slice(0,-1).join(', ')+' and '+t.at(-1):t[0]} in a snow globe.`:'I made a snow globe.')+(site?` Make yours: https://${site}`:' Make yours on Snowpost.')};
function openPost(){clip=null;const e=encodeURIComponent,t=caption(),u=site?`https://${site}`:base();$('cap').value=t;
  $('px').href=`https://x.com/intent/post?text=${e(t)}`;$('pli').href=`https://www.linkedin.com/feed/?shareActive=true&text=${e(t)}`;$('ptg').href=`https://t.me/share/url?url=${e(u)}&text=${e(t)}`;$('prd').href=`https://www.reddit.com/submit?title=${e(t)}`;
  $('postbox').showModal();if(MIME)record();else{$('clip').hidden=true;const c=$('film');c.hidden=false;c.width=1080;c.height=1350;compose(c,paper(1080,1350));globe.endFilm();ready("This browser can't film, so post the picture instead.")}}
function ready(t){$('posth').textContent='Post your globe';$('postp').textContent=t;$('postacts').hidden=false;$('savevid').hidden=!clip;$('sharevid').hidden=preview||!navigator.canShare?.({files:[new File(['x'],clip?.name||'a.png',{type:clip?.type||'image/png'})]})}
function record(){const small=matchMedia('(pointer:coarse)').matches,c=$('film');c.width=small?864:1080;c.height=small?1080:1350;c.hidden=false;$('clip').hidden=true;$('postacts').hidden=true;$('posth').textContent='Filming your globe';
  const back=paper(c.width,c.height),was=music.on;music.unlock();if(!was)music.play(g.tune);
  const v=c.captureStream(30),au=music.stream(),bits=[],rec=new MediaRecorder(new MediaStream([...v.getTracks(),...(au?au.getAudioTracks():[])]),{mimeType:MIME,videoBitsPerSecond:9e6});let t=0,hits=0,keepIt=true;
  const end=()=>{if(!filming)return;filming=null;globe.endFilm();globe.face();if(!was)music.stop();rec.state!=='inactive'&&rec.stop()};
  rec.ondataavailable=e=>e.data.size&&bits.push(e.data);rec.onstop=()=>{v.getTracks().forEach(q=>q.stop());if(!keepIt)return;const full=rec.mimeType||MIME,type=full.split(';')[0],isMp4=type==='video/mp4',mp4=isMp4&&!/vp0?9|av01/.test(full),b=new Blob(bits,{type});clip={blob:b,type,name:isMp4?'snow-globe.mp4':'snow-globe.webm'};const p=$('clip');URL.revokeObjectURL(p.src);p.src=URL.createObjectURL(b);p.hidden=false;c.hidden=true;p.play().catch(()=>{});ready(mp4?'This is what people will see. Your note is not in it.':'Your note is not in it. Instagram and X may refuse the kind of video this browser makes. Post the picture there, or use Chrome or Safari.')};
  filming={step(dt){t+=dt;if(!hits&&t>.7||hits===1&&t>3.6){hits++;music.jingle();globe.shake()}globe.pose(-.42+.84*(.5-.5*Math.cos(t/SECS*Math.PI)));globe.step(dt);compose(c,back);$('postp').textContent=`${Math.max(1,Math.ceil(SECS-t))} seconds left`;if(t>=SECS)end()},cancel(){keepIt=false;end()}};
  filming.step(.001);rec.start(500)}
async function shareClip(){const f=clip?new File([clip.blob],clip.name,{type:clip.type}):new File([await picture()],'snow-globe.png',{type:'image/png'});track('globe-posted');try{await navigator.share({files:[f],text:$('cap').value})}catch(e){if(e.name!=='AbortError')say('Save it, then add it to your post')}}
function sound(){$('sound').textContent=music.on?'Stop music':'Play music';$('sound').setAttribute('aria-pressed',music.on)}
const openBmc=()=>{const a=document.createElement('a');a.href='https://buymeacoffee.com/'+encodeURIComponent(String(cfg.coffee).trim());a.target='_blank';a.rel='noopener';a.click()};
function upi(amt){const id=String(cfg.upi).trim(),e=encodeURIComponent,link=`upi://pay?pa=${e(id).replace('%40','@')}&pn=${e(cfg.upiName||'Snowpost')}&am=${amt.toFixed(2)}&cu=INR&tn=${e('Snowpost coffee')}`;const q=qrcode(0,'M');q.addData(link);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true});$('upiopen').href=link;$('upiid').textContent=(cfg.upiName?cfg.upiName+', ':'')+id;for(const b of $('amts').children)b.setAttribute('aria-pressed',+b.dataset.a===amt);$('upibox').classList.remove('bad');$('amterr').hidden=true}
function ownAmount(){const v=$('amtin').value.replace(/[₹,\s]/g,'');if(!v)return upi(99);const n=Number(v);if(/^\d+(\.\d{0,2})?$/.test(v)&&n>=1&&n<=100000)return upi(n);for(const b of $('amts').children)b.setAttribute('aria-pressed',false);$('upibox').classList.add('bad');$('upiopen').removeAttribute('href');$('amterr').textContent='Enter an amount from ₹1 to ₹1,00,000.';$('amterr').hidden=false}
function coffee(){const u=String(cfg.upi||'').trim(),c=String(cfg.coffee||'').trim();if(!u&&c)return openBmc();
  $('upibox').hidden=!u;$('bmc').hidden=!c;$('upiopen').hidden=!matchMedia('(pointer:coarse)').matches;$('tipmsg').textContent=u?'Pick or enter an amount, then scan with any UPI app.':"Site owner: add your UPI ID or Buy Me a Coffee username in config.js and this will show your payment options.";
  if(u){$('amts').replaceChildren(...[49,99,199].map(a=>{const b=document.createElement('button');b.dataset.a=a;b.textContent='₹'+a;b.onclick=()=>{$('amtin').value='';upi(a)};return b}));$('amtin').value='';upi(99)}$('tipbox').showModal()}
$('bmc').onclick=openBmc;$('amtin').oninput=ownAmount;$('upicopy').onclick=async()=>{const b=$('upicopy');try{await navigator.clipboard.writeText(String(cfg.upi).trim());b.textContent='UPI ID copied'}catch{b.textContent='Select the ID above to copy'}setTimeout(()=>b.textContent='Copy UPI ID',2200)};

/* ---- optional visitor counts, only on the live site; the note in the address is never sent ---- */
const counter=String(cfg.counter||'').trim();
if(counter&&!preview){const s=document.createElement('script');s.async=true;s.dataset.goatcounter=`https://${encodeURIComponent(counter)}.goatcounter.com/count`;s.src='https://gc.zgo.at/count.js';document.head.append(s)}
const track=e=>{try{window.goatcounter?.count?.({path:e,title:e,event:true})}catch{}};

const fans=(Array.isArray(cfg.supporters)?cfg.supporters:[]).map(n=>String(n).trim()).filter(Boolean);
for(const p of document.querySelectorAll('.thanks')){p.hidden=!fans.length;p.textContent='Thank you for the coffee: '+fans.join(', ')}

/* ---- ready-made globes on the home page ---- */
const P=(n,o,items)=>({n,g:()=>({...starter(),...o,items:items.map(([k,x,z,r=0,q=1,y=null,t=''])=>it(k,x,z,r,q,'','',t,y))})});
const STARTS=[
P('For family',{sky:'dusk',wrap:'pine',tune:'silent',base:'red'},[['cabin',-.35,-.35,.35,.95],['tree',.72,-.35,0,.8],['snowman',.5,.55,-.3,.7],['reindeer',-.75,.62,.7,.8],['present',-.05,.8,.3,.7],['pine',-1.05,-.5,0,.75]]),
P('A dev friend',{snow:'code',wrap:'midnight',tune:'jingle',base:'brass',plaque:'Merry Commitmas'},[['tree',.05,-.5,0,.85],['computer',-.6,.45,.4,.85],['robot',.62,.42,-.3,.75],['duck',.02,.95,.1,.65],['codetag',-.72,.4,0,.9,.72],['braces',.74,.4,0,.85,.8],['terminal',-.25,.42,0,.7,1.12]]),
P('Someone far away',{snow:'hearts',tune:'fir',base:'china',plaque:'Miss you'},[['chapel',.35,-.4,-.25,.95],['lamp',-.55,.2,0,.9],['cat',-.1,.75,.1,.85],['pine',-.85,-.5,0,.9],['pine',1.05,-.1,0,.7],['present',.55,.75,.4,.6]]),
P('Happy New Year',{snow:'gold',wrap:'frost',tune:'auld',base:'brass',plaque:'Happy New Year'},[['rocket',.05,-.15,0,1.05],['lantern',-.85,.1,.4,.95],['auto',.75,.4,-.9,.75],['penguin',-.35,.75,.2,.85],['pine',.7,-.7,0,.8],['present',.2,.95,.3,.6]])];
function drawStarts(){if(view!=='home')return;const keepG=g;$('strip').replaceChildren(...STARTS.map((s,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),q=s.g();c.width=300;c.height=330;b.style.background=WRAPS[q.wrap][1];b.style.color=q.wrap==='frost'?'#0e2f3f':'#fff0ea';globe.sync(q,-1);globe.face();globe.step(.001);c.getContext('2d').drawImage(globe.film(600,660),0,0,300,330);b.append(c,s.n);b.onclick=()=>{music.unlock();const d=draft();undo=d?[JSON.stringify(d)]:[];g=s.g();tab('fill');show('make');globe.burst(.6);$('undo').disabled=!undo.length};return b}));globe.endFilm();globe.sync(keepG,-1);layout()}

/* ---- fairy lights along the top ---- */
function hang(){const W=innerWidth,n=Math.max(3,Math.round(W/230)),w=W/n;let d='M0 2',b='';const cs=['#ffc84a','#ff6b6b','#7fe0b0','#8fc7ff'];for(let i=0;i<n;i++){d+=`Q${(i+.5)*w} 34 ${(i+1)*w} 2`;for(let q=0;q<4;q++){const t=(q+.5)/4,c=cs[(i*4+q)%4];b+=`<i style="left:${((i+t)*w).toFixed(1)}px;top:${(2+64*t*(1-t)).toFixed(1)}px;--c:${c};animation-delay:-${((i*4+q)*.73%3.4).toFixed(2)}s"></i>`}}$('lights').innerHTML=`<svg width="${W}" height="40"><path d="${d}"/></svg>${b}`}
hang();addEventListener('resize',hang);

/* ---- wiring ---- */
for(const b of document.querySelectorAll('[data-net]'))b.onclick=()=>toNet(b.dataset.net);
const chip=(id,o,f)=>$(id).replaceChildren(...Object.entries(o).map(([v,d])=>{const b=document.createElement('button'),[n,c]=f(d);b.dataset.v=v;if(c){const i=document.createElement('i');i.style.background=c;b.append(i)}b.append(n);b.onclick=()=>{snap();g[id]=v;if(id==='float')reseat();if(id==='tune'){music.unlock();music.play(v);sound()}refresh();if(id==='snow')globe.burst(.6)};return b}));
chip('sky',SKIES,d=>[d.n,`linear-gradient(${d.top},${d.low})`]);chip('snow',SNOWS,d=>[d]);chip('base',BASES,d=>[d.n,d.c]);chip('wrap',WRAPS,d=>d);chip('tune',TUNES,d=>[d.n]);chip('float',{float:'Floating in the snow',post:'On posts'},d=>[d]);
globe.resize();thumbs=globe.thumbs();
for(const[id,L]of[['kinds',SHELF],['tech',TECH],['kinds2',[...SHELF,...TECH]]])$(id).replaceChildren(...L.map(k=>{const b=document.createElement('button'),m=new Image();m.src=thumbs[k];m.alt='';b.dataset.k=k;b.append(m,nameOf(k));b.onclick=()=>addItem(k);return b}));
for(const id of['tags','tags2'])$(id).replaceChildren(...Object.keys(TAGS).map(t=>{const b=document.createElement('button');b.dataset.t=t;b.textContent=t;b.onclick=()=>addItem('tag',t);return b}));
for(const n of['','2']){$('tagadd'+n).onclick=()=>addTag('tagin'+n);$('tagin'+n).onkeydown=e=>{if(e.key==='Enter'&&!$('tagadd'+n).disabled){e.preventDefault();addTag('tagin'+n)}}}
$('post').onclick=openPost;$('sharevid').onclick=shareClip;$('savevid').onclick=()=>clip&&keep(clip.blob,clip.name,'Video saved');$('savepic').onclick=photo;$('netclose').onclick=()=>$('netbox').close();$('postclose').onclick=()=>$('postbox').close();
$('postbox').onclose=()=>{filming?.cancel();$('clip').pause()};
$('capcopy').onclick=async()=>{try{await navigator.clipboard.writeText($('cap').value);$('capcopy').textContent='Copied'}catch{$('cap').select()}setTimeout(()=>$('capcopy').textContent='Copy caption',2000)};
$('how').onclick=()=>{if(music.on){music.stop();sound()}$('howbox').showModal();$('howvid').play().catch(()=>{})};$('howclose').onclick=()=>$('howbox').close();$('howbox').onclose=()=>$('howvid').pause();
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
for(const b of $('tools').children)b.onclick=()=>tool(b.dataset.t);
for(const b of document.querySelectorAll('.coffee'))b.onclick=coffee;
$('amt').oninput=e=>{g.amt=+e.target.value;refresh()};
for(const k of['plaque','to','from','msg'])$(k).oninput=e=>{g[k]=e.target.value;refresh()};
$('start').onclick=()=>{music.unlock();g=draft()||g;tab('fill');show('make')};
$('logo').onclick=()=>{if(location.hash)history.replaceState(null,'',location.pathname);g=draft()||starter();globe.frost(0);show('home');if(!$('strip').children.length)drawStarts()};
$('undo').onclick=()=>{if(undo.length){g=JSON.parse(undo.pop());sel=-1;refresh()}};
$('surprise').onclick=surprise;$('techset').onclick=techSet;
$('wrapit').onclick=()=>{if(!g.msg.trim()){tab('note');$('msg').focus();return say('Write a note first')}track('globe-made');toSend(false)};
$('edit').onclick=()=>show('make');$('fresh').onclick=()=>{g=starter();undo=[];mine=null;tab('fill');show('make')};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('url').value);say('Link copied')}catch{$('url').select();say('Press Ctrl+C or Cmd+C to copy')}};
$('asthem').onclick=async()=>{const was={g,guest,passed:$('edit').hidden};receive(await decode($('url').value.split('#')[1]));mine=was};
$('back').onclick=()=>{if(view==='send')show($('edit').hidden?'add':'make');else if(view==='add')$('cancel').click();else if(mine&&(view==='open'||view==='read')){const m=mine;mine=null;g=m.g;guest=m.guest;globe.frost(0);toSend(m.passed)}else $('logo').click()};
$('restart').onclick=()=>{snap();g=starter();sel=-1;tab('fill');refresh();say('Started over. Undo brings your globe back.')};
$('photo').onclick=$('photo2').onclick=photo;$('tipclose').onclick=()=>$('tipbox').close();
$('sound').onclick=()=>{music.unlock();music.on?music.stop():music.play(g.tune);sound()};
let motion=false;async function listen(){if(motion||!window.DeviceMotionEvent)return;motion=true;try{if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')return}catch{return}let last=0;addEventListener('devicemotion',e=>{const a=e.acceleration;if(!a)return;if(Math.hypot(a.x||0,a.y||0,a.z||0)>13&&Date.now()-last>750){last=Date.now();if(view==='open'&&!$('reveal').disabled)shakeOpen();else globe.shake()}})}
$('shake').onclick=()=>{listen();music.unlock();music.jingle();globe.shake()};$('reveal').onclick=()=>{listen();shakeOpen()};
$('own').onclick=()=>{history.replaceState(null,'',location.pathname);g=draft()||starter();undo=[];tab('fill');show('make')};
$('addmine').onclick=()=>{guest=null;$('gnote').value='';mark();checkPass();show('add')};
$('cancel').onclick=()=>{if(guest)g.items=g.items.filter(o=>o!==guest);guest=null;toRead()};
$('gname').oninput=checkPass;$('pass').onclick=()=>{guest.by=$('gname').value.trim();guest.note=$('gnote').value.trim();track('globe-passed-on');toSend(true)};

const cv=$('c');let drag=null;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const editing=view==='make'||view==='add',i=editing?globe.pick(e.clientX,e.clientY):-1,ok=i>=0&&(view==='make'||g.items[i]===guest);drag={x:e.clientX,y:e.clientY,item:ok?i:-1,moved:false};if(ok){sel=i;refresh()}};
cv.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;if(drag.item>=0){if(!drag.moved&&view==='make')snap();const o=g.items[drag.item],air=up(o),p=air?globe.air(e.clientX,e.clientY,o):globe.ground(e.clientX,e.clientY,drag.item);if(p){o.x=p[0];if(air){o.y=p[1];o.z=p[2]}else o.z=p[1];globe.sync(g,sel)}}else{globe.turn(dx,dy);drag.x=e.clientX;drag.y=e.clientY}drag.moved=true};
cv.onpointerup=cv.onpointercancel=e=>{if(!drag)return;if(!drag.moved&&drag.item<0){sel=-1;refresh();if(view==='open'&&!$('reveal').disabled&&globe.onGlobe(e.clientX,e.clientY)){listen();shakeOpen()}else if(view==='read'){const i=globe.pick(e.clientX,e.clientY),o=g.items[i];if(o&&(o.by||o.note)){globe.sync(g,i);say(o.note?`${o.by||'Someone'}: ${o.note}`:`Added by ${o.by}`)}}}else if(drag.moved&&drag.item>=0)refresh();drag=null};
addEventListener('keydown',e=>{if(sel<0||/INPUT|TEXTAREA/.test(e.target.tagName)||!(view==='make'||view==='add'))return;const d={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key],o=g.items[sel];if(d){e.preventDefault();if(up(o)){const x=o.x+d[0],y=o.y-d[1];if(Math.hypot(x,y,o.z)<=AIR&&y>=-.4){o.x=x;o.y=y;refresh()}return}const x=o.x+d[0],z=o.z+d[1];if(Math.hypot(x,z)<=RMAX){o.x=x;o.z=z;refresh()}}else if(e.key==='Delete'||e.key==='Backspace')tool('del');else if(e.key==='Escape'){sel=-1;refresh()}});
addEventListener('resize',()=>{globe.resize();layout()});
async function route(){const h=location.hash.slice(1);if(!h.startsWith('g-')){show('home');return}try{receive(await decode(h))}catch{show('home');say('That link is incomplete. Ask them to send it again.')}}
addEventListener('hashchange',route);
await route();globe.snap();
document.fonts.load('60px Caprasimo').then(()=>{const p=g.plaque;globe.sync({...g,plaque:''},-1);globe.sync({...g,plaque:p},sel);layout()});
let t0=performance.now();function loop(t){const raw=Math.min(.1,(t-t0)/1000),dt=Math.min(.04,raw);t0=t;if(!document.hidden&&!window.__hold){if(filming)filming.step(raw);else{globe.step(dt);globe.draw()}}requestAnimationFrame(loop)}
globe.step(.016);globe.draw();requestAnimationFrame(loop);
setTimeout(drawStarts,60);
window.__sp={globe,get g(){return g},encode,decode};

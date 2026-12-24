{const M=MAP,G=GIFT,preview=new URLSearchParams(location.search).has('preview'),KEY=preview?'willa-preview':'willa';
const $=s=>document.querySelector(s),sheet=$('#sheet'),body=$('#body'),reveal=$('#reveal'),prize=$('#prize'),map=$('#map'),cv=$('#streets'),g=cv.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,native=(n,v='')=>window.webkit?.messageHandlers?.[n]?.postMessage(v);
// Curly apostrophes on screen; the plain name is kept for Venmo and Maps.
const SPOTS=PLACES;
const WEB=!window.webkit?.messageHandlers?.save; // on the web, Venmo opens through its website link
for(const p of SPOTS){p.plain=p.name;for(const k of ['name','kind','what','tip','note','usually'])if(p[k])p[k]=p[k].replace(/'/g,'’').replace(/</g,'&lt;')}
G.finale=G.finale.replace(/'/g,'’');G.welcome=G.welcome.map(t=>t.replace(/'/g,'’'));
// The web version is a demo for friends: every gift opens, nothing can be claimed, and each visit starts fresh.
const DEMO=!!window.DEMO;
let state={};if(!DEMO)try{state=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
state.opened??={};state.claimed??={};
const save=()=>{if(DEMO)return;const t=JSON.stringify(state);try{localStorage.setItem(KEY,t)}catch{}if(!preview)native('save',t)}; // the iPhone app keeps its own copy
const xy=(lat,lng)=>[(lng-M.W)/(M.E-M.W)*M.w,(M.N-lat)/(M.N-M.S)*M.h],byId=id=>SPOTS.find(p=>p.id===id),found=()=>PLACES.filter(p=>state.claimed[p.id]).length; // a gift counts once it is claimed, not when it is opened

// ---- The map, drawn on a canvas. More streets appear as you zoom in. ----
const layer=a=>a.map(t=>({t,p:new Path2D(t[4])})),land=new Path2D(M.land),parks=new Path2D(M.parks),near=new Path2D(M.near);
const fast=layer(M.fast),prim=layer(M.prim),mid=layer(M.mid),small=layer(M.small);
const areas=[['East Village',40.7250,-73.9850],['West Village',40.7345,-74.0050],['Lower East Side',40.7165,-73.9850],['SoHo',40.7235,-74.0010],['Chinatown',40.7155,-73.9975],['Union Square',40.7365,-73.9885],['Chelsea',40.7465,-74.0014],['Midtown',40.7549,-73.9840],['Tribeca',40.7195,-74.0089],['Financial District',40.7075,-74.0100],['Williamsburg',40.7120,-73.9560],['Greenpoint',40.7295,-73.9525],['Central Park',40.7820,-73.9655],['Upper East Side',40.7740,-73.9560],['Upper West Side',40.7870,-73.9754],['Harlem',40.8116,-73.9465],['Brooklyn Heights',40.6960,-73.9950],['Park Slope',40.6710,-73.9800],['Bushwick',40.6950,-73.9180],['Astoria',40.7640,-73.9230],['Long Island City',40.7450,-73.9480],['Prospect Park',40.6605,-73.9690],['Coney Island',40.5765,-73.9800],['Flushing',40.7650,-73.8300],['Hoboken',40.7440,-74.0324],['Jersey City',40.7178,-74.0500],['Washington Heights',40.8420,-73.9390]].map(([n,a,b])=>[n,...xy(a,b)]);
let grouped=false,W=0,H=0,cam={x:0,y:0,s:1},chosen=null,queued=false,flight=0,before=null;
$('#pins').innerHTML=SPOTS.map(p=>`<button class="pin" data-id="${p.id}"><img src="stickers/${p.id}.png" alt=""><i></i><span>${p.short||p.name}</span>${GIVERS[p.from]?.face?`<img class="who" src="photos/${GIVERS[p.from].face}" alt="">`:''}</button>`).join('')+`<button class="pin" id="beacon"><img src="stickers/bagels.png" alt=""><img src="stickers/mcsorleys.png" alt=""><img src="stickers/cellos.png" alt=""><span>${PLACES.filter(p=>!p.far).length} places</span></button>`;
const pins=SPOTS.map(p=>{const[x,y]=xy(p.lat,p.lng);const el=$(`.pin[data-id=${p.id}]`);if(p.far)el.classList.add('out');return{p,x,y,el,img:el.children[0],dot:el.children[1],name:el.children[2],who:el.children[3],w:0,z:0}}),beacon=$('#beacon');
const core=pins.filter(a=>!a.p.far); // the opening view: her neighborhood
const px0=Math.min(...core.map(a=>a.x)),px1=Math.max(...core.map(a=>a.x)),py0=Math.min(...core.map(a=>a.y)),py1=Math.max(...core.map(a=>a.y));
// The map ends 5 miles past the furthest place, in every direction. A new place farther out widens it by itself.
const EDGE=5*1609*M.h/((M.N-M.S)*111045),X0=Math.min(...pins.map(a=>a.x))-EDGE,X1=Math.max(...pins.map(a=>a.x))+EDGE,Y0=Math.min(...pins.map(a=>a.y))-EDGE,Y1=Math.max(...pins.map(a=>a.y))+EDGE;
const MAX=6,FAR=.2,least=()=>Math.min(Math.max(W/(X1-X0),H/(Y1-Y0)),(W-90)/(X1-X0-2*EDGE),(H-360)/(Y1-Y0-2*EDGE));
// Cutouts are big, so crowded neighbors nudge apart. Zooming in slides them back to their exact spots.
function measure(a){const n=a.name,r=document.createRange();n.style.width='';r.selectNodeContents(n);const w=Math.ceil(r.getBoundingClientRect().width)+2;n.style.width=w+'px';a.h=n.offsetHeight;return w} // the words themselves, once wrapped
const sizeAt=s=>hold(56+64*s,66,150);
function spread(set,s){const z=sizeAt(s),DX=z*1.1,DY=z*.9+24,at=set.map(a=>[a.x*s,a.y*s]);
  for(let n=0;n<80;n++){let hit=false;for(let i=0;i<at.length;i++)for(let j=0;j<i;j++){const u=(at[i][0]-at[j][0])/DX,v=(at[i][1]-at[j][1])/DY,m=(u**4+v**4)**.25||.01;if(m>.995)continue;
    hit=true;const k=(1-m)/m/2,p=(u||.01)*k*DX,q=v*k*DY;at[i][0]+=p;at[i][1]+=q;at[j][0]-=p;at[j][1]-=q}if(!hit)break}
  return at}
// Every place that is off screen waits at that edge with an arrow pointing to it. A few get big cutouts; a crowd gets small ones in rows.
const ARROW='<svg class="way" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M12.5 5l7 7-7 7"/></svg>';
function line(v,lo,hi,gap){gap=Math.min(gap,(hi-lo)/Math.max(1,v.length-1));v=v.map(x=>hold(x,lo,hi));for(let i=1;i<v.length;i++)v[i]=Math.max(v[i],v[i-1]+gap);
  for(let i=v.length-1,m=hi;i>=0;i--,m-=gap)v[i]=Math.min(v[i],i<v.length-1?v[i+1]-gap:m);return v}
function dock(set,top,low){
  const up=set.filter(a=>a.side==='up'),down=set.filter(a=>a.side==='down');let hi=top+20,lo=low+50;
  for(const[list,sign,x1]of[[up,1,W],[down,-1,W-68]]){if(!list.length)continue;
    const n=list.length,snug=n>3,gap=n<3?134:n<4?Math.min(126,(x1-16)/3):84,m=snug?44:n<3?66:58,cols=Math.max(1,snug?Math.floor((x1-2*m)/78+1):n),deep=snug?90:0,y0=sign>0?top+(snug?16:30):low+(snug?14:0);
    // The nearest ones sit closest to the map; in a row they keep their left-to-right order.
    list.sort((a,b)=>sign*(a.ty-b.ty));const rows=Math.ceil(n/cols);
    for(let r=0;r<rows;r++){const row=list.slice(r*cols,r*cols+cols).sort((a,b)=>a.tx-b.tx),xs=line(row.map(a=>a.tx),m,x1-m,gap);row.forEach((a,k)=>{a.sx=xs[k];a.sy=y0+sign*deep*r;a.snug=snug;a.few=n<3})}
    if(sign>0)hi=y0+deep*(rows-1)+(snug?62:78);else lo=y0-deep*(rows-1)-(snug?36:50)}
  for(const side of['left','right']){const list=set.filter(a=>a.side===side).sort((a,b)=>a.ty-b.ty);if(!list.length)continue;
    const snug=list.length>2||set.length>4,y0=hi+(snug?34:46),y1=(side==='right'?Math.min(lo,low-118):lo)-(snug?56:70),per=Math.max(1,Math.floor((y1-y0)/(snug?88:112))+1),cols=Math.ceil(list.length/per),x=snug?42:58;
    for(let c=0;c<cols;c++){const part=list.filter((_,k)=>k%cols===c),ys=line(part.map(a=>a.ty),y0,y1,snug?90:112);part.forEach((a,k)=>{const u=x+c*84;a.sx=side==='left'?u:W-u;a.sy=ys[k];a.snug=snug;a.few=false;a.beside=cols===1})}}
  const under=[up.length>3?hi+16:0,down.length>3?lo-24:H];
  for(const a of set)a.arrow=45*(Math.round(Math.atan2(a.ty-a.sy,a.tx-a.sx)/Math.PI*4)&7)+'deg';
  return under}
const hold=(v,lo,hi)=>lo>hi?(lo+hi)/2:Math.min(hi,Math.max(lo,v));
function clamp(){cam.s=hold(cam.s,least(),MAX);const a=W/2/cam.s,b=H/2/cam.s;cam.x=hold(cam.x,X0+a,X1-a);cam.y=hold(cam.y,Y0+b,Y1-b)}
function paint(){
  queued=false;clamp();const d=Math.min(devicePixelRatio||1,3),s=cam.s,ox=W/2-cam.x*s,oy=H/2-cam.y*s;
  const v=[cam.x-W/2/s,cam.y-H/2/s,cam.x+W/2/s,cam.y+H/2/s],lines=(set,color,w)=>{g.strokeStyle=color;g.lineWidth=w/s;for(const{t,p}of set)if(t[0]<v[2]&&t[2]>v[0]&&t[1]<v[3]&&t[3]>v[1])g.stroke(p)};
  g.setTransform(d,0,0,d,0,0);g.fillStyle='#a8dcf5';g.fillRect(0,0,W,H);g.setTransform(d*s,0,0,d*s,d*ox,d*oy);
  g.lineCap=g.lineJoin='round';g.fillStyle='#ffe2ed';g.fill(land);g.strokeStyle='#6fbfe4';g.lineWidth=1/s;g.stroke(land);
  g.fillStyle='#c3ebaa';g.fill(parks);if(s>.3)g.fill(near);
  if(s>.3)lines(small,'#fff4f8',.8+.95*s);
  if(s>.1)lines(mid,'#fff',.4+1.6*s);
  if(s>.04)lines(prim,'#fff',.45+1.8*s);
  lines(fast,'#ff9dbd',.7+1.8*s);
  if(s>1.15){g.fillStyle='#a8547a';g.strokeStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`500 ${13/s}px system-ui`;g.lineWidth=5/s;
    for(const[n,x,y,r]of M.labels){g.save();g.translate(x,y);g.rotate(r*Math.PI/180);g.strokeText(n,0,0);g.fillText(n,0,0);g.restore()}}
  // Place names appear only where there is room; zooming in shows the rest.
  const bx=(px0+px1)/2*s+ox,by=(py0+py1)/2*s+oy,top=$('header').offsetHeight,low=H-$('nav').offsetHeight-70;
  // Zoomed far out, downtown is one little pile, unless the pile itself is off screen.
  const wide=s<FAR&&!chosen,far=grouped=s<FAR&&(!!chosen||bx>30&&bx<W-30&&by>top+10&&by<low+20),shown=far?pins.filter(a=>a.p.far):pins;
  const big=chosen?Math.min(sizeAt(s),84):sizeAt(s),spots0=spread(shown,s),edge=big*.3;
  for(const[i,a]of shown.entries()){let x=spots0[i][0]+ox,y=spots0[i][1]+oy;
    if(a.p.far&&far&&!chosen&&Math.abs(x-bx)<140&&Math.abs(y-by)<112)y=by+(y<by?-120:112);
    if(far&&!chosen)for(const b of shown.slice(0,i))if(Math.abs(x-b.tx)<104&&Math.abs(y-b.ty)<104)x=b.tx+(x<b.tx?-104:104);
    a.tx=a.sx=x;a.ty=a.sy=y;a.arrow='';a.snug=a.few=a.beside=false;a.side='';if(chosen)continue;
    const[u,v]=wide&&!far&&!a.p.far?[bx,by]:[x,y];
    a.side=v>low?'down':v<top+30?'up':u<edge?'left':u>W-edge?'right':wide&&!far&&!a.p.far?(by>low-40?'down':'up'):''}
  // A place that a crowded row would cover joins that row.
  if(!chosen)for(let n=0;n<4;n++){const[hi,lo]=dock(shown.filter(a=>a.side),top,low),hid=shown.filter(a=>!a.side&&(a.ty<hi||a.ty>lo));if(!hid.length)break;for(const a of hid)a.side=a.ty<hi?'up':'down'}
  // When a place starts or stops waiting, or the row makes room, it glides instead of jumping.
  const now=performance.now(),dt=Math.min(60,now-(paint.t||0));paint.t=now;let gliding=false;
  for(const a of shown){const slot=a.side+a.snug+a.few+(a.side?shown.filter(b=>b.side===a.side).length:'');
    if(a.slot!==undefined&&a.slot!==slot&&!calm&&!chosen&&a.cx!==undefined)a.off=[a.cx-a.sx,a.cy-a.sy];a.slot=slot;
    if(a.off){const k=Math.exp(-dt/85);a.off=a.off.map(v=>v*k);if(chosen||Math.hypot(...a.off)<1)a.off=null;else{a.sx+=a.off[0];a.sy+=a.off[1];gliding=true}}
    a.cx=a.sx;a.cy=a.sy;const look=(a.arrow&&'arrow')+a.snug+a.few;
    if(a.look!==look){a.look=look;a.name.textContent=(a.p.short||a.p.name)+(a.arrow&&' ');if(a.arrow)a.name.insertAdjacentHTML('beforeend',ARROW);a.el.classList.toggle('snug',a.snug);a.el.classList.toggle('few',a.few);a.w=0}}
  for(const a of shown)if(a.arrow)a.name.style.setProperty('--way',a.arrow);
  if(gliding)draw();
  const taken=[];
  const free=(r,a)=>!taken.some(t=>(!a||t[4]!==a)&&t[0]<r[2]&&r[0]<t[2]&&t[1]<r[3]&&r[1]<t[3]);
  map.classList.toggle('far',far);document.body.classList.toggle('isfar',far);
  if(far){beacon.style.transform=`translate(${bx}px,${by}px)`;beacon.at=[bx,by];taken.push([bx-62,by-56,bx+150,by+50],[10,top-8,136,top+66])}
  {
    const order=[...shown].sort((m,n)=>(n.p.id===chosen)-(m.p.id===chosen)||!!n.side-!!m.side);
    // Stickers first, growing as you zoom in. Where two would overlap, one stays a dot until there is room.
    for(const a of order){const size=a.d=a.side?a.snug?62:84:a.p.far?Math.max(big,84):big,x=a.sx,y=a.sy,q=size*.37,r=[x-q,y-q,x+q,y+q];a.z=free(r,a)?size:0;if(a.z)taken.push([...r,a]);
      a.el.classList.toggle('pic',!!a.z);a.el.classList.toggle('on',a.p.id===chosen);a.el.style.transform=`translate(${x}px,${y}px)`;
      a.img.style.transform=`scale(${size/240}) rotate(${a.p.id.length%2?-6:6}deg)`;a.dot.style.transform=a.z?`translate(${size*.36}px,${-size*.34}px)`:'';}
    // The giver's photo sits on the edge of the food, at each place's own spot (peek, in cutout widths from its middle).
    for(const a of order){if(!a.who)continue;a.who.style.visibility=a.z?'':'hidden';if(!a.z)continue;const size=a.d,b=size*(a.snug?.4:.33),[u,v]=(a.p.peek||[.38,-.32]).map(k=>k*size);
      a.who.style.transform=`translate(${u}px,${v}px) scale(${b/96})`;taken.push([a.sx+u-b/2,a.sy+v-b/2,a.sx+u+b/2,a.sy+v+b/2,a]);
      if(u>0&&v<0)a.dot.style.transform=`translate(${-size*.36}px,${-size*.34}px)`}
    for(const a of order){const x=a.sx,y=a.sy,w=a.w||=measure(a),h=a.h/2,o=a.z?a.z/2:12;
      const spots=[[o+2,0],[-o-2-w,0]];if(a.z){const v=a.z*(a.p.id==='cellos'?.36:.44)+h;spots.unshift([-w/2,v],[-w/2-12,v],[-w/2+12,v],[-w/2-24,v],[-w/2+24,v],[4-x+.5,v],[W-5-w-x,v],[-w/2,v+19],[-w/2,v+38])}
      if(a.beside)spots.unshift(a.side==='left'?[o+2,0]:[-o-2-w,0]);
      const under=a.snug&&a.z?[hold(-w/2,3-x,W-3-w-x),a.z*.44+h]:null; // in a crowded row, each name sits right under its picture
      const at=y<$('header').offsetHeight-40&&!chosen?null:!a.beside&&under||spots.find(([u,v])=>{const r=[x+u-3,y+v-h+1,x+u+w+3,y+v+h-1];return Math.abs(u+w/2)<w/2+o+4&&r[0]>=0&&r[2]<=W&&(!a.side||r[3]<=low+72)&&free(r,a)})||under;
      a.box=at?[x+at[0],y+at[1]-h,x+at[0]+w,y+at[1]+h]:null;a.el.classList.toggle('hush',!at);if(at){a.name.style.transform=`translate(${at[0]}px,${at[1]-h}px)`;taken.push([...a.box,a])}}}
  // Neighborhood names
  if(s<1.5){g.setTransform(d,0,0,d,0,0);g.textAlign='center';g.textBaseline='middle';g.font='800 14px ui-rounded,"Arial Rounded MT Bold",system-ui';g.fillStyle='#8f3f66';g.strokeStyle='#fff';g.lineWidth=4;
    for(const[n,mx,my]of areas){const x=mx*s+ox,y=my*s+oy,w=g.measureText(n).width/2+4,r=[x-w,y-11,x+w,y+11];if(x<-w||y<top-30||x>W+w||y>H||!free(r))continue;taken.push(r);g.strokeText(n,x,y);g.fillText(n,x,y)}}
}
const draw=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
function fit(){W=map.clientWidth;H=map.clientHeight;const d=Math.min(devicePixelRatio||1,3);cv.width=W*d;cv.height=H*d;for(const a of pins)a.w=0;draw()}
function fly(x,y,s,ms=1100){
  const id=++flight,a={...cam},t0=performance.now();s=hold(s,least(),MAX);if(calm||!ms){cam={x,y,s};return draw()}
  const step=t=>{if(id!==flight)return;const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=k<.5?4*k**3:1-((-2*k+2)**3)/2,z=a.s*(s/a.s)**e;
    const m=Math.abs(s/a.s-1)>.05?(1/a.s-1/z)/(1/a.s-1/s):e;cam={x:a.x+(x-a.x)*m,y:a.y+(y-a.y)*m,s:z};draw();if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
// The opening view: as close as it can get with every nearby cutout, photo and name on screen.
const recenter=ms=>{const top=$('header').offsetHeight+(pins.some(a=>a.p.far&&a.y<py0)?78:0),low=$('nav').offsetHeight+150;let s=1.4,b;
  for(;;s*=.98){const at=spread(core,s),z=sizeAt(s),xs=at.map(q=>q[0]),ys=at.map(q=>q[1]);b=[Math.min(...xs)-z*.6,Math.min(...ys)-z*.55,Math.max(...xs)+z*.6,Math.max(...ys)+z*.44+24];if(s<FAR*1.1||b[2]-b[0]<W-8&&b[3]-b[1]<H-top-low)break}
  // Then step back a touch, if that is what it takes to show every name.
  const was=cam,aim=s=>{const at=spread(core,s),z=sizeAt(s),ys=at.map(q=>q[1]),xs=at.map(q=>q[0]);return{x:(Math.min(...xs)+Math.max(...xs))/2/s,y:((Math.min(...ys)-z*.55+Math.max(...ys)+z*.44+24)/2-(top-low)/2)/s,s}};
  let goal=aim(s);if(!chosen){for(let k=s,i=0;i<24&&k>FAR*1.1;i++,k*=.98){cam=aim(k);paint();if(core.every(a=>a.box)){goal=aim(k);break}}cam=was;paint()}
  fly(goal.x,goal.y,goal.s,ms)};
const city=ms=>fly((X0+X1)/2,(Y0+Y1)/2,least(),ms);
const flyTo=p=>{const[x,y]=xy(p.lat,p.lng),s=2.4;fly(x,y+(H/2-H*.115)/s,s)};
const touches=new Map;let moved=0,vel=[0,0],stamp=0,last=[0,0,0];
map.addEventListener('pointerdown',e=>{flight++;if(!touches.size)moved=0;vel=[0,0];touches.set(e.pointerId,[e.clientX,e.clientY]);map.setPointerCapture(e.pointerId)});
map.addEventListener('pointermove',e=>{const o=touches.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY],dx=n[0]-o[0],dy=n[1]-o[1];
  if(touches.size===1){cam.x-=dx/cam.s;cam.y-=dy/cam.s;const t=e.timeStamp,q=Math.max(1,t-stamp);vel=q>80?[0,0]:[vel[0]*.6+dx/q*.4,vel[1]*.6+dy/q*.4];stamp=t}
  else{const q=[...touches].find(([i])=>i!==e.pointerId)[1];cam.x-=dx/2/cam.s;cam.y-=dy/2/cam.s;zoom((n[0]+q[0])/2,(n[1]+q[1])/2,Math.hypot(n[0]-q[0],n[1]-q[1])/(Math.hypot(o[0]-q[0],o[1]-q[1])||1));vel=[0,0]}
  moved+=Math.hypot(dx,dy);touches.set(e.pointerId,n);draw()});
const lift=e=>{const one=touches.size===1&&touches.has(e.pointerId);touches.delete(e.pointerId);if(!one||e.type!=='pointerup')return;
  if(moved<9)return tap(e.clientX,e.clientY,e.timeStamp);if(!calm&&e.timeStamp-stamp<60)glide()};
function glide(){const id=++flight;let t0=performance.now();const step=t=>{if(id!==flight)return;const q=Math.min(40,Math.max(0,t-t0));t0=t;cam.x-=vel[0]*q/cam.s;cam.y-=vel[1]*q/cam.s;const f=.996**q;vel=[vel[0]*f,vel[1]*f];draw();if(Math.hypot(...vel)>.02)requestAnimationFrame(step)};requestAnimationFrame(step)}
map.addEventListener('pointerup',lift);map.addEventListener('pointercancel',lift);
map.addEventListener('wheel',e=>{e.preventDefault();flight++;zoom(e.clientX,e.clientY,Math.exp(-e.deltaY*.003));draw()},{passive:false});
function zoom(px,py,k){const s=hold(cam.s*k,least(),MAX),mx=cam.x+(px-W/2)/cam.s,my=cam.y+(py-H/2)/cam.s;cam={x:mx-(px-W/2)/s,y:my-(py-H/2)/s,s}}
function zoomTo(px,py,k){const s=hold(cam.s*k,least(),MAX),mx=cam.x+(px-W/2)/cam.s,my=cam.y+(py-H/2)/cam.s;fly(mx-(px-W/2)/s,my-(py-H/2)/s,s,380)}
function tap(x,y,t){
  const live=grouped?pins.filter(a=>a.p.far):pins,box=live.find(a=>a.box&&x>a.box[0]&&x<a.box[2]&&y>a.box[1]-8&&y<a.box[3]+8);if(box)return openPlace(box.p);
  const close=live.map(a=>[Math.hypot(a.sx-x,a.sy-y),a]).filter(q=>q[0]<Math.max(28,q[1].z*.6)).sort((a,b)=>a[0]-b[0]);
  if(close.length>1&&close[1][0]<22&&cam.s<1.6)return zoomTo(x,y,2.4); // too close together to tell apart: zoom in
  if(close.length)return openPlace(close[0][1].p);
  if(grouped&&x>beacon.at[0]-62&&x<beacon.at[0]+150&&Math.abs(y-beacon.at[1])<58)return recenter(1300);
  if(t-last[2]<330&&Math.hypot(x-last[0],y-last[1])<40){last=[0,0,0];return zoomTo(x,y,2.2)}last=[x,y,t]}
$('#pins').addEventListener('click',e=>{const b=e.target.closest('.pin');if(!b||e.detail!==0)return;b===beacon?recenter(1300):openPlace(byId(b.dataset.id))}); // keyboard and VoiceOver
$('#in').onclick=()=>zoomTo(W/2,H/2,2);$('#out').onclick=()=>zoomTo(W/2,H/2,.5);

function refresh(){
  for(const a of pins){const d=!!state.claimed[a.p.id];a.el.classList.toggle('done',d);a.el.setAttribute('aria-label',a.p.name+(d?', claimed':''))}
  const n=found(),w=PLACES.filter(p=>state.opened[p.id]&&!state.claimed[p.id]).length;$('#count').textContent=DEMO?`Preview. ${w} of ${PLACES.length} gifts opened`:(preview?'Preview. ':'')+`${n} of ${PLACES.length} treasures claimed`+(w?`, ${w} waiting`:'');$('#bar').innerHTML=bar();fill()}
const bar=()=>PLACES.map((_,i)=>`<i${i<(DEMO?Object.keys(state.opened).length:found())?' class="on"':''}></i>`).join('');

// ---- A place ----
const sticker=(p,c='')=>`<img class="stick ${c}" src="stickers/${p.id}.png" alt="">`;
const outside=(url,text,c='')=>`<a class="${c}" href="${url}" target="_blank" rel="noopener">${text}</a>`;
function show(html,color,tall){body.innerHTML=html;sheet.style.setProperty('--c',color);sheet.classList.toggle('tall',!!tall);if(!sheet.open)sheet.showModal();sheet.scrollTop=0;const h=$('#sheetTitle');h.tabIndex=-1;h.focus({preventScroll:true})}
const backBtn='<button class="back" id="back">List</button>';
function hours(p){
  if(!p.hours)return `<p class="hours one"><b>Hours</b> ${p.usually}</p>`;
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],t=days.indexOf(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short'}).format());
  return `<details class="hours"><summary><b>Today</b> <span>${p.hours[t]}</span></summary><dl>${days.map((d,i)=>`<div${i===t?' class="now"':''}><dt>${d}</dt><dd>${p.hours[i]}</dd></div>`).join('')}</dl></details>`}
const maps=p=>`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${p.plain}, ${p.address}, ${p.city||'New York, NY'}`)}`;
const where=(url,title,line,last='')=>`<a class="where${last}" href="${url}" target="_blank" rel="noopener"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10.6l7.4 3 3 7.4z"/></svg></i><span><b>${title}</b>${line}<small>Opens in Google Maps</small></span><em>Go</em></a>`;
function openPlace(p){
  if(tab==='map'){before||={...cam};chosen=p.id;document.body.classList.add('close');flyTo(p)}
  const done=state.opened[p.id],lock=!done&&locked(p),shots=PHOTOS[p.id]||[];
  show(`${tab==='list'?backBtn:''}<div class="hero">${sticker(p,'big')}</div><p class="kind">${p.kind}</p><h2 id="sheetTitle">${p.name}</h2><p>${p.what}</p>${p.tip?`<p class="tip">${p.tip}</p>`:''}
  <div class="reel${shots.length>1?'':' solo'}" tabindex="0" aria-label="Photos">${shots.map((s,i)=>`<figure${s.side?' class="side"':''}><img src="photos/${s.f||s}" alt="${p.name}, photo ${i+1} of ${shots.length}">${s.say?`<figcaption>${s.say}</figcaption>`:''}</figure>`).join('')}</div>
  ${shots.length>1?`<div class="dots">${shots.map(()=>'<i></i>').join('')}</div>`:''}
  ${hours(p)}${where(maps(p),'Get directions',p.address+(p.city?', Brooklyn':''))}
  ${tab==='list'?'<button class="text mid" id="onmap">Show it on the map</button>':''}
  <div class="foot">${face(p,'face')}<div>A gift from<b>${giver(p).name}</b></div><button id="here"${lock?' class="lock"':''}>${done?'See it':lock?'Locked':'Open'}</button></div>`,p.color);
  const reel=$('.reel'),say=()=>{const i=Math.min(shots.length-1,Math.round(reel.scrollLeft/Math.max(1,reel.children[0].offsetWidth+10)))||0;
    [...body.querySelectorAll('.dots i')].forEach((d,k)=>d.classList.toggle('on',k===i))};
  reel.onscroll=say;say();
  if($('#back'))$('#back').onclick=()=>sheet.close();
  if($('#onmap'))$('#onmap').onclick=()=>{go('map');sheet.close();const[x,y]=xy(p.lat,p.lng);fly(x,y,2.6)};
  $('#here').onclick=()=>{native('buzz');done?showTreasure(p):lock?showWaiting(p):unlock(p)}}

// Three opened gifts can wait at once. Claiming one makes room for the next.
const giver=p=>GIVERS[p.from]||GIVERS.conrad,payer=p=>giver(p).venmo?giver(p):GIVERS.conrad;
const onVenmo=p=>p.amount>0&&!p.cash; // cash gifts are handed over in person
const face=(p,c)=>giver(p).photo?`<img class="${c}" src="photos/${c&&giver(p).face||giver(p).photo}" alt="">`:'';
const waiting=()=>PLACES.filter(p=>onVenmo(p)&&state.opened[p.id]&&!state.claimed[p.id]);
const locked=p=>!DEMO&&onVenmo(p)&&waiting().length>=G.atOnce;
const card=(p,s)=>`<button class="card" data-id="${p.id}" style="--c:${p.color}">${sticker(p)}<b>${p.name}</b><small>${s}</small><span class="by">${face(p,'mini')}From ${giver(p).name}</span></button>`;
function showWaiting(p){
  show(`<h2 id="sheetTitle">Claim one first!</h2><p>You have ${waiting().length} gifts waiting. Claim one on Venmo and you can open ${p.name}.</p><div class="grid">${waiting().map(q=>card(q,`$${q.amount} waiting`)).join('')}</div><button class="text mid" id="never">Back to ${p.name}</button>`,p.color);
  for(const c of body.querySelectorAll('.card'))c.onclick=()=>showTreasure(byId(c.dataset.id));$('#never').onclick=()=>openPlace(p)}

// ---- The reveal ----
function unlock(p){state.opened[p.id]=Date.now();save();refresh();native('buzz','big');showTreasure(p,true)}
const requestText=p=>`Willa World: ${p.plain}`;
function links(p){const q=`txn=charge&amount=${p.amount}&note=${encodeURIComponent(requestText(p))}`,u=encodeURIComponent(payer(p).venmo);return{app:`venmo://paycharge?${q}&recipients=${u}`,web:`https://venmo.com/${u}?${q}`}}
function present(html,color,fresh,rain){
  prize.innerHTML=html;reveal.style.setProperty('--c',color);reveal.classList.remove('new');void reveal.offsetWidth;reveal.classList.toggle('new',!!fresh);
  if(!reveal.open)reveal.showModal();if(sheet.open)sheet.close();reveal.scrollTop=0;const h=$('#revealTitle');h.tabIndex=-1;h.focus({preventScroll:true});if(fresh&&!calm)party(rain)}
function showTreasure(p,fresh){
  const u=DEMO?{}:links(p),all=()=>found()===PLACES.length,who=giver(p).name,pays=payer(p).name;
  const claimText=()=>state.claimed[p.id]?'Claimed! Open Venmo again':`Claim $${p.amount} on Venmo`;
  present(`${giver(p).photo?`<div class="duo">${face(p,'')}${sticker(p)}</div>`:sticker(p,'big')}<p class="from">A gift from <b>${who}</b></p><h2 id="revealTitle">${p.name}</h2>${p.amount?`<div class="sum">$${p.amount}</div>`:''}${p.note?`<p class="say ${p.amount?'':'long'}">${p.note}</p>`:''}
  ${DEMO?`<button class="btn" id="demo" disabled>${p.cash?`I got my $${p.amount} cash`:`Claim $${p.amount} on Venmo`}</button><p class="hint">${p.cash?`Just a preview. ${who} will hand ${G.to} this one in cash.`:`Just a preview. In ${G.to}’s app, this button asks ${pays} for the $${p.amount} on Venmo.`}</p>`:''}
  ${p.cash&&!DEMO?`<p class="hint cash">This one is cash. ${who} will hand it to you.</p><button class="btn" id="cash">${state.claimed[p.id]?'Claimed!':`I got my $${p.amount} cash`}</button>`:''}
  ${onVenmo(p)&&!DEMO?`<a class="btn" id="claim" href="${WEB?u.web:u.app}"${WEB?' target="_blank" rel="noopener"':''}>${claimText()}</a><p class="hint">Tap Request in Venmo and ${pays} will send it.</p><details><summary>Venmo didn’t open?</summary><div><a class="text" id="web" href="${u.web}" target="_blank" rel="noopener">Use the website</a><button class="text" id="copy">Copy the request</button></div><p class="msg" id="note" role="status"></p></details>`:''}
  <button class="text mid" id="about">About this place</button>
  <button class="btn" id="fin"${all()?'':' hidden'}>Open the last note</button>`,p.color,fresh,[p.id]);
  const mark=()=>{if(!state.claimed[p.id]){state.claimed[p.id]=Date.now();save();refresh()}$('#fin').hidden=!all()};
  if(p.cash&&!DEMO)$('#cash').onclick=()=>{if(state.claimed[p.id])return;mark();native('buzz','big');$('#cash').textContent='Claimed!';if(!calm)party([p.id])};
  if(onVenmo(p)&&!DEMO){
    const claim=()=>{mark();setTimeout(()=>{const c=$('#claim');if(c)c.textContent=claimText()},400)};
    // The iPhone app calls this when Venmo isn't installed, so the gift stays unclaimed.
    window.venmoFailed=()=>{delete state.claimed[p.id];save();refresh();if($('#fin'))$('#fin').hidden=!all();setTimeout(()=>{const c=$('#claim');if(c)c.textContent=claimText()},450);$('#prize details')?.setAttribute('open','')};
    $('#claim').onclick=claim;$('#web').onclick=claim;
    $('#copy').onclick=async()=>{claim();const t=`Request $${p.amount} from @${payer(p).venmo} for "${requestText(p)}"`;try{await navigator.clipboard.writeText(t);$('#note').textContent='Copied.'}catch{$('#note').textContent=t}};}
  if(p.amount&&fresh&&!calm){const el=$('.sum'),t0=performance.now()+500,run=t=>{const k=Math.min(1,Math.max(0,(t-t0)/900));el.textContent='$'+Math.round(p.amount*(1-(1-k)**3));if(k<1&&el.isConnected)requestAnimationFrame(run)};requestAnimationFrame(run)}
  $('#about').onclick=()=>{openPlace(p);reveal.close()};
  $('#fin').onclick=()=>present(`<h2 id="revealTitle" class="huge">You did it, ${G.to}!</h2><p class="say long">${G.finale}\n\nLove, ${G.from}</p>`,'#ffc2dc',true,PLACES.map(q=>q.id))}
// Confetti made of the treat itself.
function party(ids,box=reveal){
  const c=box.querySelector('canvas'),k=c.getContext('2d'),w=c.width=innerWidth*2,h=c.height=innerHeight*2,t0=performance.now(),tint=['#ff4a2f','#ffd23f','#ff8fb8','#5cc3f0','#7bc96f'];
  const pics=ids.map(i=>{const m=new Image;m.src=`stickers/${i}.png`;return m});
  const bits=Array.from({length:110},(_,n)=>{const a=Math.random()*Math.PI*2,v=500+Math.random()*2100;return{x:Math.cos(a)*v,y:Math.sin(a)*v-1000,s:n<26?90+Math.random()*90:14+Math.random()*20,m:n<26?pics[n%pics.length]:null,r:Math.random()*6,q:(Math.random()-.5)*7,c:tint[n%5]}});
  const run=t=>{const s=Math.max(0,(t-t0)/1000);k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,w,h);if(s>3.2||!box.open)return;const e=(1-Math.exp(-2.2*s))/2.2;
    for(const b of bits){k.setTransform(1,0,0,1,w/2+b.x*e,h*.7+b.y*e+620*s*s);k.rotate(b.r+b.q*s);k.globalAlpha=Math.min(1,Math.max(0,(3.2-s)/.8));
      if(b.m){if(b.m.complete&&b.m.width){const z=b.s/Math.max(b.m.width,b.m.height);k.drawImage(b.m,-b.m.width*z/2,-b.m.height*z/2,b.m.width*z,b.m.height*z)}}else{k.fillStyle=b.c;k.beginPath();k.arc(0,0,b.s/2,0,7);k.fill()}}
    requestAnimationFrame(run)};requestAnimationFrame(run)}

// ---- The two tabs: the map and the list ----
let tab='map';
const list=$('#list');
function fill(){
  list.innerHTML=`<div class="grid">${PLACES.map(p=>card(p,!state.opened[p.id]?p.kind:state.claimed[p.id]?'Claimed':`$${p.amount} ${p.cash?'in cash':DEMO?'gift':'waiting'}`)).join('')}</div>
  <button class="text mid" id="again">Play the welcome again</button><details class="fine"><summary>Map credits</summary><p>Map data ${outside('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')}. Outlines from NYC Open Data and the US Census.</p></details>`;
  $('#again').onclick=()=>hello();for(const c of list.querySelectorAll('.card'))c.onclick=()=>openPlace(byId(c.dataset.id))}
function go(t){tab=t;list.inert=t!=='list';map.inert=t!=='map';document.body.classList.toggle('listing',t==='list');for(const b of $('nav').children)b.setAttribute('aria-pressed',b.dataset.tab===t)}
for(const b of $('nav').children)b.onclick=()=>{if(b.dataset.tab===tab)list.scrollTo({top:0,behavior:calm?'auto':'smooth'});else{native('buzz');go(b.dataset.tab)}};
// The onboarding: five quick screens, each with its own quiet trick. Willa stays put and points at the words.
// hello(true) is the short hello on every later opening: "Welcome to Willa World", three of the places
// (named in extras below) pop up from behind her crown, and the map opens up.
function hello(quick=false){
  const d=$('#hi'),cast=$('#cast'),words=$('#hiWords'),btn=$('#hiGo'),air=$('#snow'),wait=ms=>new Promise(r=>setTimeout(r,calm?0:ms)),lines=quick?['Welcome to Willa World']:G.welcome;
  const extras=quick?['bagels','serendipity','mcsorleys']:['apple','statue','taxi','coffee','pigeon'],givers=[...new Set(PLACES.map(p=>p.from))].map(k=>GIVERS[k]).filter(v=>v.face);
  cast.innerHTML=extras.map(s=>`<figure class="extra"><img src="stickers/${s}.png" alt=""></figure>`).join('')+(quick?'':PLACES.map(p=>`<figure class="food"><img src="stickers/${p.id}.png" alt=""></figure>`).join('')+givers.map(v=>`<figure class="pal"><img src="photos/${v.face}" alt=""><figcaption>${v.name}</figcaption></figure>`).join(''));
  $('#hiDots').innerHTML=quick?'':lines.map(()=>'<i></i>').join('');
  const E=[...cast.querySelectorAll('.extra')],F=[...cast.querySelectorAll('.food')],P=[...cast.querySelectorAll('.pal')],all=[...E,...F,...P];
  const w=Math.min(innerWidth,620),off=(innerWidth-w)/2,h=innerHeight,set=(el,x,y,size,r)=>{el.at=[x,y,size,r];el.style.opacity=size?1:0;el.style.transform=`translate(${x+off-100}px,${y-100}px) rotate(${r}deg) scale(${Math.max(size,1)/200})`};
  const put=(el,x,y,size,r=0,late=0)=>{el.style.transition=el.style.zIndex='';el.style.transitionDelay=calm?'0s':late+'ms';set(el,x,y,size,r)};
  const start=(el,x,y,size,r=0)=>{if(calm)return;el.style.transition='none';set(el,x,y,size,r);void el.offsetWidth}; // where it enters from
  // Fill a box with rows of cutouts, as big as they fit, a little uneven on purpose. Any number of places or people works.
  const fill=(list,x0,y0,x1,y1,max,tilt=9,from,snug=1.06)=>{const n=list.length;let best=[0,1];for(let r=1;r<=n;r++){const c=Math.min((x1-x0)/Math.ceil(n/r),(y1-y0)/r);if(c>best[0])best=[c,r]}
    const r=best[1],per=Math.ceil(n/r),ch=Math.min((y1-y0)/r,max*1.15),top=(y0+y1-ch*r)/2,size=Math.min(max,best[0]*snug); // snug under 1 leaves room for name tags
    list.forEach((el,i)=>{const row=Math.floor(i/per),inRow=Math.min(per,n-row*per),cw=Math.min((x1-x0)/inRow,size*1.35),x=(x0+x1)/2+(i%per-(inRow-1)/2)*cw,y=top+ch*(row+.5)+(i%2?1:-1)*size*.05;
      if(from)start(el,...from(x,y,size,i,row));put(el,x,y,size,(i%2?1:-1)*tilt,i*110)})};
  const hide=(list,x=w/2,y=h*.8)=>list.forEach(el=>put(el,x,y,0));
  const float=(kind,n)=>air.innerHTML=calm?'':Array.from({length:n},(_,i)=>`<i class="${kind}" style="left:${(i*37+5)%100}%;--z:${kind==='heart'?16+i*7%16:5+i*7%9}px;animation-duration:${7+i*5%6}s;animation-delay:${kind==='heart'?(i*.55).toFixed(1):-(i*13%12)}s">${kind==='heart'?'<svg viewBox="0 0 24 24"><path d="M12 21S3 14.6 3 8.6A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 9 1.9C21 14.6 12 21 12 21z"/></svg>':''}</i>`).join('');
  // Everything circles Willa like little moons: behind her crown, then past the front of her sweater.
  const orbit=(list,cy,ry,size)=>{const from=list.map(el=>el.at),t0=performance.now(),rx=w/2-size*.42;
    const step=t=>{if(at!==2||!d.open)return;const k=Math.min(1,(t-t0)/1500),e=k*k*(3-2*k);
      list.forEach((el,i)=>{const a=(i/list.length)*Math.PI*2+(t-t0)/5200,near=(1+Math.sin(a))/2,g=[w/2+Math.cos(a)*rx,cy+Math.sin(a)*ry,size*(.68+.32*near),0];
        el.style.transition='none';el.style.zIndex=near>.5?4:2;const f=from[i];set(el,...g.map((v,q)=>f[q]+(v-f[q])*e))});requestAnimationFrame(step)};requestAnimationFrame(step)};
  let at=-1,ready=0;
  const say=n=>{const gap=quick?90:[260,45,200,60,60][n],first=quick?250:n?120:450,spans=lines[n].split(' ').map((t,i)=>`<span${/^Will|^World/.test(t)?' class="wow"':''} style="animation-delay:${calm?0:first+i*gap}ms">${t}</span>`).join(' ');
    words.setAttribute('aria-label',lines[n]);words.innerHTML=`<div aria-hidden="true">${spans}</div><div aria-hidden="true">${spans}</div>`;words.focus({preventScroll:true})};
  const show=async n=>{at=n;ready=performance.now()+(calm?0:n?650:2600);d.dataset.at=n;btn.textContent=n===lines.length-1?'Let’s go!':'Next';[...$('#hiDots').children].forEach((x,i)=>x.classList.toggle('on',i<=n));say(n);
    const y0=words.offsetTop+words.offsetHeight+14,s=$('#star').offsetWidth,rise=h-(btn.offsetTop+btn.offsetHeight/2),k=[1,.6,1,.6,.72][n],up=n?rise:0,y1=h-up-k*s*1.02;
    d.style.setProperty('--k',k);d.style.setProperty('--y',-up+'px');
    const side=(list,size)=>{const half=Math.ceil(list.length/2);list.forEach((el,i)=>{const L=i<half,j=L?i:i-half,m=L?half:list.length-half,a=y1+30,b=btn.offsetTop-size*.55;put(el,L?size*.55+2:w-size*.55-2,m>1?a+(b-a)*j/(m-1):(a+b)/2,size,L?-8:8,60*i)})};
    if(n===0){float('flake',26);await wait(500);fill(E,6,y0,w-6,y1-4,104,9,(x,y,z,i)=>[x+(i%2?40:-40),-90,z,i%2?-30:30])}
    if(n===1){float('',0);hide(P);side(E.slice(1,3),82);hide([E[0],E[3],E[4]]);fill(F,4,y0,w-4,y1,138,9,(x,y,z,i,row)=>[row%2?w+off+90:-off-90,y,z,row%2?400:-400])}
    if(n===2){hide(P);const ring=[F[0],E[1],F[1],E[2],...F.slice(2),E[0],E[3],E[4]];if(calm)fill(ring,8,y0,w-8,y1,96);else orbit(ring,(y1+btn.offsetTop)/2+6,Math.min(118,(btn.offsetTop-y1)/2-22),84)}
    if(n===3){hide(E);side(F,Math.min(74,(btn.offsetTop-y1)/Math.ceil(F.length/2)*1.1));fill(P,10,y0,w-10,y1-6,166,4,(x,y,z)=>[w/2+(x-w/2)*.35,y1+150,z*.6,0],.84)}
    if(n===4){float('heart',14);hide(E.slice(1));const mid=y0+(y1-y0)*.56;fill([P[0],E[0],...P.slice(1)],22,y0,w-22,mid,118,5,0,.86);fill(F,12,mid,w-12,y1,82)}
    if(n)native('buzz')};
  const enter=()=>{if(d.classList.contains('out'))return;d.classList.add('out');setTimeout(()=>$('#peek').classList.add('up'),calm?0:1500);go('map');city(0);recenter(quick?1700:2400);setTimeout(()=>d.close(),calm?0:quick?800:500)};
  $('#peek').classList.remove('up');hide(all);air.innerHTML='';d.className=quick?'quick':'';d.dataset.at=0;d.style.setProperty('--k',quick?.92:1);d.style.setProperty('--y','0px');if(quick)say(0);if(!d.open)d.showModal();
  (async()=>{
    // Start only once she is really on screen.
    await Promise.race([d.querySelector('#star img').decode().catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    if(quick){d.classList.add('in');const s=$('#star').offsetWidth,z=Math.min(92,w*.22),top=words.offsetTop+words.offsetHeight,y=Math.max(top+z*.62,h-s*1.06);
      const three=[[E[0],.2,z*.42,-10],[E[1],.5,0,4],[E[2],.8,z*.42,8]];for(const[el]of three)start(el,w/2,h*.78,0,0);
      await wait(750);three.forEach(([el,x,dy,r],i)=>put(el,w*x,y+dy,z,r,i*170));native('buzz');return void setTimeout(enter,calm?1200:1750)}
    await wait(500);d.classList.add('in');show(0);await wait(1650);d.classList.add('drop');await wait(520);native('buzz','big');await wait(300);d.classList.add('ready')})();
  // Tap the button, or anywhere, to move on.
  d.onclick=()=>{if(quick)return enter();if(performance.now()<ready)return;if(at<lines.length-1)return void show(at+1);native('buzz');enter()};
  d.onclose=()=>{at=-1;state.merry=true;save()}}
// The little Willa in the title is the same cutout and crown as in the welcome.
{const c=$('#crown').cloneNode(true),m=$('#star img').cloneNode();c.removeAttribute('id');m.alt='';$('#peek i').append(m,c)}
const back=()=>{
  if(sheet.open||reveal.open||!chosen)return;chosen=null;document.body.classList.remove('close');fly(before.x,before.y,before.s,900);before=null};
sheet.addEventListener('close',back);reveal.addEventListener('close',back);
for(const d of [sheet,reveal])d.querySelector('.x').onclick=()=>d.close();
sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
new ResizeObserver(fit).observe(map);new ResizeObserver(draw).observe($('header'),{box:'border-box'});fit();refresh();go('map');
city(0);hello(!!state.merry);document.body.classList.add('go'); // the full story once, then a short hello on every opening
}

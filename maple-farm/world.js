'use strict';
const byId=id=>document.getElementById(id);
const world=byId('world'),ctx=world.getContext('2d',{alpha:false}),panel=byId('panel');
const art={},icons={};
const items=['watering','seeds','shovel','basket','bag','book','coin','star','carrot','tomato','corn','pumpkin','apple','strawberry','egg','milk'];
const props=['market','scare','well',...crops,'sprout'];

function sheetIcon(name,img,rect){
 const [x,y,w,h]=rect,side=Math.max(w,h);
 const tile=document.createElement('canvas');tile.width=tile.height=side;
 tile.getContext('2d').drawImage(img,x,y,w,h,Math.floor((side-w)/2),Math.floor((side-h)/2),w,h);
 icons[name]=tile;
}
function loadArt(){
 return Promise.all(['farm','items','props','friends'].map(k=>new Promise((resolve,reject)=>{
  const img=art[k]=new Image();img.onload=resolve;img.onerror=()=>reject(k);img.src='art/'+k+'.webp';
 }))).then(()=>{
  // The atlas uses custom source rectangles so the transparent padding matches each item.
  const rects=[[20,42,289,262],[345,40,255,262],[649,36,272,278],[939,31,297,282],
  [13,332,300,282],[336,345,270,285],[647,349,266,259],[953,344,275,262],
  [23,638,289,292],[335,652,273,261],[635,637,278,293],[935,644,295,280],
  [35,952,259,276],[346,956,241,274],[665,963,225,262],[988,950,198,291]];
  items.forEach((v,i)=>sheetIcon(v,art.items,rects[i]));
  props.forEach((v,i)=>sheetIcon('prop-'+v,art.props,[i%3*418,Math.floor(i/3)*418,418,418]));
  for(let name of ['well','market','scare','sprout'])icons[name]=icons['prop-'+name];
  ['mia','ben','sunflowers','bird'].forEach((v,i)=>sheetIcon(v,art.friends,[i%2*627,Math.floor(i/2)*627,627,627]));
  sheetIcon('tree',art.farm,[40,367,243,235]);
  sheetIcon('postbox',art.farm,[510,292,66,95]);
  sheetIcon('bridge',art.farm,[1353,443,238,140]);
  for(let type of ['cow','cat','hen','farmer']){
   let c=document.createElement('canvas');c.width=c.height=138;
   if(type==='cow')actor(c.getContext('2d'),type,69,123,88,'right',0,true);
   else actor(c.getContext('2d'),type,69,123,111,'down',0,false);
   icons[type]=c;
  }
  for(const name of ['sun','rain','flower','honey','heart','house']){
    const c=document.createElement('canvas');c.width=c.height=32;
    const g=c.getContext('2d');
    const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
    function ball(x,y,r,col){for(let n=-r;n<=r;n++){let dx=Math.round(Math.sqrt(r*r-n*n));box(x-dx,y+n,dx*2+1,1,col)}}
    const o='#6d3217',y='#ffb612',w='#fff9de';
    if(name==='sun'){
     for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.round(13*Math.cos(a))+16,z=Math.round(13*Math.sin(a))+16;
     box(x-2,z-2,4,4,o);box(x-1,z-1,2,2,y)}
     ball(15.5,15,10,o);ball(15.5,15,8,'#f6890b');ball(15.5,14,7,y);ball(14.5,13,6,'#ffe04c');box(11,10,5,2,w);box(10,12,2,2,w)
    }else if(name==='rain'){
     for(let n=0;n<2;n++){const col=n?'#aedff6':'#543d4b';ball(8,14,6-n*2,col);ball(15,10,9-n*2,col);ball(23,14,6-n*2,col);box(8,13,16,8-n*2,col)}
     for(let x=6;x<28;x+=7){box(x,23,3,5,'#185d9b');box(x-1,26,3,4,'#509ed1')}
    }else if(name==='flower'){
     box(14,15,3,17,'#485c17');ball(20,25,4,'#748e20');
     for(let n=0;n<2;n++)for(const [x,z] of [[15,6],[9,11],[21,11],[11,17],[19,17]])ball(x,z,6-n*2,n?'#ff8ea0':o);
     ball(15,12,5,o);ball(15,12,3,y)
    }else if(name==='honey'){
     box(5,9,22,19,o);box(7,11,18,15,'#fa9716');box(8,15,16,8,w);box(7,3,18,7,o);box(9,5,14,3,y);ball(16,19,3,'#e3890f')
    }else if(name==='house'){box(5,13,22,17,o);box(7,14,18,14,'#ffd582');box(13,20,6,9,o);for(let n=0;n<13;n++)box(15-n,n+1,n*2+2,2,'#b13220')}
    else{ball(10,10,8,'#a72130');ball(21,10,8,'#a72130');for(let n=0;n<13;n++)box(2+n,n+15,27-2*n,2,'#a72130')}
    icons[name]=c;
  }
  portrait(byId('face').getContext('2d'),0,0,100);
 });
}
const icon=(name,cls='')=>'<canvas aria-hidden="true" class="icon '+cls+'" data-icon="'+name+'"></canvas>';
function paintIcons(parent){
 parent.querySelectorAll('canvas[data-icon]').forEach(c=>{
  const image=icons[c.dataset.icon];if(!image)return;
  c.width=c.height=112;
  const g=c.getContext('2d');g.imageSmoothingEnabled=image.width>42;g.imageSmoothingQuality='high';g.drawImage(image,0,0,112,112)
 });
}
const W=1672,H=941;
let cam={x:0,y:0,sx:1,sy:1,ww:W,hh:H},pi=Math.PI,avatar={x:S.last[0],y:S.last[1],dir:'down'},target=null,point=null,hover=null,walking=false,keys=new Set(),floaters=[],lastTime=0;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const plots=Array.from({length:18},(_,i)=>({id:'plot',i,x:(i<9?572:924)+(i%3)*78,y:534+(Math.floor(i/3)%3)*77}));
const places=[
 // Interaction areas, followed by the nearest walkable point.
 ['mail',508,297,70,89,546,401],['house',228,64,469,301,473,397],
 ['apple1',45,384,228,203,309,541],['apple2',30,618,222,193,298,763],
 ['market',1125,454,189,190,1209,675],['well',381,472,143,150,447,648],
 ['cow',1001,350,181,119,1083,474],['hen',893,126,397,232,946,394],
 ['scare',766,343,112,142,822,488],['bridge',1330,447,342,112,1485,522],
 ['cat',314,653,106,82,420,741]
].map(([id,x,y,w,h,tx,ty])=>({id,x,y,w,h,tx,ty}));
const place=id=>places.find(a=>a.id===id);
const px=(v)=>Math.round(v);
function resize(){
 const w=world.clientWidth,h=world.clientHeight,ratio=Math.min(devicePixelRatio||1,2);
 world.width=Math.round(w*ratio);world.height=Math.round(h*ratio);
 const aspect=w/h;
 cam.ww=clamp(H*aspect,Math.min(583,H*aspect*1.1),W);
 cam.hh=clamp(W/aspect,835,H);
 cam.sx=w/cam.ww;cam.sy=h/cam.hh;
 follow(1);
}
function follow(speed){
 // Keep the first mission visible on narrow portrait screens.
 const shift=S.goal%goals.length<4?clamp((622-cam.ww)*.5,0,cam.ww*.24):0;
 const cx=clamp(avatar.x-cam.ww*.5-shift,0,W-cam.ww);
 const cy=clamp(avatar.y-cam.hh*.71,0,H-cam.hh);
 cam.x+=(cx-cam.x)*speed;cam.y+=(cy-cam.y)*speed;
}
const bubbles=[];
function hit(x,y){
 for(const a of bubbles)if(Math.abs(x-a.x)<=29&&y>=a.y-57&&y<=a.y+2)return a.p;
 for(const p of plots)if(Math.abs(x-p.x)<39 && y>p.y-59&&y<=p.y+18)return p;
 for(const p of places)if(x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)return p;
 return null;
}
function mouse(e){return {x:e.clientX/cam.sx+cam.x,y:e.clientY/cam.sy+cam.y}}
function dest(p){return p.id==='plot'?{x:p.x,y:p.y+34}:{x:p.tx,y:p.ty}}
function canWalk(x,y){
 if(x>=1310)return x<1644&&y>=497&&y<=542;
 if(y<360)return x>=786&&x<870&&y>35;
 if(y<396)return x>=375&&x<1280;
 if(y>851||x<264)return false;
 return !(x>1140&&x<1296&&y>553&&y<638)&&!(x>392&&x<499&&y>548&&y<618)&&!(x>792&&x<853&&y<468);
}
// Move through a coarse navigation mesh to keep the player off the river and buildings.
function route(a,b){
 const step=18,x0=Math.round(a.x/step),y0=Math.round(a.y/step);
 const queue=[{x:x0,y:y0,path:[],cost:0}],seen=new Set();
 let closest={d:Infinity,path:[]};
 for(let i=0;i<queue.length;i++){
  const n=queue[i],key=n.y*100+n.x;if(seen.has(key))continue;seen.add(key);
  const x=n.x*step,y=n.y*step,d=Math.hypot(x-b.x,y-b.y);
  if(d<closest.d)closest={d,path:n.path};
  if(d<step*1.45&&canWalk(b.x,b.y))return n.path.concat([b]);
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const u=n.x+dx,v=n.y+dy;
   if(!seen.has(v*100+u)&&canWalk(u*step,v*step)){
    const cost=n.cost+Math.hypot(dx,dy),score=cost+Math.hypot(u-b.x/step,v-b.y/step);
    const candidate={x:u,y:v,path:n.path.concat([{x:u*step,y:v*step}]),cost,score};
    let j=queue.length;while(j>i+1&&queue[j-1].score>score)j--;
    queue.splice(j,0,candidate);
   }
  }
  if(i>18000)break;
 }
 return closest.path;
}
function walk(p,b){
 const goal=p?dest(p):b;
 target={goal,p,path:route(avatar,goal)};hover=null;byId('tip').hidden=true;
}
function stop(){target=null;keys.clear();walking=false}
function stepPlayer(dt){
 let u=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft'));
 let v=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'));
 const speed=dt*407;
 walking=false;
 if(u||v){
  target=null;
  const m=speed/Math.hypot(u,v)*.72;
  if(canWalk(avatar.x+m*u,avatar.y)){avatar.x+=m*u;walking=!!u}
  if(canWalk(avatar.x,avatar.y+m*v)){avatar.y+=m*v;walking=!!v||walking}
 }else if(target){
  if(!data.motion&&target.path.length){const p=target.path.at(-1);avatar.x=p.x;avatar.y=p.y;target.path=[]}
  let amount=speed;
  while(amount>0&&target.path.length){
   const next=target.path[0],dx=next.x-avatar.x,dy=next.y-avatar.y,h=Math.hypot(dx,dy);
   if(h>.1){u=dx;v=dy}
   if(h<=amount){avatar.x=next.x;avatar.y=next.y;target.path.shift();amount-=h}
   else{avatar.x+=amount*dx/h;avatar.y+=amount*dy/h;amount=0}
   walking=true;
  }
  if(!target.path.length){
   const p=target.p;target=null;walking=false;S.last=[avatar.x,avatar.y];
   avatar.dir='down';if(p)interact(p);return;
  }
 }
 if(u||v)avatar.dir=Math.abs(u)>Math.abs(v)?u>0?'right':'left':v>0?'down':'up';
}
function drop(name,x=avatar.x,y=avatar.y-70){
 floaters.push({name,x,y,time:performance.now()});
}
function tile(name,x,y,width,height=width){
 const img=icons[name];if(!img)return;
 ctx.drawImage(img,px(x-width/2),px(y-height),px(width),px(height))
}
function oval(x,y,rx,ry,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*pi);ctx.fill()}
function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(px(x),px(y),w,h)}
function rnd(n){return Math.sin(n*12.9898+78.233)*43758.5453%1*.5+.5}
function patch(i){
 const p=plots[i],x=p.x,y=p.y-13,f=S.fields[i],wet=stage(f)==='growing',empty=!f.dug;
 const col=wet?'#995027':empty?'#c88044':'#bc6734',dark=wet?'#78381e':'#99502b';
 box(x-39,y-36,78,73,col);
 box(x-38,y-36,75,3,wet?'#bb6f39':'#e3904b');box(x-38,y+34,75,4,dark);
 box(x-39,y-34,3,67,dark);box(x+35,y-30,3,60,dark);
 for(let j=0;j<39;j++){
  const seed=i*81+j,dx=x-33+rnd(seed)*65,dy=y-31+rnd(seed+87)*57,w=j%4+3;
  box(dx,dy,w,3,j%3===0?dark:(wet?'#ae6235':'#db8345'));
  if(j%6===0)box(dx+1,dy-2,w-2,2,wet?'#c78153':'#f3a45b')
 }
 if(!f.item){
  if(f.dug){
    oval(x,y+3,22,9,'#f39f52');oval(x,y,22,9,'#804022');oval(x,y+2,18,6,'#9b5025')
  }else{
    for(let n=0;n<3;n++){box(x-26+18*n,y-19,9,38,'#b06838');box(x-26+18*n,y-19,3,38,'#dc9651')}
  }
 }
}
function bed(x){
 for(const [dx,dy,w,h,c] of [[-7,1,248,245,'#53642d88'],[-5,-4,244,241,'#803c1e'],[-3,-7,240,240,'#83441e'],[0,-4,234,235,'#e69b4d']]){
  ctx.beginPath();ctx.roundRect(x+dx,486+dy,w,h,14);ctx.fillStyle=c;ctx.fill();
 }
}
function sparkle(x,y,d){
 if(d<.6)return;
 box(x-1.6,y-d,3,d*2,'#fffac0');box(x-d,y-1.6,2*d,3,'#fffac0');box(x-2,y-2,4,4,'white')
}
function flowerFly(x,y,t,k){
 let d=Math.sin(t*7+k)*4;
 box(x-3-d,y-5,6+d,9,'#5e3b3e');box(x+1,y-5,6+d,9,'#5e3b3e');
 box(x-2-d,y-6,4+d,7,k%2?'#ffce37':'#ffb1cf');box(x+2,y-6,4+d,7,k%2?'#ffe77b':'#ffe6f4');
 box(x-1,y-3,3,10,'#432a22')
}
function marker(x,y,name,t,p){
 y+=Math.sin(t*3)*4;bubbles.push({x,y,p});
 ctx.save();ctx.translate(px(x),px(y));
 ctx.beginPath();ctx.roundRect(-26,-55,52,48,13);ctx.fillStyle='#fffbdd';ctx.fill();ctx.strokeStyle='#57291b';ctx.lineWidth=4;ctx.stroke();
 ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(0,2);ctx.lineTo(9,-9);ctx.fill();ctx.stroke();
 if(name==='!'){ctx.fillStyle='#be3a23';ctx.font='700 36px Farm';ctx.textAlign='center';ctx.fillText('!',0,-19)}
 else tile(name,0,-13,36);
 ctx.restore()
}
function drawScene(stamp){
 if(!world.isConnected)return;
 if(!target&&!keys.size&&stamp-lastTime<(panel.open?110:data.motion?30:90)){requestAnimationFrame(drawScene);return}
 const t=data.motion?stamp*.001:0,dt=Math.min((stamp-lastTime)*.001,.05);lastTime=stamp;
 if(!panel.open)stepPlayer(dt);
 follow(data.motion?Math.min(1,dt*9):1);
 const sx=world.width/cam.ww,sy=world.height/cam.hh;
 ctx.setTransform(sx,0,0,sy,px(-cam.x*sx),px(-cam.y*sy));ctx.imageSmoothingEnabled=true;
 ctx.drawImage(art.farm,0,0,W,H);
 const tint=['','#fff25915','#e867151c','#b7deff45'][season()];if(tint)box(0,0,W,H,tint);
 // River highlights, chimney smoke, leaves and fluttering butterflies.
 for(let i=0;i<17;i++){
  const y=95+rnd(41+i)*820;if(y>431&&y<587)continue;
  const x=(y<200?1493:1458)+rnd(i*7)*94-47+(y>677?47:0);
  sparkle(x+Math.sin(t+i)*12,y,7*Math.sin(t*2+i*4))
 }
 for(let i=0;i<3;i++){const n=(t*.33+i/3)%1;oval(634+Math.sin(n*4)*17,53-90*n,12+12*n,9+8*n,'rgba(255,253,216,'+(.45-n*.44)+')')}
 bed(533);bed(885);for(let i=0;i<18;i++)patch(i);
 const drawables=[];
 for(const p of plots){
  const f=S.fields[p.i],st=stage(f);
  if(!f.item)continue;
  const ready=st==='ripe',size=ready?(f.item==='corn'?88:f.item==='carrot'?76:73):st==='dry'?39:52;
  drawables.push([p.y,()=>{
   oval(p.x,p.y-2,ready?29:19,9,'#4e28166f');
   tile('prop-'+(ready?f.item:'sprout'),p.x,p.y+6,size,size+Math.sin(t*2+p.i)*1.3);
   if(st==='dry'){
    ctx.fillStyle='#75d7ff';ctx.strokeStyle='#1f608a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x+21,p.y-54);ctx.quadraticCurveTo(p.x+35,p.y-35,p.x+21,p.y-34);ctx.quadraticCurveTo(p.x+7,p.y-35,p.x+21,p.y-54);ctx.stroke();ctx.fill()
   }else if(st==='growing'){
    box(p.x-23,p.y+2,46,6,'#5f341a');box(p.x-22,p.y+3,44*(1-(f.due-Date.now())/1000/produce[f.item][4]),4,'#81e659');
   }else sparkle(p.x+21,p.y-49,Math.sin(t*2.7+p.i*3.8)*6-1)
  }])
 }
 for(const [name,x,y,w] of [['market',1220,641,198],['well',444,628,143],['scare',822,464,121]]){
  drawables.push([y,()=>{oval(x,y-7,w*.48,w*.109,'#31491458');tile(name,x,y,w)}])
 }
 if(S.counts.deliver>=1)drawables.push([776,()=>{oval(464,773,51,10,'#31491458');tile('sunflowers',464,779,110)}]);
 if(S.counts.deliver>=3)drawables.push([453,()=>{oval(1302,451,40,9,'#31491458');tile('bird',1302,454,119)}]);
 const critter=(type,x,y,h,dir,moving=false)=>drawables.push([y,()=>actor(ctx,type,x,y,h,dir,t,moving)]);
 critter('cow',1087+10*Math.sin(t*.62),450,87,Math.cos(t*.62)>0?'right':'left',Math.abs(Math.cos(t*.62))>.88);
 critter('hen',971+26*Math.sin(t*.75),301,58,Math.cos(t*.75)>.4?'right':'down',Math.cos(t*.75)>.4);
 critter('hen',1141+22*Math.cos(t*.91),316,53,Math.sin(t*.91)>0?'left':'down',Math.sin(t*.91)>0);
 critter('hen',1225,319+Math.sin(t)*2,46,'down');
 critter('cat',366+13*Math.cos(.53*t),728,62,Math.sin(.53*t)>.25?'left':'down',Math.sin(t*.53)>.66);
 if(target){oval(target.goal.x,target.goal.y,18,8,'#ffffb68c');oval(target.goal.x,target.goal.y,11,5,'#6a522047')}
 if(hover?.id==='plot'&&!panel.open){
  ctx.strokeStyle='#ffffb1';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(hover.x-38,hover.y-51,76,76,7);ctx.stroke()
 }
 critter('farmer',avatar.x,avatar.y,111,avatar.dir,walking&&data.motion);
 drawables.sort((a,b)=>a[0]-b[0]);for(const [,draw] of drawables)draw();
 bubbles.length=0;
 const ready=S.progress>=mission()[5];
 if(ready||available('letter'))marker(544,304,ready?'star':'!',t,place('mail'));
 if(!ready){
  const [kind,item]=mission()[4].split(':');
  let first=plots.find(p=>actionsFor(S.fields[p.i])===kind&&(!item||S.fields[p.i].item===item));
  if(first)marker(first.x,first.y-76,kind==='harvest'?item:mission()[0],t,first);
  else if(kind==='sell'||kind==='earn')marker(1220,459,'coin',t,place('market'));
  else if(item==='egg')marker(960,224,'egg',t,place('hen'));
  else if(item==='milk')marker(1092,364,'milk',t,place('cow'));
  else if(item==='apple'&&(available('apple1')||available('apple2')))marker(171,available('apple1')?387:608,'apple',t,place(available('apple1')?'apple1':'apple2'));
 }
 if(rainy()){
  box(0,0,W,H,'#45618d2a');
  for(let k=0;k<155;k++){let x=rnd(k+467)*W,y=(rnd(k)*H+600*t)%H;box(x,y,2,14,'#e4faff91')}
 }else if(season()===3){
  for(let k=0;k<112;k++)box(rnd(2*k)*W+Math.sin(t+k)*9,(rnd(7*k)*H+t*34)%H,4,4,'#ffffffc0')
 }else{
  for(const [i,x,y] of [[0,277,416],[1,1268,721],[2,644,764],[3,954,409]])flowerFly(x+25*Math.sin(t+i),y+17*Math.cos(t*1.42+i),t,i);
 }
 floaters=floaters.filter(f=>stamp-f.time<950);
 for(const f of floaters){
  const l=(stamp-f.time)/950;ctx.globalAlpha=Math.min(1,(1-l)*2.5);
  tile(f.name,f.x,f.y-(data.motion?l*80:0),49);
  for(let i=0;i<7;i++)sparkle(f.x+Math.cos(i*2*pi/7)*l*67,f.y+Math.sin(i*2*pi/7)*l*67-23,6*(1-l));
  ctx.globalAlpha=1
 }
 requestAnimationFrame(drawScene);
}

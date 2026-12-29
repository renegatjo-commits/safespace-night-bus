'use strict';
const Scene=(()=>{
const cv=$('world'),c=cv.getContext('2d',{alpha:false}),mini=$('console').getContext('2d');
const W=1672,H=941,rx=randgen(44344),{sin,cos,abs,round,floor,PI}=Math;
const drops=Array.from({length:460},()=>[rx()*W,rx()*H,rx()*.83+.17,rx()]);
const portrait=matchMedia('(max-aspect-ratio: 11/10)');
let backing=1;
function resize(){
  const target=portrait.matches ? Math.ceil(innerWidth*2.7) : Math.ceil(Math.min(innerWidth,innerHeight*1.78)*1.04);
  const k=target>1440?1:target>1110?.75:.625;
  if(k===backing)return;
  backing=k;cv.width=round(W*k);cv.height=round(H*k);c.setTransform(cv.width/W,0,0,cv.height/H,0,0)
}
resize();window.addEventListener('resize',resize);
function charm(t,speed,shock,x,size){
  c.save();
  c.translate(x,0);
  c.rotate(.039*sin(t*2.83)+.013*sin(t*1.52)+speed*.235*sin(4.14*t)+shock*.18*cos(t*16));
  const k=size/1024;
  c.scale(k,k);c.drawImage($('head'),-512,0,1024,1536);
  const look=ease((sin(1.43*t)-.55)*4);
  const blink=(t%6.13<.13);
  for(const [x,y] of [[-13,529],[196,533]]){
    if(blink||look>.01){
      rect(x-17,y-8,34,17,'#171c14');rect(x-9,y-7,18,14,'#090905');
      if(!blink){
        rect(x-7-22*look,y-6,14,12,'#e1c999');rect(x-7-22*look,y-6,7,9,'#fff5ce')
      }
    }
  }
  c.restore()
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function clip(x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
function poly(pts,color,wide=0){
  c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
  if(wide){c.lineWidth=wide;c.strokeStyle=color;c.stroke()}else{c.closePath();c.fillStyle=color;c.fill()}
}
function glow(x,y,r,color,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';rect(x-r,y-r,r*2,r*2,g);c.restore();
}
function rain(t,weight=1,speed=0){
  c.save();c.strokeStyle='#c2e8eb';c.lineWidth=1.5;
  for(let k=0;k<3;k++){
    c.globalAlpha=weight*(k+1)*.063;c.beginPath();
    for(let i=k;i<drops.length;i+=3){
      const [x,y,z,j]=drops[i],v=620+z*540;
      const xx=((x-t*(v*.1+speed*820))%1740+1740)%1740,yy=(y+t*v)%1000;
      const l=z*21*(1+speed*.2);
      c.moveTo(xx,yy);c.lineTo(xx-l*(.1+speed),yy+l)
    }c.stroke()
  }
  c.restore();
}
function streaks(t){
  for(let i=0;i<94;i++){
    const [x,y,z,j]=drops[i],v=y+Math.floor(t*(6+z*56));
    const k=v%635;
    if(j>.8||sin(v/63)<-.66)continue;
    rect(x,k,2,9*z+2,'#9bcede44');rect(x+1,k+7*z,2,3,'#dafff888');
    rect(x+1,k+7*z+3,2,1,'#111d25aa')
  }
}
function front(t){
  c.drawImage($('cover'),0,0,W,H);
  clip(563,0,1109,640);rain(t,1.08);streaks(t);c.restore();
  const life=.81+.18*sin(t*4.2)+.04*sin(t*49);
  glow(1438,357,55,'#fb2918',life*.49);glow(1338,59,15,'#cdfefd',life*.58);glow(1367,75,10,'#cdfefd',life*.44);
  glow(1151,717,44,'#e53212',.22+.25*life);glow(1448,714,43,'#e63c1c',.16+.2*life);
  charm(t,0,0,portrait.matches?885:826,portrait.matches?226:268);
  let u=t%12;
  if(u>9&&u<9.43)rect(580,0,1092,630,'rgba(167,213,220,'+(.085*sin((u-9)*7.3))+')')
}
function tile(n,offset=0){
  const im=$('s'+floor(n/6)),off=[.82,.77,.53,.76,.41,.5,.56,.52,.52,.52,.5,.52,.61,.52,.48,.56,.5,.37][n];
  c.drawImage(im,n%3*512+7+104*off,floor((n%6)/3)*512+6,394,500,67+offset,60,650,824);
}
function outside(run,t){
  const m=run.stop.tile;
  if(run.mode==='won'){
    c.drawImage($('s2'),1029,517,401,501,63,59,658,824);
    glow(180,580,207,'#fa8732',.17);
    return
  }
  if(run.mode==='drive'){
    const k=cap(run.since/2.48),off=ease(k)*2270;
    tile(m,-off);tile(run.stops[run.i+1]?.tile??m,2270-off);
    if(k>.12&&k<.88){
      c.save();c.globalAlpha=ease((k-.12)*8)*ease((.88-k)*8);rect(63,57,665,830,'#0d161c');
      for(let j=0;j<56;j++){
        const [x,y,z,v]=drops[j],px=1040-((x+off*(1+v*1.1))%1170);
        rect(px,10,z*100,910,j%3===0?'#14242a':'#080f15');if(j%7===0)glow(px,y*.33+260,85,'#df6721',.34);
      }c.restore()
    }
  }else tile(m);
  rect(55,50,680,850,'#0308154d');
  const g=c.createRadialGradient(397,500,50,397,480,500);g.addColorStop(0,'#00000000');g.addColorStop(.6,'#01071014');g.addColorStop(1,'#01040ade');rect(50,50,680,850,g);
  glow(349+sin(t*.72)*102,500,225,'#8daabb',.16);
  if(run.mode==='stop'&&run.time<.9)rect(65,56,660,840,'rgba(2,7,10,'+ease(1-run.time/.9)+')');
}
// A ribbon of wet fog crosses the far side of the street. The light from
// the open bus leaves faces and hands at the threshold unobstructed.
function streetAir(r,t){
  if(r.mode!=='stop')return;
  c.save();
  const mist=c.createLinearGradient(0,74,0,877);
  mist.addColorStop(0,'#00050c38');mist.addColorStop(.4,'#040c194f');
  mist.addColorStop(.57,'#101d2d3f');mist.addColorStop(.79,'#0512230c');mist.addColorStop(1,'#010a1100');
  rect(67,74,647,803,mist);
  for(let i=0;i<4;i++){
    const x=385+sin(t*.52+i*1.75)*255, y=518+sin(t*.75+3*i)*40;
    c.save();c.translate(x,y);c.scale(1,.27);
    glow(0,0,266,'#638094',.073+.028*sin(t*.91+i*3));c.restore();
  }
  c.restore();
}
function traveller(q,x,y,h,spec,opacity){
  c.save();c.globalAlpha=opacity;
  contact(x,y,h,.226);
  emerge(x,y,h,spec.distance,g=>Travellers.draw(g,q.person,x,y,h,spec));c.restore();
}
const monsterFrames=[];
function monsterFrame(v,pose){
  const key=v*3+pose;
  if(monsterFrames[key])return monsterFrames[key];
  const canvas=document.createElement('canvas'),s=252;
  canvas.width=s;canvas.height=s;const g=canvas.getContext('2d');
  g.imageSmoothingQuality='high';
  g.drawImage($('mon'+(v>>1)),pose*512+1,(v%2)*512+2,510,508,0,0,s,s);
  const im=g.getImageData(0,0,s,s),data=im.data;
  // Suppress translucent matte between frames. Keep the opaque sprite.
  for(let j=3;j<data.length;j+=4)data[j]=Math.min(255,Math.max(0,(data[j]-174)*3.25));
  g.putImageData(im,0,0);
  return monsterFrames[key]=canvas
}
function monster(v,x,y,h,k,t,leave,distance){
  const pose=k>.78?2:floor(t*(v===0?6.6:4.7))%2;
  const strides=k<.78?abs(sin(t*(v===0?6.6:4.7)*PI)):0;
  let sx=x+((v===0?[.036,-.018,0]:v===1?[.025,.018,.026]:v===2?[-.03,.026,0]:[-.024,.028,0])[pose])*h;
  let sy=y-(v===0?.92:1)*h-strides*h*(v===0?.039:.018);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=1-leave;
  emerge(x,y,h,distance,g=>{g.imageSmoothingEnabled=false;g.drawImage(monsterFrame(v,pose),round(sx-h/2),round(sy),round(h),round(h))});
  c.restore();
}
// Surveyed in the door's coordinate system: distant x, feet y, centre of
// the paving halfway in, clearance left and right, and initial half width.
// Converge on one step, without sliding an actor sideways through a wall.
const streets=[
  [449,570,430,121,94,17], // Hogsmeade
  [312,578,326,64,62,14],  // platform, stay left of the signal and tracks
  [414,551,408,102,101,15],// church gate
  [467,562,438,114,86,17], // inn
  [375,542,376,78,78,11],  // gap in the corn
  [369,559,371,106,108,19],
  [430,557,419,84,78,15],
  [384,544,382,49,49,9],  // castle bridge
  [389,515,389,43,43,8],  // lighthouse, inside the ropes
  [395,554,396,98,93,13],
  [394,550,394,80,85,16],
  [382,558,386,110,117,19],
  [425,562,417,118,94,14],
  [420,563,414,108,111,18],
  [396,561,391,100,86,14],
  [423,562,411,95,93,15],
  [382,575,381,114,113,18],
  [431,599,422,56,110,14]  // keep right of the gas lamp
];
function streetPoint(tile,z,offset){
  const [x0,ground,xm,left,right,far]=streets[tile]||streets[0];
  const center=mix(x0,388,z)+(xm-mix(x0,388,.4))*z*(1-z)/.24;
  const half=mix(far,offset<0?left:right,z/.4);
  const local=Math.min(1,Math.abs(offset)/(54+169*z)/1.13);
  return {x:center+Math.sign(offset)*local*half,y:mix(ground,879,z)};
}
// Fog is applied to the figure's alpha only. The light first reaches the
// forehead, then the shoulders and finally the silhouette below the knees.
let farCanvas,ink;
function emerge(x,y,h,u,paint){
  if(!(u<.68)){paint(c);return}
  if(!farCanvas){
    farCanvas=document.createElement('canvas');
    farCanvas.width=408;farCanvas.height=522;
    ink=farCanvas.getContext('2d');
  }
  const g=ink,ox=round(x)-204,oy=round(y)-472;
  g.clearRect(0,0,408,522);
  g.save();g.translate(-ox,-oy);paint(g);g.restore();
  g.save();
  g.globalCompositeOperation='source-atop';
  const fog=g.createLinearGradient(0,472-1.11*h,0,472);
  const top=ease((u-.24)/.31),mid=ease((u-.28)/.36),foot=ease((u-.32)/.36);
  fog.addColorStop(0,'rgba(4,8,18,'+(1-top)+')');
  fog.addColorStop(.52,'rgba(5,11,22,'+(1-mid)+')');
  fog.addColorStop(1,'rgba(10,18,29,'+(1-foot)+')');
  g.fillStyle=fog;g.fillRect(0,0,408,522);
  g.globalCompositeOperation='destination-out';
  const dissolve=1-ease((u-.03)/.41);
  if(dissolve>0){
    const haze=g.createLinearGradient(190,472-h,210,472);
    haze.addColorStop(0,'#0000001f');haze.addColorStop(.41,'#0000001c');
    haze.addColorStop(.76,'#00000052');haze.addColorStop(1,'#000000ff');
    g.globalAlpha=dissolve;g.fillStyle=haze;g.fillRect(0,0,408,522);
    for(let i=0;i<64;i++){
      const a=drops[i];g.globalAlpha=(.1+.36*a[3])*dissolve;
      g.fillStyle='#000';g.fillRect(110+round(a[2]*144+sin(9*u+i)*18),round(472-(a[1]/H)*h*1.12),round(8+a[3]*66),2+round(a[2]*4))
    }
  }
  g.restore();
  c.save();
  if(dissolve>.04){
    c.globalAlpha*=.25*dissolve;
    c.drawImage(farCanvas,ox-2,oy+1);c.drawImage(farCanvas,ox+2,oy-1);
  }
  c.restore();c.drawImage(farCanvas,ox,oy);
}
function contact(x,y,h,width){
  c.save();
  c.translate(x,y-1);c.scale(width*h,h*.042);
  const a=c.createRadialGradient(0,0,.03,0,0,1);
  a.addColorStop(0,'#00020acc');a.addColorStop(.52,'#00030980');a.addColorStop(1,'#00051400');
  rect(-1,-1,2,2,a);c.restore();
}
// The same feet, perspective and street lighting for a human and a double.
// Speed along the street is separate from the perspective foreshortening.
function pathFor(q,T,tile){
  const u=cap((T-q.enter)/(q.at-q.enter));
  const run=q.panic?ease((u-q.burst)/.2):0;
  let d=u;
  if(q.panic){
    const l=Math.max(0,u-q.burst);
    const sprint=l<.2?l*l/.4:l-.1;
    d=(u+.66*sprint)/(1+.66*(.9-q.burst));
  }
  const z=d/(2.46-1.46*d);
  const k=cap((d-.59)/.41),join=k*k*(3-2*k);
  const near=!!q.near;
  const h=96+(near?614:626)*z;
  const lane=q.lane*(54+169*z)*(1-join);
  const phase=typeof BusRun==='undefined'?(q.at-q.enter)*u*1.04:BusRun.stride(q,u);
  const base=streetPoint(tile,z,lane);
  const y=base.y-(near?11*z:0);
  const x=base.x+sin(phase*2*PI)*h*(.008+.008*run)*(1-z);
  const opacity=ease(u/.235)*(.66+.34*ease((u-.14)/.48));
  const walk=1-ease((T-q.at)/.13);
  return {x,y,h,u,phase,run,opacity,walk,rise:.77*ease((u-.9)/.1)};
}
function wetStep(x,y,h,phase,strength){
  const foot=floor(phase*2+.5),life=phase*2+.5-foot;
  if(life>.9||strength<.02)return;
  const x0=x+(foot%2?-1:1)*h*.069;
  c.save();
  c.globalAlpha*=strength*(1-life/.9);
  for(let i=0;i<9;i++){
    const [,,a,b]=drops[(i+foot*7)%drops.length];
    const d=(i%2?1:-1)*life*h*(a*.145+.02);
    rect(x0+d,y-4-b*life*(1-life)*h*.18,1+h*.005,1+2*b,'#c7e0e6');
  }
  c.beginPath();c.ellipse(x0,y-3,h*(.018+life*.08),h*(.004+life*.01),0,0,PI*2);
  c.lineWidth=1.6;c.strokeStyle='#9fbdc9';c.stroke();c.restore();
}
function approach(f,T,tile){
  const q=pathFor(f,T,tile);
  q.incursion={amount:cap((q.u-.13)/.84),variant:f.variant};
  return q;
}
function stalk(r,f,t,T,start,hit,leave){
  const ramp=(a,b,x)=>ease((x-a)/(b-a));
  const q=approach(f,Math.min(T,hit),r.stop.tile),v=f.variant;
  const k=cap((T-start)/(hit-start)),unfold=ramp(.03,.46,k),lunge=ramp(.49,1,k);
  const x=q.x,y=q.y,h=q.h;
  if(k<=0){
    traveller(f,x,y,h,{t,distance:q.u,phase:q.phase,walk:q.walk,rise:q.rise,incursion:q.incursion},q.opacity);
    return;
  }
  // The head is already wrong when the disguise breaks at the collar.
  // If the driver interrupts from far away let the jaw break open first.
  const amount=mix(q.incursion.amount,1,ramp(0,.29,k));
  const xy=mix(x,388,ramp(0,.56,k));
  const gh=mix(h,v===2?782:848,ramp(.1,.77,k));
  const gy=mix(y,872,ramp(.12,.79,k));
  const mx=mix(xy,v===2?465:455,lunge)+sin(t*39)*4*unfold;
  const my=mix(gy,v===2?1192:1113,lunge)+leave*257;
  const mh=mix(gh,v===2?1090:1040,lunge)*(1-leave*.19);
  const fade=ramp(.18,.37,k);
  if(fade<1){
    traveller(f,x,y,h,{t,phase:q.phase,rise:q.rise,walk:q.walk,incursion:{variant:v,amount}},1-fade);
  }
  if(unfold>0){
    c.save();c.globalAlpha=ramp(.06,.32,k);
    monster(v,mx,my,mh,k,t,leave);
    c.restore();
  }
}

function pursue(f,T,leave,tile){
  const v=f.variant,wolf=v===0,side=f.side;
  const chase=f.style==='pursuit'||[1,7,8,12,17].includes(tile);
  const u=cap((T-f.enter)/(f.hit-f.enter)),burst=cap((T-f.start)/(f.hit-f.start));
  const strike=cap((T-f.hit+.57)/.57),lunge=strike*strike;
  let x,y,h,air=0;
  if(chase){
    // A small, almost motionless figure at the back. It follows the runner
    // out of the fog, moves out of their shadow, then overtakes in a bound.
    const z=u/(2.27-1.27*u);
    h=95+z*(wolf?605:689);
    const shoulder=side*(54+169*z)*(.72+.35*ease(u/.56))*(1-ease((u-.61)/.39));
    const base=streetPoint(tile,z,shoulder);
    y=base.y;x=base.x;
    x+=side*12*sin(u*11)*u*(1-u);
    if(wolf)air=sin(strike*PI)*66;
    else x+=sin(20*T)*h*.024;
  }else{
    // A second kind of ambush breaks cover at the edge of the doorway.
    const entry=cap(u/.39);
    h=216+(wolf?431:540)*u*u;
    y=643+u*223;
    x=388+side*(459-294*(1-(1-entry)**2)-124*ease((u-.4)/.6));
    air=(wolf?122:40)*sin(entry*PI)+(wolf?75:29)*sin(strike*PI);
  }
  let mx=mix(x,wolf?447:508,lunge),my=mix(y,wolf?888:1162,lunge);
  let mh=mix(h,wolf?906:1135,lunge);
  c.save();
  c.globalAlpha=(chase?ease(u*6)*(.51+.49*ease(u*1.7)):ease(u*8))*(1-leave);
  contact(mx,y,mh,.21+.085*burst);
  if(air<16&&u<.91)wetStep(mx,y,mh,u*(chase?6:3),.19+.44*u);
  // Weight drops on landing, briefly pinning the face against the glass.
  const recoil=cap((T-f.hit)/.32);
  my+=23*sin(recoil*PI)+leave*233;
  mh*=1+.04*sin(recoil*PI)-leave*.17;
  monster(v,mx,my-air,mh,strike>.42?1:0,T-f.enter,0,chase?u*1.29:1);
  c.restore();
}
function attack(r,t){
  const f=r.stop.foe,T=r.threatTime??r.time;
  if(!f||T<f.enter||(!r.confined&&isFinite(r.shutAt)))return;
  const v=f.variant,start=f.start,hit=f.hit;
  const k=cap((T-start)/(hit-start)),age=T-hit;
  const leave=ease((age-.54)/.6),lunge=ease((k-.57)/.43);
  if(!f.mask){pursue(f,T,leave,r.stop.tile);return}
  if(f.effect){
    const q=pathFor(f,Math.min(T,hit),r.stop.tile);
    c.save();c.globalAlpha=q.opacity*(1-leave);
    contact(q.x,q.y,q.h,.226);
    if(k<.45)wetStep(q.x,q.y,q.h,q.phase,q.opacity*.22);
    c.restore();
    emerge(q.x,q.y,q.h,q.u,g=>window.Nightmares.figure(g,f,q,T,t,leave));
    return;
  }
  if(f.quiet){stalk(r,f,t,T,start,hit,leave);return}
  const q=pathFor(f,Math.min(T,hit),r.stop.tile),{x,y,h}=q;
  if(T<=start){
    traveller(f,x,y,h,{t,distance:q.u,phase:q.phase,walk:q.walk,rise:q.rise},q.opacity);
    return
  }
  const chg=ease((k-.018)/.45);
  const drawH=mix(h,837,ease((k-.18)/.69)*.69);
  const mh=mix(drawH,[906,1135,1090,1040][v],lunge)*(1-leave*.19);
  const my=mix(y,[888,1180,1192,1113][v],lunge)+leave*257;
  const mx=mix(x,[447,531,465,455][v],lunge)+sin(55*t)*chg*6;
  if(chg<1){
    const hag=v===3;
    // The disguise peels away in ragged streaks from the face down the coat.
    const edge=(j)=>y-h+h*(chg*1.35-.18+(.06*sin(j*4.44)+.09*sin(j*1.31+1.6))*sin(chg*PI));
    function mask(over){
      const edgeY=over?0:H;c.beginPath();c.moveTo(40,edgeY);
      for(let j=0;j<=70;j++)c.lineTo(40+j*10,round(edge(j)));
      c.lineTo(740,edgeY);c.closePath();c.clip()
    }
    c.save();mask(false);
    traveller(f,x,y,h,{t,walk:q.walk,phase:q.phase,rise:q.rise,turn:0},1);
    c.restore();c.save();mask(true);
    monster(v,mx,my,mh,k,t,0);c.restore();
    const eyeY=y-h*.906;
    if(chg<.3){
      for(const d of [-1,1])glow(x+d*h*.024,eyeY,h*.043,hag?'#9bd92e':'#f1ecd9',.85)
    }
    for(let i=0;i<60;i++){
      const m=drops[i],u=m[2]*2-1;
      const dx=x+u*h*(.08+.25*chg);
      const dy=edge(Math.round((dx-40)/10))+m[3]*53;
      if(dy>y||dy<y-h)continue;
      rect(dx,dy,3+(i%4),2+(i%9),hag?(i%4?'#5c7935':'#e4f291'):(i%4?'#151015':'#bcbfb4'));
    }
    if(hag)glow(x,y-h*(1-chg),h*.24,'#609932',.19);
  }else monster(v,mx,my,mh,k,t,leave);
}
function crowd(r,t){
  if(r.mode!=='stop')return;
  attack(r,t);
  const qs=r.stop.queue;
  for(let i=qs.length-1;i>=0;i--){
    const q=qs[i],time=Math.min(r.time,r.shutAt);if(time<q.enter||q.got)continue;
    const pos=pathFor(q,time,r.stop.tile);
    const {x,y,h,phase,run,rise,opacity}=pos;
    const walk=isFinite(r.shutAt)?.19:1;
    traveller(q,x,y,h,{t,phase,run,walk,rise,distance:pos.u},opacity);
    wetStep(x,y,h,phase,opacity*walk*(.18+.41*run));
  }
}
function aisle(r,t){
  if(r.mode!=='stop'&&r.mode!=='drive')return;
  // Late boarders must cross in front of those who have already turned.
  for(const q of r.stop.queue){
    if(!q.got)continue;
    const age=r.time-q.at+(r.mode==='drive'?r.since:0);
    if(age<0||age>1.38)continue;
    const cross=age*(q.panic?1.13:1);
    const rise=ease(cross/.28),turn=ease((cross-.09)/.34);
    const x=388-615*(cross-.18*(1-Math.exp(-cross/.18)));
    const y=879+rise*53+cross*52;
    const h=722+rise*96+cross*57;
    const run=q.panic?1-ease(cross/.86):0;
    const phase=pathFor(q,q.at,r.stop.tile).phase+age*1.14+(q.panic?.23*(1-Math.exp(-age*3)):0);
    traveller(q,x,y,h,{t,phase,walk:1,run,turn:-turn,rise:.77*(1-rise)},1);
  }
}
function slidingDoor(q,t){
  if(q<=0)return;
  const amt=ease(q);
  for(const d of [1,-1]){
    c.save();c.translate(390+(1-amt)*d*325,0);c.scale(d,1);
    rect(0,40,326,870,'#14303b38');rect(0,45,326,94,'#17151b');
    rect(0,130,326,12,'#08080d');rect(0,137,326,5,'#68504d');rect(0,142,326,8,'#08090e');
    rect(0,773,326,160,'#16171c');rect(0,772,326,9,'#04050b');rect(0,783,326,4,'#795544');
    for(let i=0;i<8;i++){rect(40,814+i*9,250,6,i%2?'#0c0b10':'#232124')}
    rect(0,45,29,850,'#07070a');rect(7,48,13,841,'#25232a');rect(8,50,3,830,'#624139');
    rect(25,151,3,627,'#779796');rect(311,48,16,851,'#121017');
    rect(37,102,255,2,'#483334');rect(36,80,254,5,'#2b1d1b');
    for(const y of [81,131,274,465,674,776,845]){
      rect(10,y,9,10,'#01040a');rect(11,y,6,6,'#794e42');rect(12,y,4,2,'#d7996e')
    }
    for(let i=0;i<68;i++){
      const [x,y,z,j]=drops[i],dx=x%272+30,dy=150+(y+t*12*z)%600;
      rect(dx,dy,2,z*15,'#c7e9ef36');rect(dx,dy+z*13,2,2,'#b4d7da99');
    }
    poly([39,168,181,151,306,365,301,456],'#acc8d412');
    poly([33,478,286,750,234,757,33,565],'#9fb8d112');c.restore()
  }
}
const cracks=Array.from({length:15},(_,j)=>{
  const path=[463,282],a=j*.419+rx()*.3;let x=463,y=282;
  const n=rx()*8+3;
  for(let i=0;i<n;i++){let b=a+rx()*.62-.31,v=rx()*52+12;x+=cos(b)*v;y+=sin(b)*v;path.push(x,y)}
  return path
});
function crack(age){
  c.save();c.globalAlpha=.7*(1-ease((age-.55)/.69));
  for(let k=0;k<cracks.length;k++){
    const p=cracks[k].slice(0,4+2*floor(age*95));poly(p,'#08101d',5);poly(p,'#bbd5ce',2);
    if(k%2===0&&p.length>=10)poly([p[6],p[7],p[6]-28,p[7]-6,p[6]-47,p[7]-19],'#bbd5ce',2)
  }
  c.restore()
}
function windshield(r,t,speed,road){
  c.save();c.beginPath();c.roundRect(808,35,904,488,39);c.clip();
  if(speed>.005){
    const roadHue=['#12232b','#151f25','#202231','#0b2121'][r.i%4];
    c.save();c.globalAlpha=speed;
    rect(805,24,950,500,roadHue);
    const v=1245+sin(road*2.7)*44,y0=311;
    glow(v,y0,348,'#44727b',.54);
    poly([v,y0-7,1940,565,616,565],'#202f37');poly([v,y0,1900,565,680,565],'#111f28');
    for(let i=0;i<32;i++){
      const n=(road*7+i)%32,q=1/(1+.38*(32-n)),dz=q*680;
      const y=y0+q*233;
      for(let d of [-1,1]){
        const x=v+dz*d,z=sin(i*49)*.3;
        const w=q*170*(1+z*.55);
        rect(x-w*.5,y-q*1940,w,q*1941,'#060f15');
        poly([x,y-1000*q,x-d*(w*2),y-q*1320,x-d*(w*2.6),y-q*1200,x-d*w*2.1,y-1245*q,x,y-860*q],'#081018');
        rect(x-d*w*.41,y-q*970,6*q,960*q,'#2a464b');
        if(i%5===0){
          const lx=x-d*131*q,ly=y-665*q;
          rect(lx,ly,12*q,y-ly,'#03050a');glow(lx,ly,144*q,'#f45813',.55);
          rect(lx-18*q,ly-24*q,38*q,52*q,'#fdda89');
        }
      }
      poly([v-2*q,y,v+6*q,y,v+9*q,y+q*q*65,v-7*q,y+q*q*65],'#a2b2a987')
    }
    for(let i=0;i<180;i++){
      const [x,y,z,j]=drops[i],d=(road*.83+z)%1,px=v+(x-836)*d;
      rect(px,y0+d*210,36*d*j+2,2,'#83b1c139')
    }
    glow(1110,510,147,'#dca966',.25);glow(1375,510,143,'#efca84',.22);c.restore();
  }else{
    const tone=['#142236','#1e3949','#10262c','#261529','#0a1e22','#192539'][r.stop.tile%6];
    rect(809,35,875,457,tone+'44')
  }
  rain(t,.92,speed*.3);streaks(t);c.restore();
}
function cabin(r,t){
  const driving=r.mode==='drive',age=r.time-r.hitAt;
  const speed=driving?ease(r.since/.58)*ease((2.48-r.since)/.71):0;
  const shake=driving?0:(age>=0?cap(1-age*1.7)**2:0);
  c.save();rect(0,0,W,H,'#020304');
  c.translate(floor(sin(t*81)*34*shake+speed*3*sin(t*9)),floor(22*shake*cos(t*51)+speed*4*sin(t*23)));
  c.drawImage($('cab'),0,0,W,H);
  windshield(r,t,speed,r.since);
  rect(0,0,W,H,"#02151029");
  c.save();c.beginPath();
  const pts=[71,65,714,65,714,339,699,343,688,359,688,724,699,750,699,879,71,879,71,747,76,739,76,359,71,348];
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.clip();
  outside(r,t);crowd(r,t);streetAir(r,t);rain(t,.81,speed);if(r.mode!=='won')slidingDoor(r.closure,t);
  if(shake||r.struck)crack(age);
  
  c.restore();
  const pulse=.47+.12*sin(2*t)+.06*cos(22*t);
  charm(t,speed,shake,portrait.matches?750:945,portrait.matches?212:293);
  glow(407,40,104,'#d7160c',pulse+shake);
  glow(877,608,55,'#ff2009',pulse*.51);
  glow(1157,706,37,'#e21110',.34);
  glow(1334,703,37,'#df1112',.34);
  aisle(r,t);
  if(shake>0)rect(0,0,W,H,'rgba(226,66,33,'+shake*.29+')');
  c.restore();
  if(portrait.matches)mini.drawImage(cv,806*cv.width/W,550*cv.height/H,866*cv.width/W,370*cv.height/H,0,0,866,370);
}
function horror(r,t){
  const age=r.mode==='lost'?2:r.since;
  const j=cap(1-age*1.16);
  rect(0,0,W,H,'#060405');
  if(r.stop.foe.effect)window.Nightmares.breach(c,r.stop.foe,age,t);
  else c.drawImage($(r.stop.foe.variant===2?'jump':'scare'+r.stop.foe.variant),floor(j*24*cos(t*98)),floor(j*21*sin(t*66)),W,H);
  if(age<.09)rect(0,0,W,H,'#d6342845');
  if(age>.82)rect(0,0,W,H,'rgba(2,5,8,'+(.78*ease((age-.82)/.67))+')')
}
return {draw(r,t){
  if(!r)front(t);
  else if(['breach','lost'].includes(r.mode))horror(r,t);
  else cabin(r,t)
}}
})();

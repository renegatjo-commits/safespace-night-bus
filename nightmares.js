/* Each apparition keeps the passenger's gait and clothes up to the threshold.
   All positions use the same physical time as the latch, even on an early pull. */
(function(w){
'use strict';
const {sin,cos,PI,round,max,min,abs}=Math;
const clamp=n=>min(1,max(0,n)), mix=(a,b,k)=>a+(b-a)*k;
function ramp(a,b,t){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
const cache={};
function scratch(key,W,H){
  let b=cache[key];
  if(!b){b=cache[key]=document.createElement('canvas');b.width=W;b.height=H}
  const g=b.getContext('2d');g.clearRect(0,0,W,H);return [b,g];
}
function mark(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(round(x),round(y),round(w),round(h))}
function cord(g,x1,y1,x2,y2,bow,width,col){
  const n=max(1,round(Math.hypot(x1-x2,y1-y2)));
  for(let i=0;i<=n;i++){
    const u=i/n;mark(g,mix(x1,x2,u)+4*u*(1-u)*bow,mix(y1,y2,u),width,width,col)
  }
}
// An articulated column. Each ring follows the local bend, with tendons on both sides.
function spine(c,x,y,u,v,h,t,k,dir){
  if(k<=.01)return;
  const [canvas,g]=scratch('spine',184,244);
  const a=92,b=33,X=(u-x)*80/h,Y=(y-v)*80/h;
  const bend=dir*(12+6*sin(3.21*t))*k;
  const rings=max(5,round(Y/4.2));
  for(let j=0;j<=rings;j++){
    const r=j/rings,off=sin(r*PI),cx=a+X*(1-r)+bend*off+2*sin(t*4+r*7)*off,cy=b+Y*r;
    const d=9+3.4*cos(2*PI*r)+k*2*sin(j*4);
    for(const side of [-1,1]){
      const x0=cx+side*d,x1=x0+side*(4+off*4);
      cord(g,x0,cy,x1,cy+6,side*1,3,'#0b070f');
      cord(g,x0,cy,x1,cy+5,side*1,1,side<0?'#ab9894':'#705964');
    }
    mark(g,cx-d,cy,d*2,8,'#0c0910');mark(g,cx-d+2,cy+1,d*2-4,5,'#4e202e');
    mark(g,cx-d+1,cy,round(d*1.52),2,'#754a46');
    mark(g,cx-3,cy,7,5,'#25131a');mark(g,cx-4,cy+1,7,3,'#9b8272');
    mark(g,cx-3,cy,5,2,'#dfcdb0');mark(g,cx+3,cy+2,3,1,'#664644');
    mark(g,cx-d,cy+1,2,4,'#a99a8b');
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const dx=s*(6+i*1.9);
    cord(g,a+X+dx,b,a+dx*1.4,b+Y,bend*(.6+.34*sin(i*3.1))+s*3*sin(t+i),1,
      ['#110916','#b39b86','#481f25','#1c111b','#c4b8a6'][i]);
  }
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=ramp(.01,.17,k);
  c.drawImage(canvas,x-a*h/80,v-b*h/80,184*h/80,244*h/80);c.restore();
}
// The skull, two jaws and a set of independently moving inner teeth.
// The upper and lower arcades retain their shape when the throat unfolds.
function throat(c,x,y,h,k,t,angle){
  const [b,g]=scratch('throat',188,294);
  const src=document.getElementById('shifts'),side=src.width/2,sz=166;
  const drop=round(96*k),half=94,cut=111;
  function slice(top,bot,y0){
    g.drawImage(src,0,top*src.height/sz,side,(bot-top)*src.height/sz,half-sz/2,y0,sz,bot-top);
  }
  if(drop>0){
    for(let i=0;i<drop;i++){
      const u=i/drop,z=sin(PI*u),w=round(15+1.5*sin(6*u+t*4)+z*(4+2*sin(13*u+2*t)));
      const a=half+round(2.6*z*sin(6*u+t*5)),y0=i+cut;
      mark(g,a-w-2,y0,2*w+4,1,'#07040b');
      for(const d of [-1,1]){
        const edge=a+d*w,noise=sin(i*18.2+d);
        mark(g,edge-3,y0,6,1,noise>.5?'#695251':'#40303a');
        mark(g,edge-1,y0,2,1,noise>.1?'#bd9c7e':'#8c6b5b');
        mark(g,edge-4*d-2,y0,4,1,'#581726');
        mark(g,edge-6*d-1,y0,3,1,noise>.3?'#461122':'#270d19');
        if(i%5===0)mark(g,edge-3*d,y0,2,1,'#e3b18d');
        if(i%8===0&&i>8&&i<drop-6){
          const len=round(5+3*sin(i*t*.032+d*2)+2*z);
          cord(g,edge-d*4,y0,edge-d*(len+4),y0+3*d,1,2,'#8e5e50');
          cord(g,edge-d*4,y0,edge-d*(len+5),y0+2*d,0,1,'#ebd9b2');
        }
      }
      if(u>.3&&u<.79){
        const edge=a+round(z*4*sin(u*6+t*3));
        mark(g,edge-4,y0,8,1,'#220c16');mark(g,edge-2,y0,3,1,'#3f101a');
      }
    }
    for(let i=0;i<16;i++){
      const d=i%2?1:-1,r=13+(i%7)*1.45;
      cord(g,half+d*r,cut-15,half+d*(r*.69),cut+drop+20,
        d*(5+4*sin(19*i+t*3)),1,['#0f0b0d','#856566','#300d1e','#773544'][i%4]);
    }
    for(let i=0;i<4;i++){
      const x0=half+sin(i*2.7+1)*9;
      cord(g,x0,cut-7,x0+sin(i*1.43)*5,cut+drop+8,1.3*sin(t*3+i),1,'#f1d8ce42');
    }
  }
  slice(0,cut,0);slice(cut,sz,cut+drop);
  // Tiny wandering reflections in the two sockets stay locked on the driver.
  for(const d of [-1,1]){
    const x0=half+d*15.65,y0=64;
    mark(g,x0-3,y0-3,6,7,'#0b0407');mark(g,x0-2,y0-2,4,4,'#c47955');
    mark(g,x0-1+.8*sin(t*5),y0-1,2,2,'#fff6dc');
    mark(g,x0+1,y0-2,1,1,'#fff');
  }
  c.save();c.translate(x,y);c.rotate(angle);
  const s=h/111;c.imageSmoothingEnabled=false;c.drawImage(b,-94*s,-64*s,188*s,294*s);c.restore();
}
function head(c,p,x,y,h,o){
  const {kind,k,t,dir,charge,leave}=o.haunt;
  const bend=sin(t*3.42+p.portrait)*.09;
  const plain=(x1,y1,m,v,a=0,zoom=1)=>{
    c.save();c.translate(x1,y1);c.rotate(a);
    w.Portrait.draw(c,p,0,0,h*zoom,{...o,profile:0,haunt:null,incursion:m?{amount:m,variant:v}:null});c.restore()
  };
  if(kind==='tentacles'){
    if(k<.77){
      c.save();c.globalAlpha*=1-ramp(.45,.77,k);
      plain(x,y,.28*k,2,bend*k);c.restore();
    }
    w.Tentacles.draw(c,x,y,h*(1+1.16*charge),k,t,dir,charge);
  }else if(kind==='vampire'){
    w.Vampire.draw(c,p,x,y,h*(1+1.42*charge),k,t,dir,charge);
  }else if(kind==='mantle'){
    plain(x,y,.385*ramp(.13,.74,k),2,-dir*.16*k);
  }else if(kind==='inverted'){
    const turn=ramp(.12,.79,k);
    const r=dir*(PI*turn+.22*sin(turn*PI*2)+.18*k+bend*k);
    const a=dir*h*k*(.19+.13*sin(PI*turn)),d=h*(.2*k-.35*sin(PI*turn));
    spine(c,x,y+.52*h,x+a,y+d,h,t,k,dir);
    plain(x+a,y+d,.3*ramp(.04,.44,k)+.7*ramp(.67,1,k),3,r,1+.32*k+2.55*charge);
  }else{
    const lift=k*(1.61-.37*charge);
    const dx=h*dir*k*(.49+.32*sin(4*t)+.21*charge);
    const X=x+dx,Y=y-lift*h;
    spine(c,x,y+h*.54,X,Y,h,t,k,dir);
    const stage=ramp(.50,.73,k),a=k*(bend+.12*dir)+leave*.47;
    if(stage<1){
      c.save();c.globalAlpha*=(1-stage);
      plain(X,Y,ramp(.03,.675,k),2,a,1+.18*k);c.restore()
    }
    if(stage>0){
      c.save();c.globalAlpha*=stage;
      throat(c,X,Y,h*(1.14+.27*k+1.83*charge),ramp(.55,1,k),t,a);c.restore()
    }
  }
}
function figure(c,f,q,T,t,leave=0,detail=false){
  const kind=f.effect,dir=f.side||Math.sign(f.lane)||1;
  const phase=clamp((T-f.start)/(f.hit-f.start)),end=max(0,T-f.hit);
  const charge=detail?0:clamp((phase-.38)/.62)**2.32*(1-.54*leave);
  const k=f.near?ramp(.012,.67,phase):
    (.71*ramp(.23,.99,clamp((T-f.enter)/(f.start-f.enter)))+.29*ramp(0,.48,phase));
  const strength=kind==='tower'?1-.195*k:kind==='inverted'?1-.07*k:1;
  const recoil=1-.12*ramp(.025,.25,end)+.036*sin(end*25)*Math.exp(-5*end);
  const scale=q.h*strength*(1-leave*.13);
  let x=q.x,y=q.y,h=scale;
  if(charge>0){
    const target=kind==='mantle'?1730:kind==='tower'?854:kind==='inverted'?1130:913;
    h=mix(scale,target*recoil,charge);
    const aim=kind==='tower'?455-h*.175*dir*(.7+.3*sin(4*t)):455;
    x=mix(q.x,aim,charge)+sin(52*t)*5*charge;
    const top=kind==='tower'?278:kind==='mantle'?439:kind==='inverted'?440:352;
    y=mix(q.y,top+h*(kind==='tower'?1.113:kind==='mantle'?.581:.866),charge);
  }
  y+=leave*q.h*.37;
  c.save();c.globalAlpha*=q.opacity*(1-ramp(.5,1,leave));
  w.Travellers.draw(c,f.person,x,y,h,{t,phase:q.phase,walk:q.walk*(1-ramp(.67,1,phase)),rise:q.rise,
    haunt:k>0?{kind,k,t,dir,charge,leave}:null});
  if(kind==='mantle'&&k>0)w.EyeDrape.draw(c,x,y,h,k,t);
  c.restore();
}
// Each breach belongs to the figure that crossed the threshold.
function breach(c,f,age,t){
  const fade=1-ramp(0,.65,age),pulse=1+.09*sin(22*age)*fade;
  const x=836+fade*(29*sin(77*t)+93*sin(13*t)),y=470+fade*29*cos(44*t);
  c.save();c.imageSmoothingEnabled=false;
  if(f.effect==='tentacles'){
    w.Tentacles.draw(c,x,y-54,(614+206*ramp(0,.3,age))*pulse,1,t,f.side||1,1);
  }else if(f.effect==='vampire'){
    w.Vampire.draw(c,f.person,x,y-180,(850+280*ramp(0,.3,age))*pulse,1,t,f.side||1,1);
  }else if(f.effect==='mantle'){
    const h=(3780+2760*ramp(0,.34,age))*pulse;
    w.EyeDrape.draw(c,x,y+h*.581,h,1,t);
  }else if(f.effect==='tower'){
    const size=pulse*(741+475*ramp(0,.41,age));
    throat(c,x,y-size*.201,size,.94+.06*sin(t*20),t,-.13+.14*fade*cos(t*25));
  }else{
    const size=pulse*(810+305*ramp(0,.4,age));
    c.translate(x,y+size*.22);c.rotate(PI+.12+fade*.22*sin(37*t));
    w.Portrait.draw(c,f.person,0,0,size,{profile:0,incursion:{variant:3,amount:1}});
  }
  c.restore();
}
w.Nightmares={figure,head,breach};
})(window);

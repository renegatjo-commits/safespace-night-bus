/* The watcher's coat. Local grid, 260 pixels from head to sole.
   Hands draw apart first; the weight of the hem follows. */
(function(world){
'use strict';
const W=288,H=264,C=W/2, {abs,round,sin,cos,min,max,sqrt,floor,PI}=Math;
let canvas,g,im,px,tissue;
const waveLUT=Float32Array.from({length:2048},(_,k)=>sin(k*PI/1024));
const wave=x=>waveLUT[((x*325.9493)|0)&2047];
const ramp=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const lerp=(a,b,u)=>a+(b-a)*u;
const palette=s=>s.split(' ').map(h=>0xff000000|parseInt(h.slice(4),16)<<16|parseInt(h.slice(2,4),16)<<8|parseInt(h.slice(0,2),16));
const cloth=palette('03040a 070811 0c0e1b 101524 161e2e 202d41 2e4055 455971 748899'),
 silk=palette('0c050c 190912 280913 380e19 511321 6d1d2b 892e38 b14a46 d47a65'),
 brass=palette('120e11 352326 553c32 805940 b28457 e5be86 ffedbc'),
 bone=palette('08060c 23161e 42292d 62413f 805d50 a1846a c4b193 f1dfbc'),
 wet=palette('03030a 09050c 11070f 210d14 3d131a 5b1d23 842d2c aa4a3e d67359 fdb089'),
 white=palette('47131c 7f3833 b0614d c98264 dfaa86 f0d5aa fff5d0 fffff5'),
 irises=[palette('130b12 45131a 7a2c1f c75a26 e99739 fbc85b ffe194'),palette('070e15 14282e 244944 3c7465 71a187 96ccaa daefd0'),palette('14090f 41121d 781d2b a72c27 d44532 f47b49 ffe0ad')];
const noise=new Uint8Array(W*H);
for(let i=0,n=458202;i<noise.length;i++){n=(Math.imul(n,1664525)+1013904223)|0;noise[i]=n>>>24}
function dot(x,y,c){x=C+round(x);y=round(y);if(x>=0&&x<W&&y>=0&&y<H)px[y*W+x]=c}
function ball(x,y,r,c){
 x=round(x);y=round(y);for(let v=-floor(r);v<=r;v++){
   const k=floor(sqrt(r*r-v*v));px.fill(c,(y+v)*W+x+C-k,(y+v)*W+x+C+k+1);
 }
}
function line(x,y,a,b,c,r=0){
 const n=max(1,Math.ceil(max(abs(x-a),abs(y-b))));
 for(let i=0;i<=n;i++){const u=i/n;if(r)ball(lerp(x,a,u),lerp(y,b,u),r,c);else dot(lerp(x,a,u),lerp(y,b,u),c)}
}
// Distinct sockets on a common sheet of living tissue. Widest aperture first.
const eyes=[
 [0,109,27,-.025],[-16,78,11,-.19],[12,75,10,.21],[0,62,6,-.04],
 [-39,88,9,-.45],[35,87,9,.36],[4,87,5,.24],[-41,111,10,.21],[43,110,12,-.28],
 [-60,102,5,-.4],[59,99,5,.36],[-57,128,8,.35],[54,129,8,-.25],[-31,133,14,-.38],[29,132,13,.4],
 [-6,135,6,-.1],[2,151,15,-.04],[-51,151,9,-.05],[46,151,9,.31],
 [-27,158,7,.14],[26,160,6,-.3],[-38,177,12,-.32],[36,175,10,.25],
 [-10,173,8,.21],[11,176,7,-.14],[0,195,11,.17],[-24,199,7,.12],[24,195,6,-.36],
 [-12,213,5,-.24],[11,215,5,.35],[-53,169,4,.02],[58,149,4,-.23],
 [-46,198,5,-.3],[42,194,5,.15],[-7,229,4,-.25],[0,166,3,.04]
];
function eye(i,open,t){
 const [x,y,r,slope]=eyes[i],b=!!i,m=r*(b?.51:.525);
 const delay=b?.26+.18*(i*37%11)/10+.12*abs(x)/55:.44;
 const clock=t*(b?.59+.04*(i%9):.52)+i*1.713;
 const blink=clock%1;
 const aperture=ramp(delay,delay+.235,open)*(1-(ramp(.75,.806,blink)-ramp(.806,.907,blink))*(b?.99:.62));
 const turn=sin(floor(clock*2)*4.41+i*.94)*.14*(b?1:.45);
 const u0=round(r*(-x*.0032+turn+.06*sin(t*2.7))),v0=round(m*(.12*sin(t*2+i)+.0015*(109-y)));
 const iris=irises[i%3],ir=m*.98;
 const radius=ir*(.42+.065*sin(t*3+i*1.92));
 for(let u=-r-3;u<=r+3;u++){
   const h=u/r,z=max(0,1-h*h),arch=z*(1.14-.14*z);
   const shift=round(u*slope);
   const top=-m*arch*aperture,low=m*.86*arch*aperture;
   for(let v=-Math.ceil(m+6);v<=m+5;v++){
     const j=(v+shift+y)*W+x+u+C,n=noise[j];let col;
     if(abs(u)>r){
       if(abs(v)<2&&n>69)px[j]=wet[n%4+2]; continue;
     }
     if(v<top||v>low||aperture<.05){
       const gap=max(top-v,v-low),crust=gap-.9*z;
       if(gap>m*.36+2.5)continue;
       if(gap<=1)col=wet[0];
       else if(crust<1.6)col=wet[v>0&&n>115?8:5];
       else if(crust<2.6)col=wet[v>0&&n>227?9:4];
       else if(gap<m*.32+2)col=wet[n%3+1];
       else col=wet[n%3+2];
     }else{
       const xx=u-u0,yy=v-v0,len=xx*xx+yy*yy,topshade=(v-top)/(m+.01);
       if(len<radius*radius)col=wet[0];
       else if(len<ir*ir){
         const thread=sin(Math.atan2(yy,xx)*22+sin(len*.031)*.8);
         const index=round(2.6+1.4*thread+(yy/ir)*1.6+1.1*(1-len/(ir*ir)));
         col=iris[len>ir*ir*.82?0:min(6,max(1,index))];
       }else{
         const vein=(abs(v-m*(.27*sin(u*.56+i)+.15))<.61||abs(v+m*.34-sin(u*.76)*.75)<.45)&&abs(h)>.64;
         col=white[vein?1:max(0,min(6,round(6-4.1*h*h-2.1*abs(v)/m)))];
       }
       if(topshade<.14)col=wet[2];
       if(low-v<.61&&n>148)col=white[5];
       if((xx+.32*ir)**2+(yy+.31*ir)**2<max(1.1,ir*.145)**2)col=white[7];
       if((xx-.28*ir)**2+(yy-.18*ir)**2<1.1)col=white[6];
     }
     px[j]=col;
   }
 }
}
function hands(d,s,p,t){
 const lift=ramp(0,.27,p),pull=lerp(0,1,s);
 const Y=lerp(135,91,lift)-8*pull+1.6*sin(t*5+d)*lift;
 const X=lerp(42,19,lift)+62*pull;
 const elbow=43+12*lift+36*pull,ey=102+10*lift-9*pull;
 const ax=34+10*pull,ay=64-5*pull;
 const wx=X+8*lift,wy=Y+7*lift;
 function rod(a,b,u,v,k,r){line(d*a,b,d*u,v,k,r)}
 // Folded sleeves, shadowed cuffs and a frayed metallic braid.
 for (const [a,b,u,v] of [[ax,ay,elbow,ey],[elbow,ey,wx,wy]]){
   for(const [w,j] of [[10,0],[9,5],[8,2],[6,3],[4,2],[1,1]])rod(a,b,u,v,cloth[j],w);
   for(let i=1;i<=5;i++){
     const x=lerp(a,u,i/6),y=lerp(b,v,i/6);
     rod(x-6,y+3,x+4,y-2,cloth[1],1);rod(x-6,y+4,x+2,y,cloth[4]);
   }
 }
 ball(d*wx,wy,9,cloth[0]);ball(d*wx,wy,8,brass[3]);ball(d*wx,wy,7,cloth[3]);ball(d*wx,wy,5,cloth[0]);
 for(let j=0;j<10;j++)dot(d*(wx+7*cos(j*.63)),wy+7*sin(j*.63),brass[5]);
 function boneLine(a,b,u,v,thick){
   rod(a,b,u,v,bone[0],thick+1);rod(a,b,u,v,bone[2],thick);
   rod(a,b-1,u,v-1,bone[5],max(0,thick-.8));rod(a,b-1,u,v-1,bone[6]);
 }
 boneLine(wx,wy,X,Y,4);
 // The knuckles fan out as each crooked nail hooks into the facing.
 for(let i=3;i>=0;i--){
   const off=i*4-6,wave=sin(t*4+d*1.6+i*1.5);
   const tx=X-(7+2*sin(PI*i/3))*lift+off*(1-lift)*.5;
   const ty=Y+off*lift+7*(1-lift);
   const bx=tx-(5+(i===1?2:0)+wave*.8)*lift,by=ty+(1-lift)*5-2+wave;
   const nx=bx-lift*(3+.7*wave),ny=by+4+(1-lift)*2;
   boneLine(X+2,Y+off*.4,tx,ty,1.55);
   boneLine(tx,ty,bx,by,1.3);
   boneLine(bx,by,nx,ny,1);
   ball(d*tx,ty,1.8,bone[4]);dot(d*tx,ty-1,bone[7]);
   dot(d*bx,by-1,bone[7]);rod(nx,ny,nx-2,ny+3,bone[1]);dot(d*nx,ny,bone[7]);
   rod(X+3,Y+off*.5,tx+2,ty,bone[4]);
 }
}
function draw(c,x,y,h,open,t){
 if(!(open>0&&h>0))return;
 if(!canvas){
   canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
   g=canvas.getContext('2d');im=g.createImageData(W,H);px=new Uint32Array(im.data.buffer);
 }
 const p=min(open,1),stretch=ramp(.21,.72,p),snap=sin(PI*ramp(.52,.89,p));
 const grip=stretch+snap*.066;
 px.fill(0);
 // Black lining visible beneath layered pleats. Branching veins root into
 // the sockets. Lids remain hidden until the edges are drawn apart.
 if(p>.2){
   if(tissue)px.set(tissue);else{
   for(let v=47;v<236;v++){
     const r=round(min(79,(v-44)*1.88,44+(236-v)*.68));
     px.fill(wet[0],v*W+C-r,v*W+C+r+1);
   }
   for(let i=0;i<eyes.length;i++){
     const [a,b,r]=eyes[i];
     for(let k=0;k<6;k++){
       const angle=2*PI*k/6+sin(i+5*k);
       let X=a,Y=b;
       for(let j=1;j<=6;j++){
         const dx=cos(angle+sin(j*3+i)*.45)*(r*.28+1.36),dy=sin(angle+sin(j*1.8+i)*.38)*(r*.29+1.55);
         line(X,Y,X+dx,Y+dy,wet[1+(k+j)%3]);X+=dx;Y+=dy;
       }
     }
   }
   tissue=px.slice();
   }
   for(let j=eyes.length-1;j>=0;j--)eye(j,p,t);
 }
 px.fill(0,0,43*W);px.fill(0,236*W);
 for(const d of [-1,1]){
   const beat=sin(t*4.4+.42*d);
   for(let v=43;v<=247;v++){
     const a=max(0,(v-86)/161);
     const pull=ramp(.21+.125*a,.72+.17*a,p)+snap*.066;
     const flutter=sin(a*8-t*5+d)*pull;
     const fan=35+22*a+5*sin(a*PI);
     const top=min(1,max(0,(v-43)/13)),flare=ramp(47,103,v);
     const edge=round((fan+pull*(40+23*(1-a))*(.26+.74*flare)+a*flutter*6+5*beat*pull*a)*(.48+.52*top)+13*ramp(64,85,v)*(1-a));
     const aperture=(min(65,(v-47)*1.44)+2*beat-a*28+5*a*flutter)*pull;
     const lip=max(0,round(aperture*(1-ramp(207,239,v)*.62)));
     const margin=max(lip,edge),border=v*W+C;
     if(d<0)px.fill(0,border-C,border-margin);else px.fill(0,border+margin,border+C);
     const w=edge-lip,band=4+pull*(9+14*a+4*sin(PI*a)),shift=sin(v*.061+d+t*2)*a;
     for(let u=lip;u<edge;u++){
       const j=v*W+C+d*u,n=noise[j],f=(u-lip)/max(w,1);
       const ridge=wave(36*f+shift+2.4*a+wave(f*13+a*5)+d*.3);
       const drop=5+5*ridge+4*wave(14*f)+pull*(f*23+4*beat);
       if(v>242-drop&&u>30){px[j]=0;continue}
       const dist=u-lip;
       let color;
       if(dist<1.6)color=wet[1];
       else if(dist<band){
         const z=4+1.4*ridge+1.25*wave(f*52-a*8)+.82*wave(.21*v-f*8+1.57);
         color=silk[min(8,max(1,round(z+(n>201?.54:0))))];
       }else{
         const z=3+1.37*ridge+1.8*wave(f*22+shift+a*7)+.63*wave(f*53-a*5+1.57);
         color=cloth[min(7,max(1,round(z-(n<21?1:0))))];
       }
       if(abs(dist-band)<.92||dist===2)color=brass[n>179?4:2];
       if(abs(dist-band-3)<.66&&(v%5)<3)color=brass[3];
       if(dist<band-2&&dist>3&&abs(dist-band*.48-2*wave(v*.33+1.57))<.69)color=brass[n>115?4:2];
       if(u>=edge-1)color=cloth[0];
       else if(u>=edge-2&&n>85)color=cloth[6];
       px[j]=color;
     }
   }
   // The broken clasp and dangling halves of the watch chain.
   const ax=d*(6+stretch*20),ay=60+2*beat;
   ball(ax,ay,5,brass[0]);ball(ax,ay,4,brass[3]);ball(ax,ay,3,brass[5]);ball(ax,ay,2,wet[4]);dot(ax-1,ay-1,wet[9]);
   for(let k=1;k<=10;k++){
     const x0=ax+d*(-k*.55*(1-stretch)+k*stretch*(.83+.45*sin(t*6+d)));
     const y0=ay+7*sin(PI*k/10)*(1-stretch)+stretch*k*2;
     ball(x0,y0,1.3,brass[1]);dot(x0,y0,brass[k%2?5:3]);
   }
   hands(d,grip,p,t);
 }
 g.putImageData(im,0,0);
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=ramp(0,.14,p);
 c.drawImage(canvas,round(x-C*h/260),round(y-h),round(W*h/260),round(H*h/260));
 c.restore();
}
world.EyeDrape={draw};
})(window);

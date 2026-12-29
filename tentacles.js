/* The brine sleeper. Procedural mantle, hooked gullet, sucker rows and
   individually articulated feelers. Origin is the passenger's eye line. */
(function(w){
'use strict';
const S=138,W=620,H=588,C=310,Y=157;
const {sin,cos,sqrt,round,abs,min,max,PI,atan2,hypot}=Math;
const smooth=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const colors=s=>s.split(' ').map(h=>0xff000000|parseInt(h.slice(4),16)<<16|parseInt(h.slice(2,4),16)<<8|parseInt(h.slice(0,2),16));
const scale=colors('03030a 060712 0a1020 131a31 1a2841 223552 304862 456680 648c99 82bbbe c0ece0');
const skin=colors('03030a 090815 120e21 21152b 301f3b 482b50 623c69 885777 a98191 d3a6a2 f6cdba');
const lip=colors('030209 130812 27101b 431621 5a2026 783233 954538 bf6147 cd8658 dba070 f5ce92');
const gold=colors('050710 171017 2b1d1b 4a3124 66472e 906139 b58955 d49e5c e0ba73 f3dcaa fff0c3');
const light=colors('020508 132539 2b4a58 3f6b6b 558374 7faca1 96c5a5 b4e7b5 d0f6c2 e8ffdf fffffa');
let buffer,g,image,pixels,lastStep=-1,lastGrowth=-1,lastCharge=-1;
const noise=new Uint8Array(W*H),wave=new Float32Array(4096);
for(let n=0,r=621;n<noise.length;n++){r=(Math.imul(r,1664525)+1013904223)|0;noise[n]=r>>>24}
for(let n=0;n<4096;n++)wave[n]=sin(n*PI/2048);
const vib=x=>wave[((x*651.899)|0)&4095];
function at(x,y){return (round(y)+Y)*W+C+round(x)}
function dot(x,y,color){pixels[at(x,y)]=color}
function ball(x,y,r,color){
 const pos=at(x,y);
 for(let a=-floor(r);a<=r;a++){let n=floor(sqrt(r*r-a*a)),j=pos+a*W;pixels.fill(color,j-n,j+n+1)}
}
const floor=Math.floor;
function line(x,y,a,b,color,r=0){
 const steps=max(1,Math.ceil(max(abs(x-a),abs(y-b))));
 for(let j=0;j<=steps;j++){const v=j/steps,m=x+(a-x)*v,n=y+(b-y)*v;if(r)ball(m,n,r,color);else dot(m,n,color)}
}
// Each row stores local centreline knots and true radius. The knots compress
// and roll toward the driver in the attack rather than scaling a flat image.
const branches=[
 [[50,0,9],[83,1,7],[106,-28,6],[103,-62,5],[125,-84,4],[166,-86,3],[179,-58,2],[165,-41,1],[147,-55,0]],
 [[47,18,12],[86,21,10],[125,60,8],[154,61,6],[177,22,4],[197,24,3],[201,49,1],[191,58,0]],
 [[39,22,12],[52,94,10],[106,137,8],[157,139,7],[177,169,5],[158,198,3],[132,205,2],[120,183,0]],
 [[12,47,10],[17,101,10],[4,155,8],[20,205,6],[63,223,4],[57,261,3],[40,282,1],[32,308,0]],
 [[45,12,16],[78,26,16],[114,4,14],[146,-9,12],[174,9,10],[166,40,9],[143,44,6],[134,28,4],[144,19,0]],
 [[34,24,19],[60,66,19],[116,85,17],[137,119,15],[119,146,11],[86,150,9],[76,180,7],[99,199,5],[114,187,3],[110,174,0]],
 [[12,42,13],[25,74,15],[62,102,13],[72,133,10],[48,167,8],[32,207,7],[53,248,4],[31,280,2],[23,304,0]],
 [[21,31,9],[31,69,9],[12,102,8],[8,134,6],[24,153,4],[34,129,2],[27,125,0]]
];
function cup(x,y,r,ux,uy,k){
 const R=round(r+1),nx=-uy,ny=ux;
 for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){
   const a=(u*ux+v*uy)*1.17,b=u*nx+v*ny;
   const d=(a*a+b*b)/(r*r);
   if(d>1.18)continue;
   const p=at(x+u,y+v),n=noise[p],lit=(v+u*.44)<0;
   if(d<.19)pixels[p]=lip[0];
   else if(d<.38)pixels[p]=lip[lit?2:n>135?6:5];
   else if(d<.74)pixels[p]=(k%4?lip:gold)[lit?(n>120?9:7):4];
   else if(d<.94)pixels[p]=skin[lit?5:3];
   else pixels[p]=skin[0];
 }
 if(r>2.65)dot(x-r*.5,y-r*.41,gold[10]);
}
const spline=(a,b,c,d,p)=>b+.5*p*(c-a+p*(2*a-5*b+4*c-d+p*(3*(b-c)+d-a)));
function limb(index,sign,grow,t,charge){
 if(grow<.02)return;
 const back=index<4,side=sign,base=branches[index],len=base.length-1,phase=t*(back?1.87:2.39)+sign*1.54+index*2.15;
 const knots=base.map(([x,y,r],j)=>{
   const w=j/len,f=smooth(0,.52,w),s=phase-5.3*w;
   const reach=index===5?1:index===4?.72:index===6?.47:0;
   const push=charge*reach*sin(PI*w*.86);
   const roll=sin(s+.45)*w*16;
   return [sign*(x*(1-push*.38)+f*(sin(s)*15+roll)+5*w*sign),
    y+f*(12*cos(s*1.25)+.16*y*sin(s*.87))+push*16,
    r*(.24+.76*smooth(0,.62,grow))*(1+push*1.03+.048*cos(phase*2-12*w))];
 });
 let travel=0,prevX=knots[0][0],prevY=knots[0][1],next=13;
 const cups=[];
 for(let n=0;n<len&&n<len*grow;n++){
   const A=knots[max(0,n-1)],B=knots[n],D=knots[n+1],E=knots[min(len,n+2)];
   const steps=ceil(1.26*hypot(B[0]-D[0],B[1]-D[1]))+5;
   for(let j=1;j<=steps;j++){
     const v=j/steps,u=(n+v)/len;if(u>grow)break;
     const x=spline(A[0],B[0],D[0],E[0],v),y=spline(A[1],B[1],D[1],E[1],v);
     const dx=x-prevX,dy=y-prevY,dl=sqrt(dx*dx+dy*dy);
     if(dl<.001)continue;
     prevX=x;prevY=y;travel+=dl;
     const ux=dx/dl,uy=dy/dl,nx=-uy,ny=ux;
     const r=max(.8,spline(A[2],B[2],D[2],E[2],v)*smooth(0,.17,grow-u));
     const turn=side*(.42+.26*vib(phase*.47-travel*.033)),sun=-nx*.63-ny*.73;
     const wrinkle=vib(travel*.91+.5*vib(travel*.55)),ring=vib(travel*.32+.31*wrinkle);
     for(let q=-r;q<=r;q+=.99){
       const z=q/r,depth=sqrt(max(0,1-z*z)),a=at(x+nx*q,y+ny*q);
       const m=noise[a],n=m>208?1:m<36?-1:0;
       const inner=abs(z-turn)<.43;
       const lightness=depth*.76+sun*z*.67;
       let tone=round(1.58+3.46*lightness+ring*.74+.6*wrinkle+n-(back?1.18:0));
       const spec=abs(z-sun*.54);
       if(spec<.092&&wrinkle>-.42)tone+=m>140?3:2;
       const material=inner?(back?skin:lip):(z*side<-.32?scale:skin);
       const shade=abs(z)>.92?(sun*z>.18&&!back?scale[m>160?7:4]:scale[0]):material[max(1,min(9,tone))];
       pixels[a]=pixels[a+1]=pixels[a+W]=pixels[a+W+1]=shade;
     }
     if(!back&&travel>next&&r>2.1){
       const a=r*turn; cups.push([x+a*nx,y+a*ny,max(1.35,r*.34),ux,uy,cups.length]);
       if(r>8)cups.push([x+(a-side*r*.51)*nx+ux*r*.3,y+(a-side*r*.51)*ny+uy*r*.3,r*.166,ux,uy,cups.length]);
       next=travel+max(4,r*.86);
     }
   }
 }
 for(const a of cups)cup(...a);
}
const ceil=Math.ceil;
// Blanched lenses, sunken into folds of bruised membrane.
function lens(x,y,r,i,t,growth){
 if(growth<=0)return;
 const R=r*growth,a=ceil(R*1.58),p=t*(.46+i*.021)+i*2.11;
 const jitter=.055*sin(p*16)+.058*sin(floor(p*4)*7.63);
 const blink=1-.81*(smooth(.84,.89,p%1)-smooth(.89,.97,p%1));
 const ov=.97*blink;
 for(let v=-a;v<=a;v++)for(let u=-a;u<=a;u++){
   const z=at(x+u,y+v),n=noise[z],dist=(u*u+v*v)/(R*R);
   if(dist>2.31)continue;
   const d=(u*u+v*v/(ov*ov))/(R*R);
   if(d>.88){
     let shade=0;
     if(dist>1.15)shade=n>202?3:2;
     if(d<1.53)shade=v<0?5:4;
     if(d<1.16)shade=1;
     pixels[z]=(d<1.53?gold:skin)[shade+n%2];
     continue;
   }
   const c=((u-jitter*R)**2+(v+.024*R)**2)/(R*R),dusk=v/R;
   const streak=vib(atan2(v,u)*15+i+c);
   const shade=round(8-4.8*d+.71*streak+1.1*dusk+.8*(n/256-.5));
   pixels[z]=light[c<.056?5:c<.15?8:max(1,min(10,shade))];
   if((u+.3*R)**2+(v+.35*R)**2<max(1.4,R*.18)**2)pixels[z]=light[10];
 }
 if(R>3){dot(x+R*.36,y+R*.36,light[10]);dot(x-R*.27,y-1.11*R,gold[9])}
}
function gullet(k,t,charge){
 const y=38+charge*6,r=(21+1.3*sin(8*t)+charge*12)*smooth(.26,.65,k);
 if(r<2)return;
 const a=ceil(r*1.67);
 for(let v=-a;v<=a;v++)for(let u=-a;u<=a;u++){
   const angle=atan2(v,u),d=sqrt(u*u+v*v*.86)/r;
   const teeth=1+.07*vib(angle*7+t)+.04*vib(angle*23);
   if(d>1.25*teeth)continue;
   const p=at(u,y+v),n=noise[p];
   if(d<.42)pixels[p]=lip[0];
   else if(d<.86)pixels[p]=lip[max(1,round(2.6+1.25*vib(angle*20+d*3)+.5*vib(d*24)))];
   else pixels[p]=lip[max(1,min(9,round(5+1.71*vib(angle*18)+1.4*vib(d*37)+n*.006-2*d)))];
 }
 for(let layer=1;layer>=0;layer--){
   const count=layer?17:25;
   for(let i=0;i<count;i++){
     const a=2*PI*i/count+(layer?.11:0),outer=r*(layer?.59:.97);
     const inner=outer*(.44+.26*(.5+.5*sin(i*57.3)))+.7*sin(t*5+i);
     const x=cos(a)*outer,v=y+sin(a)*outer*1.09;
     const ex=cos(a+.12)*inner,ey=y+sin(a+.12)*inner;
     const R=layer?.75:max(1,round(r*.054));
     line(x,v,ex,ey,lip[0],R);
     line(x,v,(x+ex)/2,(v+ey)/2,gold[layer?3:6],R);
     line(x,v,ex,ey,gold[layer?5:9]);dot(ex,ey,gold[layer?6:10]);
     dot(x,v-1,lip[8]);
   }
 }
}
function dome(k,t,charge){
 const swell=smooth(.19,.72,k),breath=sin(t*3.13)*1.58,head=42+23*swell+breath;
 const apex=-49-41*swell-charge*7,base=56+17*swell;
 const middle=(apex+base)/2,half=(base-apex)/2;
 for(let v=ceil(apex);v<base;v++){
   const z=(v-middle)/half,bank=sqrt(max(0,1-z*z)),x0=sin(v*.054+t*2)*swell*1.9;
   const width=head*bank*(1.008+.041*sin(v*.094)-.19*smooth(.28,.92,z));
   for(let u=-floor(width);u<=width;u++){
     const pos=at(u+x0,v),n=noise[pos],q=u/width,zz=sqrt(1-q*q),a=abs(q);
     const fold=abs(u)+v*.06+3.3*vib(v*.064+a*3.7)+2.5*vib(v*.077-a*9)+4.2*vib(a*7-z*2);
     const crack=abs(vib(fold*.23-2*vib(z*2.3)));
     const emergence=(abs(u)*.005+abs(v-14)*.0031+.065*vib(fold*.32)+.067*vib(v*.3+u*.09)+n*.00037);
     if(k<.73&&emergence>k-.07)continue;
     const sun=.58*zz*bank-.41*q-.38*z;
     const fine=vib(fold*1.44+vib(v*.72));
     let tone=round(1.05+4.4*sun+1.42*crack+fine*.48+n*.005);
     const grooves=abs(vib(fold*.235+vib(z*2)*.7));
     if(grooves<.17)tone-=2;
     const palate=(grooves<.24&&n>142)?gold:(q<-.16||a>.83?scale:skin);
     if((grooves>.35&&grooves<.55&&fine>.3)||n>247)tone+=2;
     if(v>-6)tone-=1;
     pixels[pos]=a>.976?(q<0?scale[7]:scale[3]):palate[max(1,min(9,tone))];
   }
 }
 const eyes=[[20,-1,10.8],[39,-9,7.4],[32,-23,5.25],[45,7,5.9],[16,-26,4.05],[39,19,3.8]];
 for(const sign of [-1,1])for(let i=eyes.length-1;i>=0;i--){
   const [x,y,r]=eyes[i],b=smooth(.06+i*.05,.32+i*.063,k);
   lens(x*sign*(.87+.13*swell),y+sign*1.4,r,i+(sign>0?7:0),t,b);
 }
 gullet(k,t,charge);
}
function draw(c,x,y,h,k,t,dir,charge=0){
 if(!(k>0&&h>0))return;
 if(!buffer){
   buffer=document.createElement('canvas');buffer.width=W;buffer.height=H;
   g=buffer.getContext('2d');image=g.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);
 }
 // The zoom and collision motion track every animation frame. Keep the
 // smaller tissue changes stepped, and reuse one bitmap for both gallery views.
 const step=floor(t*30),growth=k,attack=round(charge*40);
 if(step!==lastStep||growth!==lastGrowth||attack!==lastCharge){
   lastStep=step;lastGrowth=growth;lastCharge=attack;
   t=step/30;charge=attack/40;
   pixels.fill(0);
   for(let i=0;i<6;i++)for(const d of [-1,1]){
     const wait=[.37,.31,.34,.29,.34,.27][i]+d*.021;
     limb(i,d,smooth(wait,.91+i*.013,k),t,charge);
   }
   dome(k,t,charge);
   for(let i=6;i<8;i++)for(const d of [-1,1])limb(i,d,smooth(i===6?.26:.18,.85+d*.08,k),t,charge);
   g.putImageData(image,0,0);
 }
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=smooth(.035,.31,k);
 c.translate(round(x),round(y));if(dir<0)c.scale(-1,1);
 c.drawImage(buffer,-round(C*h/S),-round(Y*h/S),round(W*h/S),round(H*h/S));c.restore();
}
w.Tentacles={draw};
})(window);

/*
 * Night service — passengers.
 * Original articulated pixel figures. Space is measured in 87-pixel human heights.
 * All clothing, faces and monster anatomy are drawn at native pixel resolution.
 */
(function () {
'use strict';
const W=153,H=224, CX=76,CY=41, U=87;
const {floor,round,ceil,abs,min,max,sin,cos,hypot,PI}=Math;
const clamp=x=>max(0,min(1,x)), lerp=(a,b,k)=>a+(b-a)*k;
function smooth(a,b,k){k=clamp((k-a)/(b-a));return k*k*(3-2*k);}
function color(str){
  const n=parseInt(str,16);
  return ((n>>16)| (n&65280) | (n&255)<<16 | 0xff000000)>>>0;
}
const ramp=s=>s.split(' ').map(color);
function blend(a,b,k){
  return (round(lerp(a&255,b&255,k))|(round(lerp(a>>8&255,b>>8&255,k))<<8)|(round(lerp(a>>16&255,b>>16&255,k))<<16)|0xff000000)>>>0;
}
const coats=[
  '15141e 232532 363947 515668 76777a a19077',
  '16191e 302325 573331 844437 b56b4b df9961',
  '141520 271c2e 442639 6f3145 9f4756 c67067',
  '121922 172931 214048 2d6063 468782 87aea0',
  '181822 29282c 574939 846445 b3895b d5ab76',
  '151521 222137 382d4a 554262 886179 b78787',
  '0f121b 151b26 1f2934 323d4d 4e5968 807365',
  '141b1e 1b2929 2c4036 425744 5e765a 90a372',
  '151620 231f29 3c3536 6a5148 8c6655 b98e67',
  '141820 1f262f 313d4d 496078 68839b 9e9c90',
  '16151c 352629 66442f 9b6634 c8883f e8ad65',
  '10121b 161722 221e2a 382d3a 51404d 78605d'
].map(ramp);
const skin=[
  '301a24 673536 995042 c87958 efa776 ffdaa1',
  '271624 523035 8e4941 bd6d52 ec986a ffc088',
  '281220 4c2229 753634 a85942 d78256 f2ad7c',
  '1e1321 351e28 603332 84493e b0664c e2925e',
  '1c1221 311d2a 4f2a2a 6b3730 974f3b cd845a',
  '291827 61363f 925551 c5826c f4b58a ffdfac'
].map(ramp);
const hair=[
  '0d1019 151522 26202b 413034 6e483d a67049',
  '15101c 261a23 3e2727 613731 894c39 bf774c',
  '18141e 352226 674033 995f3e c8854d eab172',
  '16141f 30262b 5e4837 977249 c49861 f4cf87',
  '171923 31313c 52515b 717782 9ca099 d4c0a3',
  '0f131c 181925 262734 383647 595063 876b6c'
].map(ramp);
const metals=ramp('261720 4c302b 84502e c18040 e9b459 fde49a');
const shirt=ramp('22202a 373441 64595a 978573 d3b998 ffe0ad');
const leather=ramp('100f19 251820 402326 61332b 884931 b97548');
const [black,ink,night,ash,cool,dawn,rim,gold,cream,glint,crimson]=ramp('080b13 0d101b 171924 393642 34515c 44868b 82d4c8 e49b52 ffd6a4 fff0cd b3262f');
const wardrobe=new Map();
function personStyle(person){
  const female=String(person.sex).toLowerCase()==='f';
  let seed=Number(person.seed)|0;
  if(person.seed==null)for(const c of String(person.name))seed=(Math.imul(seed,31)+c.charCodeAt(0))|0;
  const key=seed+':'+female+':'+person.portrait;
  if(wardrobe.has(key))return wardrobe.get(key);
  let z=seed^0x7f4a7c15;
  const rnd=(n)=>{
    z=(z+0x6d2b79f5)|0;
    let v=Math.imul(z^z>>>15,1|z);
    v=v+Math.imul(v^v>>>7,61|v)^v;
    return floor(((v^v>>>14)>>>0)*n/4294967296);
  };
  const pick=a=>a[rnd(a.length)];
  let jacket=rnd(coats.length), face=pick([0,0,1,1,2,2,3,4,5,5]), trim=(jacket+1+rnd(10))%coats.length;
  const age=rnd(6),dark=face===3||face===4;
  const p={seed,female,skin:skin[face],hair:hair[age===5?4:dark?pick([0,0,5,1]):pick([0,0,1,1,2,3,4,5])],
    coat:coats[jacket],accent:coats[trim],leg:coats[pick([0,3,4,6,6,8,11])],
    style:rnd(6),cut:rnd(5),hat:pick([0,0,0,0,1,2,3,4]),bag:rnd(6),beard:female?0:pick([0,0,0,1,1,2,3]),
    glasses:rnd(5)===0,age,frame:rnd(4)-1.5,side:rnd(2)?1:-1, tie:rnd(5),eye:rnd(4),idle:rnd(600)*.01,
    skirt:female&&rnd(3)!==0,stature:rnd(4)-2,pass:rnd(2)===0};
  if(person.portrait>=0&&person.portrait<18){
    // Tone, coat, trim, tailoring pattern, neckwear, baggage, trousers.
    const options=[
      [4,8,4,3,3,1,6],[5,11,8,4,0,2,11],[2,6,3,5,4,3,6],
      [1,8,6,2,2,4,11],[5,6,8,5,0,5,6],[1,0,6,1,3,0,6],
      [5,11,1,4,3,3,2],[5,6,1,1,4,5,6],[1,4,8,3,4,1,8],
      [5,0,3,5,2,2,11],[3,11,4,2,3,1,11],[5,9,4,4,3,3,6],
      [0,7,4,1,3,0,3],[1,0,8,4,0,0,6],[0,11,1,5,0,4,6],
      [1,6,0,1,2,5,6],[5,1,11,3,3,2,11],[5,3,11,0,4,4,0]
    ][person.portrait];
    const [sk,coat,accent,style,tie,bag,leg]=options;
    Object.assign(p,{skin:skin[sk],coat:coats[coat],accent:coats[accent],leg:coats[leg],style,tie,bag,hat:0,skirt:female&&person.portrait!==17});
  }
  wizardClothes(p,person);
  if(wardrobe.size>320)wardrobe.clear();
  wardrobe.set(key,p);
  return p;
}
// Native-resolution painter. Coordinates above the hair and below the heels are
// left transparent. The same reusable surface is blitted for each passenger.
let canvas,im,pix;
function dot(x,y,c){
  x=round(x)+CX;y=round(y)+CY;
  if(x>=0&&x<W&&y>=0&&y<H)pix[y*W+x]=c;
}
function bar(x,y,w,h,c){
  const a=max(0,round(x)+CX),b=min(W,round(x+w)+CX);
  if(a>=b)return;
  for(let j=max(0,round(y)+CY),end=min(H,round(y+h)+CY);j<end;j++)pix.fill(c,j*W+a,j*W+b);
}
function line(x,y,x1,y1,c,width=1){
  const l=max(1,ceil(abs(x1-x)),ceil(abs(y1-y))),r=floor(width*.5);
  for(let i=0;i<=l;++i){
    const t=i/l,xx=round(lerp(x,x1,t)),yy=round(lerp(y,y1,t));
    if(width===1)dot(xx,yy,c);else bar(xx-r,yy-r,width,width,c);
  }
}
function path(c,w,...v){for(let i=2;i<v.length;i+=2)line(v[i-2],v[i-1],v[i],v[i+1],c,w);}
function oval(x,y,rx,ry,c){
  x=round(x);y=round(y);rx=max(0,round(rx));ry=max(0,round(ry));
  for(let j=-ry;j<=ry;j++){
    const dx=floor((rx+.35)*Math.sqrt(max(0,1-(j/(ry+.35))**2)));
    bar(x-dx,y+j,2*dx+1,1,c);
  }
}
function poly(c,...v){
  let top=200,bottom=-200;
  for(let i=1;i<v.length;i+=2){top=min(top,v[i]);bottom=max(bottom,v[i]);}
  const a=[];
  for(let j=ceil(top);j<ceil(bottom);j++){
    a.length=0;
    for(let i=0,k=v.length-2;i<v.length;k=i,i+=2){
      const ya=v[i+1],yb=v[k+1];
      if((j<ya)!==(j<yb))a.push(v[i]+(j-ya)*(v[k]-v[i])/(yb-ya));
    }
    a.sort((x,y)=>x-y);
    for(let i=0;i+1<a.length;i+=2)bar(ceil(a[i]),j,ceil(a[i+1])-ceil(a[i]),1,c);
  }
}
function tube(x,y,a,b,w,w2,c){
  const l=hypot(a-x,b-y)||1,dx=(b-y)/l,dy=(x-a)/l;
  poly(c,x-dx*w,y-dy*w,x+dx*w,y+dy*w,a+dx*w2,b+dy*w2,a-dx*w2,b-dy*w2);
}
function matrix(x,y,cols,rows,dir=1){
  x=round(x);y=round(y);
  for(let j=0;j<rows.length;j++){
    const row=rows[j];
    for(let i=0;i<row.length;i++){const c=cols[row.charCodeAt(i)-48];if(c)dot(x+i*dir,y+j,c);}
  }
}
function glow(x,y,r,c,a){
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const f=1-(i*i+j*j)/(r*r);
    if(f<=0)continue;
    const k=(CY+round(y)+j)*W+CX+round(x)+i;
    if(pix[k])pix[k]=blend(pix[k],c,a*f*f);
  }
}
// Coat and hat are selected independently, with pins and a working class of baggage.
function portrait(p,x,y,sway,t,turn,terror){
  const {female:f,skin:S,hair:A,coat:C,accent:D,cut,hat,beard,glasses}=p;
  const side=p.side,blink=(t+p.idle)%3.7<.105;
  const shift=round(turn*2),off=x+shift;
  x=round(x);y=round(y);const X=round(off);
  oval(x,y+7,5,7,black);
  oval(x,y+6,5,6,A[1]);
  // Temple, cheek and nose. Amber bounce comes from the right and below.
  matrix(X-4,y+3,[ink,...S,cream,glint],[
    '.1122211.','122333321','123444432','123444432','111333211',
    '122343322','123452334','123444345','.2343344.','.2234434.','..23345..','...222...']);
  dot(X-5,y+7,S[2]);dot(X-5,y+8,S[3]);dot(X+5,y+7,S[3]);dot(X+5,y+8,S[4]);
  for(let k of [-1,1]){
    let eye=X+k*2;
    bar(eye-1,y+6,3,1,A[1]);
    dot(eye+k,y+5,A[2]);
    bar(eye-1,y+7,3,1,ink);
    if(!blink){dot(eye-k,y+7,S[5]);dot(eye+k,y+7,S[3]);}
    bar(eye-1,y+8,2,1,S[2]);
    dot(eye+k,y+9,S[4]);
    if(p.age>3)dot(eye+k,y+8,S[1]);
    if(glasses){
      bar(eye-1,y+6,3,1,black);bar(eye-1,y+8,3,1,A[1]);
      dot(eye+k*2,y+7,ink);dot(eye-k,y+6,k<0?rim:cream);
    }
  }
  if(glasses)bar(X-1,y+7,3,1,ink);
  line(X,y+8,X-1+shift*.5,y+9,S[4]);dot(X+1,y+9,S[5]);
  bar(X-1,y+10,2,1,S[1]);
  if(beard===1||beard===3)bar(X-2,y+10,5,1,A[1]);
  if(beard>=2){
    path(A[1],2,X-4,y+10,X-2,y+13,X,y+14,X+3,y+12,X+4,y+10);
    line(X-2,y+13,X+1,y+14,A[2],2);
    dot(X+3,y+12,A[4]);dot(X+1,y+14,A[3]);
  }
  bar(X-1,y+11,3,1,f?color('802832'):ink);
  if(!beard)dot(X+1,y+12,S[4]);
  if(f)dot(X+4,y+10,metals[4]);
  if(terror>.03){
    for(let k of [-1,1]){
      const q=X+k*2;
      dot(q,y+7,blend(A[1],glint,terror));
      if(terror>.45)glow(q,y+7,3,crimson,terror*.6);
    }
    if(terror>.38){bar(X-2,y+11,5,1,ink);bar(X-1,y+11,3,1,cream);dot(X-3,y+10,ink);dot(X+3,y+10,ink);}
  }
  // Hair silhouette and individual locks.
  oval(x,y+3,5,2,A[1]);
  if(f&&cut===0||!f&&cut===3){
    for(let i=-5;i<=5;i+=2){
      let z=y+2+round(i*i*.09)+(i%3?0:1);
      oval(x+i,z,2,2,A[1]);oval(x+i,z-1,1,1,A[2]);
      dot(x+i+1,z-1,A[i<0?3:4]);
    }
    bar(x-6,y+5,2,4,A[1]);bar(x+5,y+4,2,4,A[2]);
    line(x-7,y+3,x-7,y+5,dawn);
  }else if(!f&&cut===4){
    oval(x,y+4,5,3,A[1]);oval(x,y+4,4,3,S[2]);oval(x+1,y+4,3,2,S[3]);
    bar(x-1,y+2,3,1,S[4]);
    bar(x-3,y+5,6,1,S[3]);
    line(x-5,y+3,x-5,y+6,cool);
  }else{
    const dd=side;
    matrix(x-6*dd,y,[ink,...A],[
      '....111111...','..1234544321.','.123333233321','.233323442232','1232321123321',
      '122211...1221','121........21','12.........12','1...........1'],dd);
    if(cut===2){
      path(A[1],2,x+3*dd,y+2,x+dd,y+4,x-2*dd,y+5,x-4*dd,y+8);
      path(A[3],1,x+dd,y+2,x-3*dd,y+4,x-4*dd,y+6);
    }
    if(f&&cut!==4){
      for(const k of [-1,1]){
        const end=(cut===1?22:14)+2*sway*k;
        const gx=x+k*5,xe=gx+2*k+sway;
        path(A[1],3,gx,y+4,gx+k,y+10,xe,y+end-3,xe-k,y+end);
        path(A[2],2,gx,y+4,gx+k,y+10,xe,y+end-3);
        path(A[3],1,gx,y+6,gx,y+11,xe,y+end-3);
        dot(gx,y+9,A[4]);dot(xe,y+end-3,A[4]);
        if(k<0)line(gx-2,y+6,gx-2,y+10,cool);
      }
    }
    if(f&&cut===4){
      oval(x-2*dd,y+1,4,3,A[1]);oval(x-3*dd,y,2,2,A[2]);dot(x-3*dd,y-1,A[4]);
      line(x-5*dd,y+2,x-2*dd,y+2,metals[3]);
    }
    line(x-6,y+3,x-6,y+6,dawn);
  }
  // Eyes emerge from under the brim. Warm nose and cheeks catch the step light.
  for(const k of [-1,1]){
    let eye=X+k*2;
    dot(eye-k,y+6,S[2]);dot(eye,y+6,A[1]);dot(eye+k,y+6,A[2]);
    if(!blink){
      dot(eye-k,y+7,terror>.1?blend(S[4],white,terror):S[4]);
      dot(eye,y+7,terror>.1?blend(ink,ember,terror):black);
      dot(eye+k,y+7,S[1]);
    }
    if(!glasses){
      dot(eye,y+8,S[2]);dot(eye+k,y+8,S[3]);dot(eye+k,y+9,S[4]);
    }else{
      dot(eye-k,y+6,k<0?dawn:gold);dot(eye+k,y+8,metals[3]);
    }
  }
  dot(X,y+6,S[3]);dot(X,y+7,S[4]);dot(X,y+8,S[3]);dot(X,y+9,S[4]);
  if(!beard){dot(X+2,y+11,S[3]);dot(X,y+12,S[3]);dot(X-1,y+12,S[2]);}
  if(abs(turn)>.72&&terror<.25){
    const k=turn<0?-1:1;
    // Show one cheek in profile, as the passenger turns into the aisle.
    const bx=x-4*k;
    matrix(bx,y+4,[ink,...A],['1222321','1222211','112211.','1121...','121....','11.....'],k);
    dot(x,y+8,S[4]);dot(x-k,y+8,S[2]);dot(x-k,y+9,S[2]);
    line(x+6*k,y+7,x+7*k,y+9,S[3]);dot(x+7*k,y+9,S[4]);
    bar(x+5*k-(k<0?1:0),y+9,2,1,S[3]);dot(x+5*k,y+10,S[1]);
  }
  if(hat&&terror<.96){
    let h=y-round(2*smooth(.75,.97,terror)),a=x+round(2*terror*side);
    const M=hat===3?D:C;
    if(hat===1||hat===4){
      // A city trilby or the broader, pointed travelling hat.
      let tip=hat===1?-2:-7,brim=hat===1?9:11;
      poly(black,a-7,h+5,a-5,h-2,a+2*side,h+tip-1,a+5,h-2,a+7,h+5);
      poly(M[2],a-6,h+4,a-5,h-1,a+2*side,h+tip,a+4,h-1,a+6,h+4);
      line(a-6,h+3,a-5,h-1,dawn);line(a+3,h,a+5,h+2,M[4]);
      bar(a-6,h+2,13,2,M[1]);bar(a-6,h+3,12,1,leather[3]);dot(a+4,h+3,gold);
      line(a-brim,h+4,a+brim,h+5,black,2);
      line(a-brim,h+3,a+brim,h+4,M[3]);
      line(a-brim,h+3,a-4,h+3,rim);dot(a+brim,h+4,M[5]);
      if(hat===4){
        line(a-5,h+3,a-8,h-3,metals[2]);line(a-7,h-1,a-9,h-3,D[4],2);dot(a-9,h-4,cream);
      }
    }else{
      oval(a,h+2,6,4,black);oval(a,h+2,6,3,M[2]);
      if(hat===3){oval(a-2*side,h+1,6,3,M[2]);line(a-5,h,a,h-1,M[4]);}
      else {oval(a,h,4,2,M[2]);bar(a-3,h-2,6,1,M[3]);}
      line(a-5,h+1,a-6,h+3,dawn);
      bar(a-6,h+3,13,2,M[1]);
      line(a-6,h+3,a+6,h+3,M[3]);dot(a+4*side,h+3,gold);
      if(hat===2)line(a-7,h+4,a+7,h+4,black);
    }
  }
}
function step(p,k,hip,hy,foot,fy,knee,ky,front,turn,mut,variant){
  const formal=p.skirt&&mut<.55;
  const base=p.skirt?leather:p.leg,beast=variant?chitin:flesh;
  const L=mut>.2?base.map((c,i)=>blend(c,beast[i],smooth(.2,.8,mut))):base;
  const wide=p.style===2&&!p.skirt;
  const width=3+front*.5,calf=formal?1.8:wide?4.5:3;
  const boot=foot+turn*3+k*.8,heel=fy-4;
  tube(hip,hy,knee,ky,5,4,black);tube(knee,ky,foot,heel,4,calf+1,black);oval(knee,ky,3.8,3.8,black);oval(knee,ky,3,3,L[1]);
  tube(hip,hy,knee,ky,4,width,L[1]);tube(knee,ky,foot,heel,width,calf,L[1]);
  tube(hip+k,hy,knee+k,ky,2.4,2.2,L[2]);
  tube(knee+k,ky,foot+k,heel,2,calf*.67,L[2]);
  path(L[3],1,hip+2,hy,knee+2,ky-3,knee+1,ky+1,foot+1,heel-3);
  path(L[2],2,knee-2,ky-3,knee+2,ky-1,knee-1,ky+1,knee+1,ky+3);
  line(knee-2,ky-1,knee+1,ky-1,L[front>0?4:3]);
  if(k<0)path(cool,1,hip-3,hy,knee-3,ky,foot-calf+1,heel-4);
  if(formal){bar(foot-2,heel-7,5,7,ink);line(foot+1,heel-7,foot+1,heel,leather[3]);}
  if(mut>.4){
    const len=smooth(.4,.96,mut)*7;
    poly(black,knee,ky-1,knee+k*5,ky,knee+k*(4+len),ky-2-len,knee+k*3,ky+3);
    line(knee+k*2,ky+3,knee+k*(3+len),ky-1-len,L[3]);
  }
  const thick=front>0?4:3;
  bar(foot-3,heel,7,4,black);oval(boot,fy-2,thick,2,black);
  bar(boot-thick+1,fy-3,2*thick-1,2,night);
  line(boot-2,fy-3,boot,fy-3,k<0?dawn:leather[4]);
  dot(boot+2,fy-2,leather[4]);
  if(mut>.55){
    for(let i=0;i<3;i++)line(boot+i*2-2,fy-2,boot+i*2-3+2*k,fy+1-i%2,L[4]);
  }
}
function coat(p,x,y,hips,hipY,width,stride,bob,turn,mut){
  const C=p.coat,D=p.accent,side=p.side;
  const shirtColor=p.tie===2?D:shirt, scarf=p.tie===0||p.style===5;
  const waist=hips+turn*2,breast=x+turn*3,hipW=(p.female?9:10)-2*abs(turn);
  const hem=hipY+[5,20,2,12,25,11][p.style]-mut*6;
  const widthHem=hipW+(hem-hipY)*.18+abs(stride)*1.3;
  if(p.skirt&&mut<.66){
    let h=hipY+(p.style%2?25:17)*(1-smooth(.2,.7,mut)),d=11+abs(stride);
    poly(black,hips-10,hipY-6,hips+10,hipY-6,hips+d,h,hips,h+1,hips-d,h);
    poly(p.leg[2],hips-9,hipY-6,hips+9,hipY-6,hips+d-1,h-1,hips,h,hips-d+1,h-1);
    for(let i=-2;i<=2;i++){
      tube(hips+i*3,hipY-3,hips+4*i+stride,h,.25,1.3,p.leg[1]);
      line(hips+i*3+1,hipY-1,hips+4*i+2+stride,h-2,p.leg[3]);
    }
    line(hips-d+1,h-2,hips+d-1,h-2,p.leg[3]);
  }
  // Individually shaded, swaying tails.
  for(const k of [-1,1]){
    let e=hem+stride*2*k+sin(bob+p.idle)*.8, edge=hips+k*widthHem+turn*2;
    let inn=waist+k*(.5+abs(stride)*2+mut*3);
    poly(black,hips,hipY-9,hips+k*hipW,hipY-8,edge+k,e,inn,e+1,waist,hipY);
    poly(C[1],hips,hipY-8,hips+k*(hipW-1),hipY-8,edge,e-1,inn,e,waist,hipY);
    poly(C[2],hips+k*2,hipY-9,hips+k*(hipW-2),hipY-9,edge-k,e-1,inn+k,e-2);
    poly(C[3],hips+k*5,hipY-5,hips+k*6,hipY-6,edge-k*3,e-3,edge-k*5,e-2);
    line(hips+k*(hipW-2),hipY-8,edge-k,e-2,k<0?cool:C[3]);
    line(hips+k*4,hipY-2,edge-k*5,e-3,C[1]);
    line(inn+k,e-1,edge-k,e-2,C[3]);line(waist+k,hipY,inn,e-1,C[4]);
    if(mut>.2)for(let i=0;i<4;i++){
      let a=lerp(edge,inn,(i+.5)*.25);
      poly(C[i%2?1:2],a-2,e-3,a+2,e-3,a-k*mut*4,e+mut*(5+sin(7*i)*5));
    }
  }
  const bottom=hipY-6;
  // Angled coat panels, open collar and notch lapels.
  poly(black,x-width-2,y+2,x-4,y-2,x+4,y-2,x+width+2,y+2,hips+hipW,hipY-6,hips-hipW,hipY-6);
  for(const k of [-1,1]){
    let outer=x+k*width;
    poly(C[2],x,y-2,outer,y+1,hips+k*(hipW-1),hipY-5,waist,hipY-5);
    poly(C[3],breast,y+6,outer-k*2,y+2,hips+k*6,hipY-8,waist+k*2,hipY-8);
    poly(C[1],outer-k*2,y+4,outer,y,hips+k*(hipW-1),bottom,hips+k*6,bottom);
    line(outer-k*2,y+8,hips+k*5,hipY-10,k>0?C[4]:C[2]);
    line(outer,y+1,x+k*4,y-1,k>0?C[4]:dawn);
    line(hips+k*4,hipY-3,hips+k*8,hipY-5,C[1],2);
    line(hips+k*4,hipY-4,hips+k*8,hipY-6,C[4]);
  }
  poly(shirtColor[2],breast-5,y-2,breast+5,y-2,waist,y+15);
  poly(shirtColor[4],breast-4,y-1,breast+3,y-1,waist,y+11);
  // Shirt collar, tie and brass pin.
  poly(D[1],breast-1,y,breast+2,y,waist+1,y+11,waist-1,y+12);
  line(breast,y+1,waist,y+10,D[3],2);
  bar(breast-1,y+1,3,2,D[4]);
  dot(breast,y+5,metals[4]);
  for(const k of [-1,1]){
    const lapel=breast+k*(p.style===2?6:8);
    poly(C[1],breast+k*3,y-3,lapel,y+1,lapel-2*k,y+4,lapel-k,y+5,waist,y+16);
    poly(C[3],breast+k*3,y-3,lapel,y+1,lapel-3*k,y+4,lapel-2*k,y+5,waist,y+14);
    path(k<0?C[4]:C[5],1,breast+k*3,y-3,lapel,y+1,lapel-3*k,y+4,lapel-2*k,y+5,waist,y+14);
    line(breast+k*3,y-1,waist,y+13,C[1]);
    line(breast+k*3,y,breast+k,y+3,shirtColor[5]);
  }
  if(scarf){
    poly(D[1],breast-5,y-2,breast+5,y-2,breast+4,y+3,breast,y+6,breast-5,y+2);
    path(D[3],3,breast-4,y,breast+3,y+3,breast+1,y+6,waist+side*2,y+13,waist+side*3,y+19);
    line(breast-4,y,breast+3,y+2,D[4]);line(breast+4,y-1,breast-2,y+4,D[4]);
    for(let i=0;i<4;i++)line(waist+side*3-2+i,y+19,waist+side*3-1+i,y+21+i%2,D[3]);
  }
  const twin=p.style===1||p.style===4;
  line(waist,y+14,waist,hipY-1,C[1]);
  for(let i=0;i<4;i++)for(let side of twin?[-1,1]:[0]){
    const z=waist+side*3,h=y+14+i*4;
    bar(z-1,h,2,2,C[1]);dot(z,h,twin?gold:C[5]);dot(z-1,h+1,twin?metals[2]:C[2]);
  }
  if(twin||p.female){
    bar(hips-8,hipY-8,17,3,leather[1]);bar(hips-8,hipY-8,17,1,leather[3]);
    bar(waist-2,hipY-8,5,3,metals[3]);bar(waist-1,hipY-7,3,1,leather[1]);dot(waist-2,hipY-8,cream);
  }
  if(p.style===3){
    // A ribbon and raised gold stitching down the front of the ceremonial jacket.
    for(const k of [-1,1]){
      const e=waist+k*3;
      line(e,y+14,e,hipY-9,D[1]);
      for(let j=0;j<3;j++){
        const a=y+14+j*3;
        line(waist+k,a+1,e,a,metals[2]);dot(e,a,gold);
      }
    }
  }
  if(p.style===2){
    line(hips-6,bottom,hips-2,bottom+1,metals[2]);
    line(hips-2,bottom+1,hips,bottom-2,metals[3]);
    dot(hips-4,bottom+1,gold);
  }
  if(p.style===4||p.style===5){
    for(let k of [-1,1]){
      // Velvet trim and embroidered clasp.
      const e=hips+k*widthHem+turn*2,ey=hem+stride*2*k+sin(bob+p.idle)*.8;
      const inn=waist+k*(.5+abs(stride)*2+mut*3);
      if(ey-hipY>7){
        line(inn+k,ey-4,e-k*2,ey-5,C[1]);
        line(inn+k,ey-3,e-k*2,ey-4,C[4]);
        dot(inn+k*2,ey-4,metals[4]);dot(inn+k*3,ey-5,metals[3]);
      }
    }
  }
  if(p.pass){
    const ax=breast+5*side,ay=y+8;
    bar(ax-2,ay,5,6,leather[0]);bar(ax-1,ay,3,5,shirt[3]);
    bar(ax-1,ay,3,1,metals[4]);dot(ax,ay+2,night);dot(ax,ay+3,ash);
  }else{
    const j=breast+5*side;
    bar(j-1,y+6,3,1,metals[3]);bar(j,y+5,1,3,gold);dot(j,y+6,glint);
    if(p.age>2)path(metals[3],1,j,y+7,j+1,y+11,j+side*3,y+12,j+side*4,y+9);
  }
}
function luggage(p,x,y,s,tilt,turn){
  x=round(x);y=round(y);
  const t=p.bag,B=t===3?p.accent:leather;
  if(t===0){
    // Curved handle umbrella, brass ferrule.
    line(x,y-3,x+s*3,y-3,B[3],2);line(x+3*s,y-3,x+4*s,y-1,metals[3]);
    const tip=x+round(tilt*4+turn*4);
    line(x,y-3,tip,y+23,ink,2);
    poly(black,x-3,y+4,x+4,y+3,tip+1,y+21,tip-1,y+21);
    poly(p.accent[2],x-2,y+4,x+3,y+4,tip,y+20);
    line(x-1,y+4,tip,y+19,cool);bar(x-2,y+3,5,1,p.accent[4]);dot(tip,y+23,gold);
  }else if(t===4){
    // Rolled and sealed documents.
    path(shirt[2],4,x-2*s,y-7,x+2*s,y+7);
    line(x-2*s,y-7,x+2*s,y+6,shirt[4],2);
    bar(x-2*s-2,y-7,4,1,shirt[5]);bar(x-s-2,y-3,5,2,crimson);dot(x-s,y-3,gold);
  }else if(t===5){
    // Wand with turquoise tip.
    line(x+2*s,y-3,x-s*6,y+11,leather[1],2);
    line(x+2*s,y-3,x-s*6,y+11,leather[4]);dot(x+2*s,y-3,rim);dot(x+s,y-2,glint);dot(x-s*6,y+11,cream);
  }else{
    const w=t===3?5:6, h=t===3?9:11;
    const a=round(x+tilt*1.6+turn),b=y+5;
    path(black,2,a-3,b,a-2,y+1,a+2,y+1,a+3,b);
    path(B[3],1,a-3,b,a-2,y+2,a+2,y+2,a+3,b);
    bar(a-w,b,2*w+1,h,black);
    bar(a-w+1,b+1,2*w-1,h-2,B[2]);bar(a-w+1,b+1,2*w-1,3,B[3]);
    bar(a-w+1,b+1,2*w-1,1,B[4]);
    line(a-w,b+1,a-w,b+h-2,dawn);line(a+w-1,b+2,a+w-1,b+h-2,B[4]);
    if(t===2)for(let v of [-1,1])bar(a+v*3,b+1,1,h-2,B[1]);
    bar(a-w+1,b+5,2*w-1,1,B[1]);bar(a-1,b+4,3,2,metals[3]);dot(a,b+4,cream);
    dot(a-w+1,b+h-2,metals[4]);dot(a+w-1,b+h-2,metals[4]);
  }
}
function sleeve(p,s,ax,ay,ex,ey,hx,hy,baggage,stride,turn,depth,mut){
  const C=p.coat,S=p.skin;
  let w=3.1+depth*.45;
  tube(ax,ay,ex,ey,w+1,w+.4,black);tube(ex,ey,hx,hy,w+.5,3.3,black);
  oval(ex,ey,w+.6,w+.6,black);oval(ex,ey,w-.15,w-.15,C[2]);
  oval(ax,ay,w+1,w+1,black);oval(ax,ay,w,w,C[2]);
  tube(ax,ay,ex,ey,w,w-.5,C[2]);tube(ex,ey,hx,hy,w,2.6,C[2]);
  tube(ax+1,ay,ex+1,ey,1.8,1.3,C[3]);tube(ex+1,ey,hx+1,hy,1.4,1.8,C[3]);
  path(C[1],1,ax-s*2,ay+2,ex-s*2,ey,hx-s*2,hy);
  path(s<0?dawn:C[4],1,ax-s*2,ay-3,ax+s,ay-3,ax+s*3,ay,ex+s*2,ey-1);
  path(s<0?cool:C[4],1,ex+s*2,ey+1,hx+s*2,hy);
  line(ex-2,ey-1,ex+2,ey+1,C[1]);
  line(ex-1,ey,ex+2,ey+2,C[4]);bar(hx-2,hy-2,5,1,C[1]);dot(hx+s*2,hy-1,gold);
  if(mut<.5){
    if(baggage)luggage(p,hx,hy+2,s,stride,turn);
    bar(hx-2,hy,5,1,shirt[3]);oval(hx,hy+3,2,3,black);
    bar(hx-1,hy+1,3,4,S[2]);bar(hx,hy+1,2,3,S[3]);dot(hx+1,hy+2,S[4]);
    dot(hx-1,hy+4,S[3]);dot(hx-s*2,hy+2,S[2]);
  }
}
const flesh=ramp('120f18 2a1b29 54404a 88605f be876c ffcc8b');
const calc=ramp('13141f 31303a 5f5e63 8a877e c2ab8b f7ddab');
const chitin=ramp('0b0e17 171927 273041 395160 647377 9ca99b');
const gore=ramp('150b15 310d18 571020 8e1a29 cf2429 f86538');
const ember=color('ff411f'),white=color('fffef2'),ghost=color('b9fff0'),red=color('ff101e');
function bone(x,y,a,b,w,v,L,lit){
  tube(x,y,a,b,w+1,v+1,black);
  oval(x,y,w,w,L[1]);oval(a,b,v,v,L[1]);
  tube(x,y,a,b,w,v,L[1]);tube(x,y,a,b,w*.64,v*.55,L[2]);
  const l=hypot(a-x,b-y)||1,dx=(b-y)/l,dy=(x-a)/l;
  line(x-w*.7*dx,y-w*.7*dy,a-v*.7*dx,b-v*.7*dy,lit?dawn:L[3]);
  line(x+w*.6*dx,y+w*.6*dy,a+v*.6*dx,b+v*.6*dy,lit?L[3]:L[4]);
  line(x+.2*(a-x),y+.2*(b-y),x+.7*(a-x),y+.7*(b-y),L[3]);
  dot(a,b,L[4]);
}
function blade(x,y,c,d,a,b,r,P){
  tube(x,y,c,d,r+1,r*.7+1,black);tube(c,d,a,b,r*.7+1,.3,black);
  tube(x,y,c,d,r,r*.65,P[2]);tube(c,d,a,b,r*.65,0,P[3]);
  path(P[4],1,x,y,c,d,a,b);dot(a,b,P[5]);
}
function backSpines(x,y,s,m,t,v){
  if(m<.13)return;
  for(let i=0;i<3;i++){
    let a=smooth(.08+i*.1,.85,m);
    if(a<.1)continue;
    const rx=x+s*8,ry=y+6+i*7;
    const q=s*sin(4*t+i*3+s)*1.5;
    if(v){
      // Three sets of long, unstable spider legs extending behind the host.
      let jx=rx+s*a*(18+i*5+q),jy=ry-a*(22-i*6+q);
      let kx=jx+s*(12-i*4)*a,ky=jy+a*(1+12*i)+q;
      let ex=kx+s*(3-7*i)*a,ey=ky+a*(22-i*2)+q;
      bone(rx,ry,jx,jy,3*a,2*a,chitin,s<0);bone(jx,jy,kx,ky,1.8*a,a,chitin,s<0);
      blade(kx,ky,kx-s*2,ky+10*a,ex,ey,1.4*a,chitin);
      blade(jx,jy,jx+s*3,jy-4*a,jx+s*4,jy-8*a,a,calc);
      dot(jx,jy,ember);
    }else{
      let st=rx+s*(8+i*2)*a,sy=ry-6*a;
      blade(rx,ry,st,sy,rx+s*(10+i*4+q)*a,ry-(16-i*3+q)*a,2*a,flesh);
      line(st,sy,st-s,sy+4*a,gore[3]);
    }
  }
}
function ribs(x,y,w,m,t,v){
  if(m<.10)return;
  const L=v?chitin:flesh;
  const k=smooth(.09,.85,m),d=w*k,ry=y+27*k;
  poly(black,x-d,y-1,x+d,y-1,x+d*.64,ry-6,x,ry+5,x-d*.64,ry-6);
  for(const s of [-1,1]){
    let ax=x+s*d,ay=y+4;
    path(gore[1],3,ax,y-1,ax-s*5,ay+9*k,ax-s*4,ry-3,x,ry+1);
    line(x+s,y,x+s*2,ry,gore[2],2);
    for(let i=0;i<5;i++){
      const y1=y+3+i*4.4*k;
      const r=d*(.92-.07*i);
      const ox=x+s*r;
      const inner=x+s*(1+2*abs(sin(t*4+.4*i)))*k;
      const cy=y1+(i-3)*k;
      path(L[1],3,ox,y1-1,x+s*r*.85,cy+3,inner,y1+4*k);
      path(L[3],2,ox,y1,x+s*r*.75,cy+2,inner,y1+3*k);
      line(ox,y1-1,x+s*r*.73,cy+1,L[4]);line(x+s*r*.72,cy+1,inner,y1+3*k,L[2]);
      dot(inner,y1+3*k,L[5]);dot(inner+s,y1+4*k,gore[3]);
      if(i%2===0)blade(ox,y1,ox+s*3*k,y1-k,ox+s*6*k,y1-4*k,1.1*k,L);
    }
    for(let i=0;i<4;i++){
      const u=x+s*(2+i),q=ry+1-i*2;
      const f=2+round(2*sin(t*4+i));
      path(i%2?gore[2]:black,1,u,q,u+s,q+f*k,u,q+3*f*k);
    }
  }
  if(v&&m>.66){
    const c=y+18;
    oval(x,c,3,5,gore[1]);oval(x,c,2,4,red);bar(x,c-3,1,7,black);dot(x+1,c-2,glint);glow(x,c,8,ember,.2);
  }
}
function talons(x,y,s,m,t,v,hit){
  const k=smooth(.02,.85,m),R=1+k*2.7+hit*4;
  const L=v?chitin:flesh;
  const wave=sin(t*5+s)*1.4;
  // A reaching hand rotates up, spreading the fingers against the windscreen.
  const up=smooth(.1,.75,hit);
  const a=lerp(.13,2.95,up),dx=s*sin(a),dy=cos(a);
  const ox=x+dx*R,oy=y+dy*R;
  const D=1+hit*.72;
  for(let i=-2;i<=2;i++){
    const angle=a+i*.32;
    const len=(3+k*(i===-2?7:13-1.6*abs(i))+wave*.45)*D;
    const rootX=ox+s*R*.5*i*cos(a),rootY=oy-R*.5*i*sin(a);
    const midX=rootX+s*len*.58*sin(angle),midY=rootY+len*.58*cos(angle);
    const endX=midX+s*len*.32*sin(angle-.43),endY=midY+len*.32*cos(angle-.43);
    const tipX=endX+s*len*.33*sin(angle-1.03),tipY=endY+len*.33*cos(angle-1.03);
    bone(rootX,rootY,midX,midY,1.3*D,.8*D,L,s<0);bone(midX,midY,endX,endY,.8*D,.5*D,L,s<0);
    blade(endX,endY,lerp(endX,tipX,.6)+s,lerp(endY,tipY,.6),tipX,tipY,.85*D,calc);
    dot(midX,midY,gore[4]);
  }
  oval(ox,oy,R+1,R+1,black);oval(ox,oy,R,R,L[1]);
  for(let i=-2;i<=2;i++)line(x,y,ox+s*i*.45*R*cos(a)+dx*R*.8,oy-i*.45*R*sin(a)+dy*R*.8,L[abs(i)===1?2:3],1+round(hit));
  line(x+s*R*.6,y,ox+s*R*.6,oy,L[4]);
  if(hit>.25){
    oval(ox,oy,R*.56,R*.6,gore[1]);oval(ox,oy,R*.35,R*.4,gore[2]);
    for(let i=0;i<3;i++)line(ox-3+i*3,oy,ox-4+i*3,oy+hit*(8+3*i),gore[2]);
    dot(ox-1,oy-1,gore[4]);
  }
}
function beastArm(p,s,ax,ay,ex,ey,hx,hy,k,t,v,hit){
  const L=v?chitin:flesh;
  // Elbow spurs, exposed ulna and torn cloth.
  bone(ax,ay,ex,ey,4+k,3.8,L,s<0);
  bone(ex,ey,hx,hy,3.4,1.7+hit*2,L,s<0);
  const p1=lerp(ex,hx,.34),q1=lerp(ey,hy,.34);
  line(ex+s*2,ey,p1+s*2,q1,L[4]);
  path(gore[1],1,ex+s,ey,p1,q1,hx,hy);
  line(ex-s,ey+2,hx-s,hy,L[3]);
  if(k>.38){
    blade(ex,ey,ex+s*5*k,ey-4*k,ex+s*7*k,ey-11*k,2*k,L);
    blade(p1,q1,p1+s*4*k,q1-2,p1+s*7*k,q1-5,1.4*k,calc);
    line(ex+s*2,ey,ex+s*3,ey+10*k,gore[2]);dot(ex+s*3,ey+11*k,red);
  }
  const cover=1-k*.63;
  const tx=lerp(ax,ex,cover),ty=lerp(ay,ey,cover);
  tube(ax,ay,tx,ty,5.5,4.6,p.coat[1]);tube(ax,ay-1,tx,ty-1,4,3.5,p.coat[2]);
  path(s<0?dawn:p.coat[4],1,ax-s*2,ay-5,ax+s*2,ay-5,tx,ty-4);
  for(let i=0;i<4;i++){
    const d=(i-1.5)*2;
    poly(p.coat[i%2?1:3],tx-s*3,ty+d-2,tx+s*(2+i%2*4),ty+d+3*k,tx-s*3,ty+d+1);
  }
  if(k<.63){
    const u=smooth(.2,.65,k);
    const j=lerp(hx,ex,u),l=lerp(hy,ey,u);
    tube(ex,ey,j,l,3.7,3,p.coat[2]);line(ex+s*2,ey,j+s*2,l,p.coat[3]);
  }
  talons(hx,hy,s,k,t,v,hit);
}
// The skull uses eye-centered coordinates. Its lower jaw separates as it lunges.
function visage(x,y,m,t,v,impact){
  const f=smooth(.04,1,m),h=impact;
  const size=1+.8*f+.92*h;
  const scaleY=1+.57*f+.82*h;
  const L=v?chitin:calc;
  const open=(1.4+f*(v?7:9)+h*2+sin(t*8)*1.2*f);
  const X=q=>round(x+q*size),Y=q=>round(y+q*scaleY);
  function stroke(col,thick,...a){for(let i=0;i<a.length;i+=2){a[i]=X(a[i]);a[i+1]=Y(a[i+1]);}path(col,max(1,round(thick*size)),...a);}
  function shape(c,...a){for(let i=0;i<a.length;i+=2){a[i]=X(a[i]);a[i+1]=Y(a[i+1]);}poly(c,...a);}
  function ell(col,cx,cy,rx,ry){oval(X(cx),Y(cy),rx*size,ry*scaleY,col);}
  const gape=4+open;
  for(const s of [-1,1]){
    const curl=sin(t*3+s);
    // Split antler crown or dangling wet hair.
    if(v){
      const top=-6-6*f-h*2;
      stroke(black,2.3,4*s,-1,8*s,-5,9*s,top+3,7*s,top);
      stroke(L[2],1.3,4*s,-1,8*s,-5,9*s,top+3,7*s,top);
      stroke(dawn,.43,(4-.3)*s,-2,7.7*s,-5,8.5*s,top+3,7*s,top);
      stroke(L[2],1,8*s,-5,12*s,top+4,13*s,top+1);
      stroke(L[4],.4,8*s,-5,12*s,top+4,13*s,top+1);
      stroke(L[3],.8,8.8*s,top+3,6*s,top+3,5*s,top+1);
    }else{
      for(let i=0;i<7;i++){
        const d=(4+i*.35)*s,tip=(5.2+i*.74+curl)*s;
        stroke(i%2?night:black,1.25,2*s,-5,d,-3+i*.3,tip,1+i*.7,tip+.5*curl,6+i*1.3*f);
        stroke(i%2?gore[1]:ash,.32,d,-4+i*.42,tip,i*.7,tip+.5*curl,4+i*f*1.4);
      }
    }
    if(f>.16){
      blade(X(s*4),Y(-1),X(s*(5+f*2)),Y(-2-f),X(s*(5+5*f)),Y(-2-5*f),1.25*size,L);
      stroke(L[1],1.3,4*s,1,6*s,3,5*s,gape*.65,2.5*s,gape);
      stroke(gore[2],.6,4*s,3,5*s,7,3*s,gape);
    }
  }
  ell(black,0,-1.7,6,6.1);
  ell(L[1],0,-2.1,5.5,5.35);
  ell(L[2],0,-2.7,5.18,4.47);
  ell(L[3],.25,-3.3,4.4,3.5);
  ell(L[4],.6,-4.1,3.7,2.3);
  stroke(sin(t)>0?L[5]:L[4],.6,-2,-5,0,-6,2,-5.7);
  stroke(L[1],.42,-.8,-7,0,-5,-1,-4,.5,-2.6,.4,-1);
  stroke(L[2],.43,0,-5,2,-4,1,-2);
  stroke(dawn,.62,-5,-1,-5,-4,-3,-6);
  // Fractured brow and layered shadow above recessed eye sockets.
  stroke(L[2],.42,-.8,-3.3,-2.5,-4.3,-3,-5);
  stroke(L[3],.3,.6,-5.7,1.9,-5.35,2.4,-5.45,3.4,-4.8);
  stroke(L[2],.42,3.9,-5,2.6,-4,3.3,-3.5,2.1,-2.2);
  stroke(L[5],.3,1.3,-4.25,2.1,-4.6);
  stroke(L[1],.35,-4.3,-3,-3.2,-3.4,-2.8,-3.2);
  shape(L[3],-5,0,-3,1,0,0,3,1,5,0,4,4,0,5,-4,4);
  for(const s of [-1,1]){
    // Hollow sockets with a pinprick of light and a bruised under-eye.
    ell(ink,2.8*s,-.1,2.68,1.98);
    ell(black,2.6*s,.18,2.2,1.88);
    stroke(L[1],.65,.4*s,-1,2.8*s,-2,4.8*s,-2.7);
    stroke(L[4],.62,.45*s,-1.5,2.7*s,-2.6,4*s,-2.75);
    stroke(gore[2],.5,2.9*s,1,3.8*s,2.4,3.1*s,4);
    stroke(L[4],.64,4.9*s,1.2,3.8*s,2.3,2.7*s,2.2);
    stroke(s<0?rim:L[5],.4,5.3*s,-.5,5.7*s,1,4.6*s,2.8);
    if(v){
      for(let i=0;i<3;i++){
        const ex=(i===0?2.45:i===1?4:3.4)*s,ey=i===0?0:i===1?-1.35:1.28;
        ell(gore[2],ex,ey,i===0?1.26:.85,i===0?1.06:.68);
        ell(red,ex,ey,i===0?.85:.45,i===0?.75:.4);
        dot(X(ex),Y(ey),i===0?white:ember);
      }
      glow(X(s*2.75),Y(0),round(4*size),red,.46);
    }else{
      stroke(gore[2],1.05,1.5*s,.45,2.6*s,.16,4.1*s,-.5);
      stroke(white,.72,1.6*s,.42,2.7*s,.08,3.8*s,-.35);
      ell(ghost,2.6*s,0,.68,.94);dot(X(2.6*s),Y(0),white);
      glow(X(2.65*s),Y(0),round(2.7*size),ghost,.32);
    }
    stroke(ink,.52,.25*s,1,.95*s,2.3);
    stroke(gore[1],.33,s*2.9,1.15,s*2.65,2.5,s*3.1,3.35);
    stroke(L[2],.4,s*1.1,1.85,s*1.6,2.4,s*1.8,3);
    if(!v&&m>.66){
      const pupil=2.65*s;
      ell(ink,pupil,.06,.12,.19);
      dot(X(pupil+.2),Y(-.33),white);
    }
  }
  // Uneven torn lips, hinging mandible, top and bottom combs of fangs.
  shape(gore[2],-5.3,2,-2.5,3.1,0,3,2.5,3.1,5.3,2,4.4,gape*.72,2.4,gape,0,gape+.9,-2.4,gape,-4.4,gape*.72);
  shape(black,-4.95,2.15,-3.7,3,0,3.7,3.7,3,4.95,2.15,3.5,gape*.72,2,gape-.5,0,gape,-2,gape-.5,-3.5,gape*.72);
  for(const s of [-1,1]){
    stroke(L[2],.85,4.9*s,3.1,4.1*s,gape*.77,2.1*s,gape+.35,0,gape+.7);
    stroke(s<0?dawn:L[4],.42,4.8*s,4,4.2*s,gape*.76,2*s,gape+.6);
    stroke(gore[3],.5,4*s,4.3,3.8*s,gape*.74,2*s,gape-.1);
    if(f>.37)stroke(gore[2],.6,2.2*s,gape,2.6*s,gape+2+f*2,2.1*s,gape+3+f*4);
    if(!v&&f>.33){
      for(let i=0;i<4;i++){
        const a=4+i*(gape-4)*.19;
        const j=(4.26-i*.08)*s;
        shape(gore[3],j,a,j-.7*s,a+1.6,j+.38*s,a+2);
        stroke(calc[4],.28,j,a,j-(.75+(i%2)*.34)*s,a+1.1);
      }
    }
    if(v&&f>.22){
      const q=sin(t*8+s)*.6;
      blade(X(4.5*s),Y(2.5),X((7.5+q)*s),Y(5),X((6+q)*s),Y(10+q),size,L);
      blade(X(4*s),Y(5),X((6+q)*s),Y(8+q),X(3.5*s),Y(10.3+q),size*.8,calc);
    }
  }
  if(f>.28){
    const q=sin(t*5+h)*f;
    shape(gore[2],-1.6,gape-.4,-1,gape-3,q,gape-4,1.2,gape-2,1.8,gape-.3);
    stroke(gore[3],.65,q,gape-3,.6,gape-.2,q,gape+f*2,q+1,gape+f*3.5);
    dot(X(q),Y(gape-3),gore[5]);
  }
  for(let i=-3;i<=3;i++){
    const ox=i*1.23,oy=3.45-.27*abs(i)+.18*sin(i*8);
    const fang=abs(i)===2?3.7:abs(i)===3?2.2:1.5+(i&1)*.52;
    const end=oy+fang*(.5+.55*f)+sin(i*4)*.3;
    shape(i<0?shirt[3]:calc[4],ox-.58,oy,ox+.59,oy,ox*.8,end);
    stroke(i%2===0?glint:calc[4],.3,ox-.35,oy,ox*.8,end);
    if(abs(i)<3){
      const ly=gape-.18-abs(i)*.45;
      shape(calc[3],ox-.6,ly,ox+.65,ly,ox*.9,ly-fang*.75);
      stroke(calc[5],.29,ox-.2,ly,ox*.9,ly-fang*.7);
    }
  }
}
function paint(p,o){
  const t=o.t||0,walk=clamp(o.walk||0),turn=max(-1,min(1,o.turn||0)),v=o.variant===1;
  const phase=2*PI*(o.phase??t*.94),swing=cos(phase)*walk,rock=sin(phase)*walk;
  const m=clamp(o.change||0),hit=clamp(o.impact||0),warp=smooth(.03,.93,m);
  const reach=smooth(.16,.88,m),bend=smooth(.08,.98,m),twitch=sin(14*t+p.idle)*warp;
  const idle=sin(t*2.7+p.idle),lift=-abs(rock)*2;
  const hipX=rock*1.35+turn*.7,hipY=46+lift+4*bend;
  const sway=-rock*1.42+idle*.4;
  const back=hipX+sway+turn*1.5+warp*sin(4*t+p.idle)*2;
  const neck=17+lift+idle*.56+warp*(2+sin(t*5+p.idle)*1.25)+hit*7;
  const faceX=back+turn+2*twitch,faceY=neck-17+warp*2+hit*2;
  const spread=(p.female?9.5:10.7)+p.frame+reach*3-abs(turn)*2.65;
  // Far foot first. The passing leg flexes at the knee while the support
  // foot stays planted. Shoulders oppose the hip rotation.
  for(const s of [-1,1])backSpines(back,neck,s,warp,t,v);
  const far=swing>0?-1:1;
  for(const s of [far,-far]){
    const z=s*swing,kick=max(0,-rock*s),rise=kick*5.4;
    const foot=s*(5+reach*7-1.6*abs(rock))+turn*swing*s*8+reach*twitch*.64;
    const fy=86-2.8*max(0,-z)-rise;
    const knee=hipX*.58+s*(4-abs(rock)*1.3+reach*(v?12:9))+turn*(z*4+kick*4);
    const ky=lerp(hipY,fy,.5)-rise*.65-2+z*1.2;
    step(p,s,hipX+s*4,hipY-1,foot,fy,knee,ky,z,turn,warp,v);
  }
  if(p.female&&p.cut!==4){
    oval(faceX,faceY+11,7,p.cut===1?12:8,p.hair[1]);
    if(p.cut===1)oval(faceX,faceY+17,8,7,p.hair[1]);
  }
  const arms=[];
  for(const s of [-1,1]){
    let z=-s*swing;
    const bag=p.side===s;
    const ax=back+s*spread,ay=neck+4+z*.87-s*rock*.4;
    const swingDir=bag?.35:1;
    let ex=ax+s*(2.5+.7*z)+turn*3*z,ey=ay+13+.4*rock-z*1.2;
    let hx=ex-s*(1+max(0,z)*4*swingDir)+turn*6*z*swingDir;
    let hy=ey+13-6*swingDir*max(0,z)-1.8*max(0,-z)+abs(rock)*1.5;
    if(bag){hx+=s*(p.bag===1||p.bag===2?3:2);hy+=.5;if(p.bag===4||p.bag===5){hy-=6;hx-=s*4;}}
    ex=lerp(ex,back+s*(29+2*sin(5*t+s)+hit*9),reach);
    ey=lerp(ey,neck+(v?-1:3)+7*sin(4*t+.9*s)-hit*4,reach);
    hx=lerp(hx,back+s*(23+4*sin(3*t+s)+hit*7),reach);
    hy=lerp(hy,neck+26+7*sin(4*t+s)-hit*21,reach);
    const visible=z-turn*s>-.4||bag||m>.1;
    const drawArm=()=>{
      if(m<.225)sleeve(p,s,ax,ay,ex,ey,hx,hy,bag,swing,turn,z,m);
      else beastArm(p,s,ax,ay,ex,ey,hx,hy,smooth(.17,.95,m),t,v,hit);
    };
    if(visible)arms.push(drawArm);else drawArm();
  }
  bar(back-3,neck-6,7,9,p.skin[1]);bar(back,neck-4,3,7,p.skin[2]);
  coat(p,back,neck,hipX,hipY,spread,swing,phase,turn,warp);
  ribs(back,neck,spread-1,warp,t,v);
  for(const arm of arms)arm();
  if(m<.39)portrait(p,faceX,faceY,sway,t,turn,smooth(0,.39,m));
  if(m>.225&&m<.7){
    const q=smooth(.225,.65,m);
    if(p.bag!==5&&q<.99){
      const bagX=hipX+p.side*(15+q*8);
      const bagY=min(p.bag===0?62:p.bag===4?79:70,hipY+4+q*q*29);
      const under=q>.65?pix.slice():null;
      luggage(p,bagX,bagY,p.side,swing,turn);
      // The bag disintegrates from the top just as it hits the pavement.
      if(q>.65){
        const edge=bagY-9+36*smooth(.65,.97,q);
        for(let j=round(bagY)-10;j<edge&&j<87;j++){
          for(let i=round(bagX)-7;i<=round(bagX)+7;i++){
            const ind=(j+CY)*W+i+CX;
            if(pix[ind]!==under[ind])pix[ind]=j+3>edge&&((i+j)%3===0)?gore[2]:under[ind];
          }
        }
      }
    }
  }
  if(m>=.22){
    if(m<.39){
      // Transition grows first about the eyes and breaks through the host's mask.
      const k=smooth(.22,.39,m);
      const old=pix;
      const under=old.slice();
      visage(faceX,faceY+7,smooth(.22,1,m),t,v,hit);
      for(let j=CY-16;j<CY+40;j++)for(let i=CX-28;i<CX+29;i++){
        const a=j*W+i;
        const d=hypot((i-CX-faceX)*1.4,j-CY-faceY-7);
        if(d>1+k*20+.8*sin(i*7+j*3))old[a]=under[a];
      }
    }else visage(faceX,faceY+7,smooth(.22,1,m),t,v,hit);
  }
}
/*
 * The live passengers use a second, 174-pixel drawing space, with two-bone
 * articulated strides and individually cut, shaded panels of clothing.
 */
const HD=174;
const buttonMetal=ramp('15111a 31212a 614438 916545 c1955b eabf79');
const coolEdge=color('8dd0c7'),woolshade=color('151423');
function button(x,y,M=buttonMetal){
  bar(x-1,y-1,3,3,M[0]);bar(x-1,y-1,2,2,M[3]);
  dot(x-1,y-1,M[5]);dot(x,y,M[1]);dot(x+1,y,M[2]);
}
function contour(x,y,u,v,a,b,L,side=1,dark=false){
  const n=hypot(u-x,v-y)||1,dx=(v-y)/n,dy=(x-u)/n;
  const strip=(offset,width,c)=>tube(x+dx*offset*a,y+dy*offset*a,u+dx*offset*b,v+dy*offset*b,a*width,b*width,c);
  tube(x,y,u,v,a+1,b+1,black);oval(x,y,a,a*.75,L[1]);oval(u,v,b,b*.7,L[1]);
  strip(0,1,L[1]);strip(.11,.82,L[2]);strip(.33,.51,L[3]);
  strip(-.34,.14,L[2]);strip(-.52,.08,L[3]);
  if(!dark)strip(.6,.11,L[4]);
  if(side<0||!dark)line(x-dx*a*.87,y-dy*a*.87,u-dx*b*.9,v-dy*b*.9,side<0?dawn:L[2]);
  if(!dark)line(x+dx*a*.9,y+dy*a*.9,u+dx*b*.9,v+dy*b*.9,L[4]);
}
const bootLeathers=[
  '0b0d13 151820 242832 343d46 56636a 859594',
  '100e15 24191c 3c2724 583b2e 825746 b88760',
  '100c15 22151c 35212a 563039 794850 a67663',
  '0c1016 181a21 242830 383c44 555960 7b898c'
].map(ramp);
const bootSilver=ramp('151821 343e47 626a70 8b969c bdc7c6 ece8db');
function legHD(p,g,side,far){
  const {hip,hy,walk,swing,rock,turn,sideways:q,dir:d,rise,run}=g;
  const z=side*swing,pass=max(0,-side*rock),load=max(0,side*rock);
  const a=hip+side*7.7*(1-q),b=hy-1;
  // During a sprint the support foot drives backwards under the hip. The
  // opposite heel folds up early, then extends forward to catch the weight.
  const heelBack=max(0,-z),flight=smooth(.74,1,abs(z));
  const heelUp=run*(9*flight+heelBack*(6+15*pass)+14*pass);
  const sole=173-(4.8*heelBack*(1-q)+pass*(13+18*rise)+rise*max(0,z)*14+heelUp);
  const fx=side*(8.6-2.8*abs(rock)+run*(2.5*pass-load))*(1-q)
    +turn*(z*29-pass*(10-7*rise)+pass*rise*5+run*(6*z-7*pass));
  const fy=sole-8;
  const len=hypot(fx-a,fy-b),mut=Math.sqrt(max(0,39.7*39.7-len*len*.25));
  const offset=q*d*mut*clamp(.24+walk+rise*.45);
  const kx=(a+fx)*.5+(fy-b)*offset/len+side*(2+run*(pass*3-load))*(1-q)-load*turn;
  const ky=(b+fy)*.5-(fx-a)*offset/len-1.6*pass-run*pass*(1-q)*(6+4*z);
  g.knees.push({x:kx,y:ky,fx,fy,pass,z});
  // Tailored trousers. The folds follow the knee rather than the screen axes.
  const id=p.index>=0?p.index:abs(p.seed)%17, narrow=p.skirt||p.female;
  const N=far?p.leg.map(c=>blend(c,black,.4)):p.leg;
  const leatherType=p.boot??[1,3,2,0,3,0,1,0,1,2,3,1,1,3,0,0,2,1][id]??0;
  const raw=bootLeathers[leatherType], B=far?raw.map(c=>blend(c,black,.4)):raw;
  const M=id===3?bootSilver:(p.magic?.metal||buttonMetal);
  const thigh=narrow?7:8.1,knee=narrow?4.8:5.8;
  const dx=fy-ky,dy=kx-fx,sl=hypot(dx,dy)||1,ux=dx/sl,uy=dy/sl;
  const leg=(x,y)=>[kx+(ux*x-uy*y),ky+(uy*x+ux*y)];
  const fold=(c,...pts)=>{
    for(let i=0;i<pts.length;i+=2){
      const x=pts[i],y=pts[i+1];
      pts[i]=kx+ux*x-uy*y;pts[i+1]=ky+uy*x+ux*y;
    }
    path(c,1,...pts);
  };
  const top=sl*(narrow?.16:[.28,.19,.33,.23,.38][id%5]);
  contour(a,b,kx,ky,thigh,knee,N,side,far);
  poly(N[2],a-4,b+2,a+3,b+1,kx+3,ky-4,kx-4,ky);
  path(N[3],1,a+1,b+3,kx,ky-8,kx+3,ky-4);
  line(a-5,b+4,kx-4,ky-5,N[1]);
  line(a-4,b+4,kx-3,ky-8,N[3]);
  const [x0,y0]=leg(0,top+2);
  contour(kx,ky,x0,y0,knee,knee-.5,N,side,far);
  oval(kx,ky,knee,4,N[2]);
  poly(N[3],kx-knee+1,ky-4,kx+knee-1,ky-2,kx+3,ky+1,kx-2,ky+1);
  path(N[1],1,kx-knee+1,ky-6,kx-1,ky-3,kx+4,ky-3);
  line(kx-2,ky-4,kx+2,ky-4,N[3]);
  fold(N[1],-knee+1,0,1,2,knee-1,1);
  fold(N[3],-knee+1,1,0,3,3,3);
  if(top>7){
    fold(N[1],knee-1,3,-1,5,2,6);
    fold(N[3],-knee+2,7,-1,6,knee-1,7);
  }
  // Supple calf, pinched ankle, raised outside seam and turned leather cuff.
  const wide=narrow?5.4:6.25,ank=narrow?3.7:4.15,calf=lerp(top,sl,.3),pin=sl-5;
  const [x1,y1]=leg(0,calf),[x2,y2]=leg(0,pin);
  contour(x0,y0,x1,y1,wide-.4,wide,B,side,far);
  contour(x1,y1,x2,y2,wide,ank,B,side,far);
  contour(x2,y2,fx,fy+1,ank,ank+.7,B,side,far);
  fold(B[1],-wide+1,top+3,-wide+1,calf,-ank+1,pin);
  fold(B[3],-wide+2,top+4,-wide+2,calf,-ank+2,pin-2);
  fold(B[2],1,top+4,1,calf+1,0,pin-4);
  fold(B[3],-2,calf,0,calf+1,3,calf);
  fold(B[1],-3,pin-4,1,pin-3,4,pin-5);
  fold(B[3],-3,pin-3,1,pin-2,3,pin-3);
  fold(B[1],3,pin,-2,pin+1,2,pin+2);
  function binding(t,w,fancy){
    for(let i=-1;i<=3;i++)fold([black,B[4],B[2],B[2],B[0]][i+1],-w,t+i,0,t+i+1,w,t+i);
    const [u,v]=leg(side*(w-2)*(1-q*.7),t+1.6);
    bar(u-2,v-1,4,3,M[far?1:3]);bar(u-1,v,2,1,B[0]);
    if(!far){
      dot(u-2,v-1,M[5]);dot(u,v,M[3]);
      if(fancy)dot(u+1,v+2,M[2]);
    }
  }
  binding(top,wide+.4,true);
  if((id%3===0||p.magic?.cut===3)&&pin-top>12)binding(pin-2,ank+.6,false);
  // Rigid heel and flexible welt. The toe stays grounded during heel lift.
  const heelLift=q*heelBack*3.6+pass*2.7+run*q*(3*heelBack+3*pass),toeLift=q*max(0,z)*2;
  const hd=fx-turn*3.1, toe=fx+turn*(narrow?11.8:12.9)+(1-q)*side*1.6;
  const heelY=sole-heelLift, toeY=sole-toeLift, tw=(narrow?5.7:6.3)-q*1.9;
  bar(hd-4,heelY-6,9,7,black);bar(hd-3,heelY-5,7,4,B[1]);
  tube(hd,heelY-4,toe,toeY-3.5,4,3.8,black);
  oval(toe,toeY-3.5,tw+.5,3.7,black);
  tube(fx,fy-1,toe,toeY-4,ank+1,3.2,black);
  tube(fx,fy-1,toe,toeY-4,ank,2.7,B[2]);
  oval(toe,toeY-4,tw,2.8,B[1]);
  line(hd,heelY-6,toe,toeY-6,B[2],2);
  path(B[3],1,fx-3,fy-1,fx,fy+1,toe+2*d,toeY-5);
  line(toe-tw+2,toeY-5,toe+1,toeY-6,far?B[2]:B[4]);
  line(toe-tw+1,toeY-2,toe+tw-1,toeY-2,B[3]);
  line(toe-tw+1,toeY-1,toe+tw-1,toeY-1,ink);
  if(q>.45){
    line(hd-3*d,heelY-3,toe+2*d,toeY-2,B[2]);
    for(let i=0;i<3;i++){const j=fx+d*(3+i*1.7);line(j,fy-1+i*.7,j-d,fy+i*.7,B[3]);}
  }
}

function coatTail(p,g,skirt=false){
  const {hip,hy,swing,rock,turn,sideways:q,dir:d,walk,rise}=g,L=skirt?p.leg:p.coat;
  const hem=skirt?hy+(p.style%2?49:38):hy+(p.index===3?4:[10,36,3,22,47,18][p.style]);
  const slit=skirt?0:1;
  const hf=skirt?17:18.5;
  const flare=clamp((hem-hy+2)/28);
  const spread=flare*(2+max(0,hem-hy)*.16+abs(swing)*(2+q*6)+g.run*3);
  const top=hy-13,drape=turn*(walk*2+rise*3+g.run*4)*flare;
  // A breeze pulls the back of the coat in the opposite direction of travel.
  for(const s of [-1,1]){
    let far=s*d<0;
    let edge=hip+s*(hf+spread-q*3.5)-drape*(far?1.8:.35);
    let ey=hem+s*swing*(1-q)*2.1-q*flare*(far?walk*4:rise*6)-abs(rock)*1.5;
    let inner=hip+s*slit*(.25+3*abs(swing))*(1-q)+turn*5-drape*.4;
    let iy=hem-abs(rock)*1.5+slit*(s*swing*(1-q)*2.4-abs(swing)*q*3);
    const outer=hip+s*(hf-3*q);
    // Fabric drapes over the leading thigh, bending with the raised knee.
    if(!far&&q>.15&&hem>hy+5){
      const k=g.knees.reduce((a,b)=>a.x*d>b.x*d?a:b);
      const full=min(1,(ey-top)/max(1,k.y-top));
      const peak=lerp(outer,k.x+8*d,full);
      const py=lerp(top,k.y-3,full);
      if(peak*d>edge*d){
        const t=smooth(.15,.83,q);
        const point=lerp(edge,peak,t);
        const bend=max(top+9,lerp(ey,py,t));
        const landing=lerp(point,edge,smooth(0,51,ey-bend)*.72);
        const my=max(bend,ey-min(9,(ey-bend)*.25));
        poly(ink,outer+s,top,point+s,bend,landing+s,my,edge,ey+1,hip,ey-5,hip,top);
        poly(L[2],outer,top,point,bend,landing,my-1,edge,ey,hip,ey-6,hip,top);
        poly(L[3],outer-2*s,top+3,point-2*s,bend,landing-4*s,my-1,edge,ey-2);
        path(s<0?dawn:L[4],1,outer,top,point,bend,landing,my-1);
        path(L[1],1,outer-2*s,top+6,point-5*s,bend+1,landing-6*s,my-2);
        line(edge,ey-1,landing,my-1,L[4]);
        for(let i=1;i<=3;i++){
          let fold=lerp(point,edge,i*.25),fend=lerp(landing,edge,i*.25);
          const ay=lerp(bend,ey,i*.06);
          path(L[1],1,lerp(outer,hip,i*.1),top+1,fold,ay,fend,lerp(my,ey,i*.25)-1);
          line(fold+s,ay+1,fend+s,lerp(my,ey,i*.25)-2,L[3]);
        }
      }
    }
    poly(black,hip,top,outer+s,top,edge+s,ey+1,inner,iy+2,hip,hy-8);
    poly(L[1],hip,top,outer,top,edge,ey,inner,iy+1,hip,hy-7);
    poly(L[2],hip+s,top,outer-s,top,edge-s,ey-1,inner+s,iy,hip+s,hy-6);
    const foldCount=skirt?5:p.index===3?1:3;
    for(let i=1;i<=foldCount;i++){
      const t=i/(foldCount+1);
      const a=lerp(hip,outer,t),b=lerp(inner,edge,t),end=lerp(iy,ey,t)-1;
      const c=(i===1||i===3)?L[3]:L[2];
      poly(c,a-1,top,a+2,top,b+3,end,b-2,end);
      path(L[1],1,a,top,lerp(a,b,.55),lerp(top,end,.55),b-s,end);
      if(!skirt||i%2===0)line(lerp(a,b,.24)+s,lerp(top,end,.24),b+s,end,L[3]);
    }
    line(outer,top,edge,ey,s<0?cool:L[4]);
    line(inner+s,iy-1,edge-s,ey-2,L[3]);
    if(p.index===3&&q<.82){
      line(inner+s,iy-2,edge-s,ey-2,L[1],3);line(inner+s,iy-4,edge-s,ey-4,L[4]);
      line(inner+s,iy-9,edge-s*3,ey-13,L[1],2);line(inner+s,iy-8,edge-s*3,ey-12,L[3]);
    }
    if((p.style===4||p.style===3)&&!skirt){
      line(inner+s,iy-5,edge-s,ey-6,L[1]);line(inner+s,iy-6,edge-s,ey-7,L[4]);
      for(let j=0;j<4;j++)dot(inner+s*(2+3*j),iy-3-j%2,buttonMetal[3]);
      path(buttonMetal[3],1,inner+s,iy-10,inner+s*3,iy-12,inner+s*5,iy-10,inner+s*3,iy-8,inner+s,iy-10);
    }
    if(!skirt&&q<.75)line(hip+s,hy-5,inner,iy,L[4]);
    if((skirt||p.style===1)&&abs(edge-inner)>15){
      const M=p.magic.metal;
      line(inner,iy-5,edge-s,ey-6,M[2]);
      line(inner,iy-2,edge-s,ey-3,L[4]);
      for(let j=1;j<=6;j++){
        const a=j/7;
        dot(lerp(inner,edge,a),lerp(iy,ey,a)-4,j%2?M[3]:L[3]);
      }
    }
  }
}
// Named wool, silk lining, jewellery and insignia. The same cut is used for
// each traveller and any impostor borrowing the traveller's appearance.
const weaves={
 soot:'090b13 10131d 191e28 282e39 495360 77848b',
 azure:'080d18 10182d 1c2a43 284669 437497 7eacc8',
 petrol:'081219 0b222a 10343c 18565e 348286 71c1b6',
 peat:'160f16 24171c 3e2726 654436 8a6349 c5986e',
 garnet:'160d1a 2a1021 471428 79243b a64958 e08380',
 plum:'100d20 1c162b 302143 53375f 805780 b889a4',
 slate:'101221 1d2131 2d3748 414e5d 66788b 94acb1',
 pine:'091516 0b2523 123833 1d5447 3e7e65 77b494',
 fig:'110c1b 231426 3a1c33 612844 8e4564 c5778a',
 ink:'090c18 101525 1b2036 2c3754 46587d 7d86ae',
 violet:'171323 261b39 3a2b53 574583 8673b3 b39ad6',
 amber:'1d1415 36211b 5f3624 995932 c88346 eab86f',
 cream:'201823 36282b 59443e 846b5b b2997c e0cbae',
 pewter:'101318 242d32 39444a 525f65 728387 a7b6ac',
 claret:'180e1a 310f21 5a192b 8f2d3f bc5260 e29083',
 lichen:'111616 1d2521 354332 516246 879167 c2be89',
 ochre:'181419 34291f 594127 86613a b48e50 e3c483',
 inkwell:'0b0c1e 131b37 212f5b 354c85 5178b6 89b1de',
 rain:'0c1520 132538 24465b 38667b 6692a2 9cbac0',
 damson:'130e20 261439 452456 713881 a65fa3 daa4cb',
 copper:'190e17 32191f 5a2823 8b442d b97050 e1a886',
 myrtle:'0b141a 0d262b 104237 196751 3a9670 89c48e',
 dusk:'140f21 281f37 433353 645272 8d7a99 b8abb8',
 pearl:'191824 313340 545257 777678 a5a39a d9d1c2'
};
for(let key of Object.keys(weaves))weaves[key]=ramp(weaves[key]);
const engraving=[
'211a19 483127 82522e b88342 ecc379 fff0bd',
'131421 323444 566371 869599 c6d0c7 fdf9dd',
'220f19 4f2930 874536 b77058 e5a581 ffdfaa',
'181320 392b40 625464 998391 d8c4ba fcf0db'].map(ramp);
const jewels=[
'0a1519 0b303c 0d6066 24a19e 74e7d4 bffdee',
'180f28 35214b 563181 9160ca d0a0ff f7e2ff',
'111525 1e355b 164d8c 337bc1 72c2ff d8f5ff',
'230d22 481127 92213b dc4050 ffa877 fff7ce',
'231322 583117 9b521e e29737 ffdd70 fff6b5',
'091a1a 103128 146345 30a36d 78ecad d5ffca'].map(ramp);
// Cut, insignia, main fabric, lining, filigree, stone, carried item, hem.
const robes=[
 [0,0,'peat','garnet',0,4,1,3], [1,1,'plum','violet',1,1,6,4],
 [2,2,'ink','petrol',0,2,3,5], [0,0,'soot','petrol',1,0,5,0],
 [5,1,'ink','plum',3,1,7,5], [4,0,'slate','garnet',0,3,0,1],
 [3,0,'garnet','soot',2,3,5,0], [4,1,'soot','ink',1,2,7,4],
 [3,2,'peat','pine',0,5,4,3], [2,2,'azure','cream',1,2,2,4],
 [4,3,'fig','garnet',0,3,4,4], [1,3,'garnet','amber',0,4,7,1],
 [5,4,'pine','peat',2,5,0,5], [3,4,'pewter','azure',1,2,6,3],
 [5,5,'soot','pine',2,5,1,1], [1,1,'ink','petrol',1,0,5,1],
 [0,0,'peat','fig',2,3,2,3], [2,5,'petrol','soot',3,0,6,4],
 // 18–34. Dossiers in registry order. Last five values specify hands,
 // lower fabric, boot leather, hand carrying the prop and shoulder width.
 [0,0,'ink','copper',0,4,5,1, 0,'soot',1,1,1],          // 18
 [3,0,'rain','ochre',2,0,6,0, 5,'slate',1,-1,-1],
 [5,4,'lichen','amber',0,5,8,1, 5,'pine',1,1,0],
 [0,0,'claret','plum',3,3,2,3, 0,'fig',2,1,-1],
 [2,2,'pewter','garnet',1,3,4,5, 5,'ink',0,-1,-1.5],
 [5,0,'soot','rain',1,2,5,0, 1,'slate',3,-1,0],
 [1,5,'ochre','peat',2,4,7,3, 5,'peat',1,1,-1],
 [3,1,'plum','petrol',3,0,9,5, 0,'soot',0,1,-1],        // 25
 [0,0,'pine','amber',0,5,1,1, 0,'peat',1,-1,.5],
 [4,1,'ink','damson',3,1,5,1, 5,'soot',2,1,-.5],
 [3,4,'peat','claret',1,3,0,3, 1,'soot',0,1,1.5],
 [5,0,'slate','lichen',2,5,4,5, 5,'pine',1,1,-1],
 [3,0,'copper','peat',0,4,2,1, 0,'peat',1,-1,1],
 [0,0,'inkwell','garnet',2,3,6,0, 1,'ink',3,-1,.5],
 [3,5,'myrtle','peat',0,5,9,3, 5,'peat',1,1,1.5],       // 32
 [2,2,'fig','pewter',3,1,0,4, 5,'slate',2,-1,-.5],
 [1,4,'peat','rain',2,2,8,1, 0,'peat',1,-1,.5],
 // 35. Ceremonial robes, then 36–44. Night shift.
 [4,3,'inkwell','pearl',0,2,10,4, 5,'ink',3,1,.5],
 [1,1,'dusk','damson',3,1,7,1, 4,'plum',2,-1,0],
 [5,4,'petrol','copper',2,4,6,3, 0,'peat',1,1,1],
 [2,2,'copper','cream',0,0,3,5, 2,'peat',1,-1,-1],
 [0,5,'pine','fig',3,5,9,1, 6,'soot',0,-1,.5],
 [4,3,'damson','violet',1,1,4,1, 5,'ink',3,1,0],         // 40
 [3,4,'azure','ochre',0,2,8,0, 3,'slate',1,-1,1.5],
 [1,1,'rain','pearl',1,0,5,4, 7,'ink',3,1,-.5],
 [5,5,'claret','amber',2,3,1,3, 4,'fig',2,1,-.5],
 [2,4,'myrtle','dusk',3,5,0,1, 0,'pine',0,-1,0]
];
const handTones=skin.concat([
  ramp('201620 41242a 6b382e a25d41 cd8760 eeb78f'),
  ramp('2c1b22 5d3839 8e564a c7825c eeb77c ffddb4')
]);
function wizardClothes(p,who){
  p.index=Number.isInteger(who.portrait)&&robes[who.portrait]?who.portrait:-1;
  const n=abs(p.seed);
  const a=robes[p.index]||robes[(n+floor(n/421)*4+floor(n/1200))%18];
  const [cut,motif,outer,inside,b,g,item,style]=a;
  const cloth=p.index<0?p.coat:weaves[outer],silk=p.index<0?p.accent:weaves[inside];
  p.magic={cut,motif,cloth,silk,metal:engraving[b],gem:jewels[g]};
  p.coat=cloth;p.accent=silk;p.style=style;p.pass=false;
  p.bag=p.index<0?n%8:item;
  if(p.index>=18){
    const [,,,,,,,,tone,trousers,boot,side,frame]=a;
    p.skin=handTones[tone];p.leg=weaves[trousers];p.boot=boot;p.side=side;
    p.frame=frame;p.hat=0;p.skirt=p.female&&cut!==3;
  }
  if(p.index===3){p.leg=weaves.slate;p.side=1;p.frame=0}
  if(p.index===2||p.index===4)p.side=-1;
  if(!p.skirt&&style===2)p.style=3;
}
// Small insignia, sewn with metal thread. Centre stones catch the bus light.
function sigil(x,y,p,kind,glimmer=0){
  const {metal:M,gem:G}=p.magic;
  const mark=[
    ['0300030','0240420','0123210','0024200','0125210','0230320','0200020'],
    ['0023400','0340000','1300020','1400252','1300020','0230000','0023400'],
    ['0200020','0320230','0243420','0015100','0234320','0420240','0200020'],
    ['0344430','0123210','0013100','0005000','0013100','0024200','0333430'],
    ['0002000','0003000','0024200','0335432','0024200','0003000','0002000'],
    ['0003000','0034300','0231320','1305031','0231320','0034300','0003000']
  ][kind];
  matrix(x-3,y-3,[0,M[1],M[2],M[3],M[4],G[4]],mark);
  if(glimmer>.92)dot(x,y,G[5]);
}
function cutStone(p,x,y,r,t){
  const {metal:M,gem:G}=p.magic;
  x=round(x);y=round(y);
  oval(x,y,r+1,r+1,ink);oval(x,y,r,r,M[3]);
  line(x-r+1,y-1,x,y-r,M[4]);line(x,y+r,x+r,y,M[1]);
  poly(G[1],x-r+1,y,x,y-r+1,x+r,y,x,y+r+1);
  poly(G[3],x-r+1,y,x,y-r+1,x+1,y,x,y+r-1);
  dot(x,y,G[4]);dot(x-1,y-1,M[5]);
  glow(x,y,r+4,G[3],.09+.06*sin(t*3+p.idle));
}
function swag(p,x,y,u,v,sag){
  const M=p.magic.metal,n=ceil(abs(u-x));
  for(let i=0;i<=n;i++){
    const a=i/max(1,n),j=lerp(x,u,a),k=lerp(y,v,a)+sag*(4*a*(1-a));
    dot(j,k+1,M[0]);dot(j,k,M[i%4===0?4:i%2?2:3]);
  }
}
// Fitted upper garments, embroidered waistcoats and belts.
// Final lapels, ceremonial trim and individual details.
function cutDetails(p,g){
  const {ny:n,back:b,hip,hy,turn,sideways:q,width:w,t}=g;
  const {cut,cloth:C,silk:L,metal:M,gem:G,motif}=p.magic;
  const front=b+turn*11, waist=hy-15;
  if(cut===5||cut===2||cut===1){
    const from=front-6,to=hip+8+turn*9;
    if(q<.77&&cut===5){
      // A folded stole worn over one shoulder, tied beneath the belt.
      path(L[1],8,from,n+6,front,n+21,to,waist-4);
      path(L[3],6,from,n+6,front,n+21,to,waist-4);
      path(L[4],1,from-2,n+6,front-2,n+21,to-2,waist-4);
      path(M[3],1,from+2,n+6,front+2,n+21,to+2,waist-4);
      line(to,waist+6,to-2,waist+25,L[2],6);
      line(to,waist+5,to-2,waist+28,L[3],3);
      sigil(to-2,waist+20,p,motif);
    }
    if(cut===2){
      // Softly wrapped cravat and three offset pleats around the throat.
      for(let j=0;j<3;j++){
        const d=9-j*.6;
        path(L[1],4,b-d,n+j*3-3,front,n+5+j*3,b+d,n-2+j*3);
        path(L[3],2,b-d,n+j*3-3,front,n+4+j*3,b+d,n-2+j*3);
        line(b-d,n+j*3-4,front-2,n+3+j*3,L[4]);
      }
    }
    if(cut===1&&q<.75){
      // Seven tiny astral pinpricks below the clasp.
      const star=[[0,0],[4,2],[4,7],[-2,11],[-3,7],[-6,3],[-1,4]];
      for(let j=0;j<star.length;j++){
        const [ax,ay]=star[j], [hx,hy]=star[(j+1)%star.length];
        line(front+ax,n+21+ay,front+hx,n+21+hy,L[1]);
        dot(front+ax,n+21+ay,G[sin(t*1.6+j)>.6?5:3]);
      }
    }
  }else if(cut===4&&q<.7){
    for(let i=0;i<2;i++)swag(p,front-10,n+16+4*i,front+10,n+16+4*i,6-i*.2);
    sigil(front,n+29,p,motif);dot(front,n+33,M[5]);
  }else if(cut===3&&q<.68){
    const z=p.side,tx=front-z*11,mx=hip+z*9+turn*10;
    line(tx,n+4,mx,waist-3,leather[0],6);
    line(tx,n+4,mx,waist-3,leather[2],4);
    line(tx+1,n+4,mx+1,waist-3,leather[4]);
    const v=(tx+mx)/2;
    path(M[3],1,v-3,n+19,v+2,n+17,v+4,n+21,v-1,n+23,v-3,n+19);
  }
  if(p.index===3){
    // Worn black leather jacket, engraved raised collar, luminous cuff on left.
    path(C[4],1,b-9,n-6,front-1,n-3,front-1,n+3);
    path(C[3],1,b+9,n-6,front+1,n-3,front+1,n+3);
    dot(front-3,n-3,M[3]);
  }
}

function wizardBodice(p,g){
  let {back:b,ny:n,hip,hy,width:w,turn,sideways:q,t}=g;
  const {cut,metal:M,gem:G,cloth:C,silk:L,motif}=p.magic;
  const tactical=cut===0||cut===3;
  const y=hy-15,dx=turn*11;
  const front=i=>lerp(b,hip,clamp((i-n)/(hy-n)))+turn*lerp(11,10,(i-n)/40);
  const x=front(n),cb=front(y),wide=1-q*.65;
  const k=p.index===3?C:cut===2?weaves.cream:cut===4?C:L;
  // Folds in the inner layer and an inset placket following the ribs.
  for(let j=0;j<=38;j++){
    const ay=n+j,mx=front(ay),rx=(8.4+sin(j*.145)*2)*wide;
    for(let i=-round(rx);i<=rx;i++){
      const intensity=i===0?1:i===-1?4:i>0?2:3;
      dot(mx+i,ay,k[j<5?1:intensity]);
    }
    if(j>=8&&j%6===2&&q<.74)button(mx+1,ay,M);
  }
  for(const s of [-1,1]){
    if(s*turn>.72)continue;
    const r=1-q*(s*turn>0?.94:.38);
    const outer=hip+(p.female?13:15)*s;
    const px=x+s*8*r,py=n-4,mx=front(n+12)+s*8*r;
    const ix=cb+s*5*r,jx=b+s*(w-1),jy=n+6;
    poly(C[1],px,py,jx,jy,outer,y,ix,y,mx,n+14);
    poly(C[2],px+s,py+2,jx-s,jy,outer-s,y,ix+s,y,mx+s,n+14);
    poly(C[3],px+s,py+3,jx-2*s,jy,outer-2*s,y-9,mx+2*s,n+15);
    // Glossy lapel, slender piping and tucks.
    const tuck=mx+4*s*r;
    path(C[1],2,jx-2*s,jy,tuck,n+19,outer-3*s,y-1);
    path(C[4],1,jx-3*s,jy,tuck-s,n+19,outer-4*s,y-5);
    path(C[1],3,px,py,mx,n+13,ix,y);
    path(tactical?C[4]:L[3],2,px,py,mx,n+13,ix,y);
    path(tactical?C[3]:M[2],1,px-s,py+2,mx-s,n+13,ix-s,y-1);
    if(!tactical){
      for(let j=18;j<36;j+=4){
        const ax=lerp(mx,ix,(j-13)/29)+s*2;
        dot(ax,n+j,M[3]);dot(ax+s,n+j+1,M[2]);dot(ax,n+j+2,M[3]);
      }
    }else{
      for(let j=18;j<35;j+=7){
        const ax=front(n+j);
        path(C[1],2,ax,n+j+2,ax+s*5*r,n+j+2,ax+s*8*r,n+j);
        line(ax,n+j+1,ax+s*5*r,n+j+1,C[4]);
        dot(ax+s*5*r,n+j,M[3]);dot(ax+s*5*r,n+j+1,M[2]);
      }
    }
  }
  // Standing collar, folded silk and chain.
  const h=tactical?9:cut===2?3:6;
  poly(C[0],b-10,n-h,b+10,n-h,x+8,n+6,x,n+10,x-8,n+6);
  for(const s of [-1,1]){
    if(turn*s>.75)continue;
    const l=b+s*11,a=x+s*1.5;
    poly(tactical?C[3]:L[3],l,n-h,a,n-h+4,a,n+7,l,n+2);
    poly(tactical?C[2]:L[2],l-s,n-h+3,a,n-h+6,a,n+6,l-s,n+2);
    path(tactical?C[4]:M[3],1,l,n+2,l,n-h,a,n-h+4);
    path(tactical?C[1]:L[1],1,l-s,n+2,a,n+7,a,n-h+4);
    if(!tactical)dot(l-s*2,n-h+3,M[4]);
  }
  // An embossed leather girdle, small pouch, chain at one hip.
  const bw=(p.female?13:15)-q*2, belt=C===weaves.peat?weaves.soot:cut===2?L:weaves.peat;
  const rope=cut===1||cut===4;
  for(let i=-bw;i<=bw;i++){
    const a=hip+i,bend=abs(i)/bw,yy=y-1-2*bend;
    bar(a,yy-1,1,8,ink);bar(a,yy,1,6,belt[2]);dot(a,yy,belt[4]);dot(a,yy+4,belt[1]);
    if(rope){dot(a,yy+3,M[1]);dot(a,yy+2,M[2]);}
    if((i+bw)%4===0)dot(a,yy+2,M[3]);
  }
  if(q<.8){
    const s=p.side,chain=hip-s*(bw-.5);
    swag(p,cb-s*2,y+2,chain,y+1,6+abs(g.rock));
    if(cut===2||cut===4)swag(p,cb-s*4,y+2,chain,y+3,10+g.rock);
    if(tactical){
      bar(hip+s*10-3,y-2,7,10,ink);bar(hip+s*10-2,y-1,5,7,belt[3]);
      bar(hip+s*10-2,y+2,5,1,belt[1]);button(hip+s*10,y+2,M);
    }
    if(cut===1||cut===5)cutStone(p,cb,y+1,3,t);
    else{
      bar(cb-4,y-2,9,7,M[1]);bar(cb-4,y-2,9,6,M[3]);bar(cb-3,y-1,7,4,C[1]);
      line(cb-3,y+1,cb+1,y+1,M[4]);line(cb-4,y-2,cb-1,y-2,M[5]);
    }
  }
}
function capelet(p,g){
  const {cut,cloth:C,silk:L,metal:M,gem:G,motif}=p.magic;
  const {ny:n,back:b,turn,sideways:q,width:w,t}=g;
  const cx=b+turn*12;
  for(let s of [-1,1]){
    if(s*turn>.70)continue;
    const fac=s*turn>0?1-q:1;
    const length=[22,28,18,14,30,31][cut]*(cut===5&&s===p.side?.43:1);
    const ex=b+s*(w+8+g.run*(1.7+s*g.swing))-turn*4,gx=cx+s*(5*fac),u=ex-s*3;
    const peak=n-6,base=n+length-g.run*(3+3*s*g.rock);
    // A small raised collar curving over the shoulder and opening at the throat.
    const tip=b+s*12-turn*2;
    const high=peak-([0,5,0,1,6,3][cut]);
    const hx=b+s*(w+3),hy=n+2-s*g.rock*(1+1.6*g.run);
    const yy=n+(cut===2?10:7);
    poly(C[0],tip,high,gx,yy,ex+s,base+1,hx+s,hy,tip,peak+1);
    poly(L[3],tip,high+1,gx,yy+1,ex,base,hx,hy+1,tip,peak+1);
    poly(C[2],tip,peak+2,gx,yy,ex,base-3,hx,hy+1);
    for(let i=0;i<4;i++){
      const a=i/4,z=lerp(gx,ex,a),v=lerp(yy,base-3,a);
      const r=lerp(0,5,a);
      poly(C[i%2?3:1],z,v,z+s*4,v+3,hx-s*(7-r),hy+1);
      path(C[3],1,z+s,v-1,hx-s*(7-r),hy+2);
    }
    path(C[4],1,tip,peak+1,hx,hy,ex,base-2);
    path(s<0?dawn:C[3],1,tip+s*2,peak+3,hx-s,hy+1,ex-s,base-3);
    path(M[2],1,tip,high,gx,yy,ex,base);
    path(L[4],1,tip-s,high+2,gx+s*2,yy-1,ex-s,base-5);
    for(let j=1;j<=6;j++){
      const x=lerp(gx,ex,j*.14),y=lerp(yy,base,j*.14);
      dot(x,y-1,j%2?M[4]:M[2]);dot(x,y-2,M[2]);
    }
    if(cut===2||cut===5)path(M[3],1,gx,yy,ex,base,ex-s,base+3);
    if(cut===1||cut===4||cut===0)sigil(u-5*s,n+(length-2)*.46,p,motif,sin(t));
  }
  if(q<.8){
    const l=cx-7*(1-q*.5),r=cx+7*(1-q*.5);
    const y=n+(cut===2?10:7);
    swag(p,l,y,r,y,cut===2?7:4);
    if(cut===2||cut===4||cut===1)swag(p,l,y+1,r,y+1,10);
    button(l,y,M);button(r,y,M);
    const down=cut===2?7:4;
    cutStone(p,cx,y+down,cut===1?4:3,t);
    if(cut===1||cut===4){line(cx,y+down+4,cx,y+15,M[3]);dot(cx,y+16,G[4]);}
  }
}
function cuffs(p,g,s,hx,hy,ux,uy,far){
  const {metal:M,gem:G,cloth:C,silk:L,motif}=p.magic;
  const point=(a,b)=>[hx-ux*a+uy*b,hy-uy*a-ux*b];
  for(let i=0;i<13;i++){
    const r=4.8+i*.115,band=far||i===0?C[1]:i===2||i===11?M[3]:i<5?C[2]:i===10?L[4]:L[2];
    line(...point(i,-r),...point(i,r),band);
    if(i>2&&i<11&&!far){dot(...point(i,-4),L[4]);dot(...point(i,4),L[1]);}
  }
  if(!far){
    sigil(...point(7,0),p,motif,cos(g.t));
    if(p.index===3&&s===-1){
      for(let j=-5;j<=5;j++)dot(...point(1,j),G[j%2?3:4]);
    }
  }
}
function enchantment(p,g,x,y,r){
  const k=p.magic.gem,phase=g.t*2.7+p.idle;
  for(let j=0;j<4;j++){
    const u=(j*.25+g.t*.72)%1;
    dot(x+sin(phase+j*7)*r*.62,y-u*r*1.6,k[u<.65?3:1]);
  }
  for(let i=0;i<2;i++){
    const v=i*1.8-1;
    line(x+(i?0:-r*.4),y+(i?-r*.49:0),x+(i?0:r*.42),y+(i?r*.58:0),k[3]);
  }
  glow(x,y,r,k[3],.3+sin(phase)*.1);
  oval(x,y,1,1,k[4]);dot(x,y,glint);
}
function talisman(p,g,x,y,s,depth){
  const {metal:M,gem:G,cloth:C,silk:L,motif}=p.magic;
  const t=p.bag,q=g.sideways;
  if(t===10){
    // Staff of office. A crystal hangs in a split, engraved crescent.
    const h=y-47,u=x+4*s-4*g.turn,v=x+(x-u)*1.25;
    line(u,h+3,v,y+62,ink,4);line(u,h+3,v,y+62,L[2],2);
    line(u-1,h+3,v-1,y+62,M[3]);
    for(let i of [6,10,37,55,98,101,105]){
      const z=lerp(u,v,(i-3)/106);
      line(z-2,h+i,z+1,h+i,M[3]);dot(z-2,h+i,M[5]);
    }
    for(let j of [-1,1]){
      path(M[0],3,u,h+6,u+6*j,h,u+7*j,h-7,u+5*j,h-11);
      path(M[3],2,u,h+6,u+6*j,h,u+7*j,h-7,u+5*j,h-11);
      path(M[5],1,u,h+4,u+5*j,h-1,u+6*j,h-6);
      dot(u+5*j,h-11,M[4]);
    }
    cutStone(p,u,h-4,4,g.t);
    dot(u,h-13,G[5]);glow(u,h-5,10,G[3],.24);
  }else if(t===9){
    // Stoppered sample vials carried in a hinged field case.
    const X=x+depth*3,Y=y+16;
    path(C[0],4,x-8,y+12,x-5,y,x+5,y,x+8,y+12);
    path(L[3],2,x-8,y+12,x-5,y,x+5,y,x+8,y+12);
    bar(X-12,Y-4,25,17,L[1]);bar(X-11,Y-3,23,14,L[3]);
    for(let i=-1;i<=1;i++){
      const a=X+7*i,b=Y-1+(i===0?-3:0),tone=i===0?G:jewels[(p.index+i)%6];
      bar(a-1,b-4,3,7,tone[3]);bar(a-2,b-4,5,2,M[3]);
      oval(a,Y+3,3,6,tone[1]);oval(a,Y+5,2,4,tone[3]);
      line(a-1,Y-1,a-1,Y+4,tone[4]);dot(a,Y-1,G[5]);
    }
    for(const j of [7,11])line(X-11,Y+j,X+11,Y+j,M[3]);
    line(X-11,Y+8,X+11,Y+8,L[2],2);button(X,Y+9,M);
  }else if(t===8){
    // A rotating astrolabe with engraved degree marks on its outer ring.
    const X=x+depth*3,Y=y+19;
    line(x,y+3,X,Y-10,M[3],2);oval(X,Y,12,12,M[1]);oval(X,Y,11,11,M[3]);
    oval(X,Y,10,10,C[0]);oval(X,Y,7,7,M[2]);oval(X,Y,6,6,L[1]);
    for(let i=0;i<16;i++){
      const angle=i*PI/8;
      dot(X+cos(angle)*10,Y+sin(angle)*10,M[i%4?3:5]);
    }
    const d=g.t*.72+p.idle;
    for(const r of [-9,9])line(X,Y,X+cos(d)*r,Y+sin(d)*r,M[r>0?4:2]);
    cutStone(p,X,Y,2,g.t);dot(X,Y+13,M[3]);
  }else if(t===6){
    const h=y+20,X=x+2*depth;
    path(M[0],3,x-5,y+9,x-3,y,x+3,y,x+5,y+9);
    path(M[3],1,x-5,y+9,x-3,y,x+3,y,x+5,y+9);
    poly(M[0],x,y+5,X+9,h-7,X+6,h+9,X,h+15,X-6,h+9,X-9,h-7);
    poly(G[1],X-7,h-6,X+7,h-6,X+5,h+8,X-5,h+8);
    for(const j of [-1,1]){
      path(M[3],1,x,y+7,X+9*j,h-7,X+6*j,h+8,X,h+14);
      line(X+j*5,h-7,X+j*4,h+8,M[2]);
      line(X,h-8,X+j*8,h-8,M[4]);
      line(X,h+8,X+j*6,h+8,M[3]);
    }
    poly(G[2],X,h-6,X+4,h+2,X,h+7,X-4,h+3);
    enchantment(p,g,X,h+1,12);
    dot(X,h+14,M[4]);
  }else if(t===7){
    const X=x+3*s,Y=y+12;
    bar(X-10,Y-12,21,28,ink);bar(X-9,Y-12,19,26,L[2]);
    bar(X-7,Y-14,16,3,shirt[3]);bar(X-8,Y-13,17,1,shirt[5]);bar(X-9,Y-15,19,1,L[2]);
    line(X-7,Y-11,X-7,Y+13,M[3]);
    for(const j of [-1,1]){
      line(X-6,Y+j*11,X+8,Y+j*11,M[3]);line(X+8,Y+11,X+8,Y-11,M[2]);
      path(M[4],1,X+4,Y+j*11,X+8,Y+j*7);dot(X-5,Y+j*9,M[3]);
    }
    sigil(X+1,Y,p,motif,sin(g.t*3));glow(X+1,Y,8,G[4],.13);
    bar(X-3,Y+14,2,6,gore[3]);
  }else if(t===5){
    const endX=x+g.turn*22-s*(1-q)*14,endY=y-32;
    const rx=lerp(x,endX,.34),ry=lerp(y,endY,.34);
    line(x+s*2,y+5,endX,endY,ink,3);line(x,y,endX,endY,leather[4]);
    line(x+s*2,y+5,rx,ry,C[0],4);line(x+s*2,y+5,rx,ry,M[2],2);
    for(let i=0;i<3;i++)dot(lerp(x,rx,i*.4),lerp(y,ry,i*.4),M[4]);
    cutStone(p,rx,ry,2,g.t);
    enchantment(p,g,endX,endY,9);
  }else{
    carried(p,g,x,y,s,depth);
    if(t===1||t===2||t===3){
      const X=round(x+g.turn*depth*3),Y=round(y+18);
      cutStone(p,X,Y,3,g.t);
      swag(p,X,Y+2,X+s*(t===3?8:10),Y-3,4);
    }
  }
}

// A curtain of pleats behind the figure, with the woven border in fabric
// coordinates so the embroidery follows the hanging folds through a turn.
function cloakBack(p,g){
  const magic=p.magic;
  if(!magic)return;
  const {cut:k,motif,cloth:C,silk:L,metal:M,gem:G}=magic;
  const {ny,back,width,sideways:q,rock,swing,turn,walk,rise,run}=g;
  const t=(g.t||0)*2.1+p.idle,side=p.side||1;
  const wave=sin(t),flap=sin(t*1.65),breeze=wave*1.4+rock*2.7-swing*1.8;
  const shoulder=round(ny-3);
  const height=[123,91,129,73,137,119][k]-rise*3-q*walk*3-run*(9+6*q+3*rock*swing);
  const fullness=[37,35,39,34,41,38][k]+run*(1-q)*(6+2*abs(swing));
  const sweep=turn*(21+walk*14+rise*4+rock*2.3+run*5);
  // A small woven panel for each pattern. Index by a virtual length of
  // 80 threads across the hem, independent of the width seen in perspective.
  const fabricKey=k+':'+motif;
  if(p.cloakWeave?.key!==fabricKey){
    const cloth=[],valance=[],glintLine=[];
    for(let i=0;i<=320;i++){
      const u=i/320,h=abs(u*2-1),edge=40*(1-h);
      const dip=cos(2*PI*u*(k===3?5:7)+.62*sin(u*PI*4)+.43*motif);
      const crest=sin(PI*2*(u*(k===3?4:6)+.14*sin(u*PI*3)+.07*motif));
      const cutHem=[
        1-(.11*(1-u)+.045*h+.012*(1-dip)),
        1-(.24*h*h+.037*abs(sin(u*PI*5))),
        1-(.046*h+.014*(1-dip)+.007*(1-crest)),
        1-(.14*h*h+.08*abs(crest)+.09*(1-h)),
        1-(.032*h*h+.009*(1-dip)),
        1-(.55*(1-u)**1.25+.009*(1-dip))
      ][k];
      valance.push(cutHem);
      // The bright silk is visible where the darker cloth turns at each edge.
      const tone=dip*.54+crest*.28+.18*sin(12*PI*u+motif);
      const bands=(k===3?5:k===4?10:7);
      const facing=edge<bands||k===1&&edge<12;
      const gleam=clamp(.65+tone*.5);
      const lining=[blend(L[0],black,.27),L[1],L[2],blend(L[2],L[3],.65),L[3]];
      const outer=[C[0],C[1],C[2],C[3],C[4]];
      const col=facing?outer:lining;
      const l=min(4,max(0,floor((tone+.84)*2.7)));
      const base=col[l],inner=blend(base,black,.55*(1-h*h));
      cloth.push([inner,blend(inner,black,.22),blend(inner,black,.46),
        blend(inner,C[0],.57),blend(C[min(4,l)],black,.12),
        blend(M[1],M[3],gleam*.74),blend(M[2],M[4],gleam),
        blend(C[2],C[4],gleam*.75),blend(G[2],G[4],gleam)]);
      glintLine.push(edge>bands-.7&&edge<bands+.45);
    }
    p.cloakWeave={key:fabricKey,cloth,valance,glintLine};
  }
  const {cloth,valance,glintLine}=p.cloakWeave;
  const mirrored=side>0;
  const flip=clamp(side*turn);
  const hemAt=j=>lerp(valance[j],valance[320-j],flip);
  const glimmer=1+round((.5+.5*sin(.16*t))*8);
  const mirroredSkew=side*(1-q);
  const leftEdge=blend(C[4],dawn,.48),rightEdge=blend(C[4],L[3],.42);
  for(let y=0;y<=ceil(height);y++){
    const a=y/height,bulge=smooth(.03,.93,a),gust=sin(a*6-t);
    // Air drag bends the lower half behind the moving passenger, with the
    // heavier lining following the shoulders with a slight delay.
    const inset=1-smooth(0,11,y);
    const lag=run*bulge*(rock*cos(a*5)-swing*sin(a*5));
    const shift=(breeze*bulge+gust*(.46+walk*.85)+lag*(4-2*q))*a;
    const cx=back*(1-a)-sweep*a*(.73+.27*a)+shift
      +mirroredSkew*(k===5?9:k===0?2:0)*a;
    const w=width+4.4-12*inset*inset+
      (fullness-width-4.4-15*q)*a*(.74+.26*a)+
      (.64+walk*.55)*gust*a+3.7*sin(PI*a);
    const left=round(cx-w),right=round(cx+w),span=right-left;
    const flutter=(flap*2+rock*3+swing+lag*8)*a,yy=y+shoulder;
    const offset=(yy+CY)*W+CX;
    const shade=y<13?3:y<29?2:y<48?1:0;
    for(let x=left;x<=right;x++){
      const r=(x-left)/span,u=mirrored?r:1-r;
      const j=round(320*u),i=round(320*u+12*(.5-abs(u-.5))*((1-a)*.8+gust*.56+rock*.48));
      const debt=round(hemAt(j)*height+flutter*(r-.5))-y;
      if(debt<0)continue;
      const A=cloth[i],border=min(x-left,right-x);
      let c=A[shade];
      if((turn<0?r:1-r)>1.0-.76*q)c=A[4];
      if(debt<6)c=A[3];
      if(debt===1||debt===5)c=A[5];
      if(glintLine[i]&&debt>5&&y>=10)c=A[5];
      if(debt<5&&debt>1){
        const thread=round(80*u);
        if((thread+debt)%4===0)c=A[6];
        if(debt===3&&thread%4===0)c=A[8];
      }
      if(border===2)c=A[5];
      if(border===3&&(yy+motif)%5===0)c=A[6];
      if(!border)c=x===left?leftEdge:rightEdge;
      if(!debt)c=black;
      if(debt<4&&i<317&&i>3&&pix[offset+x-W]===0&&y>20)c=ink;
      pix[offset+x]=c;
    }
  }
  // Motifs hanging from the two outer welts: a faceted jewel or a star
  // caught in a chain. They tuck out of view on the inside of a turn.
  for(const s of [-1,1]){
    if(s*turn>.55)continue;
    const r=s<0?.125:.875,u=mirrored?r:1-r;
    const b=hemAt(round(320*u));
    const y=round(b*height)-15,a=y/height,yy=shoulder+y;
    const w=lerp(width+4.4,fullness-15*q,a);
    const x=round(back*(1-a)-sweep*a*(.73+.27*a)+breeze*smooth(.03,.93,a)*a+
      mirroredSkew*(k===5?9:k===0?2:0)*a+s*w*.75);
    if(w<21||at(x,yy+7)===0||at(x-2,yy)===0||at(x+2,yy)===0)continue;
    const a0=(s*motif+11)%3;
    if(a0===1){
      path(M[2],1,x,yy-5,x+3,yy,x,yy+5,x-3,yy,x,yy-5);
      line(x,yy-3,x,yy+3,M[3]);
    }else if(a0===2){
      line(x,yy-5,x,yy+5,M[2]);
      line(x-3,yy,x+3,yy,M[3]);
      dot(x-1,yy-1,M[3]);dot(x+1,yy+1,M[3]);
    }else{
      path(M[2],1,x-1,yy-6,x-3,yy-1,x-1,yy+2,x+2,yy+2,x+3,yy-1);
      dot(x,yy+5,M[3]);dot(x+2,yy-4,M[3]);
    }
    dot(x,yy,G[3]);dot(x,yy-1,glimmer===motif+1?G[5]:M[4]);
    dot(x,yy+7,M[3]);
  }
  function at(x,y){return pix[(CY+y)*W+x+CX]}
}

function carried(p,g,x,y,s,depth){
  const t=p.bag,B=t===3?p.accent:leather;
  const {swing,sideways:q,dir:d,turn,rock}=g;
  x=round(x);y=round(y);
  if(t===0){
    const u=x-3*turn+depth*5,v=min(171,y+46);
    path(ink,4,x,y+4,x,y-6,x+s*2,y-9,x+s*6,y-9,x+s*8,y-6,x+s*7,y-4);
    path(B[3],2,x,y+4,x,y-6,x+s*2,y-9,x+s*6,y-9,x+s*8,y-6,x+s*7,y-4);
    line(x+s*3,y-10,x+s*5,y-10,metals[4]);
    line(x,y,u,v,ink,3);line(x,y,u,v,B[3]);
    poly(black,x-6,y+5,x+6,y+5,u+2,v-5,u-2,v-5);
    for(let i=0;i<5;i++){
      const c=p.accent[(i%2)+2];
      tube(x-4+i*2,y+7,u+(i-2)*.58,v-6,1.15,.42,c);
    }
    line(x-5,y+5,u-2,v-8,dawn);line(x+5,y+6,u+1,v-8,p.accent[4]);
    bar(x-6,y+6,12,2,p.accent[1]);bar(x-5,y+7,10,1,p.accent[4]);
    bar(u-2,v-7,4,3,buttonMetal[2]);bar(u-1,v-5,2,4,buttonMetal[4]);
  }else if(t===4){
    const r=turn===0?s:turn;
    const a=x-6*r,b=y-14,e=x+6*r,f=y+13;
    contour(a,b,e,f,4.2,4.2,shirt,-1);
    oval(a,b,4,2,shirt[5]);oval(a,b,3,1,shirt[1]);dot(a+1,b,shirt[5]);
    line(x-4,y-5,x+2,y-7,gore[3],4);oval(x-2,y-5,3,3,gore[2]);
    path(gore[4],1,x-4,y-5,x-2,y-7,x,y-5);
    line(x-3,y-4,x-5,y+3,gore[3],2);dot(x-2,y-5,metals[4]);
  }else if(t===5){
    const tip=x+turn*21-s*(1-q)*12,ty=y-28;
    line(x-s,y+5,tip,ty,black,3);line(x,y,tip,ty,leather[4]);
    line(x,y,x+(tip-x)*.35,y-9,leather[2],4);
    line(x-1,y,x+(tip-x)*.35-1,y-9,metals[3]);
    line(x+(tip-x)*.37-1,y-10,x+(tip-x)*.37+1,y-10,metals[4]);
    dot(tip,ty,cream);dot(tip-1,ty+1,dawn);dot(tip,ty-1,glint);
  }else{
    const w=round((t===3?10:12)+q*6),h=t===3?17:21;
    const bx=round(x+turn*depth*3),by=y+9;
    const a=bx-w,b=bx+w;
    path(ink,4,bx-6,by,bx-4,y+1,bx+4,y+1,bx+6,by);
    path(B[3],2,bx-6,by,bx-4,y+1,bx+4,y+1,bx+6,by);
    line(bx-4,y+1,bx+4,y+1,B[4]);
    bar(a+1,by,2*w-1,h,black);bar(a,by+1,2*w+1,h-2,black);
    bar(a+1,by+1,2*w-1,h-2,B[1]);
    bar(a+2,by+2,2*w-4,h-4,B[2]);
    if(t===3){
      poly(B[3],a+1,by+2,b-2,by+1,b-4,by+h-3,a+3,by+h-2);
      for(let j=0;j<w*2-6;j+=4){
        const x0=a+3+j;
        line(x0,by+2,min(x0+5,b-3),by+h-4,B[2]);
      }
    }
    bar(a+1,by+1,2*w-3,6,B[3]);bar(a+2,by+1,2*w-4,1,B[4]);
    line(a+1,by+2,a+1,by+h-4,dawn);line(b-1,by+2,b-1,by+h-3,B[3]);
    bar(a+2,by+8,2*w-4,2,B[1]);line(a+3,by+7,b-4,by+7,B[4]);
    if(t===2)for(let k of [-1,1]){
      bar(bx+k*round(w*.6)-1,by+1,3,h-2,B[1]);
      line(bx+k*round(w*.6),by+2,bx+k*round(w*.6),by+h-2,B[3]);
      button(bx+k*round(w*.6),by+8);
    }
    bar(bx-3,by+6,6,6,buttonMetal[1]);bar(bx-2,by+6,4,5,buttonMetal[3]);
    bar(bx-2,by+6,4,1,buttonMetal[5]);bar(bx-1,by+8,2,2,buttonMetal[1]);
    for(let u of [a+2,b-3]){
      bar(u-1,by+h-4,3,3,buttonMetal[2]);dot(u,by+h-3,buttonMetal[4]);
      line(u,by,u,by+2,buttonMetal[4]);
    }
    for(let j=a+4;j<b-3;j+=2)dot(j,by+h-3,B[3]);
  }
}
function armHD(p,g,s,far){
  const {swing,rock,turn,dir:d,sideways:q,ny,back,width,rise,run}=g;
  const depth=-s*swing,full=clamp(.65+.4*depth),hasBag=s===p.side;
  const C=far?p.coat.map(c=>blend(c,black,.33)):p.coat;
  const S=far?p.skin.map(c=>blend(c,ink,.2)):p.skin;
  const sw=hasBag?(p.bag===4||p.bag===5?.46:.69):1;
  let ax=back+s*lerp(width-1,1.3,q)-turn*1.6,ay=ny+8.5+depth*1.2-rock*s*(1+run*1.7);
  let ex=ax+s*(4+1.5*depth)*(1-q)+turn*(depth*15*sw-3);
  let ey=ay+Math.sqrt(max(0,27.5*27.5-(ex-ax)**2))-.6*depth;
  let hx=ex-s*(3+7*max(depth,0)*sw)*(1-q)+turn*(depth*15.3*sw+7+rise*4);
  let hy=ey+Math.sqrt(max(0,27*27-(hx-ex)**2))-(1-q)*sw*(9*max(0,depth)+3*max(0,-depth));
  if(hasBag){
    if(p.bag===4||p.bag===5){
      ex-=turn*1.6;hx=ex+turn*22-s*13*(1-q);hy=ey+lerp(15,1,q);
    }else{
      hx+=s*6*(1-q);hy+=1;
    }
  }
  if(run>0){
    // The projected upper arm swings opposite the leading leg. Flex the
    // elbow to carry the knuckles up across the chest, with less excursion
    // for the hand holding a lantern, a case or a staff.
    const pump=run*(hasBag ? .46 : 1);
    const lead=clamp(.5+.5*depth-.08*s*rock);
    const upper=depth*.87-.34,fore=1.42+depth*.79;
    const X=ax+lerp(s*(9-6*lead),27.5*d*sin(upper),q);
    const Y=ay+27.5*cos(upper);
    const wristX=X+lerp(-s*(4+16*lead),27*d*sin(fore),q);
    const wristY=Y+27*cos(fore);
    ex=lerp(ex,X,pump);ey=lerp(ey,Y,pump);
    hx=lerp(hx,wristX,pump);hy=lerp(hy,wristY,pump);
  }
  const hw=(p.female?6.4:7.3)+depth*.55+q*.5;
  oval(ax,ay,hw+.7,hw+1,black);oval(ax,ay,hw,hw,C[2]);
  contour(ax,ay,ex,ey,hw,hw-.9,C,s,far);
  contour(ex,ey,hx,hy,hw-.7,4.9+full,C,s,far);
  oval(ex,ey,hw-.6,hw-.7,C[2]);
  // Rounded sleevehead, inset shoulder seam and tailored cuff.
  oval(ax+1,ay-1,hw-1,hw-1,C[3]);
  path(C[2],2,ax-4,ay-3,ax-1,ay,ax,ay+4,ex,ey-5);
  path(s<0?dawn:C[4],1,ax-5,ay-3,ax-3,ay-hw+1,ax+2,ay-hw+1,ax+5,ay-3);
  line(ex-4,ey-3,ex+3,ey-1,C[1],2);
  line(ex-4,ey-4,ex+2,ey-2,C[3]);
  path(C[1],1,ex+3,ey-1,ex-2,ey+1,ex+2,ey+3);
  line(ex-3,ey+2,ex+3,ey+4,C[3]);
  if(p.style===1||p.style===3){
    const badgeX=lerp(ax,ex,.38),badgeY=lerp(ay,ey,.38);
    oval(badgeX,badgeY,4,5,C[1]);oval(badgeX,badgeY,3,4,C[3]);
    path(buttonMetal[3],1,badgeX-2,badgeY-2,badgeX+2,badgeY-2,badgeX+2,badgeY+1,badgeX,badgeY+3,badgeX-2,badgeY+1,badgeX-2,badgeY-2);
    dot(badgeX,badgeY,buttonMetal[5]);bar(badgeX-1,badgeY+1,3,1,buttonMetal[2]);
  }
  // At speed the leading forearm crosses in front of the shoulder cape.
  const forward=run>.38&&!far&&(depth>-.12||q>.64);
  if(forward)g.frontHands.push(wrist);
  else wrist();
  function wrist(){
    if(forward){
      contour(ex,ey,hx,hy,hw-.7,4.9+full,C,s,far);
      oval(ex,ey,hw-.8,hw-1,C[2]);
      line(ex-3,ey-2,ex+3,ey,C[3]);
    }
    const l=hypot(hx-ex,hy-ey)||1,ux=(hx-ex)/l,uy=(hy-ey)/l;
    for(let i=0;i<4;i++){
      const t=[6,5,2,.5][i],w=i<2?5.8:5.2;
      const a=hx-ux*t,b=hy-uy*t;
      line(a-w*uy,b+w*ux,a+w*uy,b-w*ux,[C[1],C[3],C[1],shirt[3]][i]);
    }
    button(hx-ux*4+uy*3,hy-uy*4-ux*3,buttonMetal);
    let sx=hx+ux*4,sy=hy+uy*4;
    cuffs(p,g,s,hx,hy,ux,uy,far);
    if(hasBag)talisman(p,g,sx,sy,s,depth);
    // Knuckles, thumb and the separate fingertips.
    oval(sx,sy,4.2,5,black);oval(sx,sy,3.8,4.5,S[1]);oval(sx+.6,sy-1,3.2,3.5,S[2]);
    bar(sx-2,sy-2,5,3,S[3]);dot(sx+2,sy-2,S[4]);
    if(hasBag||q>.4||run>.42){
      for(let i=0;i<3;i++){bar(sx-2+i*2,sy+1,1,2+i%2,S[3]);dot(sx-2+i*2,sy+1,S[4]);}
      line(sx-s*3,sy-2,sx-s,sy+1,S[3],2);
    }else{
      line(sx-s*3,sy-1,sx-s*4,sy+3,S[2],2);
      for(let i=0;i<3;i++){bar(sx-2+i*2,sy,1,6-i%2,S[2]);dot(sx-2+i*2,sy+4,S[3]);}
    }
  }
}
function human(p,o){
  const t=o.t||0,walk=clamp(o.walk||0),turn=max(-1,min(1,o.turn||0)),rise=clamp(o.rise||0);
  const run=clamp(o.run||0)*walk;
  const a=2*PI*(o.phase??t*.94),swing=cos(a)*walk,rock=sin(a)*walk;
  const sideways=abs(turn),dir=turn<0?-1:1;
  const q=sideways,idle=sin(t*2.7+p.idle),lift=lerp(-abs(rock)*3.25,4-7*swing*swing,run);
  const hip=rock*(2.5-2*q)+turn*.7,hy=92+lift+q*2*abs(swing)+2*rise;
  const back=hip-rock*(2.1-1.6*q)+idle*.4+turn*(4+rise*6)+run*(turn*10+(1-q)*(2.1*swing-1.3*rock));
  const ny=34+lift+idle*.92+q*1.7*abs(swing)+rise*3+run*(2.7-1.5*rock*swing);
  const width=lerp((p.female?18.5:20.3)+p.frame*1.4,14.2+p.frame*.4,q);
  const headX=back+turn*(3+rise+run*2),headY=ny-19+run;
  const g={hip,hy,back,ny,width,swing,rock,turn,dir,sideways,rise,walk,run,t,knees:[],frontHands:[]};
  cloakBack(p,g);
  // The throat stays tucked into the collar as the passenger turns left.
  const throat=back+turn*(2+rise),radius=(p.female?5:6)+sideways;
  const shade=p.skin,top=ny-13,base=ny+3;
  poly(shade[0],throat-radius,top,throat+radius,top,back+radius+2,base,back-radius-2,base);
  poly(shade[1],throat-radius+1,top+1,throat+radius-1,top+1,back+radius+1,base,back-radius-1,base);
  poly(shade[2],throat-radius+1,top+4,throat+1,ny-4,back+2,base,back-radius,base);
  line(throat-radius+1,ny-8,back-radius,ny-1,shade[3]);
  const far=q>.5?dir:swing>0?-1:1;
  for(const s of [far,-far])legHD(p,g,s,s===far&&q>.31);
  const nearArms=[];
  for(const s of [-1,1]){
    const hidden=q>.46&&s===dir;
    if(hidden)armHD(p,g,s,true);else nearArms.push(s);
  }
  if(p.skirt)coatTail(p,g,true);
  coatTail(p,g);wizardBodice(p,g);cutDetails(p,g);
  for(const s of nearArms)armHD(p,g,s,false);
  capelet(p,g);
  for(const wrist of g.frontHands)wrist();
  // A cool, broken rim against the fog, and a warm reflection off the bus floor.
  const xStart=q>.4?CX-59:CX-48,xEnd=q>.4?CX+59:CX+48;
  for(let j=CY+23;j<CY+174;j++)for(let i=xStart;i<xEnd;i++){
    let k=j*W+i,c=pix[k];
    if(!c)continue;
    if(!pix[k-1]&&pix[k+1]&&((j+i)%7!==0))pix[k]=blend(c,dawn,.55);
    if(!pix[k-W]&&pix[k-1]&&pix[k+1])pix[k]=blend(c,coolEdge,.25);
    if(!pix[k+W]&&pix[k-W]&&i>CX-5&&j<CY+168)pix[k]=blend(c,gold,.3);
  }
  return {x:headX/2,y:headY/2,w:15,profile:sideways,direction:dir,rock,turn,t};
}
function headFallback(p,r,o){
  const {x,y,profile:q,direction:d,rock,turn,t}=r;
  const m=clamp(o.change||0),A=p.hair,S=p.skin;
  if(q<.74){
    portrait(p,x,y-7.5,-rock,t,turn,smooth(0,.39,m));
  }else{
    // A strong forehead, nose, jaw and ear in profile.
    const a=x+d*.8,b=y-7.3;
    const palette=[ink,...S];
    oval(x-d,b+6,5,6,black);oval(x-d,b+6,5,6,A[1]);
    if(p.female&&p.cut!==4)oval(x-d*4,b+12,3,7,A[1]);
    matrix(a-5*d,b+2,palette,[
      '..1222221...','..22334321..','..22334441..','..223344431.','..123321111.',
      '..112334231.','..232334331.','..1233444331','..112334421.','...12334331.','....1233341.','.....12221..'],d);
    matrix(x-6*d,b,[ink,...A],[
      '...111111...','..123343321.','.12233323331','122322222321','12321121221.',
      '122211......','12221.......','1211........','121.........','111.........'],d);
    dot(x+d*5,b+7,black);dot(x+d*4,b+7,S[5]);dot(x+d*6,b+9,S[4]);
    line(x+d*4,b+11,x+d*5,b+11,p.female?gore[2]:ink);dot(x-d,b+8,S[4]);
    if(p.female&&p.cut!==4){
      path(A[2],2,x-d*4,b+4,x-5*d,b+11,x-4*d,b+17);
      path(A[3],1,x-4*d,b+6,x-5*d,b+10,x-3*d,b+16);
    }
    if(p.beard)path(A[1],2,x+d,b+10,x+3*d,b+13,x+5*d,b+12);
    if(p.hat){
      const width=p.hat===1||p.hat===4?8:6;
      poly(p.coat[2],x-6,b+3,x-4,b-2,x-d*3,b-(p.hat===4?6:2),x+4,b-2,x+6,b+3);
      bar(x-width,b+3,width*2+1,2,ink);line(x-width,b+3,x+width,b+3,p.coat[3]);
      dot(x-4*d,b+2,metals[4]);line(x-4*d,b-2,x+3*d,b-2,p.coat[3]);
    }
  }
}
function draw(ctx,person,x,y,height,options={}){
  if(!(height>0))return;
  if(!canvas){
    canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const c=canvas.getContext('2d');im=c.createImageData(W,H);pix=new Uint32Array(im.data.buffer);
  }
  const m=clamp(options.change||0),p=personStyle(person);
  const blendIntoMonster=smooth(.18,.31,m),scale=height/U;
  function layer(s,opacity){
    if(opacity<=0)return;
    canvas.getContext('2d').putImageData(im,0,0);
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(opacity<1)ctx.globalAlpha*=opacity;
    ctx.drawImage(canvas,round(x-CX*s),round(y-height-CY*s),round(W*s),round(H*s));
    ctx.restore();
  }
  if(m<.31){
    pix.fill(0);const r=human(p,options);
    const alpha=1-blendIntoMonster;
    layer(height/HD,alpha);
    const portraitAPI=window.Portrait;
    if(portraitAPI&&typeof portraitAPI.draw==='function'&&portraitAPI.has?.(person)){
      ctx.save();ctx.imageSmoothingEnabled=false;
      if(alpha<1)ctx.globalAlpha*=alpha;
      portraitAPI.draw(ctx,person,x+r.x*scale,y-height+r.y*scale,r.w*scale,{
        ...options,profile:r.profile,direction:r.direction,sway:r.rock,alpha,incursion:options.incursion
      });
      ctx.restore();
    }else{
      pix.fill(0);headFallback(p,r,options);layer(scale,alpha);
    }
  }
  if(m>.18){
    pix.fill(0);paint(p,options);layer(scale,blendIntoMonster);
  }
}
window.Travellers={draw};
})();

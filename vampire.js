/* The face remains the stolen portrait. The eyes, cheeks and chin have
   independent attachment points for the two dental arches. */
(function(w){
'use strict';
const W=218,H=282,CX=W/2,CY=89,U=140;
const {sin,cos,abs,min,max,round,floor,sqrt}=Math;
const sat=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){const p=sat((t-a)/(b-a));return p*p*(3-2*p)}
// Midpoint between pupils, eye line, half spacing, mouth midpoint and slant.
// Angled faces keep their natural eye and cheek asymmetry.
const pins=[
 [1,-4,20,1,39,0],[-1,3,21,-1,44,0],[-3,5,21,-3,45,0],[11,5,19,9,45,1],
 [2,5,19,2,44,0],[4,2,18,3,41,2],[17,0,18,21,42,-3],[4,5,18,4,42,0],
 [10,4,19,11,41,-1],[4,6,20,4,47,0],[0,-4,20,0,39,0],[8,6,20,8,46,0],
 [13,7,21,14,43,0],null,[5,3,18,5,41,0],[6,11,18,7,46,-1],
 [9,7,21,11,47,0],[7,5,20,9,46,0],[0,-1,20,0,40,0],[0,4,20,0,43,0],
 [0,5,19,0,45,0],[-2,0,19,-1,38,0],[-2,0,17,-1,37,0],[-1,-3,18,-2,36,0],
 [-2,7,19,-1,44,0],[1,4,19,2,45,0],[0,3,19,0,43,0],null,
 [-1,2,20,0,43,0],[-1,4,18,0,43,0],[-1,3,18,0,41,0],[0,6,18,0,45,0],
 [-1,1,18,-1,43,0],[0,3,18,0,43,0],[3,1,18,3,42,0],[-1,8,18,-2,46,0]
];
let sheet,g,sample,pixels,field,marks,lastKey;
function source(p,dir){
  if(!sheet){
    sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
    g=sheet.getContext('2d',{willReadFrequently:true});
    pixels=g.createImageData(W,H);
  }
  const key=p.portrait*2+(dir>0?1:0);
  if(lastKey===key)return;
  lastKey=key;
  g.clearRect(0,0,W,H);
  w.Portrait.draw(g,p,CX,CY,U,{profile:0});
  sample=g.getImageData(0,0,W,H).data;
  field=new Float32Array(W*H);
  marks=new Float32Array(W*H);
  for(let n=0;n<field.length;n++)field[n]=(sin(n*34.77+key*.52)+sin(1.7*n))*.5;
  const [mx,my,sep,,,tilt]=pins[p.portrait]||pins[18];
  for(const s of [-1,1]){
    for(let i=0;i<10;i++){
      const extent=i<6?13+i*3:15;
      let tx=mx+s*(sep+2+i*.74),ty=my+s*tilt;
      for(let j=0;j<extent;j++){
        const n=(CY+round(ty))*W+CX+round(tx);
        const fade=1-j/extent;
        if(sample[n*4+3]>180&&abs(tx-mx)<41){
          marks[n]=max(marks[n],fade);
          marks[n+s]=max(marks[n+s],fade*.38);
          marks[n-s]=min(marks[n-s],-fade*.22);
        }
        tx+=s*(i<6?.42+.27*sin(i*1.6):.72)+sin(j*3.4+i*8)*1.31+sin(j*.8+i)*.57;
        ty+=(i<6?.86:-.94)+.29*sin(1.42*j+i);
      }
    }
  }
}
// Replace the skin colour under the original highlights. Pull the chin
// down from the jaw hinges while the bridge of the nose stays fixed.
function face(p,k,t,dir,charge,drop){
  const [mx,my,sep,x0,y0,tilt]=pins[p.portrait]||pins[18];
  const cold=smooth(.01,.70,k),hollow=smooth(.11,.83,k),wide=smooth(.54,.96,k);
  const target=pixels.data;
  target.fill(0);
  const blink=.89+.11*cos(16*t);
  for(let j=-80;j<185;j++){
    const lower=smooth(y0-9,y0+drop+8,j);
    for(let i=-100;i<=100;i++){
      const n=(j+CY)*W+CX+i,d=4*n;
      const jaw=sat(1-((i-x0)/46)**4);
      const delta=lower*jaw*drop;
      const yy=j-round(delta);
      const q=4*((yy+CY)*W+CX+i-round(lower*jaw*dir*wide));
      const alpha=sample[q+3];
      if(alpha<6)continue;
      let r=sample[q],v=sample[q+1],b=sample[q+2];
      const y=yy-my,x=i-mx,ax=abs(x),side=x<0?-1:1;
      const shade=.28*r+.56*v+.16*b;
      const bone=smooth(20,120,shade);
      const a=ax-sep,z=y-tilt*side;
      const noise=field[n];
      const rim=marks[q>>2];
      const socket=max(0,1-(a*a*.00226+z*z*.00436));
      const temple=sat(1-abs(ax-30)*.044)*sat(1-abs(y-17)*.055);
      const fold=abs(ax-12-max(0,y-18)*.71);
      const crease=sat(1-fold*.42)*sat(1-abs(y-30)*.075);
      const depth=hollow*(socket*.86+temple*temple*.48+crease*.49);
      const light=(shade+bone*(.21*shade+4)-11)*(1-depth)+noise*9;
      const veins=(.3+.7*bone)*rim;
      r=lerp(r,light*.87+4-veins*54,cold);
      v=lerp(v,light*.94+5-veins*102,cold);
      b=lerp(b,light*.99+12-veins*80,cold);
      if(abs(a)<18&&abs(z)<16){
        const lift=z+.17*a;
        const eye=smooth(side===dir?.045:.09,.50,k);
        const lid=sat(1-abs(a)/13);
        const gap=(4.5+wide*2.7)*lid**.57;
        const inside=sat(.88+gap-abs(lift));
        const iris=sat((5.24+wide*.7)-sqrt(a*a+z*z));
        const red=eye*blink*(.56+.44*iris);
        const shut=abs(lift)-gap;
        const moist=shut>.15&&shut<1.46&&lift>0?.48:0;
        const membrane=inside*eye;
        const bruise=sat(1-max(0,shut)/7)*eye;
        r=lerp(r,29+noise*5,bruise*.89);v=lerp(v,9,bruise*.92);b=lerp(b,23,bruise*.9);
        if(membrane>0){
          const pupil=abs(a)<1.1&&abs(z)<3.91;
          const glint=(a===-2&&z>=-2&&z<=-1)||(a===-1&&z===-2);
          const pupilLight=glint?1:pupil?0:(.79+.19*noise+.15*sat(z/3));
          r=lerp(r,9+red*(51+183*iris)*pupilLight,membrane);
          v=lerp(v,glint?206:4+31*iris*pupilLight*wide,membrane);
          b=lerp(b,glint?147:14+15*iris*pupilLight,membrane);
        }
        r+=moist*eye*85;v+=moist*eye*42;b+=moist*eye*55;
        if(z>5&&z<14&&abs(7+.37*z-a)<1){r*=1-eye*.37;v*=1-eye*.62;b*=1-eye*.40;}
      }
      target[d]=r;target[d+1]=v;target[d+2]=b;target[d+3]=alpha;
    }
  }
  g.putImageData(pixels,0,0);
}
function dot(x,y,w,h,col){
  g.fillStyle=col;g.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)));
}
function tooth(x,y,s,wid,hgt,lean,fang,edge,open){
  const Ht=max(1,round(hgt)),tint=edge?.62:1;
  for(let j=0;j<Ht;j++){
    const a=j/Ht;
    const curve=lean*(.35*a+.65*a*a);
    const half=max(.33,(wid/2)*(fang?(1-a)**.69:(1-.24*a)*sat(1.4-a*.7)));
    const lo=round(x+curve-half),hi=round(x+curve+half);
    const yp=round(y+s*j);
    dot(lo-1,yp,hi-lo+2,1,'#29151b');
    const metal=floor(7*tint*sat(.42+.75*a));
    const ramp=['#4a2525','#693435','#89524a','#a4725b','#bf9573','#ddbd94','#f1dbb3','#fff4d6'];
    dot(lo,yp,hi-lo,1,ramp[metal]);
    if(hi-lo>2)dot(lo,yp,1,1,ramp[max(0,metal-3)]);
    if(hi-lo>3)dot(lo+1,yp,1,1,ramp[min(7,metal+2)]);
    if(hi-lo>4)dot(hi-1,yp,1,1,ramp[max(0,metal-2)]);
  }
  if(fang&&Ht>5)dot(x+lean,y+s*Ht,1,1,'#fffae5');
}
function jaws(p,k,t,dir,charge,drop){
  const pin=pins[p.portrait]||pins[18];
  const part=smooth(.36,.94,k),show=smooth(.29,.49,k),open=smooth(.48,.97,k);
  if(show<=0)return;
  const x=CX+pin[3],y=CY+pin[4],wide=17+10*part;
  const upper=y-round(9*part),bottom=y+round(4*part+drop);
  const depth=bottom-upper;
  g.globalAlpha=show;
  for(let dx=-floor(wide)-2;dx<=wide+2;dx++){
    const u=dx/wide,a=abs(u),bulge=sqrt(sat(1-a*a));
    const noise=sin(dx*4.137);
    const u0=upper+depth*(.19*(1-bulge))+.9*cos(dx*.42);
    const v0=upper+depth*(.17+.83*bulge)-depth*.20*a*a;
    const near=upper+min(2,part*2);
    const iy=round(u0),ih=round(max(1,v0-u0));
    dot(x+dx,iy-2,1,ih+5,'#301721');
    dot(x+dx,iy-1,1,ih+2,'#591e26');
    dot(x+dx,iy,1,ih,'#11050d');
    if(a<.97){
      dot(x+dx,iy,1,ih,a>.84?'#3b0d1a':'#09040b');
      const gum=round(part*(3.3+1.1*sin(dx*.93)));
      if(gum>0){
        dot(x+dx,iy,1,gum,noise>.45?'#ac4143':'#69202c');
        dot(x+dx,iy+ih-gum,1,gum,noise<-.33?'#5c1322':'#882d30');
        if(noise>.47)dot(x+dx,iy-1,1,1,'#dc746a');
      }
      if(open>.24&&a<.62){
        const ty=iy+ih-8*open-6*open*sat(1-abs(dx)/17);
        dot(x+dx,ty,1,iy+ih-ty,'#49101e');
        dot(x+dx,ty,1,1,noise>.2?'#84333d':'#662331');
        if(abs(dx)<1.6)dot(x+dx,ty,1,3,'#220a10');
      }
      if(a>.72&&a<.93&&noise>.04){
        dot(x+dx,iy+2,1,max(1,ih*.64),'#66192b');
        dot(x+dx,iy+4,1,1,'#c07069');
      }
    }
  }
  if(part>.05)for(const d of [-1,1]){
    // Lower row recedes into the mouth, upper canines lock in front.
    for(let i=0;i<5;i++){
      const edge=i>2;
      const dx=2.4+i*4.1;
      const rise=part*(i===3?10:i===4?16:i===2?6:i===1?2:1);
      const length=part*(i===3?11:i>2?5:5.7);
      tooth(x+dir+d*dx,bottom-rise,-1,4.2,length,-d*1.2,i===3,edge,open);
    }
    for(let i=0;i<2;i++)tooth(x+d*(19.5+i*3.3),upper+part*(3.2+i*1.6),1,4.1,part*(8-i*1.7),d*.9,true,true,open);
    tooth(x+d*3,upper+part*2,1,6.1,part*7.9,d*.34,false,false,open);
    tooth(x+d*8,upper+part*1.3,1,4.7,part*6.8,-d*.51,false,false,open);
    const fang=part*(11+16*open+charge*2.2+d*.68);
    tooth(x+d*14,upper+part*1.54,1,7.8,fang,-d*2.7,true,false,open);
    if(open>.18){
      dot(x+d*14,upper+5*part,1,part*4,'#ffe2ba');
      const drip=round(open*(6+4*sin(4*t+d*1.3)));
      dot(x+d*12,upper+fang+1,1,drip,'#8d1a22');
      dot(x+d*12,upper+fang+drip,1,2,'#c3403d');
      if(d===dir)dot(x+d*12,upper+fang+drip,1,1,'#ffe2ad');
    }
  }
  g.globalAlpha=1;
}
function draw(c,p,x,y,h,k,t,dir=1,charge=0){
  if(k<=.01){w.Portrait.draw(c,p,x,y,h,{profile:0});return}
  source(p,dir);
  const drop=smooth(.45,.97,k)*(29+7*charge+1.2*sin(12*t));
  face(p,k,t,dir,charge,drop);
  jaws(p,k,t,dir,charge,drop);
  const z=h/U;
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(sheet,round(x-CX*z),round(y-CY*z),round(W*z),round(H*z));c.restore();
}
w.Vampire={draw};
})(window);

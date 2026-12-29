(function(world){
  const frontHeights=[357,340,337,354,350,357,355,374,371,322,353,320,344,360,360,358,339,340];
  const sideHeights=[342,312,319,333,331,334,332,343,342,315,340,306,326,350,345,352,328,341];
  const frontOffsets=[11,2,0,5,2,8,6,2,0,18,19,14,14,10,2,9,12,12];
  const leftOffsets=[13,9,0,4,0,0,4,0,0,14,9,1,5,2,4,6,1,7];
  const cropped=Object.create(null);
  const customFit={1:[297,297,10],2:[299,292,18],3:[354,349,12],4:[328,310,16],5:[363,356,14],6:[246,241,9],7:[375,365,11],8:[370,361,12],9:[305,300,15],10:[343,340,35],11:[261,260,12],12:[296,291,20],14:[363,352,19],15:[365,357,10],16:[290,286,8],17:[328,326,22]};
  const sizing=[[354,340,9,13],[332,322,12,11],[338,322,8,13],[343,345,4,0],[360,346,0,0],[346,342,3,1],[353,348,9,4],[365,359,0,0],[364,353,0,0],[343,326,16,16],[371,367,5,5],[368,366,10,12],[364,371,11,11],[355,345,3,2],[357,349,7,2],[379,372,6,11],[365,361,7,2],[363,350,4,0],[355,356,5,4],[338,331,30,35],[350,343,12,20],[357,346,5,9],[350,335,7,15],[363,353,10,9],[349,347,7,6],[359,351,1,0],[384,377,0,0]];
  // Height to the chin and top margin for each view, then the horizontal
  // offset of the face in the original portrait (all in a 412-wide frame).
  // Hair below the chin is drawn at the same scale as the face.
  const approved={
    18:[355,354,19,19,-11],19:[301,288,5,8,-16],20:[366,357,8,11,-8],
    21:[378,377,16,18,-19],22:[380,372,16,16,-11],23:[337,320,17,19,-15],
    24:[374,373,6,7,-15],25:[365,361,7,9,-11],26:[372,371,8,11,-8],
    31:[373,370,4,7,-11],32:[376,373,2,5,-4],34:[373,374,7,7,-11],
    35:[356,353,16,20,-11]
  };
  function crop(i,profile){
    const alt=document.getElementById('portrait-'+i);
    if(alt){const w=alt.width/2;return [alt,profile?w:0,0,w,alt.height]}

    if(i>=18){
      const j=i%9,file='grid'+Math.floor((i-18)/9)+(profile?'P':'F');
      let X=j%3*418+2,Y=Math.floor(j/3)*418+1;
      const bottom=({19:387,22:390,23:398,32:395,41:393})[i]||415;
      return [document.getElementById(file),X,Y,414,bottom];
    }
    const j=i%9;return [document.getElementById((profile?'side':'face')+(i<9?'A':'B')),j%3*418+3,Math.floor(j/3)*418+4,412,410]
  }
  function face(i,profile){
    const key=i*2+Number(!!profile);
    if(cropped[key])return cropped[key];

    const box=crop(i,profile);
    const height=i>=18?Math.round(box[4]*110/box[3]):110;
    const o=surface(110,Math.max(110,height)),g=o.getContext('2d');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    const dx=profile?0:({28:-5,29:-4,30:-4,33:-2}[i]||0);
    g.drawImage(...box,dx,0,110,height);
    // The top margin of this particular sheet retains the translucent
    // backdrop. Remove that haze from the stage sprite at decode time.
    if(i===26){
      const band=g.getImageData(0,0,110,12);
      for(let j=3;j<band.data.length;j+=4){
        const a=band.data[j];if(a<145)band.data[j]=Math.max(0,(a-90)*2.63);
      }
      g.putImageData(band,0,0);
    }
    return cropped[key]=o;
  }
  // The head is a separate attachment. Its eye sockets appear independently;
  // the lower jaw opens on its own joint while the rest of the rig keeps walking.
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  function surface(w,h){let o=document.createElement('canvas');o.width=w;o.height=h;return o}
  // The head and the disguise use exactly the same placement. Keep room
  // below the collar for the long hair of Marlene and Lily.
  function place(ctx,id,left,x,y,scale){
    const pic=face(id,left);
    const shift=left?0:(approved[id]?.[4]||0);
    const height=approved[id]?412*pic.height/pic.width:410;
    ctx.drawImage(pic,Math.round(x+(-206+shift)*scale),Math.round(y),
      Math.round(412*scale),Math.round(height*scale));
  }
  const E=172,F=222,center=E/2;
  let board,painter,stamp,normal,altered,stain,frame,pixel,maskRef;
  function inkField(hag,dir){
    const map=new Float32Array(E*F);
    for(let i=0;i<map.length;i++){
      const x=(i%E-E/2)*dir,y=(i/E|0)-63;
      const a=Math.hypot((x+15)*.85,y*1.25);
      const b=Math.hypot((x-15)*.92,y*1.18);
      const mouth=Math.hypot(x*.94,(y-32)*1.12);
      const noise=(Math.sin(x*.45+y*.14)+.51*Math.sin(y*.82-x*.36)+Math.cos(x*3+y*17)*.55)*.018;
      // Veins open from the first eye, then its twin. The mouth follows.
      let s=Math.min(.108+a*.013,.24+b*.012,.403+mouth*.011,.50+Math.abs(x)*.006+Math.abs(y)*.004);
      if(hag)s+=.032*Math.sin(x*.43)*ease(5,37,y);
      map[i]=Math.min(.92,s+noise);
    }
    return map;
  }
  function patient(c,p,h,s,scale,d){
    const {amount:raw,variant:v}=s.incursion;
    const u=clamp(raw),hag=v===3,dir=(p.portrait%2?1:-1);
    const key=p.portrait+'-'+v;
    if(!board){board=surface(E,F);painter=board.getContext('2d');stamp=surface(E,F).getContext('2d',{willReadFrequently:true});frame=painter.createImageData(E,F)}
    if(maskRef!==key){
      maskRef=key;pixel=-1;
      const pp=scale/h*108;
      stamp.clearRect(0,0,E,F);stamp.imageSmoothingEnabled=true;
      place(stamp,p.portrait,false,center,63-54-(d-4)*pp,pp);
      normal=stamp.getImageData(0,0,E,F).data;
      const atlas=document.getElementById('shifts'),w=atlas.width/2;
      stamp.clearRect(0,0,E,F);stamp.imageSmoothingQuality='high';
      // Pupil centres aligned to the actor's neutral eye line.
      stamp.drawImage(atlas,hag?w:0,0,w,atlas.height,center-74+(hag?2:-2),hag?-1:5,hag?144:152,hag?143:150);
      altered=stamp.getImageData(0,0,E,F).data;
      stain=inkField(hag,dir);
    }
    const phase=Math.round(u*96);
    if(pixel!==phase){
      pixel=phase;
      const drop=Math.round((hag?7:13)*ease(.51,.91,u));
      const pale=ease(0,.35,u)*.64,rgba=frame.data;
      for(let j=0;j<E*F;j++){
        const i=j*4,x=j%E-center,y=(j/E)|0;
        const split=(hag?101:104)+Math.floor(Math.abs(x)*.44);
        let q=i;
        if(drop&&y>split&&Math.abs(x)<(hag?21:17)+Math.max(0,y-split)*.15){
          q=i-4*E*Math.min(drop,y-split);
        }
        const t=ease(stain[j]-.024,stain[j]+.066,u);
        const a=normal[i+3]*(1-t),b=altered[q+3]*t,total=a+b;
        rgba[i+3]=total;
        if(!total)continue;
        const gr=(normal[i]*.32+normal[i+1]*.55+normal[i+2]*.13);
        const shadow=1-.19*ease(.08,.47,u);
        const tint=(1-pale)*shadow;
        const cut=1-.48*4*t*(1-t)*ease(.13,.5,u);
        for(let l=0;l<3;l++){
          const cold=(l===0?.85:l===1?1.03:hag?.78:1.04);
          const base=normal[i+l]*tint+gr*pale*cold*shadow;
          rgba[i+l]=cut*(base*a+altered[q+l]*b)/total;
        }
      }
      painter.putImageData(frame,0,0);
    }
    const k=h/108;
    c.scale(k,k);
    c.translate(0,41);
    c.rotate(dir*(ease(.22,.82,u)*.17+Math.sin(u*19)*ease(.24,.57,u)*.026));
    c.translate(0,-41);
    c.drawImage(board,-center,-63);
    // Faint ink paths split at the temples. No lights or particles outside the head.
    c.save();c.globalAlpha*=ease(.12,.48,u)*(1-ease(.53,.84,u))*.8;
    c.fillStyle=hag?'#232218':'#100f1d';
    for(let n=0;n<6;n++){
      const sign=n%2?-1:1;
      for(let i=0;i<Math.floor(34*ease(.1+.045*n,.65+.042*n,u));i++){
        const x=sign*(14+i*.44+Math.round(1.43*Math.sin(i*.62+n)));
        const y=(n%3===0?-1:1)*i*.77+Math.sin(i*.3)*2;
        c.fillRect(Math.round(x),Math.round(y),1+(n===0),2);
      }
    }
    c.restore();
  }
  world.Portrait={crop,
    has:p=>p.portrait>=0&&p.portrait!==13&&p.portrait!==27,
    draw(c,p,x,y,h,s){
      if(s.haunt)return world.Nightmares.head(c,p,x,y,h,s);
      const i=p.portrait,left=s.profile>.49;
      const fit=approved[i]||(i>=18?sizing[i-18]:customFit[i]);
      
      const scale=h*1.03/(fit?fit[+left]:(left?sideHeights:frontHeights)[i]);
      const d=fit?(fit[2+(left&&i>=18?1:0)]):(left?leftOffsets:frontOffsets)[i];
      c.save();c.imageSmoothingEnabled=h>=78;
      c.translate(Math.round(x+h*(left?-.065:0)),Math.round(y-h*.037));
      if(!left&&s.incursion?.amount>0)patient(c,p,h,s,scale,d);
      else place(c,i,left,0,-h*.5-(d-4)*scale,scale);
      c.restore()
    }
  }
})(window);

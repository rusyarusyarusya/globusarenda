// Architectural study. Bay count, end walls, roof and planting are illustrative.
// The visible facade follows the supplied photograph. Units are not survey data.
export function drawBuilding(ctx, width, height, turn=0, mode="facade") {
  if(!width||!height)return;
  const night=mode==="evening", block=mode==="block"||mode==="joined"||mode==="single";
  const pick=(light,dark)=>night?dark:light;
  const angle=(block?10:19)+Math.max(-1,Math.min(turn,1)) * 38;
  const yaw=angle*Math.PI/180, c=Math.cos(yaw), s=Math.sin(yaw);
  const pitch=block?.14:.251, u=Math.sin(pitch), v=Math.cos(pitch);
  const W=36,D=11,H=14.2,bay=W/11;
  const project=(x,y,z=0)=>[x*c+y*s,(s*x-c*y)*u-z*v];
  const extent=[];
  for(const x of [-2.5,W+2.5])for(const y of [-4.8,D+1.2])extent.push(project(x,y,-.35));
  for(const x of [0,W])for(const y of [0,D])extent.push(project(x,y,H+.38));
  const min=i=>Math.min(...extent.map(p=>p[i])),max=i=>Math.max(...extent.map(p=>p[i]));
  const k=Math.min(.97*width/(max(0)-min(0)),.92*height/(max(1)-min(1)));
  ctx.save();
  ctx.translate(width/2,height*.487);
  ctx.scale(k,k);ctx.translate(-(min(0)+max(0))/2,-(min(1)+max(1))/2);
  ctx.lineJoin="round";
  const rect=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)};
  function shape(points,fill){
    ctx.beginPath();
    for(const p of points)ctx.lineTo(...p);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  const face=(pts,color)=>shape(pts.map(p=>project(...p)),color);
  function gradient(x,y,X,Y,...colors){
    const g=ctx.createLinearGradient(x,y,X,Y);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  // Work in the local coordinates of each elevation, with y measured downwards.
  function plane(x,y,z,dx,dy,draw){
    const [a,b]=project(x,y,z);
    ctx.save();ctx.transform(c*dx+s*dy,(s*dx-c*dy)*u,0,v,a,b);draw();ctx.restore();
  }
  function ground(z,draw){
    ctx.save();ctx.transform(c,s*u,s,-c*u,0,-z*v);draw();ctx.restore();
  }
  function solid(x,y,z,w,d,h,top,front,side){
    face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],front);
    const end=s<0?x:x+w;
    face([[end,y,z],[end,y+d,z],[end,y+d,z+h],[end,y,z+h]],side);
    face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top);
  }
  function soft(x,y,w,h,color){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,"#03193300");
    rect(-1,-1,2,2,g);ctx.restore();
  }
  const paving=pick("#d4deea","#748ba6"),blue=pick("#1254b3","#123e86");
  const steel=pick("#e8f0fa","#94adcf"),edge=pick("#374d69","#142749");
  // A low plinth with a paved approach and two planting strips.
  ground(-.38,()=>{
    for(let i=0;i<11;i++)rect(-2.48-i*.065,-4.82-i*.115,W+5+i*.15,D+6+i*.16,"#193e7120");
  });
  solid(-2.5,-4.8,-.34,W+5,D+6,.34,paving,pick("#99adc6","#445b7a"),pick("#7289a7","#334867"));
  ground(.01,()=>{
    rect(-2.4,-4.7,W+4.8,D+5.8,gradient(0,-5,1,9,pick("#e6ebef","#899bb3"),paving,pick("#b3c3d5","#4b6488")));
    for(let i=-2;i<38;i+=1.5)rect(i,-4.8,.026,D+6,"#304b6826");
    for(let i=-4.4;i<12;i+=1.25)rect(-2.5,i,W+5,.029,"#304b6829");
    rect(-2.5,-4.78,W+5,.14,"#f7faffaa");
    rect(-2,-3.45,28.7,2.85,pick("#98b764","#46766a"));
    rect(-2,-3.45,28.7,.17,"#32473638");
    rect(34.8,-3.45,3.15,4.8,pick("#8da85d","#486458"));
    rect(26.89,-4.7,7.7,4.7,pick("#dbd1c5","#8391a7"));
    for(let i=0;i<6;i++)rect(26.9,-.76*i-.56,7.71,.032,"#55483440");
    shape([[-.32,-.34],[W,-.34],[W+2.4,1.8],[W+2.4,D+1],[0,D+1]],"#0d285738");
    for(let i=1;i<=7;i++)rect(-.1*i,-.103*i,W+i*.21,D+.15*i,"#02173b10");
    if(night)soft(31,-2,5.4,4.3,"#ffd07cde");
  });
  // Glazing is intentionally varied. No illuminated window indicates availability.
  function windowPane(x,y,w,h,index,side=false){
    const lit=night&&index%5!==2&&index%7!==0;
    rect(x+.034,y+.06,w+.09,h+.065,"#021e4b70");
    rect(x-.045,y-.045,w+.09,h+.09,side?edge:pick("#d8e4f2","#607ba2"));
    rect(x,y,w,h,lit?
      gradient(x,y,x+.22,y+h,...(index%3?["#ffedbf","#ffcd80","#ce8541"]:["#fff9d8","#ffe8bd","#deac6a"])):
      gradient(x,y,x+w*.3,y+h,side?
        pick("#384e6c","#233969"):pick(["#587794","#527394","#6887a6","#547491"][index%4],"#25467b"),
        side?pick("#476386","#152e52"):pick("#8eb3cb","#1a335e"),
        side?pick("#142e51","#101e36"):pick("#274264","#101f40")));
    rect(x,y,w,.14,lit?"#854d263d":"#051a3b57");
    rect(x,y,.103,h,"#0a1a373e");
    if(!lit){
      shape([[x+.07,y+.12],[x+w*.42,y+.12],[x+.31,y+h-.05],[x+.07,y+h-.05]],"#eeffff16");
      rect(x+.05,y+h*.70,w-.08,h*.28,"#11305333");
    }
    if(index%4===1||index%9===0){
      const end=index%4===1?.31:.64;
      rect(x+.09,y+.08,w*end,h*.71,lit?"#ffffdd6a":"#dce5eb64");
      for(let i=x+.16;i<x+w*end;i+=.118)rect(i,y+.09,.028,h*.69,"#203e5c3a");
    }
    const frame=lit?"#544f51":side?"#8094ae":pick("#cbd6e1","#50678b");
    const mid=x+w*(index%3===0?.42:.51);
    rect(mid-.045,y,.096,h,"#1729448a");rect(mid-.045,y,.061,h,frame);
    if(index%3===0)rect(x,y+h*.29,mid-x,.057,frame);
    rect(x-.06,y+h,w+.12,.071,side?frame:steel);
    rect(x-.05,y+h+.071,w+.14,.058,"#0b1f4054");
    if(!side&&[9,18,29].includes(index)){
      rect(x+.15,y+h-.32,.73,.41,"#0c1c3875");
      rect(x+.11,y+h-.39,.69,.386,steel);
      rect(x+.155,y+h-.35,.43,.309,edge);
      for(let j=0;j<4;j++)rect(x+.16,y+h-.323+j*.08,.422,.024,"#a8b4beaa");
    }
  }
  // Short return face and cornice.
  if(Math.abs(s)>.003)plane(s>0?W:0,0,H,0,1,()=>{
    rect(0,0,D,H,gradient(0,0,D,2,pick("#0e3d91","#102c61"),pick("#143975","#091e42")));
    rect(0,1.33,D,3.28,pick("#a6b9d0","#526585"));
    rect(0,H-.33,D,.33,edge);
    for(let x=.04;x<D;x+=.146)rect(x,.12,.042,H-.44,"#06122929");
    for(let f=0;f<4;f++)for(let j=0;j<2;j++)windowPane(1.75+j*5.52,1.85+3.22*f,1.89,1.74,41+j+3*f,true);
  });
  plane(0,0,H,1,0,()=>{
    rect(0,0,W,H,gradient(0,0,1,H,pick("#2474d1","#18488d"),blue,pick("#063b8e","#092349")));
    // Raised blue and white vertical metal panels, stepped around the upper storey.
    const white=gradient(4,0,W,4,pick("#e3ecf8","#6582a9"),pick("#fbfaf4","#98aec9"),pick("#c7d8ed","#6380a4"));
    rect(.38,1.16,W-.76,2.41,white);
    rect(.38,3.56,9*bay-.38,.97,white);
    rect(.38,4.5,6*bay-.38,3.21,white);
    rect(.38,7.7,2*bay-.38,3.21,white);
    for(let x=.05;x<W;x+=.146) {
      rect(x,0,.042,H-.26,"#00143f22");
      rect(x+.041,0,.029,H-.26,"#ffffff27");
    }
    for(let i=1;i<11;i++)rect(i*bay,1.18,.035,H-1.44,"#0d254032");
    rect(0,H-.29,W,.29,edge);
    for(let f=0;f<4;f++)for(let i=0;i<11;i++){
      if(f===3&&(i===9||i===10))continue;
      windowPane(bay*(i+.5)-1.14,1.67+f*3.22,2.27,1.84,11*f+i);
    }
    // Unlettered amber frieze. The old sales banner and phone are not rental information.
    rect(.86,.025,W-1.84,1.295,gradient(.86,0,W-1,0,pick("#d8912b","#855829"),pick("#ffc958","#f5b858"),pick("#e9a338","#b47738")));
    rect(.86,1.28,W-1.83,.06,"#fff6c979");
    rect(0,0,W,.21,"#0e233f3e");
    rect(0,H-.44,W,.135,"#18274554");
    if(block){
      const first=mode==="single"?5:4,count=mode==="single"?1:3;
      const x=first*bay+.14,y=4.75,w=bay*count-.28;
      // A very small sectional example. Only this row opens up, not a floor plan.
      const joined=mode==="joined";
      rect(x-.12,y-.31,w+.24,2.95,"#1a365f");
      function section(left,span){
        const top=y-.17,bottom=top+2.63;
        const offset=s*.55;
        rect(left,top,span,2.63,gradient(left,top,left,bottom,"#efad55","#fff3bc","#ecac55"));
        shape([[left,top],[left+.32+offset,top+.3],[left+.32+offset,bottom-.31],[left,bottom]],"#bc713e");
        shape([[left+span,top],[left+span-.32+offset,top+.3],[left+span-.32+offset,bottom-.31],[left+span,bottom]],"#ce8844");
        rect(left,top,span,.16,"#ffc446");
        rect(left,bottom-.29,span,.29,"#bc6e37");
        rect(left,bottom-.18,span,.18,"#ffd067");
        ctx.lineWidth=.09;ctx.strokeStyle="#ffb328";ctx.strokeRect(left,top,span,2.63);
      }
      if(joined)section(x,w);
      else for(let n=0;n<count;n++)section(x+n*bay,bay-.28);
      for(let n=0;n<count;n++){
        const mid=x+bay*n+(bay-.28)/2;
        rect(mid-.57,y+.14,1.14,.111,"#fffce7");
        rect(mid-.8,y+1.31,1.6,.119,"#75402f");
        for(let side of [-1,1])rect(mid+.67*side-.045,y+1.41,.098,.78,"#683f38");
        rect(mid-.09,y+.76,.758,.49,"#344963");
        rect(mid+.205,y+1.19,.114,.152,"#334058");
        rect(mid-.69,y+1.002,.535,.679,"#203b62");
        rect(mid-.46,y+1.65,.105,.495,"#233756");
        rect(mid-.63,y+2.065,.47,.089,"#343841");
        if(!joined&&n)rect(x+bay*n-.26,y-.2,.23,2.69,"#254663");
      }
    }
    shape([[26.9,H-3.97],[35.45,H-3.96],[35.88,H-3.1],[35.49,H-.17],[29,H-.17]],"#071c4478");
  });
  solid(-.135,-.144,H,W+.27,D+.288,.146,pick("#e4e9ef","#8193af"),edge,"#21374f");
  ground(H+.148,()=>{
    rect(.05,.05,W-.1,D-.1,gradient(0,1,0,D,pick("#bfccda","#516885"),pick("#edf2f3","#859cb6")));
    for(let i=.43;i<W;i+=.542)rect(i,.14,.041,D-.29,"#24375332");
    rect(.11,D-.26,W-.19,.134,"#66768b68");
  });
  // Right-hand entrance. Shallow projecting vestibule, striped fascia, paired glazed doors.
  const left=27.38,right=35.23;
  solid(left-.04,-2.34,.01,right-left+.08,2.36,.118,pick("#b6c4d1","#788baa"),edge,edge);
  solid(left+.09,-2.12,.128,right-left-.18,2.16,.144,steel,edge,edge);
  const lobby=night?gradient(-.7,-2,.7,-1,"#ffda91","#d59654"):"#284058";
  plane(s>0?right-.14:left+.14,-1.74,3.09,0,1,()=>{
    rect(0,0,1.76,2.84,lobby);rect(.73,0,.09,2.85,edge);rect(0,1.1,1.74,.07,edge);
  });
  plane(left+.14,-1.74,3.11,1,0,()=>{
    const w=right-left-.28;
    rect(0,0,w,2.86,gradient(0,0,0,2.8,pick("#112d4c","#f6dc94"),pick("#57768d","#ffde98"),pick("#192f48","#905a32")));
    for(let x of [0,1.25,2.65,w-2.74,w-1.32,w-.09])rect(x,0,.099,2.86,steel);
    rect(0,.62,w,.094,steel);rect(0,1.43,w,.082,steel);
    for(let i=0;i<2;i++){
      rect(2.65+i*1.105,.62,1.12,2.248,steel);
      rect(2.75+i*1.105,.74,.935,1.27,lobby);
      rect(3.75+i*1.105,.62,.045,2.248,edge);
      rect(3.53+.38*i,1.51,.065,.4,edge);
    }
    rect(0,0,w,.3,"#101c484a");
  });
  solid(left,-1.98,3.08,right-left,2,.88,pick("#97a7b9","#6e82a6"),pick("#123c84","#0d2861"),"#0e2c57");
  plane(left,-1.985,3.96,1,0,()=>{
    const w=right-left;
    for(let j=0;j<23;j++)rect((j+.1)*w/23,.03,.142,.815,steel);
    rect(-.06,-.035,w+.12,.09,edge);
    rect(-.06,.825,w+.12,.048,steel);
    if(night)rect(.04,.875,w-.08,.067,"#fff8b8");
  });
  // Grouped birches frame the elevation without concealing its entrances.
  function tree(x,y,size,seed){
    let n=seed;
    const random=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
    const [a,b]=project(x,y,0);
    ctx.save();ctx.translate(a,b);ctx.scale(size,size);
    soft(.33,.01,2.16,.55,"#0e32298c");
    const bark=pick("#f6eedb","#7f95a4");
    shape([[-.125,0],[.15,0],[.055,-4.72],[-.066,-4.75]],"#4a493c");
    shape([[-.109,0],[.049,0],[.03,-4.7],[-.052,-4.71]],bark);
    for(let i=0;i<9;i++)rect(-.1+random()*.1,-.18-i*.37,.102,.075,"#283538a0");
    for(let j=-1;j<=1;j++)shape([[-.09,-1.9],[j*1.08,-4.18],[.04,-2.13]],bark);
    const greens=night?["#173454","#1b4659","#255567","#3b6a6b","#537c71"]:["#295d50","#458052","#689c51","#91b54e","#bad464"];
    function crown(dx,dy,r,shade){
      const pts=[];
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,R=r*(.84+random()*.25);
        pts.push([dx+R*Math.cos(a),dy+1.21*R*Math.sin(a)]);
      }
      shape(pts,greens[shade]);
      shape([pts[3],pts[4],pts[5],pts[6],pts[7],pts[8],[dx+r*.19,dy-r*.24]],greens[Math.min(4,shade+1)]);
    }
    for(let i=0;i<12;i++){
      const dy=-3.09-.284*i,dx=.94*(1-i/16)*(i%2===0?-1:1);
      crown(dx,dy,.92+random()*.54,Math.floor(i/5));
      crown(dx-.31,dy-.28,.56+random()*.52,1+Math.floor(i/5));
    }
    for(let i=0;i<11;i++)crown(random()*1.85-.97,-3.18-3.04*random(),.23+random()*.44,Math.floor(random()*3)+1);
    ctx.restore();
  }
  tree(-.83,-1.57,1.14,18);
  tree(2.61,-2.09,.68,4);
  tree(20.49,-1.7,.82,92);
  tree(37.24,-1.14,.788,75);
  ctx.restore();
}

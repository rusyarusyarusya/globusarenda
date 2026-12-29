const home = -.24;
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));

function draw(canvas, yaw, zoom, elevation) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if (!w || h<=100) return;
  const density=clamp(window.devicePixelRatio || 1,1,2.5);
  if(canvas.width!==Math.round(w*density))canvas.width=Math.round(w*density);
  if(canvas.height!==Math.round(h*density))canvas.height=Math.round(h*density);
  const ctx=canvas.getContext("2d");
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.translate(0,40);
  paint(ctx,w,h-100,yaw,zoom,elevation);
}
export function createWorkshop({React,icon}) {
  const {createElement:h,useState,useRef,useEffect}=React;
  return function Facade({expanded}) {
    const ref=useRef(null),grip=useRef(null);
    const [view,set]=useState({yaw:home,zoom:1,tilt:.34});
    const {yaw,zoom,tilt}=view;
    const pose=useRef(view);
    const tour=useRef(null);
    const [phase,status]=useState("idle"),playing=phase==="playing";
    function stop(){
      if(!tour.current)return;
      tour.current=null;
      status("idle");
      set(pose.current);
    }
    function toggle(){
      if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      if(playing){
        status("paused");
        set(pose.current);
      }else{
        if(!tour.current)tour.current={start:pose.current,elapsed:0};
        status("playing");
      }
    }
    useEffect(stop,[expanded]);
    useEffect(()=>{
      const motion=matchMedia("(prefers-reduced-motion: reduce)");
      const hide=()=>{if(document.hidden)stop();};
      motion.addEventListener("change",stop);
      document.addEventListener("visibilitychange",hide);
      return ()=>{
        motion.removeEventListener("change",stop);
        document.removeEventListener("visibilitychange",hide);
      };
    },[]);
    useEffect(()=>{
      if(!playing)return;
      const track=tour.current;
      if(!track)return;
      const start=track.start, target=start.yaw<0 ? .58 : -.58;
      const began=performance.now()-track.elapsed;
      let frame;
      function step(now){
        if(tour.current!==track||!ref.current)return;
        track.elapsed=Math.max(0,now-began);
        // One eased arc, back to the visitor's exact starting view.
        const t=Math.min(track.elapsed/6000,1);
        const mix=.5-.5*Math.cos(t*2*Math.PI);
        const v=pose.current={
          yaw:start.yaw+(target-start.yaw)*mix,
          tilt:start.tilt+(.24-start.tilt)*mix,
          zoom:start.zoom+(1-start.zoom)*mix
        };
        draw(ref.current,v.yaw,v.zoom,v.tilt);
        if(t===1)stop();
        else frame=requestAnimationFrame(step);
      }
      frame=requestAnimationFrame(step);
      return ()=>cancelAnimationFrame(frame);
    },[playing]);
    useEffect(()=>{
      const canvas=ref.current;
      const observer=new ResizeObserver(()=>{
        const v=pose.current;
        draw(canvas,v.yaw,v.zoom,v.tilt);
      });
      observer.observe(canvas);
      return ()=>observer.disconnect();
    },[]);
    useEffect(()=>{
      pose.current=view;
      const id=requestAnimationFrame(()=>draw(ref.current,yaw,zoom,tilt));
      return ()=>cancelAnimationFrame(id);
    },[view]);
    function change(amount,scale=0,vertical=0) {
      stop();
      set(v=>({yaw:clamp(v.yaw+amount,-.9,.9),
        zoom:clamp(Math.round((v.zoom+scale)*100)/100,.7,1.9),
        tilt:clamp(v.tilt+vertical,.05,.54)}));
    }
    const keys={
      ArrowLeft:()=>change(-.17),ArrowRight:()=>change(.17),
      ArrowUp:()=>change(0,0,.05),ArrowDown:()=>change(0,0,-.05),
      "+":()=>change(0,.15),"-":()=>change(0,-.15),
      Home:()=>{stop();set({yaw:home,zoom:1,tilt:.34});}
    };
    const motionLabel=playing?"Пауза":phase==="paused"?"Продолжить":"Облёт · 6 с";
    const action=playing?"Приостановить облёт автосервиса":phase==="paused"?"Продолжить облёт автосервиса":"Облёт автосервиса за 6 секунд";
    const tool=(name,title,key,disabled=false)=>h("button",{
      type:"button",title,"aria-label":title,onClick:keys[key],disabled},icon(name));
    return h("div",{className:"sv-frame sv-facade",
      style:{background:"radial-gradient(ellipse at 48% 45%,#485767,#293138 68%,#1e2329)",color:"#fff"}},
      h("canvas",{ref,tabIndex:0,role:"group",
        "aria-label":"Примерный разрез автосервиса. Поверните его пальцем или стрелками. Плюс и минус меняют масштаб. Home возвращает исходный вид.",
        onPointerDown:e=>{
          if(!e.isPrimary || e.button!==0)return;
          stop();
          grip.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove:e=>{
          const g=grip.current;
          if(!g || g.id!==e.pointerId)return;
          change((g.x-e.clientX)*2/e.currentTarget.clientWidth,0,
              e.pointerType==="mouse"?(e.clientY-g.y)*.002:0);
          g.x=e.clientX;g.y=e.clientY;
        },
        onLostPointerCapture:()=>{grip.current=null;},
        onKeyDown:e=>{
          if(e.metaKey||e.ctrlKey||e.altKey)return;
          const key=e.key==="=" ? "+" : e.key;
          if(Object.hasOwn(keys,key)){e.preventDefault();keys[key]();}
        }}),
      h("span",{style:{borderRadius:18,background:"#151e28da",padding:"5px 10px"}},"Автосервис · Примерная схема"),
      h("div",{className:"sv-frame-tools",style:{color:"#172632"}},
        tool("left","Повернуть влево","ArrowLeft",!playing&&yaw<=-.9),
        tool("right","Повернуть вправо","ArrowRight",!playing&&yaw>=.9),
        tool("plus","Увеличить","+",!playing&&zoom>=1.9),tool("minus","Уменьшить","-",!playing&&zoom<=.7),
        tool("reset","Исходный вид","Home"),
        h("button",{className:"sv-orbit",type:"button",title:action,"aria-label":action,onClick:toggle,"data-phase":phase},
          h("svg",{width:14,height:14,viewBox:"0 0 14 14",fill:"currentColor","aria-hidden":true},
            h("path",{d:playing?"M2 1h4v12H2ZM8 1h4v12H8Z":"M2 1v12l10-6Z"})),
          h("span",null,motionLabel))));
  };
}
// Orthographic camera: x goes across the facade, d away from the visitor,
// z up. Surfaces are drawn back to front and kept on their actual planes.
export function paint(g,width,height,yaw,zoom,tilt) {
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(tilt),u=Math.cos(tilt);
  const project=(x,d,z)=>[x*c+d*s,(x*s-d*c)*v-z*u];
  const W=1120,D=354,H=400;
  const base=[[-20,-25],[-10,-36],[1130,-36],[1140,-25],[1140,360],[1130,372],[-10,372],[-20,360]];
  const bounds=[...base.map(([x,d])=>project(x,d,-20)),
    ...[-15,W+15].flatMap(x=>[-19,D+12].map(y=>project(x,y,H+6)))];
  const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
  const scale=zoom*Math.min(width*.95/(r-l),height*.96/(b-t));
  g.save();
  g.translate(width/2,height/2);
  g.scale(scale,scale);
  g.translate(-(l+r)*.5,-(t+b)*.5);
  g.lineJoin="round";
  let seed=427;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  function path(vertices,color,weight=0) {
    g.beginPath();
    for(const p of vertices)g.lineTo(...p);
    if(weight){
      g.strokeStyle=color;g.lineWidth=weight;g.stroke();
    }else{
      g.fillStyle=color;g.closePath();g.fill();
    }
  }
  function grad(x,y,a,b,...colors) {
    const ink=g.createLinearGradient(x,y,a,b);
    colors.forEach((value,i)=>ink.addColorStop(i/(colors.length-1),value));
    return ink;
  }
  function haze(x,y,rx,ry,color) {
    g.save();
    g.translate(x,y);g.scale(rx,ry);
    const ink=g.createRadialGradient(0,0,0,0,0,1);
    ink.addColorStop(0,color);ink.addColorStop(1,color.slice(0,7)+"00");
    rect(-1,-1,2,2,ink);
    g.restore();
  }
  const along=[c,s*v],deep=[s,-c*v],down=[0,u];
  function plane(x,d,z,X,Y,draw) {
    g.save();
    g.transform(...X,...Y,...project(x,d,z));
    draw();
    g.restore();
  }
  const floor=(x,d,z,draw)=>plane(x,d,z,along,deep,draw);
  const front=(x,d,z,draw)=>plane(x,d,z,along,down,draw);
  const side=(x,d,z,draw)=>{if(Math.abs(s)>.001)plane(x,d,z,deep,down,draw)};
  const course=(vertices,z)=>vertices.map(([x,d])=>project(x,d,z));
  function slab(vertices,z,h,top,face,edge) {
    for(let i=0;i<vertices.length;i++){
      const a=vertices[i],b=vertices[(i+1)%vertices.length];
      if(c*(b[0]-a[0])+s*(b[1]-a[1])<=0)continue;
      path([project(...a,z),project(...b,z),project(...b,z+h),project(...a,z+h)],b[1]===a[1]?face:edge);
    }
    path(course(vertices,z+h),top);
  }
  const box=(x,d,z,w,b,h,top,face,edge)=>slab([[x,d],[x+w,d],[x+w,d+b],[x,d+b]],z,h,top,face,edge);
  const strip=(x,d,z,w,h,color)=>front(x,d,z,()=>rect(0,0,w,h,color));

  // Conceptual open section. Quarters and furnishings are illustrative.
  const steel=["#89949d","#435059","#2d3742"], frame=["#fffaf0","#e8ebeb","#b7c2ca"],
    sun=["#ffda65","#f3ab0b","#ce7900"],oak=["#e9bd7b","#bb8553","#865933"];
  const block=(x,d,z,w,b,h,theme=frame)=>box(x,d,z,w,b,h,...theme);
  const beam=(x,d,z,w,b,h)=>block(x,d,z,w,b,h,steel);
  g.save();
  g.shadowColor="#18212b66";g.shadowBlur=18*scale;g.shadowOffsetY=10*scale;
  path(course(base,-15),"#32414d");
  g.restore();
  slab(base,-16,16,"#e2e8ec","#adb8bd","#768690");
  floor(0,0,0,()=>{
    rect(0,0,W,D,grad(0,0,240,D,"#aeb8bb","#929da4","#56616c"));
    for(let x=0;x<W;x+=36)rect(x,0,1,D,"#40516148");
    for(let y=0;y<D;y+=36)rect(0,y,W,1,"#40516148");
    for(let x=60;x<420;x+=300)rect(x,6,4,221,"#ffc631");
    rect(0,0,W,8,"#47525c");
    for(let x=0;x<W-14;x+=26)path([[x,0],[x+9,0],[x+17,8],[x+8,8]],"#fbba1f");
    haze(215,117,242,150,"#131e28ce");
  });
  function windowBay(x,d,z,w,h){
    block(x,d-3,z,w,4,h,frame);
    front(x+4,d-4,z+h-4,()=>{
      rect(0,0,w-8,h-8,grad(0,0,w,h,"#c5ebf6","#86b3c8","#d6f0f8"));
      path([[w*.5,0],[w*.7,0],[w*.37,h-8],[w*.17,h-8]],"#ffffff47");
      rect(w/2-5,0,3,h-8,"#f6fafc");rect(0,h*.36,w-8,3,"#f4f7f9");
    });
    block(x-3,d-9,z-3,w+6,10,4);
  }
  // Double-height workshop with clerestory windows.
  block(0,338,0,W,16,386,["#dee6ea","#cad6db","#97a6ae"]);
  for(let i=0;i<4;i++)windowBay(29+i*141,337,229,124,101);
  for(let x=20;x<566;x+=141){
    beam(x,328,0,9,10,380);
    block(x+10,322,354,116,10,5);
  }
  block(0,324,0,576,6,110,["#83949a","#60747e","#364753"]);
  block(0,323,110,576,6,8,sun);
  for(let k=0;k<4;k++){
    const x=38+91*k;
    block(x,263,0,88,58,61,k===0?sun:steel);
    for(let i=0;i<4;i++){
      strip(x+3,262,59-i*14,82,12,k===0?"#e99d06":"#465964");
      strip(x+23,261,57-i*14,42,2,"#c2cfd2");
    }
  }
  block(34,259,60,370,66,6,oak);
  for(let i=0;i<6;i++)block(41+i*59,298,151,56,29,41,i%3===2?sun:frame);
  for(let i=0;i<18;i++){
    const x=50+i*19;
    strip(x,321,135,3,25+i%4*3,"#364655");strip(x-1,321,136,5,8,i%3?"#cc6b17":"#334555");
  }
  beam(414,246,0,110,76,101);
  block(413,244,95,111,76,8,sun);
  for(let i=0;i<3;i++)strip(421,245,80-i*21,94,3,"#b8c8ce");
  // A demonstration vehicle. Wheel centres and contact patches share the floor plane.
  function wheel(x,d){
    front(x,d,30,()=>{
      const circle=(rad,col)=>{g.beginPath();g.arc(0,0,rad,0,Math.PI*2);g.fillStyle=col;g.fill()};
      circle(31,"#17222a");circle(25,"#29353b");circle(19,"#d5dade");circle(15,"#71808d");
      for(let j=0;j<6;j++){g.rotate(Math.PI/3);rect(-2,3,4,14,"#ced7dd")}
      circle(6,"#becbd2");
    });
  }
  wheel(138,186);wheel(349,186);
  block(74,61,26,339,120,47,["#fffffc","#eeeae1","#cad0d1"]);
  block(83,63,72,279,117,8,frame);
  const profile=[[81,73],[98,137],[112,148],[294,148],[310,145],[359,91],[405,83],[413,71]];
  const sideShape=y=>profile.map(([x,z])=>project(x,y,z));
  path(sideShape(180),"#a5b1be");
  for(let j=0;j<profile.length-1;j++){
    const make=([x,z],d)=>project(x,d,z),a=profile[j],b=profile[j+1];
    path([make(a,61),make(b,61),make(b,180),make(a,180)],j===4?"#475c70":"#fcfcfb");
  }
  path(sideShape(60),"#e7e9e8");
  front(0,59,150,()=>{
    path([[260,12],[304,12],[348,62],[260,62]],grad(260,12,330,60,"#354b58","#698293"));
    rect(249,10,2,104,"#a1a8ad");rect(260,72,14,5,"#404951");
    rect(113,29,115,33,"#f7b90f");rect(74,97,338,9,"#394552");rect(395,76,17,9,"#ffefa0");
    rect(76,73,8,14,"#c54b32");rect(331,50,22,11,"#1c303a");
  });
  wheel(138,56);wheel(349,56);
  if(s>0)side(414,65,65,()=>{rect(0,0,111,28,"#25343d");rect(0,0,23,14,"#ffe796");rect(89,0,23,14,"#ffe796")});
  // Offices, stairs and a separate upper level in a warmer palette.
  block(581,0,0,18,339,192);
  block(609,40,0,501,299,3,oak);
  for(let x=648;x<1090;x+=187)windowBay(x,337,61,133,93);
  for(let k=0;k<2;k++){
    const x=755+k*177;
    for(let a of [x,x+116])beam(a,171,3,6,61,60);
    block(x-3,168,61,133,69,5,oak);
    beam(x+60,196,64,5,8,14);beam(x+32,196,75,60,6,39);
    block(x+34,195,78,56,2,33,["#698698","#698698","#698698"]);
    beam(x+47,117,3,6,6,38);beam(x+20,96,37,59,52,8);beam(x+20,99,39,59,7,53);
  }
  block(572,0,187,545,339,14);
  block(577,0,181,542,13,10,steel);
  block(577,0,189,542,13,8,sun);
  floor(580,0,201,()=>{
    rect(0,0,534,338,grad(0,0,0,338,"#eac395","#b18a60"));
    for(let i=0;i<334;i+=19)rect(0,i,531,.8,"#93664288");
  });
  for(let i=0;i<12;i++){
    const y=12+i*24,z=(i+1)*16;
    beam(488,y,z-9,93,24,8);
    block(487,y-3,z-2,95,26,4,oak);
    if(i%2===0)beam(488,y,z,4,4,52);
  }
  path([project(490,10,66),project(490,290,254)],"#fbb721",5);
  block(483,298,189,98,42,12,steel);
  block(574,0,201,12,338,181);
  block(586,328,201,528,10,177,["#f2ece3","#f1e3d0","#c3b9a8"]);
  for(let i=0;i<2;i++){
    const x=590+175*i;
    windowBay(x+29,328,271,111,82);
    block(x+14,62,201,103,188,27,oak);
    block(x+14,63,228,103,187,18);
    block(x+19,201,245,93,43,12,frame);
    block(x+13,61,239,105,130,11,["#789aaa","#5b8190","#4c6974"]);
    block(x+13,126,250,105,29,2,sun);
    block(x+123,213,201,41,40,41,oak);
    block(x+129,218,242,27,26,17,frame);
    block(x+168,15,201,7,317,175);
  }
  // Two wet rooms with blue doors, shown symbolically.
  for(let i=0;i<2;i++){
    const x=943+i*82;
    block(x,157,201,82,171,168);
    beam(x+9,151,201,65,7,144);
    strip(x+12,149,341,59,140,"#457188");
    strip(x+22,148,323,40,29,"#a8deed");
    strip(x+19,148,272,11,3,"#f2f6fb");
  }
  block(1104,0,0,16,338,379);
  for(const x of [0,563,1104])beam(x,0,0,16,16,380);
  beam(0,0,370,W,15,13);
  block(-5,0,381,W+10,20,18,sun);
  block(-5,338,381,W+10,19,18,sun);
  for(const x of [0,563,1104])beam(x,19,372,16,319,10);
  g.restore();
}

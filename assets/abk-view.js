import {createDetails} from "./detail-view.js";

// Illustrative furniture study for the future ABK project.
// Scene units are arbitrary. There is no measured floor plan for this project.
const views = [
  ["Обзор", -.42, .48, 0, 0, 1.12, .972],
  ["Приёмная", .26, .44, -1.23, 2.05, .9, 1.53],
  ["Офис", -.20, .62, -3.49, -1.7, .85, 1.88],
  ["Встречи", .54, .56, 3.37, -1.56, .91, 1.77]
];
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const ease=t=>t*t*(3-2*t);

function paint(canvas, [angle,tilt,fx,fy,fz,mag]){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2.5,window.devicePixelRatio||1),ctx=canvas.getContext("2d");
  if(canvas.width!==Math.round(w*dpr))canvas.width=Math.round(w*dpr);
  if(canvas.height!==Math.round(h*dpr))canvas.height=Math.round(h*dpr);
  const s=Math.sin(angle),c=Math.cos(angle),a=Math.sin(tilt),b=Math.cos(tilt);
  const scale=Math.min(w/16.2,h/8.65)*mag*dpr;
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  ctx.lineJoin="round";ctx.lineCap="round";
  const xy=(x,y,z=0)=>[(x-fx)*c-(y-fy)*s,((x-fx)*s+(y-fy)*c)*a-(z-fz)*b];
  const path=(pts,fill,stroke,width=.018)=>{
    ctx.beginPath();
    for(const p of pts)ctx.lineTo(...xy(...p));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  };
  const line=(p,q,color,width)=>path([p,q],null,color,width);
  const grad=(p,q,from,to)=>{
    const g=ctx.createLinearGradient(...xy(...p),...xy(...q));
    g.addColorStop(0,from);g.addColorStop(1,to);return g;
  };
  const ink=["#526971","#283e46","#152e38"],wood=["#f1c598","#bf845a","#915b3d"],
    snow=["#fffdf3","#e8e8dc","#b6c6c2"],bay=["#62bdb2","#267b7b","#154d54"],
    flame=["#ffab72","#e96c46","#a74432"],gray=["#eaf6f2","#aec4c4","#77969b"];
  function rect(x,y,z,dx,dy,fill){
    path([[x-dx/2,y-dy/2,z],[x+dx/2,y-dy/2,z],[x+dx/2,y+dy/2,z],[x-dx/2,y+dy/2,z]],fill);
  }
  function box(x,y,z,dx,dy,dz,pal){
    const l=x-dx/2,r=x+dx/2,t=y-dy/2,u=y+dy/2,v=z+dz;
    const e=s>0?r:l;
    path([[e,t,z],[e,u,z],[e,u,v],[e,t,v]],pal[2]);
    path([[l,u,z],[r,u,z],[r,u,v],[l,u,v]],pal[1]);
    rect(x,y,v,dx,dy,pal[0]);
  }
  function disc(x,y,z,r,fill){
    ctx.beginPath();ctx.ellipse(...xy(x,y,z),r,r*a,0,0,Math.PI*2);
    ctx.fillStyle=fill;ctx.fill();
  }
  function drum(x,y,z,r,height,color){
    ctx.strokeStyle=color[1];ctx.lineCap="butt";ctx.lineWidth=r*2;
    ctx.beginPath();ctx.moveTo(...xy(x,y,z));ctx.lineTo(...xy(x,y,z+height));ctx.stroke();ctx.lineCap="round";
    disc(x,y,z,r,color[1]);disc(x,y,z+height,r,color[0]);
  }
  function shadow(x,y,dx,dy,z=0){
    for(let i=1;i<6;i++)rect(x+.08,y+.07,z,dx+i*.09,dy+i*.08,"#11374310");
  }
  function bush(x,y,z=0,f=1){
    drum(x,y,z,.27*f,.47*f,snow);
    disc(x,y,z+.475*f,.222*f,"#564535");
    for(let i=0;i<14;i++){
      const u=2.4*i,tx=x+Math.cos(u)*f*.43,ty=y+Math.sin(u)*f*.43,top=z+f*(.8+i*.057);
      line([x,y,z+.47*f],[tx,ty,top],"#276752",.018*f);
      const p=xy(tx,ty,top);
      ctx.beginPath();ctx.ellipse(...p,f*.125,f*.32,Math.cos(u-angle)*.94,0,Math.PI*2);
      ctx.fillStyle=["#298366","#285e4e","#56ad65","#8bba5e"][i%4];ctx.fill();
    }
  }
  // Floating architectural plinth and recessed skirting.
  for(let i=15;i>0;i--)rect(.02,.2,-.42,13.35+i*.14,7.85+i*.13,i>10?"#20554d03":"#20554d08");
  // Soften the shadow edge where the view clips the plinth on smaller screens.
  ctx.save();
  ctx.resetTransform();
  ctx.globalCompositeOperation="destination-in";
  const vignette=ctx.createLinearGradient(0,0,canvas.width,0);
  for(const offset of [0,.055,.945,1])vignette.addColorStop(offset,offset===0||offset===1?"#0000":"#000");
  ctx.fillStyle=vignette;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.restore();
  box(0,0,-.39,13.18,7.72,.21,ink);
  box(0,0,-.18,13.46,7.96,.18,gray);
  rect(0,0,.005,13,7.6,grad([-5,-3],[4,4],"#e7e6da","#fbf6df"));
  for(let i=-6;i<=6;i++)line([i,-3.8],[i,3.8],"#6887843b",.014);
  for(let i=-3;i<=3;i++)line([-6.5,i],[6.5,i],"#6887843b",.014);
  // Long daylight window with mullions and distant silhouettes.
  box(0,-3.81,0,13.4,.23,2.77,gray);
  const glazing=(l,r)=>{
    const y=-3.686;
    path([[l,y,.29],[r,y,.29],[r,y,2.55],[l,y,2.55]],grad([0,y,.3],[0,y,2.55],"#6baeb3","#e4fff9"));
    for(let i=0;i<10;i++){
      const x=l+(r-l)*i/10;
      box(x+(r-l)/20,y,.31,(r-l)/10,.012,.42+Math.cos(i*58)*.28,["#bfdcd3","#79adb0","#59838a"]);
    }
    for(let i=0;i<5;i++)box(l+(r-l)*i/4,y+.04,.23,.07,.08,2.36,ink);
    for(const z of [.27,2.05,2.55])box((l+r)/2,y+.04,z,r-l,.08,.062,ink);
    box((l+r)/2,y+.06,.2,r-l,.19,.069,snow);
  };
  glazing(-6.3,-2.05);glazing(2.94,6.3);
  box(.38,-3.54,0,4.45,.24,2.79,ink);
  for(let x=-1.8;x<.53;x+=.104)box(x,-3.385,0,.072,.08,2.74,wood);
  box(1.55,-3.38,.98,1.45,.1,1.14,ink);
  box(1.55,-3.32,1,1.38,.03,1.08,bay);
  for(let i=0;i<5;i++)box(1.07+i*.24,-3.295,1.16,.135,.01,.21+i*.12,snow);
  for(const x of [-6.49,6.49])box(x,-3.21,0,.22,1.29,2.79,snow);
  // Sunlit patches, rugs, ambient occlusion.
  for(const x of [-6.25,-5.19,-4.13,-3.07,3.05,3.88,4.71,5.54])
    path([[x,-3.65],[x+.73,-3.65],[x+1.35,-1.38],[x+.62,-1.38]],"#ffffffb3");
  rect(3.53,-1.43,.01,5,3.78,"#8ec2b7");
  rect(-3.85,2.05,.01,4.16,2.48,"#7db9b4");
  for(let i=-5;i<6;i++)line([-5.78,2.05+i*.2],[-1.92,2.05+i*.2],"#a7d7c7",.026);
  const layers=[];
  const group=(x,y,draw)=>layers.push([x*s+y*c,draw]);
  function seat(x,y,dir,color){
    shadow(x,y,.55,.56);
    group(x,y,()=>{
      drum(x,y,.02,.26,.05,ink);
      line([x,y,.06],[x,y,.44],ink[2],.083);
      box(x,y,.395,.58,.55,.12,color);
      box(x,y+dir*.24,.47,.585,.104,.47,color);
      for(const side of [-1,1])box(x+side*.255,y,.52,.065,.455,.12,color);
    });
  }
  function table(x,y,dx,dy){
    shadow(x,y,dx,dy);
    for(const side of [-1,1])box(x+side*(dx/2-.17),y,.02,.115,dy-.22,.73,ink);
    box(x,y,.73,dx,dy,.085,wood);
  }
  function monitor(x,y,dir){
    box(x,y,.817,.31,.18,.025,ink);
    box(x,y,.84,.056,.065,.22,ink);
    box(x,y,1.012,.92,.074,.53,ink);
    if(dir>0){
      box(x,y+.043,1.05,.85,.012,.46,bay);
      box(x-.24,y+.062,1.1,.27,.011,.35,gray);
      for(let i=0;i<4;i++)box(x+.076+i*.09,y+.064,1.105,.047,.01,.112+i*.04,snow);
    }
    box(x,y+dir*.29,.82,.47,.145,.024,ink);
    box(x+.34,y+dir*.29,.82,.084,.14,.026,snow);
  }
  for(const [x,y,f] of [[-5.75,-2.73,1.17],[-.6,-2.55,1.12],[5.87,.95,.89],[-6,2.96,.82]]){
    shadow(x,y,.42,.43);group(x,y,()=>bush(x,y,0,f));
  }
  // Shared desks and a glass meeting corner.
  for(const dir of [-1,1]){
    for(const x of [-4.42,-2.38])seat(x,-1.46+dir*1.13,dir,bay);
    for(const x of [2.26,3.53,4.8])seat(x,-1.47+dir*1.03,dir,ink);
  }
  group(-3.4,-1.46,()=>{
    table(-3.4,-1.46,4.1,1.54);
    for(const x of [-4.42,-2.38])for(const dir of [-1,1])monitor(x,-1.46+dir*.12,dir);
    bush(-3.4,-1.39,.82,.36);
  });
  group(3.53,-1.47,()=>{
    table(3.53,-1.47,3.82,1.22);
    for(const x of [2.34,4.67])box(x,-1.17,.82,.45,.31,.021,snow);
    bush(3.53,-1.47,.82,.36);
  });
  group(.67,-1.62,()=>{
    path([[.67,-3.33],[.67,-.08],[.67,-.08,2.4],[.67,-3.33,2.4]],"#31878f23");
    for(let i=0;i<4;i++)box(.67,-3.33+1.08*i,0,.046,.052,2.44,ink);
    for(const z of [.04,2.42])box(.67,-1.7,z,.07,3.32,.064,ink);
  });
  // Waiting area and welcome desk.
  shadow(-3.79,1.31,3.68,.89);
  group(-3.79,1.31,()=>{
    box(-3.79,1.31,.08,3.36,.76,.16,ink);
    box(-3.79,.96,.14,3.53,.22,.77,flame);
    for(const x of [-4.85,-3.79,-2.73])box(x,1.39,.2,1.044,.69,.26,flame);
    for(const x of [-5.48,-2.1])box(x,1.32,.22,.183,.96,.455,flame);
    for(const x of [-5.07,-2.53])box(x,1.18,.47,.48,.21,.4,snow);
  });
  group(-3.74,2.52,()=>{
    drum(-3.74,2.52,.055,.32,.345,ink);
    drum(-3.74,2.52,.40,.68,.08,wood);
    bush(-3.74,2.52,.48,.32);
  });
  seat(.6,1.19,-1,bay);
  shadow(.54,2.025,3.61,.97);
  group(.54,2.025,()=>{
    box(.54,2.025,.02,3.43,.92,.83,ink);
    box(.54,2.025,.85,3.63,1.06,.1,wood);
    box(1.03,2.416,.11,2.76,.192,.99,bay);
    for(let i=0;i<24;i++)box(-.27+i*.11,2.54,.16,.039,.035,.86,bay);
    box(1.03,2.415,1.1,2.85,.31,.079,snow);
    box(.35,1.939,.95,.077,.1,.36,ink);
    box(.35,1.939,1.13,.93,.082,.51,ink);
    bush(-.865,2.145,.95,.46);
  });
  for(const [,draw] of layers.sort((x,y)=>x[0]-y[0]))draw();
}

export function createAbk({React}){
  const {createElement:h,useRef,useState,useEffect}=React;
  const action=(label,click,child,props={})=>h("button",{type:"button",title:label,"aria-label":label,onClick:click,...props},child);
  const svg=d=>h("svg",{viewBox:"0 0 24 24",width:19,height:19,fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d}));
  const reduced=()=>document.documentElement.dataset.motion==="off"||window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const {Study,useScene}=createDetails(React);
  function Concept(){
    const ref=useRef(null),camera=useRef(views[0].slice(1)),drag=useRef(null),frame=useRef(null);
    const [view,pick]=useState(0),[tour,play]=useState(false),[zoom,setZoom]=useState(1);
    const draw=()=>{if(ref.current)paint(ref.current,camera.current);};
    const stop=()=>{play(false);cancelAnimationFrame(frame.current);};
    function target(index,travel=false){
      cancelAnimationFrame(frame.current);
      play(travel);
      pick(index);
      const from=camera.current,to=views[index].slice(1),t0=performance.now();
      setZoom(to[5]);
      const animate=time=>{
        const t=reduced()?1:clamp((time-t0)/790,0,1);
        camera.current=to.map((n,i)=>from[i]+(n-from[i])*ease(t));
        draw();
        if(t<1)frame.current=requestAnimationFrame(animate);
      };
      animate(t0);
    }
    useEffect(()=>{
      const observer=new ResizeObserver(draw);
      observer.observe(ref.current);
      return ()=>{observer.disconnect();cancelAnimationFrame(frame.current);};
    },[]);
    useEffect(()=>{
      if(!tour)return;
      const timer=setTimeout(()=>target((view+1)%views.length,view<views.length-1),4000);
      const hide=()=>{if(document.hidden)stop();};
      document.addEventListener("visibilitychange",hide);
      return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",hide);};
    },[tour,view]);
    const adjust=(turn,scale=0)=>{
      stop();
      const pos=camera.current.slice();
      pos[0]=clamp(pos[0]+turn,-.72,.72);
      pos[5]=clamp(pos[5]+scale,.76,2.5);
      camera.current=pos;setZoom(pos[5]);draw();
    };
    const keys={
      ArrowLeft:()=>adjust(-.13),ArrowRight:()=>adjust(.13),
      "+":()=>adjust(0,.16),"-":()=>adjust(0,-.16),Home:()=>target(0)
    };
    return h("section",{className:"abkv","aria-label":"Эскиз офиса для обсуждения"},
      h("div",{className:"abkv-caption"},
        h("span",null,svg("M12 2 3 7v10l9 5 9-5V7L12 2Zm-9 5 9 5 9-5m-9 5v10"),"3D-эскиз офиса"),
        h("small",null,"Планировка не утверждена")),
      h("div",{className:"abkv-stage"},
        h("canvas",{ref,tabIndex:0,"aria-label":"Пример расстановки мебели. Поворачивайте пальцем, мышью или стрелками. Масштаб меняется клавишами плюс и минус. Home возвращает общий вид.",
          onKeyDown:e=>{if(Object.hasOwn(keys,e.key)){e.preventDefault();keys[e.key]();}},
          onPointerDown:e=>{
            if(!e.isPrimary||e.button!==0)return;
            drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);
          },
          onPointerMove:e=>{
            if(drag.current==null||!e.isPrimary)return;
            adjust((drag.current-e.clientX)*.008);drag.current=e.clientX;
          },
          onLostPointerCapture:()=>{drag.current=null;}}),
        h("div",{className:"abkv-tools"},
          action("Увеличить",keys["+"],svg("M5 12h14M12 5v14"),{disabled:zoom>=2.5}),
          action("Уменьшить",keys["-"],svg("M5 12h14"),{disabled:zoom<=.76}),
          action("Вернуть общий вид",keys.Home,svg("M3 4v6h6m-5.5-1A8.6 8.6 0 1 1 4 16")))),
      h("div",{className:"abkv-switch","data-touring":tour,role:"group","aria-label":"Виды 3D-эскиза"},
        action(tour?"Остановить тур":"Начать тур по эскизу",()=>tour?stop():target(1,true),
          h(React.Fragment,null,svg(tour?"M8 5v14M16 5v14":"M6 4v16l13-8Z"),h("span",null,tour?"Стоп":"Тур")),
          {className:"abkv-play"}),
        ...views.map(([name],i)=>action(name,()=>target(i),name,{key:name,"aria-pressed":view===i}))));
  }
  return function AbkView(){
    const [scene,choose,ref]=useScene("abk");
    return h("div",{className:"dv-abk",ref},h(Study,{scene,choose,office:h(Concept)}));
  };
}

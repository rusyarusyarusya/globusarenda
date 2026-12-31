// Sketch dimensions in drawing units. They are not construction measurements.
export const rooms = [
  { area: "80", name: "Зона слева", code: "01", x: 0, width: 640, entrance: 451,
    text: "На схеме это самая большая зона свободной части здания. Вход с улицы под левым козырьком." },
  { area: "30", name: "Центральная зона", code: "02", x: 640, width: 376, entrance: 877,
    text: "Эта зона ближе всего к пункту выдачи Ozon. На плане вход показан под вторым козырьком." },
];
const overview=[18,640,320,1,.65];
// angle, optical centre, scale, pitch. Moving the camera never changes the enquiry.
const duration=4300;
const tour=[
  ["Два входа с фасада", [0,643,481,1.53,.70]],
  ["Зал слева · 80 м²", [16,319,460,1.69,.64]],
  ["Центр · 30 м²", [-19,814,457,1.79,.64]],
  ["Справа работает Ozon", [-18,...overview.slice(1)]],
];
const glyphs = {
  play:"M7 4L20 12 7 20Z", pause:"M8 5v14M16 5v14",
  back:"M15 5l-7 7 7 7", next:"M9 5l7 7-7 7", close:"M6 6l12 12M18 6L6 18",
  zoomIn: "M5 12h14M12 5v14", zoomOut: "M5 12h14",
  rotate: "M5 16c-2-1-3-2.2-3-4 0-3 4.5-5.2 10-5.2s10 2.2 10 5.2-4.5 5.2-10 5.2H9m3-3-3 3 3 3",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  arrow: "M5 12h14m-6-6 6 6-6 6", check: "M4 12l5 5L20 6",
};

// Use a shared footprint for the plan, the orthographic cutaway and tap targets.
function camera([angle,cx,cy,scale,pitch], model) {
  if (!model) return (x,y) => [80+x,132+y];
  const a = angle*Math.PI/180, s = Math.sin(a), c = Math.cos(a);
  const k = scale * Math.min(1320/(1280*c+640*Math.abs(s)), 1);
  return (x,y,z=0) => [
    720 + k*(c*(x-cx) - s*(y-cy)),
    489 + k*(pitch*(s*(x-cx) + c*(y-cy)) - Math.sqrt(1-pitch*pitch)*z),
  ];
}
const rectangle = (p,x,y,w,d,z=0) => [p(x,y,z),p(x+w,y,z),p(x+w,y+d,z),p(x,y+d,z)];
const points = corners => corners.map(([x,y]) => x.toFixed(1)+","+y.toFixed(1)).join(" ");

function drawCutaway(h,p,angle,stop,active) {
  const layers = [];
  const polygon = (corners,fill) => layers.push(h("polygon",{points:points(corners),fill}));
  const flat = (x,y,w,d,color,z=0) => polygon(rectangle(p,x,y,w,d,z),color);
  const line = (a,b,stroke,width) => layers.push(h("line",{
    x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke,strokeWidth:width,strokeLinecap:"round",
  }));
  const block = (x,y,w,d,bottom,top,cap,front,side) => {
    const lo = rectangle(p,x,y,w,d,bottom), hi = rectangle(p,x,y,w,d,top);
    polygon([lo[2],lo[3],hi[3],hi[2]],front);
    if (angle>0) polygon([lo[1],lo[2],hi[2],hi[1]],side);
    if (angle<0) polygon([lo[3],lo[0],hi[0],hi[3]],side);
    polygon(hi,cap);
  };
  const wall = (x,y,w,d,z) => {
    block(x,y,w,d,0,z,"#fffaf5","#d3bdab","#aa937e");
    block(x,y,w,d,0,7,"#a18871","#866e5d","#6e5542");
  };
  const title = ([x,y],value,fontSize,color) => layers.push(h("text",{
    x,y,fill:color,textAnchor:"middle",dominantBaseline:"central",fontSize,fontWeight:800,
  },value));
  // Plinth, ambient shadows and the paved strip along the entrances.
  for (const n of [10,21,36,56]) flat(-n,0,1288+2*n,648+n,"#703a1510",-40);
  block(-9,635,1298,86,-42,-32,"#e6d6c4","#ccb9a6","#b19f8e");
  for(let x=43;x<1280;x+=67) flat(x,641,2,78,"#7650372e",-31);
  flat(0,641,1280,18,"#43260829",-30);
  flat(0,659,1280,3,"#43260819",-30);
  block(-4,-4,1288,648,-32,0,"#ede5da","#ab9782","#6d5a4b");
  flat(0,188,640,452,"#ffcca0");
  flat(640,188,376,452,"#ffe5c5");
  flat(1016,0,264,640,"#c5dceb");
  for(let x=40;x<1280;x+=64) flat(x,0,1.5,640,"#723b191d");
  for(let y=36;y<640;y+=64) flat(0,y,1280,1.5,"#723b191d");
  // Surface shading is tied to walls, independent of viewing angle.
  for (const [x,y,width,depth] of [[0,0,1280,640],[0,188,640,452],[640,188,376,452],[1016,0,264,640]]) {
    for (const inset of [18,32,50]) {
      flat(x,y,width,inset,"#69301510");
      flat(x,y,inset,depth,"#6930150b");
    }
  }
  // The highlighted zone is shown independently of the tenant's selected room.
  const focus=stop===null ? active : rooms[stop-1];
  if(focus) {
    const x=focus.x+20,w=focus.width-40;
    flat(x,198,w,425,"#ffae4933");
    layers.push(h("polygon",{points:points(rectangle(p,x,198,w,425)),stroke:stop===null?"#8e411e":"#c4541f",strokeWidth:10,fill:"none"}));
  }
  // Recessed jamb shadows.
  for(const {entrance:x} of rooms){
    flat(x-56,537,112,88,"#ffffff48");
    flat(x-54,613,108,12,"#64300629");
    if(stop===0 || focus?.entrance===x) {
      layers.push(h("line",{x1:p(x,632)[0],y1:p(x,632)[1],x2:p(x,472)[0],y2:p(x,472)[1],
        stroke:"#aa491c",strokeWidth:10,strokeLinecap:"round",strokeDasharray:"8 22",
        className:"mag-trace"}));
      const [cx,cy]=p(x,458);
      layers.push(h("circle",{cx,cy,r:15,stroke:"#fff4e5",strokeWidth:6,fill:"#aa491c"}));
    }
  }
  wall(0,0,1280,16,133);
  for(let x=30;x<1280;x+=86) line(p(x,16,10),p(x,16,131),"#ac907a",1.5);
  line(p(0,16,119),p(1280,16,119),"#ffedd3",4);
  wall(0,12,16,176,98);
  wall(532,16,16,75,86);
  wall(683,16,16,75,86);
  wall(532,82,167,14,86);
  wall(0,180,1016,16,93);
  for (const [x,end] of [[16,632],[648,1008]]) {
    line(p(x,196,81),p(end,196,81),"#f9efe5",4);
    for(let i=x+48;i<end;i+=82) line(p(i,196,10),p(i,196,78),"#b89f87",2);
  }
  // Parcel icon on the blue part of the plan.
  block(1108,104,80,80,0,55,"#f0dac0","#cea27e","#aa805d");
  block(1140,104,14,80,0,56,"#f7eddc","#ead3b8","#cca888");
  block(1170,153,52,52,0,36,"#f6e9d6","#ddb78f","#a67f5f");
  block(1190,153,11,52,0,37,"#fffaf2","#ebd2b1","#ccb59a");
  for (const x of [0,632,1008,1264]) {
    const start=x<1000?187:12;
    wall(x,start,16,640-start,61);
  }
  const edge = (x,w) => {
    wall(x,624,w,16,32);
    block(x,640,w,4,0,26,"#3769a5","#174680","#112c55");
    for(let i=x+12;i+64<x+w;i+=82){
      block(i,628,68,8,32,76,"#f3f8ff","#8bafc8","#386080");
      line(p(i+4,637,63),p(i+64,637,63),"#f2f8fb",3);
      line(p(i+3,637,34),p(i+3,637,77),"#fff",3);
    }
  };
  edge(0,405);
  edge(497,334);
  edge(923,357);
  for(const {entrance:x} of rooms) {
    block(x-48,640,96,24,-23,0,"#856657","#513426","#4c3020");
    block(x-58,664,116,22,-30,-14,"#a38b78","#6a4834","#533427");
    for(const side of [-46,38]) block(x+side,624,8,16,0,88,"#9a5630","#773c1e","#58301b");
    block(x-46,624,92,16,87,95,"#ce7141","#893a13","#6a2f17");
    // Tinted panes, door handles, lintel and entry mat.
    polygon([p(x-37,636,0),p(x+37,636,0),p(x+37,636,85),p(x-37,636,85)],"#6584919e");
    polygon([p(x-37,637,15),p(x-37,637,49),p(x+6,637,85),p(x+36,637,85)],"#eef7ff59");
    line(p(x,638,0),p(x,638,86),"#66381f",4);
    for(const i of [-7,7]) line(p(x+i,639,28),p(x+i,639,57),"#fff1d6",3);
    // Blue rails and curved purple canopies follow the street-facing elevations.
    for(const side of [-57,57]) {
      line(p(x+side,664,-10),p(x+side,664,96),"#174680",5);
      line(p(x+side,640,28),p(x+side,664,28),"#185a99",4);
    }
    const arch = Array.from({length:19},(_,i)=>[x-68*Math.cos(i*Math.PI/18),96+38*Math.sin(i*Math.PI/18)]);
    for(let i=1;i<arch.length;i++){
      const [a,za]=arch[i-1], [b,zb]=arch[i];
      polygon([p(a,618,za),p(b,618,zb),p(b,670,zb),p(a,670,za)],i<7?"#8194ad":i<13?"#e3e7ea":"#acb8c6");
    }
    const rim=arch.map(([a,z])=>p(a,670,z));
    polygon(rim,"#4a2667");
    layers.push(h("polyline",{points:points(rim),stroke:"#f4f3ed",strokeWidth:4,fill:"none"}));
    line(p(x-46,671,99),p(x+46,671,99),"#f3c74c",3);
    flat(x-40,645,80,14,"#4c3930",1);
    if ((stop===1||stop===2) && focus.entrance!==x) continue;
    const tip = p(x,716,-27);
    line(p(x,780,-27),tip,"#904018",10);
    line(tip,p(x-23,745,-27),"#904018",10);
    line(tip,p(x+23,745,-27),"#904018",10);
  }
  if (stop===null || stop===3) {
    const [wcX,wcY] = p(615,46,104);
    line([wcX,wcY],[wcX,wcY-102],"#6b4533",3);
    layers.push(h("circle",{cx:wcX,cy:wcY,r:7,fill:"#6b4533"}));
    title([wcX,wcY-132],"Санузел",47,"#4a382d");
  }
  for (const room of rooms) {
    if (stop!==null && focus && room!==focus) continue;
    const [x,y] = p(room.x+room.width/2,357);
    layers.push(h("rect",{x:x-46,y:y-80,width:92,height:58,rx:29,fill:"#894011"}));
    title([x,y-52],room.code,40,"white");
    title([x,y+25],room.area+" м²",69,"#49220e");
  }
  if(stop===null || stop===3){
    const [x,y] = p(1148,356);
    title([x,y-30],"Ozon",53,"#234661");
    title([x,y+31],"Пункт выдачи",30,"#234661");
  }
  return h("g",{"aria-hidden":true,pointerEvents:"none"},...layers);
}

export function createMagnum({React,asset}) {
  const {createElement:h, useState, useRef, useEffect} = React;
  const plan = asset("assets/magnum-plan.svg");
  const icon = name => h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",
    strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:glyphs[name]}));
  const tool = (name,label,onClick,disabled=false) =>
    h("button",{type:"button",title:label,"aria-label":label,onClick,disabled},icon(name));

  return function Magnum({selected,onSelect,hero=false}) {
    const [model,setModel]=useState(hero), [pose,setPose]=useState(overview), [zoom,setZoom]=useState(1);
    const viewport=useRef(null), frame=useRef(0), drag=useRef(null);
    const active=rooms.find(r=>r.area===selected?.area);
    const p=camera(pose,model);
    const [stop,setStop]=useState(null),[playing,play]=useState(false);
    const angle=pose[0], touring=stop!==null;
    const current=useRef(overview);
    const move=(target,duration=720)=>{
      cancelAnimationFrame(frame.current);
      const from=current.current, start=performance.now();
      const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion==="off";
      let last=-100;
      const step=time=>{
        const t=reduce||!duration?1:Math.min(1,Math.max(0,(time-start)/duration));
        if(t===1 || time-last>=30) {
          const k=(1-Math.cos(t*Math.PI))/2;
          current.current=t===1 ? target : from.map((n,i)=>n+(target[i]-n)*k);
          setPose(current.current);
          last=time;
        }
        if(t<1) frame.current=requestAnimationFrame(step);
      };
      step(start);
    };
    const go=(index,run=false)=>{
      setModel(true);
      setZoom(1);
      play(run);
      setStop(index);
      move(tour[index][1]);
    };
    const close=(duration=420)=>{
      play(false);
      setStop(null);
      move(overview,duration);
    };
    const choose=room=>{
      if(touring) close();
      onSelect(room ? {area:room.area,name:room.name} : null);
    };
    const rotate=()=>{
      if(touring){ play(false); setStop(null); }
      move([angle>0?-18:18,...overview.slice(1)],450);
    };
    useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
    useEffect(()=>{
      if(!playing) return;
      const pause=()=>{if(document.hidden)play(false);};
      const timer=setTimeout(()=>{
        if(stop===tour.length-1)close();
        else go(stop+1,true);
      },duration);
      document.addEventListener("visibilitychange",pause);
      return ()=>{
        clearTimeout(timer);
        document.removeEventListener("visibilitychange",pause);
      };
    },[playing,stop]);
    const settled=!touring && Math.abs(angle)===18;
    useEffect(()=>{
      if(hero || (model && !settled && zoom>1)) return;
      const el=viewport.current;
      const [x,y]=active?p(active.x+active.width/2,410):[720,480];
      el.scrollLeft = el.scrollWidth*x/1440 - el.clientWidth/2;
      el.scrollTop = el.scrollHeight*y/960 - el.clientHeight/2;
    },[zoom,model,active,settled]);
    const changeZoom=delta=>{
      if(touring)close(0);
      setZoom(zoom+delta);
    };
    const mode = (is3D,label) => h("button",{type:"button","aria-pressed":model===is3D,
      onClick:()=>{if(touring)close(0);if(is3D!==model){setModel(is3D);setZoom(1);}}},label);
    const hit = room => h("polygon",{key:room.code,
      className:"mag-hit","data-model":model,points:points(rectangle(p,room.x+12,200,room.width-24,426)),
      role:"button",tabIndex:0,"aria-pressed":active===room,
      "aria-label":room.name+", "+room.area+" м²",
      onKeyDown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(room);}},
      onClick:e=>{if(!hero || !drag.current?.moved || e.detail===0)choose(room);},
    });
    const back=()=>go(((stop??0)+tour.length-1)%tour.length);
    const next=()=>go(((stop??-1)+1)%tour.length);
    const guide = h("div",{className:"mag-guide","data-active":touring,"data-playing":playing,
      role:"group","aria-label":"3D-тур по примерному плану",
      onKeyDown:e=>{
        if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
          e.preventDefault();
          if (e.key==="ArrowLeft") back(); else next();
        }
      }},
      touring&&h("div",{className:"mag-progress","aria-hidden":true,key:stop+"-"+playing},
        tour.map(([title],i)=>h("i",{key:title,className:i===stop?"current":i<stop?"done":"",
          style:{"--step":duration+"ms"}}))),
      h("button",{className:"mag-play",type:"button",onClick:()=>touring?play(!playing):go(0,true),
        "aria-label":playing?"Пауза в 3D-туре":touring?"Продолжить 3D-тур":"Начать 3D-тур"},
        icon(playing?"pause":"play"),!touring&&h("span",null,"3D-тур")),
      h("div",{className:"mag-stop","aria-live":"polite","aria-atomic":true},
        h("strong",null,touring?tour[stop][0]:hero?(active?active.name+" · ≈ "+active.area+" м²":"Поверните модель"):"Входы и залы"),
        h("b",{"aria-hidden":true},touring?["Два входа","Зал 80 м²","Зал 30 м²","Ozon"][stop]:hero&&active?"≈ "+active.area+" м²":"3D-тур"),
        h("small",null,touring?"Ракурс "+(stop+1)+" из "+tour.length:"4 ракурса · 17 с")),
      h("div",{className:"mag-steps"},
        tool("back","Предыдущий ракурс",back),
        tool("next","Следующий ракурс",next),
        touring&&tool("close","Завершить тур",()=>close())));
    const scene=h("svg",{viewBox:hero?"0 48 1440 868":"0 0 1440 960",role:"group",
      "aria-label":"Примерный план. Два входа с фасада. Справа работает пункт выдачи Ozon. Санузел в задней части здания."},
      model && drawCutaway(h,p,angle,stop,active),rooms.map(hit));
    if(hero) {
      const aim=(a,ms)=>{
        if(touring){play(false);setStop(null);}
        move([Math.max(-27,Math.min(27,a)),...overview.slice(1)],ms);
      };
      const orbit=e=>{
        const d=drag.current;
        if(!d || d.id!==e.pointerId || !e.buttons)return;
        const dx=e.clientX-d.start;
        if(!d.moved && Math.abs(dx)<6)return;
        if(!d.moved){
          e.currentTarget.setPointerCapture(e.pointerId);
          d.moved=true;
        }
        aim(d.angle-72*dx/d.width,0);
      };
      return h("div",{className:"mag-figure mag-hero",role:"group","aria-label":"Магнум 1 · 3D-обзор",
          onKeyDown:e=>{if(touring&&e.key==="Escape")close();}},
        h("div",{className:"mag-angles"},
          h("strong",null,icon("rotate"),"Примерный план"),
          h("div",{role:"group","aria-label":"Ракурс модели"},
            [[-18,"Слева"],[0,"Прямо"],[18,"Справа"]].map(([a,label])=>
              h("button",{key:a,type:"button","aria-pressed":!touring && angle===a,onClick:()=>aim(a,480)},label)))),
        h("div",{className:"mag-orbit",tabIndex:0,role:"group","aria-label":"Повернуть модель перетаскиванием или стрелками влево и вправо",
          onKeyDown:e=>{
            if(!["ArrowLeft","ArrowRight","Home"].includes(e.key))return;
            e.preventDefault();
            aim(e.key==="Home"?overview[0]:angle+(e.key==="ArrowLeft"?-6:6),0);
          },
          onPointerDown:e=>{
            if(e.button!==0||!e.isPrimary)return;
            drag.current={id:e.pointerId,start:e.clientX,width:e.currentTarget.clientWidth,angle,moved:false};
          },
          onPointerMove:orbit,
          onPointerUp:e=>{
            if(drag.current?.id===e.pointerId)drag.current=drag.current.moved?{moved:true}:null;
          },
          onPointerCancel:()=>drag.current=null
        },scene),
        guide);
    }
    const view = h("div",{className:"mag-figure",onKeyDown:e=>{
      if(touring&&e.key==="Escape")close();
    }},
      h("div",{className:"mag-tools"},
        h("div",{role:"group","aria-label":"Вид планировки"},mode(false,"2D-план"),mode(true,"3D-вид")),
        h("div",{role:"group","aria-label":"Настроить вид"},
          model && tool("rotate","Показать с другой стороны",rotate),
          tool("zoomOut","Уменьшить план",()=>changeZoom(-.5),zoom<=1),
          tool("zoomIn","Увеличить план",()=>changeZoom(.5),zoom>=2.5))),
      h("div",{className:"mag-window",ref:viewport,"data-zoom":zoom>1,
        onPointerDown:e=>{
          drag.current=null;
          if (e.pointerType!=="mouse"||zoom===1||e.button!==0) return;
          const el=e.currentTarget;
          drag.current={x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop};
        },
        onPointerMove:e=>{
          const a=drag.current, el=e.currentTarget;
          if (!a||!e.buttons||e.pointerType!=="mouse") return;
          const dx=a.x-e.clientX,dy=a.y-e.clientY;
          if (Math.hypot(dx,dy)<5) return;
          el.setPointerCapture(e.pointerId);
          el.scrollLeft=a.left+dx;
          el.scrollTop=a.top+dy;
        },
        onPointerUp:()=>drag.current=null,onPointerCancel:()=>drag.current=null,
      },h("div",{className:"mag-scene",key:String(model),style:{width:(100*zoom)+"%"}},
        !model && h("img",{src:plan,alt:"",draggable:false}),
        scene)),
      guide,
      h("div",{className:"mag-caption"},h("span",null,model?"Примерный план":"Без масштаба"),
        h("a",{href:plan,download:"Магнум-1-примерный-план.svg"},icon("download"),"Скачать SVG")));
    const list=h("div",{className:"mag-info"},
      h("h3",null,"Свободная часть здания"),
      h("div",{className:"mag-rooms"},rooms.map(room=>h("button",{
        key:room.code,type:"button","aria-pressed":active===room,onClick:()=>choose(room)},
        h("span",null,room.code),h("strong",null,room.area+" м²"),active===room&&icon("check")))),
      h("div",{className:"mag-note","aria-live":"polite","aria-atomic":true},
        h("strong",null,active?.name ?? "Сосед — пункт выдачи Ozon"),
        h("p",null,active?.text ?? "Ozon работает справа. Выберите одну из двух зон слева от него, чтобы рассмотреть её на плане.")),
      h("small",null,"Площади ориентировочные. Границы аренды и возможность снять зону отдельно уточним при обращении."),
      h("div",{className:"mag-actions"},
        h("a",{className:"btn",href:"#project-magnum-1/contacts"},active?"Обсудить эту зону":"Обсудить аренду",icon("arrow")),
        active&&h("button",{type:"button",onClick:()=>choose(null)},"Сбросить выбор")));
    return h("section",{id:"project-magnum-1/plan",className:"wrap mag-section","aria-labelledby":"mag-title"},
      h("h2",{id:"mag-title"},"Примерный план"),
      h("div",{className:"mag-layout"},view,list));
  };
}

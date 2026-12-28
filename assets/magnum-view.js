// Sketch dimensions in drawing units. They are not construction measurements.
export const rooms = [
  { area: "80", name: "Помещение слева", code: "01", x: 0, width: 640, entrance: 451,
    text: "Первый вход слева на фасаде. Прямоугольный зал занимает левую часть здания." },
  { area: "30", name: "Помещение в центре", code: "02", x: 640, width: 376, entrance: 877,
    text: "Второй вход на фасаде. Зал расположен между большим помещением и пунктом Ozon." },
];
const glyphs = {
  zoomIn: "M5 12h14M12 5v14", zoomOut: "M5 12h14",
  rotate: "M5 16c-2-1-3-2.2-3-4 0-3 4.5-5.2 10-5.2s10 2.2 10 5.2-4.5 5.2-10 5.2H9m3-3-3 3 3 3",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  arrow: "M5 12h14m-6-6 6 6-6 6", check: "M4 12l5 5L20 6",
};

// Use a shared footprint for the plan, the orthographic cutaway and tap targets.
function camera(angle, model) {
  if (!model) return (x,y) => [80+x,132+y];
  const a = angle*Math.PI/180, s = Math.sin(a), c = Math.cos(a);
  const k = Math.min(1320/(1280*c+640*Math.abs(s)), 1);
  return (x,y,z=0) => [
    720 + k*(c*(x-640) - s*(y-320)),
    489 + k*(.65*(s*(x-640) + c*(y-320)) - .76*z),
  ];
}
const rectangle = (p,x,y,w,d,z=0) => [p(x,y,z),p(x+w,y,z),p(x+w,y+d,z),p(x,y+d,z)];
const points = corners => corners.map(([x,y]) => x.toFixed(1)+","+y.toFixed(1)).join(" ");

function drawCutaway(h,p,angle) {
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
  flat(-4,0,1288,660,"#a57b5422",-41);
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
  wall(0,0,1280,16,133);
  wall(0,12,16,176,98);
  wall(532,16,16,75,86);
  wall(683,16,16,75,86);
  wall(532,82,167,14,86);
  wall(0,180,1016,16,93);
  for (const x of [0,632,1008,1264]) {
    const start=x<1000?187:12;
    wall(x,start,16,640-start,61);
  }
  const edge = (x,w) => wall(x,624,w,16,32);
  edge(0,405);
  edge(497,334);
  edge(923,357);
  for(const {entrance:x} of rooms) {
    block(x-48,640,96,24,-23,0,"#856657","#513426","#4c3020");
    block(x-58,664,116,22,-30,-14,"#a38b78","#6a4834","#533427");
    for(const side of [-46,38]) block(x+side,624,8,16,0,88,"#9a5630","#773c1e","#58301b");
    block(x-46,624,92,16,87,95,"#ce7141","#893a13","#6a2f17");
    const tip = p(x,710,-27);
    line(p(x,780,-27),tip,"#904018",10);
    line(tip,p(x-23,745,-27),"#904018",10);
    line(tip,p(x+23,745,-27),"#904018",10);
  }
  const [wcX,wcY] = p(615,46,104);
  line([wcX,wcY],[wcX,wcY-102],"#6b4533",3);
  layers.push(h("circle",{cx:wcX,cy:wcY,r:7,fill:"#6b4533"}));
  title([wcX,wcY-132],"Санузел",47,"#4a382d");
  for (const room of rooms) {
    const [x,y] = p(room.x+room.width/2,408);
    layers.push(h("rect",{x:x-46,y:y-80,width:92,height:58,rx:29,fill:"#894011"}));
    title([x,y-52],room.code,40,"white");
    title([x,y+25],room.area+" м²",69,"#49220e");
  }
  const [x,y] = p(1148,338);
  title([x,y-30],"Ozon",53,"#234661");
  title([x,y+31],"30 м²",43,"#234661");
  return h("g",{"aria-hidden":true,pointerEvents:"none"},...layers);
}

export function createMagnum({React,asset}) {
  const {createElement:h, useState, useRef, useEffect} = React;
  const plan = asset("assets/magnum-plan.svg");
  const icon = name => h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",
    strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:glyphs[name]}));
  const tool = (name,label,onClick,disabled=false) =>
    h("button",{type:"button",title:label,"aria-label":label,onClick,disabled},icon(name));

  return function Magnum({selected,onSelect}) {
    const [model,setModel]=useState(false), [angle,setAngle]=useState(18), [zoom,setZoom]=useState(1);
    const viewport=useRef(null), frame=useRef(0), drag=useRef(null);
    const active=rooms.find(r=>r.area===selected?.area);
    const p=camera(angle,model);
    const choose = room => onSelect(room ? {area:room.area,name:room.name} : null);
    const rotate = () => {
      cancelAnimationFrame(frame.current);
      const target=angle>0?-18:18, start=performance.now();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion==="off") {
        setAngle(target);
        return;
      }
      const step = time => {
        const t = Math.max(0,Math.min(1,(time-start)/360));
        setAngle(angle+(target-angle)*(1-Math.cos(t*Math.PI))/2);
        if (t<1) frame.current=requestAnimationFrame(step);
      };
      frame.current=requestAnimationFrame(step);
    };
    useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
    const settledAngle=Math.abs(angle)===18?angle:null;
    useEffect(()=>{
      if (model && settledAngle===null) return;
      const el=viewport.current;
      const [x,y]=active?p(active.x+active.width/2,410):[720,480];
      el.scrollLeft = el.scrollWidth*x/1440 - el.clientWidth/2;
      el.scrollTop = el.scrollHeight*y/960 - el.clientHeight/2;
    },[zoom,model,active,settledAngle]);
    const mode = (is3D,label) => h("button",{type:"button","aria-pressed":model===is3D,
      onClick:()=>{if(is3D!==model){setModel(is3D);setZoom(1);}}},label);
    const hit = room => h("polygon",{key:room.code,
      className:"mag-hit",points:points(rectangle(p,room.x+12,200,room.width-24,426)),
      role:"button",tabIndex:0,"aria-pressed":active===room,
      "aria-label":room.name+", "+room.area+" м²",
      onKeyDown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(room);}},
      onClick:()=>choose(room),
    });
    const view = h("div",{className:"mag-figure"},
      h("div",{className:"mag-tools"},
        h("div",{role:"group","aria-label":"Вид планировки"},mode(false,"2D-план"),mode(true,"3D-вид")),
        h("div",{role:"group","aria-label":"Настроить вид"},
          model && tool("rotate","Показать с другой стороны",rotate),
          tool("zoomOut","Уменьшить план",()=>setZoom(zoom-.5),zoom<=1),
          tool("zoomIn","Увеличить план",()=>setZoom(zoom+.5),zoom>=2.5))),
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
        h("svg",{viewBox:"0 0 1440 960",role:"group","aria-label":"Планировка. Два входа с фасада. Справа пункт Ozon площадью 30 м². Санузел в задней части здания."},
          model && drawCutaway(h,p,angle),rooms.map(hit)))),
      h("div",{className:"mag-caption"},h("span",null,model?"Объёмный эскиз":"Эскиз без масштаба"),
        h("a",{href:plan,download:"Магнум-1-план.svg"},icon("download"),"План SVG")));
    const list=h("div",{className:"mag-info"},
      h("h3",null,"Выберите помещение"),
      h("div",{className:"mag-rooms"},rooms.map(room=>h("button",{
        key:room.code,type:"button","aria-pressed":active===room,onClick:()=>choose(room)},
        h("span",null,room.code),h("strong",null,room.area+" м²"),active===room&&icon("check")))),
      h("div",{className:"mag-note","aria-live":"polite","aria-atomic":true},
        h("strong",null,active?.name ?? "Два входа с фасада"),
        h("p",null,active?.text ?? "Слева расположен зал 80 м², в центре — 30 м². Справа на схеме отмечен пункт Ozon.")),
      h("small",null,"Площади указаны по эскизу. Точные размеры, доступность и условия аренды уточним при обращении."),
      h("div",{className:"mag-actions"},
        h("a",{className:"btn",href:"#project-magnum-1/contacts"},active?"Обсудить "+active.area+" м²":"Обсудить аренду",icon("arrow")),
        active&&h("button",{type:"button",onClick:()=>choose(null)},"Сбросить выбор")));
    return h("section",{id:"project-magnum-1/plan",className:"wrap mag-section","aria-labelledby":"mag-title"},
      h("h2",{id:"mag-title"},"Планировка"),
      h("div",{className:"mag-layout"},view,list));
  };
}

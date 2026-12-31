// The photo stage shares only the owner's public images with the gallery.
// Per-visitor proposal attachments stay on the visitor's device.
import {published,primaryViews,slideType,viewInfo} from './media.js';

export function createArrival({React,asset,icon,Look}){
  const {createElement:h,useState,useRef}=React;
  function Arrival(){
    const slides=published.globus;
    const [index,select]=useState(0);
    const [full,open]=useState(false);
    const drag=useRef(null);
    const photo=slides[index];
    const move=step=>select(i=>(i+step+slides.length)%slides.length);
    const key=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();
        move(e.key==='ArrowLeft'?-1:1);
      }
    };
    const handle=direction=>h("button",{type:"button","aria-label":direction>0?"Следующее фото":"Предыдущее фото",
      onClick:()=>move(direction)},icon(direction>0?"right":"left"));
    return h(React.Fragment,null,
      h("div",{className:"arrival-stage",role:"group","aria-label":"Фотографии на Заводской",onKeyDown:key},
        h("button",{type:"button",className:"arrival-open","aria-label":"Увеличить фото · "+photo[1],
          onPointerDown:()=>{drag.current=null},
          onClick:e=>{if(!drag.current?.moved||!e.detail)open(true);drag.current=null},
          onTouchStart:e=>{const p=e.touches[0];drag.current={x:p.clientX,y:p.clientY}},
          onTouchEnd:e=>{
            const d=drag.current;if(!d)return;
            const p=e.changedTouches[0],dx=p.clientX-d.x;
            if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(p.clientY-d.y)){
              d.moved=true;move(dx<0?1:-1);
              setTimeout(()=>{if(drag.current===d)drag.current=null},400);
            }
          }},
          h("img",{src:asset(photo[0]),alt:photo[1],fetchPriority:"high",draggable:false}),
          h("span",{className:"arrival-zoom"},icon("expand"))),
        h("div",{className:"arrival-caption"},
          h("div",{"aria-live":"polite","aria-atomic":true},h("strong",null,photo[1]),
            h("small",null,photo[0]==="zav-street.webp"?"Архив · ИИ-ретушь":photo[0].startsWith("zav-")?"Фото с ИИ-ретушью":"Фото объекта")),
          slides.length>1&&h("div",{className:"arrival-controls"},handle(-1),h("span",null,(index+1)+" / "+slides.length),handle(1)))),
      full&&h(Look,{slides,index,move,set:value=>value===null?open(false):select(value),label:"Фото",startShow:false}));
  }

  // The same full-screen viewer serves the hero and the detailed galleries.
  function Preview({id}){
    const [index,set]=useState(null);
    const slides=primaryViews(id);
    if(!slides.length)return null;
    const move=step=>set(i=>(i+step+slides.length)%slides.length);
    const {title,source}=viewInfo[id];
    const target=id==="globus"?"#photos":"#project-"+id+"/gallery";
    return h(React.Fragment,null,
      h("div",{className:"photo-rail","data-property":id,role:"group","aria-label":"Снимки объекта"},
        h("div",{className:"photo-frames"},
          slides.slice(0,3).map(([src,name],i)=>h("button",{type:"button",key:src,"aria-label":"Увеличить · "+name,
            "aria-haspopup":"dialog",onClick:()=>set(i)},
            h("img",{src:asset(src),alt:name,decoding:"async",draggable:false})))),
        h("a",{href:target,"aria-label":title+" · открыть галерею"},
          h("span",null,h("strong",null,title),h("small",null,source)),icon("right"))),
      index!==null&&h(Look,{slides,index,set,move,label:slideType(slides[index][0]),startShow:false}));
  }

  function Square(){
    const items=[
      ["parking","Парковка у входа","Перед торговым центром много парковочных мест. Покупателям удобно заехать по пути домой и донести покупки до машины."],
      ["bench","Площадка с лавочками","На благоустроенной площадке у входа можно отдохнуть, подождать близких или встретиться с друзьями перед квизом."],
      ["door","Магазины и кафе","За продуктами идут в «Монетку», на ужин и игры — в Globus Music Hall. Свободную витрину видно по пути от входа к супермаркету."]
    ];
    const paths={
      parking:"M5 21V3h9a5 5 0 0 1 0 10H5M10 8h4",
      bench:"M3 14h18v3H3zM5 14V5h14v9M5 9h14M6 17v3m12-3v3",
      door:"M4 21h16M6 21V3h12v18M10 21V7h8M13 14h.2"
    };
    return h("section",{className:"arrival-place","aria-labelledby":"arrival-heading"},
      h("h3",{id:"arrival-heading"},"Место встречи на Заводской"),
      h("div",null,items.map(([id,title,info])=>h("article",{key:id},
        h("span",null,h("svg",{width:23,height:23,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:paths[id]}))),
        h("h4",null,title),h("p",null,info)))));
  }
  return {Arrival,Square,Preview};
}

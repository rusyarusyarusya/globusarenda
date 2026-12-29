import { publicLink } from "./public-link.js";

// Only the building detail belongs in the URL. Camera movement is local.
const river = {corner:"Сравнить", construction:"Стройка", design:"Проект"};
const abk = {facade:"Фасад", evening:"Вечер", block:"Кабинеты"};
const legacy={cabinet:"single",corridor:"block",office:"joined"};
export const officeViews=["single","block","joined"];
const isOffice=id=>officeViews.includes(id);
const names = {
  corner:"Угловая витрина", construction:"Угловой проём", design:"Угловая витрина",
  facade:"Дневной вид",evening:"Вечерний вид",single:"Один кабинет",block:"Соседние кабинеты",joined:"Общий офис"
};
const notes = {
  corner:"Слева — эскиз по фото стройки, справа — проект. Сдвиньте разделитель.",
  construction:"По фотографии со стройки. Снимок показывает один из этапов работ.",
  design:"По проекту остекление продолжается вдоль боковой стены.",
  facade:"Фасад по фотографии. Поверните здание, чтобы рассмотреть вход справа под полосатым козырьком.",
  evening:"Пример вечернего освещения. Подсветка окон не указывает на доступность кабинетов.",
  single:"Примерный план одного кабинета. Этаж и расположение показаны условно.",
  block:"Примерный план трёх соседних кабинетов с перегородками. Этаж условный.",
  joined:"Примерный план объединённых кабинетов. Этаж условный. Возможность перепланировки уточним для вашего офиса."
};
const art = {
  plus:"M5 12h14M12 5v14", minus:"M5 12h14",
  reset:"M3 4v6h6m-6 0a9 9 0 1 1 2 8",
  full:"M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5",
  close:"M6 6l12 12m0-12L6 18", back:"M19 12H5m6-6-6 6 6 6",
  link:"M10 13a4.5 4.5 0 0 0 6.8.4l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.8 1.8M14 11a4.5 4.5 0 0 0-6.8-.4l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.8-1.8",
  spin:"M6 17c-2.5-1-4-2.6-4-4.3C2 9.4 6.5 7 12 7s10 2.4 10 5.7S17.5 18 12 18H9m3-3-3 3 3 3",
  pause:"M9 5v14M15 5v14",
  check:"m4 12 5 5L20 6"
};
const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
const idle={angle:0,scale:1,split:50};
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion==="off";

export function createDetails(React) {
  const {createElement:h, useRef, useState, useEffect, useLayoutEffect}=React;
  const icon=id=>h("svg",{width:19,height:19,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.9,strokeLinejoin:"round",strokeLinecap:"round","aria-hidden":true},h("path",{d:art[id]}));
  function tool(glyph,label,onClick,extra={}){
    return h("button",{type:"button",title:label,"aria-label":label,onClick,...extra},icon(glyph));
  }

  function useScene(project) {
    const isRiver=project==="naberezhnaya";
    const base="#project-"+project, options=isRiver?river:abk;
    const valid=name=>Object.hasOwn(options,name)||(!isRiver&&isOffice(name));
    const normalize=name=>!isRiver&&Object.hasOwn(legacy,name)?legacy[name]:name;
    const read=()=>{
      const route=normalize(location.hash.slice(base.length+1));
      return valid(route)?route:isRiver?null:"facade";
    };
    const [scene,set]=useState(read);
    const wrap=useRef(null);
    useEffect(()=>{
      let frame;
      function sync(){
        if(location.hash!==base&&!location.hash.startsWith(base+"/"))return;
        const name=normalize(location.hash.slice(base.length+1));
        // Following a link to the plan, gallery or contacts must not reset the viewer.
        if(name&&!valid(name))return;
        set(read());
        cancelAnimationFrame(frame);
        if(name)frame=requestAnimationFrame(()=>wrap.current?.scrollIntoView({block:"center",behavior:"instant"}));
      }
      sync();
      window.addEventListener("hashchange",sync);
      return ()=>{cancelAnimationFrame(frame);window.removeEventListener("hashchange",sync)};
    },[base]);
    function pick(value,writeURL=true) {
      set(value);
      if(!writeURL)return;
      const href=base+(value?"/"+value:"");
      history.replaceState(history.state,"",href);
    }
    return [scene,pick,wrap];
  }

  function Tabs({scene,choose}) {
    const isRiver=Object.hasOwn(river,scene);
    const ids=isRiver?["construction","corner","design"]:Object.keys(abk);
    const active=isOffice(scene)?"block":scene;
    return h("div",{className:"dv-tabs",role:"group","aria-label":isRiver?"Угловая витрина":"Виды АБК"},
      ...ids.map(id=>h("button",{key:id,type:"button","aria-pressed":active===id,onClick:()=>choose(id)},(isRiver?river:abk)[id])));
  }

  function Drawing({scene,isRiver,camera,change,stop}) {
    const canvas=useRef(null),finish=useRef(null),drag=useRef(null),painter=useRef(null);
    const [failed,fail]=useState(false);
    const [loading,wait]=useState(true);
    const split=scene==="corner";
    const state=useRef(null);
    const update=()=>{
      const el=canvas.current;
      if(!el||!painter.current)return;
      const ratio=Math.min(devicePixelRatio||1,2.5,3000/Math.max(1,el.clientWidth,el.clientHeight));
      const w=Math.round(el.clientWidth*ratio),h=Math.round(el.clientHeight*ratio);
      if(!w||!h)return;
      const {angle,scale,scene:id}=state.current;
      const draw=(layer,built)=>{
        const ctx=layer.getContext("2d");
        if(!ctx){fail(true);return}
        if(layer.width!==w)layer.width=w;
        if(layer.height!==h)layer.height=h;
        ctx.clearRect(0,0,w,h);
        ctx.save();
        ctx.translate(w*(1-scale)/2,h*(1-scale)/2);
        ctx.scale(scale,scale);
        painter.current(ctx,w,h,angle,isRiver?built:id);
        ctx.restore();
      };
      draw(el,id==="design");
      if(finish.current)draw(finish.current,true);
    };
    // Move the seam in CSS. The two projections only change when the camera or size does.
    useLayoutEffect(()=>{
      state.current={angle:camera.angle,scale:camera.scale,scene};
      update();
    },[scene,camera.angle,camera.scale]);
    useEffect(()=>{
      let disposed=false;
      const el=canvas.current,observer=new ResizeObserver(update);
      observer.observe(el);
      const source=isRiver?import("./river-corner.js"):import("./abk-building.js");
      source.then(m=>{
        if(disposed)return;
        painter.current=isRiver?m.drawCorner:m.drawBuilding;
        update();wait(false);
      }).catch(()=>{if(!disposed)fail(true)});
      return ()=>{disposed=true;observer.disconnect();painter.current=null};
    },[]);
    function keys(e){
      const {angle,scale}=camera;
      switch(e.key){
        case "ArrowLeft":change({angle:angle-.12});break;
        case "ArrowRight":change({angle:angle+.12});break;
        case "+":case "=":change({scale:scale+.18});break;
        case "-":change({scale:scale-.18});break;
        case "Home":change(idle);break;
        default:return;
      }
      e.preventDefault();
    }
    return h("div",{className:split?"dv-stage dv-compare":"dv-stage",style:split?{"--cut":camera.split+"%"}:undefined},
      h("canvas",{ref:canvas,tabIndex:0,role:"img",onKeyDown:keys,
        "aria-label":names[scene]+". Стрелки поворачивают модель. Плюс и минус меняют масштаб. Home возвращает исходный вид.",
        onPointerDown:e=>{
          if(!e.isPrimary||e.button!==0)return;
          stop();drag.current={x:e.clientX,angle:camera.angle,id:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove:e=>{
          const d=drag.current;
          if(d?.id===e.pointerId)change({angle:d.angle+(e.clientX-d.x)*2.6/e.currentTarget.clientWidth});
        },
        onLostPointerCapture:()=>{drag.current=null},onDoubleClick:()=>change(idle)}),
      split&&h("canvas",{ref:finish,className:"dv-finish","aria-hidden":true}),
      failed?h("p",{className:"dv-message"},"Модель не загрузилась. Попробуйте обновить страницу."):
        loading?h("span",{className:"dv-message",role:"status"},"Загружаем эскиз…"):
        split&&h("div",{className:"dv-split"},
          h("span",{"aria-hidden":true}),
          h("input",{type:"range",min:0,max:100,value:camera.split,
            "aria-label":"Граница между этапом строительства и проектом",
            "aria-valuetext":"Стройка "+camera.split+" %, проект "+(100-camera.split)+" %",
            onChange:e=>change({split:+e.target.value})})));
  }

  function Expanded({children,close,title}) {
    const ref=useRef(null);
    useLayoutEffect(()=>{
      const el=ref.current,body=document.documentElement,prev=body.style.overflow;
      el.showModal();
      el.querySelector(".dv-close").focus({preventScroll:true});
      body.style.overflow="hidden";
      return ()=>{el.close();body.style.overflow=prev};
    },[]);
    return h("dialog",{className:"dv-dialog",ref,"aria-label":title,onCancel:close,
      onClick:e=>{if(e.target===ref.current)close()}},children);
  }

  function Study({scene,choose,format="block"}) {
    const isRiver=Object.hasOwn(river,scene);
    const [camera,set]=useState(idle);
    const [open,expand]=useState(0); // Keep the occupied height while the panel moves into a dialog.
    const [turning,spin]=useState(false);
    const [copied,copy]=useState(false);
    const [still,quiet]=useState(reduced);
    const outer=useRef(null);
    const project=isRiver?"naberezhnaya":"abk";
    const stop=()=>spin(false);
    const change=part=>{
      stop();
      set(old=>{
        const next={...old,...part};
        next.scale=limit(next.scale,.8,1.9);
        next.angle=limit(next.angle,-1,1);
        return next;
      });
    };
    const wasOpen=useRef(false),returnTo=useRef(null);
    function enlarge(){
      stop();
      returnTo.current={top:window.scrollY,behavior:"instant"};
      expand(outer.current.getBoundingClientRect().height);
    }
    const close=()=>{stop();expand(0)};
    useLayoutEffect(()=>{
      if(open)window.scrollTo(returnTo.current);
      if(wasOpen.current&&!open){
        window.scrollTo(returnTo.current);
        const board=outer.current;
        const target=board.querySelector(".dv-full")||board.querySelector(".dv-tabs [aria-pressed=true]");
        target?.focus({preventScroll:true});
      }
      wasOpen.current=!!open;
    },[open]);
    useLayoutEffect(()=>{
      stop();copy(false);

    },[scene]);
    const share=async()=>{
      const url=publicLink(project)+"/"+scene;
      try{await navigator.clipboard.writeText(url);copy(true)}
      catch{window.prompt("Ссылка на этот вид",url)}
    };
    useEffect(()=>{
      if(!copied)return;
      const timer=setTimeout(()=>copy(false),2000);
      return ()=>clearTimeout(timer);
    },[copied]);
    useEffect(()=>{
      const motion=matchMedia("(prefers-reduced-motion: reduce)");
      const sync=()=>{quiet(reduced());if(reduced())stop()};
      const observer=new MutationObserver(sync);
      observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-motion"]});
      motion.addEventListener("change",sync);
      window.addEventListener("hashchange",close);
      return ()=>{observer.disconnect();motion.removeEventListener("change",sync);window.removeEventListener("hashchange",close)};
    },[]);
    useEffect(()=>{
      if(!turning)return;
      const t0=performance.now(),start=camera.angle;
      let frame;
      const animate=time=>{
        const t=limit((time-t0)/7000,0,1);
        const a=t<.25?start:.84*(t<.75?1:-1),b=t<.25?.84:t<.75?-.84:start;
        const p=t<.25?t*4:t<.75?(t-.25)*2:(t-.75)*4;
        set(old=>({...old,angle:a+(b-a)*(.5-.5*Math.cos(p*Math.PI))}));
        if(t<1)frame=requestAnimationFrame(animate);else stop();
      };
      frame=requestAnimationFrame(animate);
      const hide=()=>{if(document.hidden)stop()};
      const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()});
      observer.observe(outer.current);
      document.addEventListener("visibilitychange",hide);
      return ()=>{observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",hide)};
    },[turning]);

    function select(id){
      if(!id)close();
      choose(id);
      if(!id)requestAnimationFrame(()=>document.querySelector(".gl-corner")?.focus({preventScroll:true}));
    }
    const title=isRiver?"Угловая витрина":"АБК";
    const panel=()=>h("div",{ref:outer,className:"dv-board","data-project":project,"data-scene":scene},
      h("div",{className:"dv-top"},
        isRiver&&h("button",{type:"button",className:"dv-back",onClick:()=>select(null)},icon("back"),"Весь ТЦ"),
        h(Tabs,{scene,choose:id=>select(id==="block"?format:id)}),
        !!open&&tool("close","Закрыть",close,{className:"dv-close"})),
      h(React.Fragment,null,
        h("div",{className:"dv-title"},h("strong",null,names[scene]),
          h("span",null,isRiver?"3D · Фрагмент фасада":isOffice(scene)?"Примерный план":"АБК · 3D-эскиз")),
        h(Drawing,{isRiver,scene,camera,change,stop}),
        isOffice(scene)&&h("div",{className:"dv-config",role:"group","aria-label":"Кабинеты на фасаде"},
          ...officeViews.map((id,i)=>h("button",{type:"button",key:id,"aria-pressed":scene===id,onClick:()=>select(id)},
            ["Один","Рядом","Объединить"][i]))),
        h("div",{className:"dv-bar"},
          !still&&h("button",{type:"button",className:"dv-orbit","aria-pressed":turning,
            onClick:()=>spin(!turning)},icon(turning?"pause":"spin"),turning?"Стоп":"Облёт"),
          still&&h("span",{className:"dv-manual"},"Поворот вручную"),
          h("div",{className:"dv-actions"},
            tool(copied?"check":"link",copied?"Скопировано":"Скопировать ссылку на вид",share),
            tool("minus","Уменьшить",()=>change({scale:camera.scale-.18}),{disabled:camera.scale<=.8}),
            tool("plus","Увеличить",()=>change({scale:camera.scale+.18}),{disabled:camera.scale>=1.9}),
            tool("reset","Сбросить ракурс",()=>change(idle)),
            !open&&tool("full","Развернуть эскиз",enlarge,{className:"dv-full"}))),
        h("p",{className:"dv-note","aria-live":"polite"},copied?"Ссылка на вид скопирована":notes[scene]),
        isRiver&&h("a",{className:"dv-market",href:"#project-naberezhnaya/plan/market",onClick:e=>{
          close();
          if(location.hash===e.currentTarget.hash)requestAnimationFrame(()=>
            document.getElementById("project-naberezhnaya/plan")?.scrollIntoView({behavior:"instant"}));
        }},
          "Магазин на плане",icon("back"))));
    if(!open)return panel();
    return h(React.Fragment,null,
      h("div",{"aria-hidden":true,style:{height:open}}),
      h(Expanded,{title,close},panel()));
  }
  return {Study,useScene};
}

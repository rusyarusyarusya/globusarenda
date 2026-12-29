import {spaces,briefFile,briefLabel} from "./choices.js";
import {publicLink} from "./public-link.js";

// Persist public listing codes only for the lifetime of this tab.
const storageKey="globus.selectedSpaces";
function resolveSpaces(keys){
 return [...new Set(keys.split(","))].map(key=>spaces.find(r=>r.key===key)).filter(Boolean).slice(0,3);
}
function restore(){
 try{return resolveSpaces(sessionStorage.getItem(storageKey)||"")}catch{return []}
}
export function createChooser({React,asset,saveFile}){
 const {createElement:h,useRef,useEffect,useState}=React;
 const mark=(symbol="sliders")=>h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:{
   sliders:"M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
   link:"M10 13a5 5 0 0 0 7.55.55l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.55-.55l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
   next:"M5 12h14m-6-6 6 6-6 6",close:"m6 6 12 12M6 18 18 6",check:"m4 12 5 5 11-11",plus:"M5 12h14M12 5v14",download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"
 }[symbol]}));
 function Brief({id}){
   return h("a",{className:"choose-brief",href:asset(briefFile(id)),download:"Глобус-"+id+"-"+briefLabel(id)+".pdf"},
     mark("download"),briefLabel(id)+" · PDF");
 }
 function Chooser({contacts}){
  const [open,toggle]=useState(false),[picked,pick]=useState(restore),[mode,compare]=useState(false);
  const [kind,filter]=useState("Все"),[size,scale]=useState("all"),[state,set]=useState("");
  const ref=useRef(null),list=useRef(null);
  const [share,showShare]=useState("");
  const [saved,remember]=useState(false);
  useEffect(()=>{
   try{
    if(picked.length)sessionStorage.setItem(storageKey,picked.map(r=>r.key).join(","));
    else sessionStorage.removeItem(storageKey);
    remember(true);
   }catch{remember(false)}
  },[picked]);
  const link=publicLink("globus")+"#choose"+(mode&&picked.length?"/"+picked.map(r=>r.key).join(","):"");
  useEffect(()=>showShare(""),[link,open]);
  useEffect(()=>{
   const read=()=>{
     const parts=location.hash.match(/^#choose(?:\/([a-z0-9,-]{1,80}))?$/);
     if(!parts){toggle(false);return}
     const matches=resolveSpaces(parts[1]||"");
     if(matches.length)pick(matches);
     set("");filter("Все");scale("all");compare(!!matches.length);toggle(true);
   };
   read();
   window.addEventListener("hashchange",read);
   return ()=>window.removeEventListener("hashchange",read);
  },[]);
  const dismiss=()=>{
    toggle(false);
    if(/^#choose(?:\/|$)/.test(location.hash))history.replaceState(history.state,"",location.href.split("#")[0]);
  };
  const copy=async(message=false)=>{
   try{await navigator.clipboard.writeText(message?request:link);showShare(message?"text":"copied")}
   catch{showShare(message?"request":"manual")}
  };
  useEffect(()=>{
   if(!open)return;
   const last=document.documentElement.style.overflow;
   const dialog=ref.current;
   dialog.showModal();
   document.documentElement.style.overflow="hidden";
   return ()=>{dialog.close();document.documentElement.style.overflow=last};
  },[open]);
  useEffect(()=>{if(list.current)list.current.scrollTop=0},[mode,size,kind]);
  const replaceSelection=next=>{
    pick(next);
    if(/^#choose(?:\/|$)/.test(location.hash))
      history.replaceState(history.state,"","#choose"+(next.length?"/"+next.map(r=>r.key).join(","):""));
  };
  const toggleRoom=room=>{
    set("");
    if(picked.includes(room)){
      if(picked.length===1)compare(false);
      replaceSelection(picked.filter(x=>x!==room));
    }else if(picked.length<3)replaceSelection([...picked,room]);
  };
  const matches=spaces.filter(r=>{
   if(kind!=="Все"&&r.kind!==kind)return false;
   if(size==="all")return true;
   if(r.key==="tandoor")return false;
   if(!r.area||r.key==="islands")return size==="ask";
   const area=Number(r.area.replace(",","."));
   return size==="small"?area<=40:size==="medium"?area>40&&area<=100:area>100;
  });
  const make=async()=>{
   showShare("");set("busy");
   try{
    const file=await import("./compare-pdf.js").then(m=>m.comparison(picked,contacts,asset));
    saveFile(file,"Глобус-подборка.pdf");set("done");
   }catch{set("fail")}
  };
  const request="Здравствуйте! Хочу уточнить доступность и условия аренды.\n\n"+
    picked.map(r=>r.project.name+" · "+r.name+" · "+r.extent+"\n"+publicLink("globus")+r.href).join("\n\n")+"\n\nКогда можно обсудить варианты?";
  const count=picked.length;
  const card=r=>{
   const checked=picked.includes(r);
   return h("article",{key:r.href,"data-p":r.id,className:"pick-card","data-checked":checked},
    h("div",{className:"pick-head"},h("span",null,r.project.name),h("small",null,r.state)),
    h("h3",null,r.name),h("b",null,r.extent),h("p",null,r.desc),
    mode&&h("p",{className:"pick-question"},r.question),
    mode&&h(Brief,{id:r.id}),
    h("div",{className:"pick-controls"},
     h("a",{href:r.href,onClick:()=>{
       toggle(false);
       if(location.hash===r.href)window.dispatchEvent(new Event("hashchange"));
     }},r.id==="abk"?"Здание в 3D":r.key==="tandoor"?"Условия аренды":r.key==="service"?"Проживание":"На плане",mark("next")),
     h("button",{type:"button","aria-pressed":checked,disabled:!checked&&count>=3,onClick:()=>toggleRoom(r),
       "aria-label":(checked?"Убрать из подборки":"Добавить в подборку")+" · "+r.name+" · "+r.extent},
       mark(checked?(mode?"close":"check"):"plus"),mode?"Убрать":checked?"Выбрано":"В подборку")));
  };
  return h(React.Fragment,null,
   h("button",{type:"button",className:"pick-launch","aria-haspopup":"dialog",onClick:()=>{set("");compare(!!count);toggle(true)}},mark(),count?"Подборка · "+count:"Подобрать"),
   open&&h("dialog",{ref,className:"pick-modal","aria-labelledby":"pick-title",onCancel:dismiss,
    onClick:e=>{if(e.target===e.currentTarget)dismiss()}},
    h("div",{className:"pick-in"},
     h("div",{className:"pick-caption"},h("h2",{id:"pick-title"},mode?"Моя подборка":"Подбор для бизнеса"),
       mode&&h("button",{className:"pick-copy",type:"button","aria-label":"Скопировать ссылку на подборку",title:"Скопировать ссылку на подборку",onClick:()=>copy()},mark(share==="copied"?"check":"link"),h("span",null,share==="copied"?"Скопировано":"Ссылка")),
       h("button",{"aria-label":"Закрыть",onClick:dismiss},mark("close"))),
     mode&&share==="manual"&&h("div",{className:"pick-manual"},h("label",null,"Скопируйте ссылку на подборку",h("input",{readOnly:true,value:link,autoFocus:true,onFocus:e=>e.target.select(),onClick:e=>e.target.select()}))),
     !mode&&h("div",{className:"pick-filter"},
       h("div",{role:"group","aria-label":"Назначение"},["Все","Торговля","Кафе","Авто","Офисы"].map(t=>h("button",{key:t,"aria-pressed":kind===t,onClick:()=>filter(t)},t))),
       h("select",{"aria-label":"Площадь помещения",value:size,onChange:e=>scale(e.target.value)},
        [["all","Любая площадь"],["small","До 40 м²"],["medium","Свыше 40 до 100 м²"],["large","Свыше 100 м²"],["ask","Размер по запросу"]].map(([v,title])=>h("option",{key:v,value:v},title)))),
     mode&&share==="request"&&h("label",{className:"pick-request"},"Скопируйте запрос",h("textarea",{readOnly:true,autoFocus:true,rows:3,value:request,onFocus:e=>e.target.select(),onClick:e=>e.target.select()})),
     h("div",{ref:list,className:"pick-scroll",tabIndex:0,"aria-label":"Результаты подбора"},
      h("div",{className:"pick-grid"},(mode?picked:matches).map(card)),
      !mode&&!matches.length&&h("div",{className:"pick-none"},h("p",null,"Для этого сочетания нет вариантов с указанной площадью. Попробуйте снять фильтр."),
       h("button",{onClick:()=>scale("all")},"Любая площадь"))),
     h("div",{className:"pick-bar"},
      mode?h("button",{className:"pick-back",onClick:()=>compare(false)},"К списку"):
       h("span",{role:"status"},"Найдено "+matches.length+" · Выбрано "+count+" из 3"),
      mode?h("div",{className:"pick-links"},
       h("button",{className:"pick-text",type:"button",onClick:()=>copy(true)},share==="text"?"Скопировано":"Копировать запрос"),
       h("a",{href:"mailto:"+contacts.email+"?subject="+encodeURIComponent("Аренда в Надыме · Подборка")+"&body="+encodeURIComponent(request)},"На почту"),
       h("button",{className:"pick-go",disabled:state==="busy",onClick:make},state==="busy"?"Готовим…":"Скачать PDF",mark("download"))):
       h("button",{className:"pick-go",disabled:!count,onClick:()=>{compare(true);set("")}},count<=1?"Подборка":"Сравнить",mark("next")),
      mode&&h("small",{role:"status"},share==="text"?"Текст с выбранными помещениями готов для вставки в сообщение.":share==="copied"&&state===""?"Ссылка скопирована. В ней только выбранные помещения.":state==="fail"?"Не удалось создать PDF. Повторите попытку.":state==="done"?"PDF готов.":saved?"Подборка сохранена в этой вкладке. Условия и доступность уточним при обращении.":"Скопируйте ссылку, чтобы сохранить подборку.")))));
 }
 return {Chooser,Brief};
}

import {spaces,briefFile,briefLabel} from "./choices.js";
import {publicLink} from "./public-link.js";

export function createChooser({React,asset,saveFile}){
 const {createElement:h,useRef,useEffect,useState}=React;
 const mark=(symbol="sliders")=>h("svg",{width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:{
   sliders:"M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
   next:"M5 12h14m-6-6 6 6-6 6",close:"m6 6 12 12M6 18 18 6",check:"m4 12 5 5 11-11",plus:"M5 12h14M12 5v14",download:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"
 }[symbol]}));
 function Brief({id}){
   return h("a",{className:"choose-brief",href:asset(briefFile(id)),download:"Глобус-"+id+"-"+briefLabel(id)+".pdf"},
     mark("download"),briefLabel(id)+" · PDF");
 }
 function Chooser({contacts}){
  const [open,toggle]=useState(false),[picked,pick]=useState([]),[mode,compare]=useState(false);
  const [kind,filter]=useState("Все"),[size,scale]=useState("all"),[state,set]=useState("");
  const ref=useRef(null),list=useRef(null);
  useEffect(()=>{
   if(!open)return;
   const last=document.documentElement.style.overflow;
   const dialog=ref.current;
   dialog.showModal();
   document.documentElement.style.overflow="hidden";
   const close=()=>toggle(false);
   window.addEventListener("hashchange",close);
   return ()=>{dialog.close();document.documentElement.style.overflow=last;window.removeEventListener("hashchange",close)};
  },[open]);
  useEffect(()=>{if(list.current)list.current.scrollTop=0},[mode,size,kind]);
  const toggleRoom=room=>{
    set("");
    if(picked.includes(room)){
      if(picked.length===1)compare(false);
      pick(picked.filter(x=>x!==room));
    }else if(picked.length<3)pick([...picked,room]);
  };
  const matches=spaces.filter(r=>{
   if(kind!=="Все"&&r.kind!==kind)return false;
   if(size==="all")return true;
   if(!r.area||r.key==="islands")return size==="ask";
   const area=Number(r.area.replace(",","."));
   return size==="small"?area<=40:size==="medium"?area>40&&area<=100:area>100;
  });
  const make=async()=>{
   set("busy");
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
     }},r.id==="abk"?"Концепция":r.key==="garage"?"Схема 3D":r.key==="service"?"К видео":"На плане",mark("next")),
     h("button",{type:"button","aria-pressed":checked,disabled:!checked&&count>=3,onClick:()=>toggleRoom(r),
       "aria-label":(checked?"Убрать из подборки":"Добавить в подборку")+" · "+r.name+" · "+r.extent},
       mark(checked?(mode?"close":"check"):"plus"),mode?"Убрать":checked?"Выбрано":"В подборку")));
  };
  return h(React.Fragment,null,
   h("button",{type:"button",className:"pick-launch","aria-haspopup":"dialog",onClick:()=>{set("");compare(false);toggle(true)}},mark(),count?"Подборка · "+count:"Подобрать"),
   open&&h("dialog",{ref,className:"pick-modal","aria-labelledby":"pick-title",onCancel:()=>toggle(false),
    onClick:e=>{if(e.target===e.currentTarget)toggle(false)}},
    h("div",{className:"pick-in"},
     h("div",{className:"pick-caption"},h("h2",{id:"pick-title"},mode?"Моя подборка":"Подбор помещений"),
       h("button",{"aria-label":"Закрыть",onClick:()=>toggle(false)},mark("close"))),
     !mode&&h("div",{className:"pick-filter"},
       h("div",{role:"group","aria-label":"Назначение"},["Все","Торговля","Кафе","Авто","АБК"].map(t=>h("button",{key:t,"aria-pressed":kind===t,onClick:()=>filter(t)},t))),
       h("select",{"aria-label":"Площадь помещения",value:size,onChange:e=>scale(e.target.value)},
        [["all","Любая площадь"],["small","До 40 м²"],["medium","Свыше 40 до 100 м²"],["large","Свыше 100 м²"],["ask","Размер по запросу"]].map(([v,title])=>h("option",{key:v,value:v},title)))),
     h("div",{ref:list,className:"pick-scroll",tabIndex:0,"aria-label":"Результаты подбора"},
      h("div",{className:"pick-grid"},(mode?picked:matches).map(card)),
      !mode&&!matches.length&&h("div",{className:"pick-none"},h("p",null,"Для этого сочетания нет вариантов с указанной площадью. Попробуйте снять фильтр."),
       h("button",{onClick:()=>scale("all")},"Любая площадь"))),
     h("div",{className:"pick-bar"},
      mode?h("button",{className:"pick-back",onClick:()=>compare(false)},"К списку"):
       h("span",{role:"status"},"Найдено "+matches.length+" · Выбрано "+count+" из 3"),
      mode?h("div",{className:"pick-links"},h("a",{href:"mailto:"+contacts.email+"?subject="+encodeURIComponent("Аренда в Надыме · Подборка")+"&body="+encodeURIComponent(request)},"Обсудить"),
       h("button",{className:"pick-go",disabled:state==="busy",onClick:make},state==="busy"?"Готовим…":"Скачать PDF",mark("download"))):
       h("button",{className:"pick-go",disabled:!count,onClick:()=>{compare(true);set("")}},count<=1?"Подборка":"Сравнить",mark("next")),
      mode&&h("small",{role:"status"},state==="fail"?"Не удалось создать PDF. Повторите попытку.":state==="done"?"PDF готов.":"Условия и доступность уточним при обращении. Выбор хранится до обновления страницы.")))));
 }
 return {Chooser,Brief};
}

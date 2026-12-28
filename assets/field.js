import {calendar} from "./hall-calendar.js";
const menu="https://rusyarusyarusya.github.io/menu-globus-music-hall/";
const format=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
const day=d=>format.format(new Date(d));
const monthTitle=d=>new Intl.DateTimeFormat("ru-RU",{month:"long",timeZone:"UTC"}).format(new Date(d+"-01"));
// Distances from node 2170704975, approximate local east and north offsets.
// © OpenStreetMap contributors, ODbL 1.0. Source Civic-Perks/civic-perks-osm-ru, 841ffefe.
const origin=[65.53101,72.54308];
const places=[
 ["Школа искусств № 1","Остановка",65.52835,72.54215,"node/2171012144"],
 ["Северный Гостиный Двор","Остановка",65.53023,72.53635,"node/4100568591"],
 ["Центр детского творчества","Ориентир",65.53000,72.54042,"way/206610787"],
 ["Керамика","Ориентир",65.53168,72.54113,"node/9494374118"]
].map(([name,kind,lat,lon,id])=>{
 const dx=(lon-origin[1])*111320*Math.cos(origin[0]*Math.PI/180),dy=(origin[0]-lat)*111320;
 return {name,kind,lat,lon,id,dx,dy,m:Math.round(Math.hypot(dx,dy)/10)*10};
});

export function createField({React,asset,icon}){
 const {createElement:h,useState,useRef,useEffect}=React;
 const external=(link,title,cn="")=>h("a",{href:link,target:"_blank",rel:"noreferrer",className:cn},title,icon("send"));
 const download=(file,title)=>h("a",{href:asset(file),download:file,className:"field-download"},icon("download"),title);
 function Vicinity({address}){
  const [index,select]=useState(0);
  const spot=places[index],cx=238,cy=89,k=.6;
  const start=spot.lat+","+spot.lon;
  const osm="https://www.openstreetmap.org/";
  return h("details",{className:"field-more field-local"},
   h("summary",null,h("span",null,"Остановки и ориентиры рядом"),icon("plus")),
   h("div",{className:"field-grid"},
    h("div",null,
     h("svg",{viewBox:"0 0 330 300",className:"field-map","aria-label":"Ориентиры относительно торгового центра. Север сверху.",role:"img"},
      h("rect",{width:330,height:300,fill:"#f6f7f4"}),
      [180,90].map(r=>h("circle",{cx,cy,r,key:r,fill:"#e6efdf",fillOpacity:.5,stroke:"#9db492",strokeDasharray:"3 4"})),
      ...[90,180].map(r=>h("text",{key:r,x:cx+14,y:cy+r+3,fontSize:11,fill:"#486644"},r/k+" м")),
      h("path",{d:"M25 45V20m-6 8 6-9 6 9",strokeWidth:2,stroke:"#525746",fill:"none"}),
      h("text",{x:20,y:61,fontSize:13,fill:"#45473b"},"С"),
      h("line",{x1:cx,y1:cy,x2:cx+k*spot.dx,y2:cy+k*spot.dy,stroke:"#12624e",strokeWidth:2,strokeDasharray:"5 4"}),
      h("circle",{cx,cy,r:10,fill:"#ffcb2f",stroke:"#1a2017",strokeWidth:4}),
      h("text",{x:cx-27,y:cy-18,fontWeight:850,fontSize:15,fill:"#191d17"},"Глобус"),
      places.map((p,i)=>h("g",{key:p.id,transform:"translate("+(cx+p.dx*k)+" "+(cy+p.dy*k)+")",onClick:()=>select(i),cursor:"pointer"},
       h("circle",{r:i===index?19:16,stroke:i===index?"#145b4a":"#cfdbcc",strokeWidth:2,fill:i===index?"#145b4a":"white"}),
       h("text",{y:5,textAnchor:"middle",fontSize:15,fontWeight:850,fill:i===index?"white":"#174837"},i+1)))),
     h("small",null,"Схема без улиц. Расстояния округлены по прямой от отметки ТЦ. ",h("a",{href:osm+"copyright",target:"_blank",rel:"noreferrer"},"© OpenStreetMap contributors"))),
    h("div",{className:"field-spots"},
     h("p",null,"Выберите точку, от которой пойдёте к ТЦ."),
     places.map((p,i)=>h("button",{key:p.id,type:"button","aria-pressed":i===index,onClick:()=>select(i)},
      h("b",null,i+1),h("span",null,h("small",null,p.kind),p.name),h("strong",null,"≈ "+p.m+" м"))),
     h("div",{className:"field-ctas"},
       external("https://yandex.ru/maps/?rtext="+start+"~"+encodeURIComponent(address)+"&rtt=pd","Пешком к ТЦ","field-solid"),
       external(osm+spot.id,"Точка на карте")))));
 }
 // Manual count only. No microphone, camera, storage, or background recording.
 function Counter(){
  const [where,point]=useState("У витрины"),[duration,minutes]=useState(10);
  const [running,run]=useState(false),[amount,set]=useState(0),[elapsed,show]=useState(0);
  const [results,log]=useState([]), [began,stamp]=useState("");
  const clock=useRef(null);
  const done=elapsed>=duration*60;
  useEffect(()=>{
   if(!running)return;
   const base=elapsed;
   const tick=()=>{
    const n=Math.min(duration*60,base+Math.floor((performance.now()-clock.current)/1000));
    show(n);
    if(n===duration*60)run(false);
   };
   const pause=()=>{if(document.hidden){tick();run(false)}};
   const timer=setInterval(tick,250);
   document.addEventListener("visibilitychange",pause);
   return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",pause)};
  },[running,duration]);
  function reset(){run(false);stamp("");show(0);set(0)}
  function toggle(){
   if(!began)stamp(new Date().toLocaleString("ru-RU",{timeZone:"Asia/Yekaterinburg",day:"numeric",month:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit"}));
   clock.current=performance.now();
   run(!running);
  }
  function save(){
   const csv=["Начало по Надыму;Где;Секунды;Проходы",...results.map(r=>r.join(";"))].join("\r\n");
   const link=document.createElement("a");
   const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
   link.href=url;link.download="Глобус-наблюдения.csv";link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  const fmt=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
  return h("details",{className:"field-more field-count",onToggle:e=>{if(!e.currentTarget.open)run(false)}},
   h("summary",null,h("span",null,"Посчитать проходы на просмотре"),icon("plus")),
   h("div",{className:"field-count-in"},
    h("div",null,h("h3",null,"Сколько раз проходят мимо?"),
     h("p",null,"Выберите точку и отмечайте каждое прохождение в обе стороны. Повторите замер в другое время за тот же интервал."),
     h("p",null,"Счётчик ставится на паузу при сворачивании. Сохраните результаты до ухода со страницы. Камера и геолокация не нужны."),
     download("Globus-viewing.xlsx","Сравнить расходы и замеры · Excel")),
    h("div",{className:"field-timer"},
      h("div",null,
       h("select",{"aria-label":"Точка наблюдения",disabled:!!began,value:where,onChange:e=>point(e.target.value)},["У витрины","У кафе","У входа","У супермаркета"].map(t=>h("option",{key:t},t))),
       h("select",{"aria-label":"Длительность",disabled:!!began,value:duration,onChange:e=>minutes(+e.target.value)},[5,10,15,30].map(v=>h("option",{key:v,value:v},v+" мин")))),
      h("div",null,h("strong",{role:"timer"},fmt(duration*60-elapsed)),h("span",{role:"status"},done?"Замер окончен":running?"Идёт замер":began?"Пауза":"До старта")),
      h("div",null,h("button",{type:"button",disabled:!amount,onClick:()=>set(n=>Math.max(0,n-1)),"aria-label":"Отменить один проход"},"−"),
       h("b",{"aria-live":"polite"},amount),
       h("button",{type:"button",disabled:!running,onClick:()=>set(n=>n+1),className:"field-plus"},"+1 проход")),
      h("div",null,!done&&h("button",{type:"button",onClick:toggle},running?"Пауза":began?"Продолжить":"Начать"),
       began&&!running&&h("button",{type:"button",disabled:!elapsed,onClick:()=>{log(a=>[...a,[began,where,elapsed,amount]]);reset()}},"Записать"),
       began&&!running&&h("button",{type:"button",onClick:reset},"Сброс")))),
   results.length>0&&h("div",{className:"field-results"},
    results.map(([t,w,s,a],i)=>h("p",{key:i},t+" · "+w+" · "+fmt(s)+" · Проходов "+a)),
    h("button",{type:"button",onClick:save},icon("download"),"Скачать замеры · CSV")));
 }
 function EventPanel({property,requestVisit}){
  const months=[...new Set(calendar.map(e=>e[1].slice(0,7)))];
  const [month,choose]=useState("2026-12");
  const rows=calendar.filter(e=>e[1].startsWith(month));
  const quizzes=rows.filter(x=>x[4]).length;
  const parties=rows.filter(x=>x[3]==="Корпоративы").length;
  const noun=(n,one,few,many)=>({one,few,many})[new Intl.PluralRules("ru").select(n)]||many;
  const [selected,set]=useState("einstein-20261217");
  const event=rows.find(e=>e[0]===selected)||rows[0];
  const first=(new Date(month+"-01").getUTCDay()+6)%7;
  const days=new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate();
  const msg="Globus Music Hall";
  return h("section",{className:"field-events",id:"events","aria-labelledby":"audience-title"},
   h("div",{className:"field-calendar"},
    h("div",{className:"field-intro"},
     h("span",null,msg+"   /   Заводская, 1/5"),
     h("h2",{id:"audience-title"},"Днём за покупками, вечером на игру"),
     h("p",null,"Кафе встречает гостей напротив главного входа. Справа по коридору покупатели идут к «Монетке» мимо свободной витрины."),
     h("div",{className:"field-stats"},h("div",null,h("b",null,rows.length),noun(rows.length,"дата","даты","дат")+" в афише"),h("div",null,h("b",null,quizzes),noun(quizzes,"квиз","квиза","квизов")),h("div",null,h("b",null,parties),noun(parties,"корпоратив","корпоратива","корпоративов"))),
     h("small",null,"По афише за выбранный месяц. Это анонсы кафе. Поток у витрины лучше оценить на месте."),
     h("div",{className:"field-ctas"},h("button",{className:"field-solid",type:"button",onClick:requestVisit},"Просмотр перед игрой",icon("send")),external(menu+"#afisha","Актуальная афиша")),
     download("Globus-events.pdf","Календарь для просмотра · PDF")),
    h("div",{className:"field-ticket"},
     h("div",{className:"field-ticket-label"},"Архив анонсов",h("span",null,"2026 / 2027")),
     h("div",{className:"field-months",role:"group","aria-label":"Месяц афиши"},months.map(m=>h("button",{type:"button",key:m,"aria-pressed":month===m,onClick:()=>{choose(m);set("")}},monthTitle(m)))),
     h("div",{className:"field-dates"},["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(s=>h("small",{key:s},s)),
      ...Array.from({length:first},(_,i)=>h("span",{"aria-hidden":true,key:"s"+i})),
      ...Array.from({length:days},(_,i)=>{
       const row=rows.find(e=>+e[1].slice(-2)===i+1);
       return row?h("button",{type:"button",key:i,onClick:()=>set(row[0]),"aria-pressed":row===event,"aria-label":day(row[1])+" · "+row[2]},i+1):h("span",{key:i},i+1)
      })),
     h("a",{className:"field-event",href:menu+"#event="+event[0],target:"_blank",rel:"noreferrer","aria-live":"polite"},
       h("div",null,h("small",null,day(event[1])+" · "+event[3]),h("strong",null,event[2])),icon("send")))),
   h(Counter));
 }
 return {Vicinity,EventPanel};
}

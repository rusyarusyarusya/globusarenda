import {createArrival} from "./arrival.js";
import {createKits, collectKit, forms, kitFile} from "./kits.js";
import {createDetails} from "./detail-view.js";
import {createFit} from "./room-fit.js";
import {createField} from "./field.js";
import {createLook} from "./look.js";
import { createStories } from "./object-stories.js";
import { projects } from "./projects.js";
import { publicLink } from "./public-link.js";
import { createAttachments } from "./proposal-photos.js";
import { photos, published, retouched, studies, slideType, illustrations, yandexPhotos, yandexWidget } from "./media.js";

import {zones,briefFile} from "./choices.js";

const cameras = [["front", "Фасад"], ["side", "Сбоку"], ["rear", "Разгрузка"], ["night", "Вечер"]];
const symbols = {
  share:"M18 2a3 3 0 1 0 .01 6A3 3 0 0 0 18 2ZM5 9a3 3 0 1 0 .01 6A3 3 0 0 0 5 9Zm13 7a3 3 0 1 0 .01 6A3 3 0 0 0 18 16ZM8 10.5l7.2-4M8 13.5l7.2 4",
  copy:"M9 9h12v12H9ZM5 15H3V3h12v2",
  expand: "M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  close: "m6 6 12 12M6 18 18 6",
  plus: "M5 12h14M12 5v14", minus: "M5 12h14",
  reset: "M3 4v6h6m-6 0a9 9 0 1 1 2 8",
  left: "m15 5-7 7 7 7",right: "m9 5 7 7-7 7",
  send: "M5 19 19 5M6 5h13v13",
  camera: "M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  grid:"M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  rotate:"M5 17c-2-1-3-2.6-3-4.5C2 9.5 6 7 12 7s10 2.5 10 5.5S18 18 12 18h-2m3-3-3 3 3 3",
};
const base = "#project-naberezhnaya";
// A repeated jump to the current hash does not fire hashchange.
function revisitStudy(event) {
  if(location.hash!==event.currentTarget.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  document.querySelector(".dv-abk, .gl-building")?.scrollIntoView({block:"center",behavior:"instant"});
}
const zoneTitle = zone => zone.name + " · " + zone.area + " м²";

export function createShowcase({React, asset, Inquiry, Cards, saveFile, vcard}) {
  const {Study,useScene}=createDetails(React);
  const {Attachments,Worksheet}=createAttachments({React,asset});
  const {createElement: h, useState, useRef, useEffect, Fragment} = React;
  const icon = name => h("svg", {width:20,height:20,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true}, h("path",{d:symbols[name]}));
  const button = (glyph, label, onClick, extra = {}) => h("button", {type:"button", title:label, "aria-label":label, onClick,...extra},icon(glyph));
  const external = (href, text, className) => h("a", {href, className, target:"_blank", rel:"noreferrer"},text,icon("send"));

  function Modal({children, dismiss, title, keys, compact}) {
    const ref = useRef(null);
    React.useLayoutEffect(() => {
      const dialog = ref.current;
      const trigger = document.activeElement;
      const oldOverflow = document.documentElement.style.overflow;
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
      return () => {
        dialog.close();
        document.documentElement.style.overflow = oldOverflow;
        if(trigger?.isConnected) trigger.focus({preventScroll:true});
      };
    }, []);
    return h("dialog",{className:compact?"gl-modal gl-compact":"gl-modal",ref,"aria-label":title,onCancel:dismiss,onKeyDown:keys,
      onClick:e=>{ if(e.target===e.currentTarget) dismiss(); }},
      h("div",{className:"gl-modal-inner"},
        h("div",{className:"gl-modal-title"}, h("strong",null,title),button("close","Закрыть",dismiss)),
        children));
  }

  function SharePanel({id, zone, contacts, dismiss}) {
    const [card,setCard]=useState(null);
    const [status,feedback]=useState("");
    const input=useRef(null);
    const url=publicLink(id,zone);
    const title=projects.find(item=>item.id===id).name+
      (zone ? " · "+zoneTitle(zone) : "");
    useEffect(()=>{
      let cancelled=false, src;
      import("./share-card.js").then(m=>m.renderCard({id, zone, contacts, asset}))
        .then(blob=>{
          if(cancelled) return;
          src=URL.createObjectURL(blob);
          setCard({blob,src});
        }).catch(()=>{ if(!cancelled) setCard(false); });
      return ()=>{cancelled=true; if(src) URL.revokeObjectURL(src);};
    },[id,zone,contacts]);
    const selectLink=()=>{
      input.current?.focus();
      input.current?.select();
      feedback("Ссылка выделена. Скопируйте её вручную.");
    };
    const copy=async()=>{
      try {
        await navigator.clipboard.writeText(url);
        feedback("Ссылка скопирована");
      } catch {selectLink();}
    };
    const share=async()=>{
      try { await navigator.share({title, text:title, url}); }
      catch (error) { if(error.name!=="AbortError") selectLink(); }
    };
    return h(Modal,{title:zone ? "Поделиться зоной" : "Поделиться объектом",dismiss,compact:true},
      h("div",{className:"gl-send-card","data-project":id},
        card ? h("img",{src:card.src,alt:"Карточка объекта с контактами по аренде и QR-кодом"}) :
          h("div",{role:"status"},card===false ? "Карточку создать не удалось. Можно отправить ссылку." : "Готовим карточку…"),
        h("div",null,h("h3",null,title.replace(" м²","\u00a0м²")),
          h("p",null,zone?"Ссылка и QR-код откроют выбранную зону на примерном плане.":"Ссылка и QR-код откроют страницу объекта с материалами по аренде."),
          h("input",{type:"text",readOnly:true,value:url,ref:input,"aria-label":"Прямая ссылка",onFocus:e=>e.target.select()}),
          h("button",{className:"btn primary",onClick:copy},"Скопировать ссылку",icon("copy")),
          h("button",{className:"btn secondary",disabled:!card,onClick:()=>saveFile(card.blob,title.replaceAll(" · ","-")+".png")},"Скачать карточку PNG",icon("download")),
          !!navigator.share && h("button",{className:"btn secondary",onClick:share},"Отправить ссылку",icon("share")),
          h("a",{className:"gl-inline",href:asset("Globus-catalog.pdf"),download:"Глобус-каталог.pdf"},"Каталог объектов · PDF",icon("download")),
          h("small",{role:"status"},status))));
  }

  function ShareButton({id, zone, contacts}) {
    const [open,show]=useState(false);
    return h(Fragment,null,
      h("button",{type:"button",className:"gl-send","aria-haspopup":"dialog",onClick:()=>show(true)},
        icon("share"),zone?"Карточка с QR-кодом":"Поделиться объектом"),
      open && h(SharePanel,{id,zone,contacts,dismiss:()=>show(false)}));
  }

  const Fit=createFit({React});
  const {Vicinity,EventPanel}=createField({React,asset,icon});
  function Sources({property}) {
    const [reviews,display]=useState(false);
    const reviewPage = "https://yandex.ru/maps/org/globus/90152552865/reviews/";
    const [open,toggle]=useState(false);
    const search="https://2gis.ru/search/"+encodeURIComponent("Надым, ул. Заводская, 1/5");
    const source=(href,title,label)=>h("a",{href,target:href.startsWith("#")?undefined:"_blank",rel:"noreferrer"},
      h("span",null,h("strong",null,title),h("small",null,label)),icon("send"));
    return h("div",{className:"gl-sources"},
      h("div",{className:"gl-source-head"},
        h("h3",null,icon("camera"),"Как добраться и что говорят гости"),
        h("button",{className:"gl-inline","aria-expanded":open,"aria-controls":"gl-yandex-map",onClick:()=>toggle(!open)},icon("pin"),open?"Закрыть карту":"Карта на сайте")),
      h("div",{className:"gl-source-cards"},
        source(yandexPhotos,"Фото на Яндекс Картах","Фасад, вход и интерьер кафе"),
        source(reviewPage,"Отзывы в Яндекс Картах","О кафе Globus Music Hall"),
        source("#events","Афиша кафе","Квизы, музыка и встречи"),
        source(search,"Адрес в 2ГИС","Поиск по Заводской, 1/5")),
      h("div",{className:"field-reviews",id:"reviews"},
        h("div",null,h("h3",null,"Что пишут гости кафе"),h("p",null,"Отзывы относятся к Globus Music Hall. Виджет Яндекса загрузится только по нажатию.")),
        h("button",{type:"button",className:"field-solid","aria-expanded":reviews,"aria-controls":"hall-feedback",onClick:()=>display(!reviews)},reviews?"Скрыть отзывы":"Показать отзывы",icon(reviews?"minus":"plus"))),
      h("div",{id:"hall-feedback",hidden:!reviews},reviews&&h("div",{className:"field-widget"},
        h("iframe",{title:"Отзывы о кафе «Глобус» на Яндекс Картах",src:"https://yandex.ru/maps-reviews-widget/90152552865?comments",referrerPolicy:"no-referrer",height:520,width:"100%"}),
        h("div",null,h("strong",null,"Globus Music Hall"),h("p",null,"Надым, Заводская, 1/5"),external(reviewPage,"Все отзывы в Яндексе","gl-inline"),external(property.vk,"Сообщество кафе","gl-inline"),h("small",null,"Если виджет не открылся, перейдите в карточку кафе.")))),
      h(Vicinity,{address:property.address}),
      h("div",{id:"gl-yandex-map",hidden:!open},open&&h("div",{className:"gl-map"},
        h("iframe",{title:"Глобус на Заводской · Яндекс Карты",src:yandexWidget,referrerPolicy:"no-referrer",allowFullScreen:true}),
        external(property.mapUrl,"Открыть карточку в Яндекс Картах"))));
  }

  const Look=createLook({React,asset,button,Modal});
  const {Arrival,Square,Preview}=createArrival({React,asset,icon,Look});
  function Gallery({id, property, contacts=property}) {
    const isMain = id === "globus";
    const real = published[id] ?? [];
    const restored = retouched[id] ?? [];
    const renders = illustrations[id] ?? [];
    const tabs = [
      ...(real.length ? [["photos","Фотографии",real]] : []),
      ...(restored.length ? [["retouched","По фото",restored]] : []),
      ...(studies[id]?.length ? [["study",id==="autoservice"?"По фото и видео":"По фото",studies[id]]] : []),
      ...(renders.length ? [["renders",isMain?"Эскизы и 3D":id==="magnum-1"?"План в 3D":"Визуализации",renders]] : []),
    ];
    const [tab, choose] = useState(0);
    const [current, set] = useState(null);
    const [all, expand] = useState(false);
    const [startShow,autoplay]=useState(false);
    if (!tabs.length) return null;
    const [mode, , slides] = tabs[tab];
    const limit = isMain && mode==="renders" ? 6 : 5;
    const shown = all ? slides : slides.slice(0,limit);
    const move = step => set(index => (index + slides.length + step) % slides.length);
    const img = slide => h("img",{src:asset(slide[0]),loading:"lazy",alt:slide[1],decoding:"async", draggable:false});
    const label = mode==="renders"&&slides[current]?.[0]!=="zav-delivery.webp" ? "Визуализация" : slideType(slides[current]?.[0]);
    const active = slides[current];
    return h("section",{className:"wrap gl-gallery","data-project":id,id:isMain?"photos":"project-"+id+"/gallery","aria-label":"Галерея объекта"},
      h("div",{className:"gl-heading"},
        h("h2",null,isMain ? "Глобус на Заводской" : id==="autoservice"?"Автосервис и стоянка":id==="abk"?"Бизнес-центр АБК":id==="magnum-1"?"Фасад и входы":property.name),
        (isMain||id==="naberezhnaya") && h(ShareButton,{id,contacts}),
        id==="abk"&&h("a",{className:"gl-inline",href:"#project-abk/facade",onClick:revisitStudy},icon("rotate"),"Фасад в 3D")),

      h("div",{className:"gl-gallery-head"},
        tabs.length>1 ? h("div",{className:"gl-switch",role:"group","aria-label":"Материалы объекта"},
          tabs.map((t,i)=>h("button",{key:t[0],"aria-pressed":tab===i,onClick:()=>{choose(i);expand(false);}},t[1]+" · "+t[2].length))) :
          h("h3",null,mode==="photos"?id==="autoservice"?"Съёмка на объекте":"Фотографии объекта":isMain?"3D-виды торгового центра":id==="abk"?"Фасад и кабинеты":id==="magnum-1"?"Два ракурса":"Виды по проекту"),
        mode==="photos" && isMain && h("p",{className:"gl-lead"},"Фотографии с ИИ-ретушью. Детали окружения могут отличаться."),
        mode==="study" && h("p",{className:"gl-lead"},id==="autoservice"?"Стоянка — ИИ-реконструкция по фото. Бокс и комната — кадры из видео с ИИ-ретушью.":id==="abk"?"ИИ-реконструкции по фотографиям. Детали фасада и отделки могут отличаться.":"ИИ-реконструкция по снимку со стройки. Вид объекта мог измениться."),
        mode==="retouched" && h("p",{className:"gl-lead"},"По снимкам ",h("a",{href:property.mapUrl,target:"_blank",rel:"noreferrer",style:{textDecoration:"underline"}},"Яндекс Карт")," за 2025 год · ИИ-ретушь. Старая реклама убрана."),
        mode==="renders" && !isMain && h("p",{className:"gl-lead"},id==="autoservice"?"Примерная схема. Расстановка оборудования условная.":id==="abk"?"3D-эскизы по фотографии фасада. Расположение кабинетов показано для примера.":id==="magnum-1"?"Примерный план без масштаба. Точные размеры уточним на просмотре.":"Архитектурные визуализации. Вид здания после открытия может отличаться."),
        mode==="renders" && isMain && h("p",{className:"gl-lead"},"Выберите ракурс, чтобы рассмотреть его крупнее.")),
      slides.length>1 && h("button",{type:"button",className:"look-open",onClick:()=>{autoplay(true);set(0)}},
        h("svg",{width:14,height:14,viewBox:"0 0 14 14",fill:"currentColor","aria-hidden":true},h("path",{d:"M2 1v12l10-6Z"})),"Смотреть все · "+slides.length),
      h("div",{className:"gl-tiles","data-mode":mode,"data-count":Math.min(limit,shown.length)},
        shown.map((slide,i)=>h("button",{"data-image":slide[0],key:slide[0],onClick:()=>{autoplay(false);set(i)},"aria-label":"Увеличить · "+slide[1]},
          img(slide),h("span",null,slide[0]==="zav-street.webp"?"Вид с улицы · архив":slide[0]==="zav-delivery.webp"?"Ворота · реконструкция":slide[1],icon("expand"))))),
      mode==="study" && id!=="autoservice" && h("div",{className:"study-detail"},
        h("div",null,h("strong",null,id==="abk"?"Один кабинет или офисный блок":"От проёма до витрины"),
          h("p",null,id==="abk"?"Вдоль коридора расположены отдельные кабинеты. Расскажите, сколько человек в команде, и мы обсудим, какие помещения можно объединить.":"На снимке со стройки видны стойки в угловом проёме. Посмотрите в 3D, какое остекление предусмотрено проектом.")),
        h("a",{href:id==="abk"?"#project-abk/format":"#project-naberezhnaya/corner",className:"gl-inline"},
          id==="abk"?"Подобрать офис":"Сравнить в 3D",icon("right"))),
      slides.length>limit && h("button",{className:"gl-more","aria-expanded":all,onClick:()=>expand(!all)},all ? "Свернуть галерею" : "Показать все кадры · "+slides.length,icon(all?"minus":"plus")),
      isMain && h(Square),
      isMain && h(Sources,{property}),
      active && h(Look,{slides,index:current,set,move,label,startShow}));
  }

  function Model({expanded, enlarge, view, setView, openCorner}) {
    const canvas = useRef(null), controller=useRef(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [step,tour]=useState(null);
    const captions=["Главный вход ведёт в холл. Кафе слева, магазин справа.","Сбоку видны угловые витрины и отдельный вход.","Под навесом во дворе предусмотрена разгрузка.","Так может выглядеть вечерняя подсветка фасада."];
    useEffect(()=>{
      if(step===null)return;
      const stop=()=>tour(null);
      const next=setTimeout(()=>{
        if(step===3){stop();return;}
        setView(cameras[step+1][0]);
        tour(step+1);
      },4700);
      const pause=()=>{if(document.hidden)stop()};
      const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()});
      if(canvas.current)observer.observe(canvas.current);
      document.addEventListener("visibilitychange",pause);
      return ()=>{clearTimeout(next);observer.disconnect();document.removeEventListener("visibilitychange",pause)};
    },[step]);
    useEffect(()=>{
      let disposed=false;
      import("./river-model.js").then(({mountRiver})=>{
        if(disposed) return;
        controller.current=mountRiver(canvas.current);
        controller.current.setView(view);
        setLoading(false);
      }).catch(()=>{if(!disposed) setFailed(true);});
      return ()=>{disposed=true;controller.current?.dispose();};
    },[]);
    useEffect(()=>controller.current?.setView(view),[view]);
    const switchView = id => {
      tour(null);
      if(view===id) controller.current?.setView(id);
      else setView(id);
    };
    const zoom=n=>{tour(null);controller.current?.zoom(n)};
    const reset = ()=>{tour(null);controller.current?.reset(); setView("front");};
    const onKeys = e=>{
      const jump = step=>switchView(cameras[(cameras.findIndex(([k])=>k===view)+step+cameras.length)%cameras.length][0]);
      if(e.key==="ArrowLeft") jump(-1);
      else if(e.key==="ArrowRight") jump(1);
      else if(e.key==="+"||e.key==="=") zoom(1.18);
      else if(e.key==="-") zoom(1/1.18);
      else if(e.key==="Home") reset();
      else return;
      e.preventDefault();
    };
    if(failed) return h("a",{className:"gl-static",href:base+"/plan"},h("img",{src:asset("assets/river-plan.svg"),alt:"Открыть схему первого этажа"}));
    return h("div",{className:"gl-model","data-view":view},
      h("div",{className:"gl-switch",role:"group","aria-label":"Ракурс модели"},
        cameras.map(([id,title])=>h("button",{key:id,onClick:()=>switchView(id),"aria-pressed":id===view},title)),
        h("button",{type:"button",className:"gl-corner",title:"Угловая витрина · Сравнить стройку и проект",
          onClick:()=>{tour(null);openCorner()}},
          h("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,"aria-hidden":true},
            h("path",{d:"M12 2v20M9 5H3v14h6M15 5h6v14h-6M5 10l2 2-2 2m14-4-2 2 2 2"})),"Витрина")),
      h("canvas",{ref:canvas,tabIndex:0,role:"img",onPointerDown:()=>tour(null),onKeyDown:onKeys,
        "aria-label":"3D-модель по проекту. Для смены ракурса используйте стрелки влево и вправо, для масштаба плюс и минус. Home возвращает фасад."}),
      loading && h("span",{className:"gl-wait",role:"status"},"Загружаем модель…"),
      h("div",{className:"gl-tools"},
        h("button",{className:"river-tour",type:"button",disabled:loading,"aria-pressed":step!==null,
          onClick:()=>{if(step!==null){tour(null);return;} switchView("front");tour(0);}},icon("rotate"),step===null?"3D-тур":"Стоп · "+(step+1)+"/4"),
        step!==null&&h("p",{className:"river-narration","aria-live":"polite"},captions[step]),
        h("div",null,
          button("minus","Отдалить модель",()=>zoom(1/1.18)),
          button("plus","Приблизить модель",()=>zoom(1.18)),
          button("reset","Вернуть исходный вид",reset),
          !expanded && button("expand","Развернуть модель",()=>{tour(null);enlarge()}))));
  }

  function Plan({expanded, enlarge, selected, select}) {
    const [zoom, scale] = useState(1);
    const frame = useRef(null);
    const drag = useRef(null);
    const resize = by => {
      const el=frame.current;
      const target=Math.min(4,Math.max(1,by?zoom*by:1));
      const ratio=target/zoom;
      const x=(el.scrollLeft+el.clientWidth/2)*ratio-el.clientWidth/2;
      const y=(el.scrollTop+el.clientHeight/2)*ratio-el.clientHeight/2;
      scale(target);
      requestAnimationFrame(()=>el.scrollTo(x,y));
    };
    return h("div",{className:"gl-blueprint"},
      h("div",{ref:frame,className:"gl-scroll",tabIndex:0,role:"group","aria-label":"Примерный план первого этажа. Плюс и минус меняют масштаб. Залы можно выбрать в списке рядом.",
        onKeyDown:e=>{
          if (e.key==="+"||e.key==="=") resize(1.4);
          else if(e.key==="-") resize(1/1.4);
          else if(e.key==="Home") resize(0);
          else return;
          e.preventDefault();
        },
        onPointerDown:e=>{ if(e.pointerType==="mouse" && !e.button && zoom>1) drag.current=[e.clientX,e.clientY]; },
        onPointerMove:e=>{
          const d=drag.current;
          if(!d || !e.buttons || e.pointerType!=="mouse") return;
          if(Math.hypot(e.clientX-d[0],e.clientY-d[1])>4){
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.scrollBy(-e.movementX,-e.movementY);
          }
        },
        onPointerUp:()=>drag.current=null,onPointerCancel:()=>drag.current=null},
        h("div",{className:"gl-sheet",style:{width:zoom*100+"%"}},
          h("img",{src:asset("assets/river-plan.svg"),alt:"Слева от входа запланированы кафе и три торговых зала, справа зал магазина. Между ними холл с зоной для островов.",draggable:false}),
          h("svg",{viewBox:"0 0 1440 1000","aria-hidden":true},
            zones.map(item=>h("path",{key:item.id,d:item.path,"data-selected":item===selected,onClick:()=>select(item)},
              h("title",null,zoneTitle(item))))))),
      h("div",{className:"gl-tools"},
        h("span",null,Math.round(zoom*100)+" %"),
        h("div",null,
          button("minus","Уменьшить план",()=>resize(1/1.4),{disabled:zoom<=1}),
          button("plus","Увеличить план",()=>resize(1.4),{disabled:zoom>=4}),
          button("reset","Вернуть исходный масштаб",()=>resize(0)),
          !expanded && button("expand","Развернуть план",enlarge))));
  }

  const {Kit, LegalLinks}=createKits({React,asset,saveFile,icon,Modal,ShareButton,vcard});
  function ProposalFiles({zone,project,property}) {
    const [state,set]=useState("");
    const disabled=["word","pdf","slides","zip"].includes(state);
    async function download(kind) {
      set(kind);
      try {
        const params={zone,project,property,asset,photos:photos[project.id].slice()};
        const basename="Глобус-26А-КП"+(zone?"-"+zone.area+"-м²":"-бланк");
        const standard=!zone&&!params.photos.length;
        async function branded(key){
          const response=await fetch(asset(kitFile(project.id,key).url));
          if(!response.ok)throw Error("Файл недоступен");
          return response.blob();
        }
        const word=()=>standard?branded("word"):import("./river-word.js").then(m=>m.buildProposal(params));
        const pdf=()=>standard?branded("pdf"):import("./river-pdf.js").then(m=>m.buildPdf(params));
        const slides=()=>standard?branded("pptx"):import("./river-slides.js").then(m=>m.buildSlides(params));
        if(kind==="zip") {
          const {r:zip}=await import("./browser-Df4Ca0Bo.js");
          const bytes=async file=>{
            const data=await file;
            if(!data || data.ok===false) throw new Error("Файл недоступен");
            return new Uint8Array(await data.arrayBuffer());
          };
          const files={
            ...await collectKit(project.id,asset,[...forms,"excel"]),
            [basename+".docx"]:await bytes(word()),
            [basename+".pdf"]:await bytes(pdf()),
            [basename+".pptx"]:await bytes(slides()),
            "Контакты по аренде.vcf":new TextEncoder().encode(vcard({...property, ...project}).replace(/\r?\n/g,"\r\n")),
            "Примерный план первого этажа.pdf":await bytes(fetch(asset("Globus-26A.pdf"))),
            "Вопросы к проекту.pdf":await bytes(fetch(asset(briefFile(project.id)))),
            "Рабочий лист переговоров.docx":await bytes(fetch(asset("Globus-negotiation.docx"))),
          };
          saveFile(new Blob([zip(files,{level:1})],{type:"application/zip"}),basename+".zip");
        } else if(kind==="word") saveFile(await word(),basename+".docx");
        else if(kind==="slides") saveFile(await slides(),basename+".pptx");
        else saveFile(await pdf(),basename+".pdf");
        set("ready");
      } catch {
        set("error");
      }
    }
    const fileButton=(kind,label)=>h("button",{disabled,onClick:()=>download(kind)},
      state===kind ? "Готовим…" : label, icon("download"));
    return h("div",{className:"gl-formats"},
      h("strong",null,zone ? "КП по выбранной зоне" : "КП по всему объекту"),
      h("div",null,fileButton("pdf","PDF"),fileButton("word","Word"),fileButton("slides","PowerPoint"),fileButton("zip","Комплект ZIP")),
      h("small",{role:"status"}, disabled && state==="zip" ? "Собираем документы…" : "В ZIP входят КП, примерный план, договор, оферта и материалы для переговоров."),
      state==="error"&&h("span",{role:"alert"},"Не удалось собрать документы. Повторите попытку или напишите нам."),
      state==="ready"&&h("span",{role:"status"},"Файл подготовлен для скачивания."));
  }

  function RiverPage({project, property}) {
    const [view, setView] = useState("front");
    const [modal, show] = useState(null);
    const linkedZone=()=>zones.find(item=>location.hash===base+"/plan/"+item.id);
    const [zone, setZone] = useState(()=>linkedZone() || null);
    const [linkMessage, setLinkMessage]=useState("");
    const select = item => {
      setZone(item);
      setLinkMessage("");
      if (location.hash.startsWith(base+"/plan") || (item && location.hash===base)) history.replaceState(history.state, "", base+"/plan"+(item?"/"+item.id:""));
    };
    useEffect(()=>{
      const follow=()=>{
        const item=linkedZone();
        if(item) {
          setZone(item);
          setLinkMessage("");
          document.getElementById("project-naberezhnaya/plan")?.scrollIntoView({behavior:"instant"});
        }
      };
      window.addEventListener("hashchange",follow);
      return ()=>window.removeEventListener("hashchange",follow);
    },[]);
    const shareZone=async()=>{
      const url=publicLink(project.id, zone);
      try {
        await navigator.clipboard.writeText(url);
        setLinkMessage("Ссылка скопирована");
        setTimeout(()=>setLinkMessage(""),2500);
      } catch { window.prompt("Ссылка на выбранную площадь",url); }
    };
    const [copied, setCopied] = useState(false);
    const navigation=base+"/contacts";
    const contact = () => {
      const details=document.querySelector(".upcoming-page .idea-form");
      if(details) details.open=true;
    };
    const [detail,pick,holder]=useScene("naberezhnaya");
    const openCorner=()=>{
      show(null);setView("front");pick("corner");
      requestAnimationFrame(()=>holder.current?.querySelector(".dv-back")?.focus({preventScroll:true}));
    };
    const modelProps={view,setView,enlarge:()=>show("model"),openCorner};
    const planProps={selected:zone,select,enlarge:()=>show("plan")};
    const openMap = "https://yandex.ru/maps/?rtext=~"+encodeURIComponent(project.address)+"&rtt=";
    const planFile = h("a",{href:asset("Globus-26A.pdf"),download:"Глобус-26А-Примерный-план.pdf",className:"gl-inline"},"Примерный план · PDF",icon("download"));
    const hasGallery = published[project.id]?.length || illustrations[project.id]?.length;
    const draft = zone?.id==="islands" ? {
      ...project,subject:project.subject+" (островная торговля)",
      question:"Какие размеры отдельных островов и условия размещения можно обсудить?"
    } : zone ? {...project,subject: project.subject+" («"+zone.name+"», "+zone.area+" м² по проекту)",question:"Доступна ли эта площадь и какие условия можно обсудить?"}:project;
    return h("main",{className:"upcoming-page gl-river","data-kind":"river"},
      h("section",{className:"gl-hero","data-night":!detail&&view==="night",id:"project-overview"},
        h("div",{className:"wrap"},
          h("div",{className:"gl-intro"},
            h("span",{className:"gl-badge"},h("i",null),"Подготовка к открытию"),
            h("h1",null,project.name),
            h("a",{href:base+"/about",className:"gl-location"},icon("pin"),"Надым, ул. Набережная им. Оруджева, 26А"),
            h("p",null,project.intro),
            h("div",{className:"gl-actions"},
              h("a",{href:base+"/plan",className:"btn primary"},"Выбрать площадь",icon("grid")),
              h("a",{href:navigation,className:"btn secondary"},"Связаться",icon("send"))),
            h("div",{className:"gl-docs"},
              h("a",{href:base+"/proposal",className:"gl-inline"},"КП и договор",icon("download")),
              planFile),
            hasGallery&&h(Preview,{id:project.id})),
          h("div",{ref:holder,className:"gl-building"},
            detail?h(Study,{scene:detail,choose:pick}):h(Model,modelProps)))),
      h("section",{className:"wrap gl-plan",id:"project-naberezhnaya/plan"},
        h("div",{className:"gl-heading"},h("h2",null,"Примерный план помещений"),planFile),
        h("p",{className:"gl-lead"},"Выберите зону на схеме или в списке. Площади указаны по проекту. Доступность и условия аренды уточним при обращении."),
        h("div",{className:"gl-plan-content"},
          h(Plan,planProps),
          h("div",{className:"gl-options"},
            h("div",{role:"group","aria-label":"Площади по проекту",className:"gl-zone-list"},
              zones.map(item=>h("button",{key:item.id,"aria-pressed":item===zone,onClick:()=>select(item===zone?null:item)},
                h("span",null,h("i",{"data-zone":item.id}),item.name),
                h("strong",null,item.area," м²")))),
            h("div",{className:"gl-selected", "aria-live":"polite"},
              h("h3",null,zone ? zoneTitle(zone) : "Какая площадь вам нужна?"),
              h("p",null,zone ? zone.description : "Соберите предложение по выбранной зоне или опишите свой формат."),
              zone?.id==="market" && h("a",{className:"dv-market",href:base+"/corner",onClick:revisitStudy},icon("rotate"),"Сравнить фасад в 3D")),
            h("div",{className:"gl-actions"},
              h("a",{className:"btn primary",href:navigation,onClick:contact},zone?"Обсудить аренду":"Предложить формат",icon("send")),
              zone && h("button",{className:"gl-clear",onClick:()=>select(null)},"Снять выбор")),
            zone && h("div",{className:"gl-share-actions"},
              h("button",{className:"gl-inline gl-share",onClick:shareZone,"aria-live":"polite"},linkMessage||"Скопировать ссылку",icon("copy")),
              h(ShareButton,{key:zone.id,id:project.id,zone,contacts:property})),
            h(Fit,{zone,key:"fit-"+zone?.id}),
            h(ProposalFiles,{zone,property,project,key:zone?.id || "blank"}))),
        h(Attachments,{id:project.id})),
      h(Kit,{project,property}),
      h(Gallery,{id:project.id,property:project,contacts:property}),
      h("section",{className:"wrap gl-about project-about",id:"project-naberezhnaya/about",tabIndex:-1,"aria-labelledby":"about-title"},
        h("div",{className:"about-heading"},
          h("span",null,"О проекте"),
          h("h2",{id:"about-title"},project.name),
          h("p",null,project.address),
          h("div",{className:"gl-links"},
            external(project.mapUrl,"Яндекс Карты"),
            external("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(project.address),"Google Карты")),
          h("button",{className:"gl-inline",onClick:async()=>{
            try {await navigator.clipboard.writeText(project.address);setCopied(true);setTimeout(()=>setCopied(false),2200);}
            catch {window.prompt("Скопировать адрес",project.address);}
          }},copied?"Адрес скопирован":"Скопировать адрес")),
        h("div",{className:"gl-address-facts"},
          h("div",null,h("h3",null,"Вход с Набережной"),h("p",null,"По проекту из тамбура посетители попадают в холл площадью 138,10 м². Слева кафе, справа зал магазина.")),
          h("div",null,h("h3",null,"27 парковочных мест по проекту"),h("p",null,"На примерном плане участка предусмотрены парковки на 20 и 7 машин. Со стороны Набережной отмечена остановка общественного транспорта.")),
          h("div",null,h("h3",null,"Раздельная загрузка"),h("p",null,"Для кафе и магазина запроектированы отдельные места приёма поставок под общим навесом площадью 219,19 м².")),
          h("div",{className:"gl-links"},external(openMap+"auto","На машине"),external(openMap+"pd","Пешком"),external(openMap+"mt","На транспорте"))),
        h("a",{href:navigation,className:"btn primary"},"Связаться",icon("send"))),
      h(Inquiry,{project:draft,property,zone,clearZone:()=>select(null)}),
      h(Cards,{project}),
      modal && h(Modal,{title:modal==="plan"?"Примерный план первого этажа":"Globus на Набережной · 3D",dismiss:()=>show(null)},
        modal==="plan" ?
          h(Fragment,null,h(Plan,{...planProps,expanded:true}),
            h("button",{className:"gl-done",onClick:()=>show(null)},zone?"К условиям · "+zoneTitle(zone):"Вернуться к списку")) :
          h(Model,{...modelProps,expanded:true})));
  }

  const AbkFiles=Kit;
  const ProjectStory=createStories({React,asset,Kit,Gallery,Preview,Cards,Inquiry,Modal,icon});
  return {Arrival,Preview,Kit,LegalLinks,EventPanel,RiverPage,ProjectStory,AbkFiles,Gallery,Attachments,Worksheet};
}

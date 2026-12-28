import { createMagnum, rooms } from "./magnum-view.js";
import { createFrame } from "./steel-frame.js";

const chapters=[
  [0, "Бокс для машин", "01"],
  [5.125, "Первый этаж", "02"],
  [12.5, "Лестница", "03"],
  [20, "Второй этаж", "04"],
];
const pad=n=>String(Math.floor(n)).padStart(2,"0");

// Matched against all 720 frames of service-tour.mp4 at 24 fps.
// Additional owner photos are deliberately outside this lookup.
const stills = new Map([76,153,342,604,694,246,360,504].map((frame,i)=>["service-"+pad(i+1)+".webp",frame/24]));
export function sceneForStill(name){
  const seconds=stills.get(name);
  return seconds===undefined ? null : {seconds, time:"0:"+pad(seconds)};
}

export function createServiceWatch({React,asset,icon}){
  const {createElement:h,useState,useRef}=React;
  return function ServiceWatch({start=null,poster="service-poster.webp",back,number}){
    const video=useRef(null);
    const [section,set]=useState(0);
    const [failed,fail]=useState(false);
    const loading=useRef(false), pending=useRef(start), objectUrl=useRef(null);
    React.useEffect(()=>()=>{if(objectUrl.current)URL.revokeObjectURL(objectUrl.current);},[]);
    const seek=async seconds=>{
      const v=video.current;
      if(!v)return;
      pending.current=seconds;
      if(loading.current||!v.readyState)return;
      if(seconds>0 && (!v.seekable.length||v.seekable.end(v.seekable.length-1)<seconds) &&
          !objectUrl.current && !v.currentSrc.startsWith("data:")){
        // Servers without byte ranges only allow sequential playback.
        // Use a local blob on the first jump, leaving normal streaming intact.
        loading.current=true;
        try{
          const response=await fetch(v.currentSrc);
          if(!response.ok)throw new Error("Video unavailable");
          const blob=await response.blob();
          if(!video.current)return;
          objectUrl.current=URL.createObjectURL(blob);
          v.src=objectUrl.current;
        }catch{fail(true);}
        finally{loading.current=false;}
        return;
      }
      pending.current=null;
      v.currentTime=seconds;
      v.play().catch(()=>{});
    };
    return h("div",{className:back?"sv-watch sv-from-photo":"sv-watch"},
        failed ? h("p",{role:"alert"},"Видео не открылось. Скачайте ролик или посмотрите кадры в галерее.") :
        h("video",{src:asset("service-tour.mp4"),poster:asset(poster),autoPlay:start===null,preload:"auto",ref:video,controls:true,
          playsInline:true,muted:true,"aria-label":"Обзор бокса, лестницы и помещений двух этажей без звука",
          onLoadedMetadata:()=>{if(pending.current!==null)seek(pending.current);},
          onTimeUpdate:e=>set(chapters.filter(c=>c[0]<=e.currentTarget.currentTime).length-1),onError:()=>fail(true)}),
        h("div",{className:"sv-chapters"},
          back && h("button",{type:"button",className:"sv-return",autoFocus:true,onClick:back},"← К кадру "+number),
          !failed && chapters.map(([seconds,name,img],i)=>h("button",{key:name,type:"button","aria-pressed":section===i,
            onClick:()=>seek(seconds)},h("img",{src:asset("service-"+img+".webp"),alt:""}),h("span",null,name),h("time",null,"0:"+pad(seconds)))),
          h("a",{href:asset("service-tour.mp4"),download:"Глобус-автосервис.mp4"},"Скачать видео",icon?.("download"))));
  };
}

export function createStories({React, asset, Brief, Gallery, Cards, Inquiry, Modal, ShareButton, icon}) {
  const {createElement:h,useState,useRef}=React;
  const Magnum=createMagnum({React,asset});
  const Frame=createFrame({React,icon});
  const play=h("svg",{viewBox:"0 0 24 24",width:22,height:22,fill:"currentColor","aria-hidden":true},
      h("path",{d:"M6 4.8a1.5 1.5 0 012.3-1.3l12 7.2a1.5 1.5 0 010 2.6l-12 7.2A1.5 1.5 0 016 19.2Z"}));

  const ServiceWatch=createServiceWatch({React,asset,icon});
  function Walkthrough({dismiss}){
    return h(Modal,{title:"Внутри автосервиса",dismiss,compact:true},h(ServiceWatch));
  }

  function ServiceViews(){
    const modeFromHash=()=>location.hash==="#project-autoservice/garage"?"garage":"film";
    const [mode,show]=useState(modeFromHash);
    const media=useRef(null);
    React.useEffect(()=>{
      const sync=()=>{
        if(["#project-autoservice/garage","#project-autoservice/video"].includes(location.hash)){
          show(modeFromHash());
          requestAnimationFrame(()=>media.current?.scrollIntoView({block:"center",behavior:"instant"}));
        }
      };
      sync();
      window.addEventListener("hashchange",sync);
      return ()=>window.removeEventListener("hashchange",sync);
    },[]);
    const [active,open]=useState(false);
    return h("div",{className:"sv-media",ref:media},
      h("div",{className:"sv-switch",role:"group","aria-label":"Виды объекта"},
        [["film","Автосервис · Видео"],["garage","Гаражи · 3D"]].map(([id,name])=>
          h("button",{type:"button",key:id,"aria-pressed":mode===id,onClick:()=>{show(id);if(location.hash.match(/\/(video|garage)$/))history.replaceState(history.state,"","#project-autoservice/"+(id==="film"?"video":"garage"));}},name))),
      mode==="film" ?
        h("button",{className:"sv-poster",type:"button",onClick:()=>open(true),"aria-label":"Смотреть видео автосервиса · 30 секунд","aria-haspopup":"dialog"},
          ["service-01","service-03","service-05"].map(name=>h("img",{src:asset(name+".webp"),key:name,alt:"",draggable:false})),
          h("span",null,h("i",null,play),"Смотреть обзор",h("small",null,"0:30"))) : h(Frame),
      active && h(Walkthrough,{dismiss:()=>open(false)}));
  }

  function Handouts({project,auto,property,zone}) {
    return h("section",{id:"project-"+project.id+"/proposal",className:"wrap sv-files"},
      h("div",null,h("h2",null,"Материалы для аренды"),
        h("p",null,auto?"Кадры автосервиса и бланк для ваших условий. Заполните его на второй странице PDF.":"План с площадями по эскизу. На второй странице PDF можно заполнить бланк условий.")),
      h("div",{className:"sv-file-actions"},
        [["pdf","КП в PDF"],["pptx","PowerPoint"]].map(([ext,name])=>h("a",{key:ext,href:asset("Globus-"+project.id+"."+ext),
          download:"Глобус-"+(auto?"автосервис":"Магнум-1")+"."+ext},name,icon("download"))),
        h(Brief,{id:project.id}),h("a",{href:asset("Globus-viewing.xlsx"),download:"Глобус-сравнение.xlsx"},"Сравнение · Excel",icon("download")),h(ShareButton,{id:project.id,contacts:property,zone})));
  }

  function ProjectStory({project, property, About, aboutOpen}){
    const auto=project.kind==="auto",id=project.id, base="#project-"+id;
    const readZone=()=>auto?null:rooms.find(r=>location.hash===base+"/plan/"+r.area)??null;
    const [zone,choose]=useState(readZone);
    React.useEffect(()=>{
      const sync=()=>{ if(location.hash.startsWith(base+"/plan/"))choose(readZone()); };
      window.addEventListener("hashchange",sync);
      return ()=>window.removeEventListener("hashchange",sync);
    },[base]);
    const draft=zone?{...project,subject:project.subject+", "+zone.name.toLowerCase()+" ("+zone.area+" м² по эскизу)"}:project;
    const select=next=>{
      choose(next);
      if(location.hash.startsWith(base+"/plan") || (next && location.hash===base)) history.replaceState(history.state,"",base+"/plan"+(next?"/"+next.area:""));
      const form=document.querySelector(".upcoming-page .idea-form");
      if(form&&next) form.open=true;
    };
    return h("main",{className:"upcoming-page sv-story","data-kind":project.kind},
      h("section",{className:"future-hero",id:"project-overview"},
        h("div",{className:"wrap"},
          h("div",{className:"future-copy"},
            h("span",{className:"future-tag"},h(project.icon,{"aria-hidden":true}),project.label),
            h("h1",null,project.name),
            project.mapUrl&&h("a",{className:"sv-address",target:"_blank",rel:"noreferrer",href:project.mapUrl},icon("pin"),project.address),
            project.mapUrl&&h("div",{className:"mag-routes"},[["auto","На машине"],["pd","Пешком"]].map(([mode,label])=>h("a",{key:mode,href:"https://yandex.ru/maps/?rtext=~"+encodeURIComponent(project.address)+"&rtt="+mode,rel:"noreferrer",target:"_blank"},label,icon("send"))), h("a",{target:"_blank",rel:"noreferrer",href:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(project.address)},"Google Карты",icon("send"))),
            h("p",null,project.intro),
            h("div",{className:"future-actions"},
              h("a",{className:"btn primary",href:base+"/contacts"},"Связаться",icon("send")),
              h("a",{className:"sv-jump",href:base+(auto?"/gallery":"/plan")},icon(auto?"camera":"grid"),auto?"Кадры из видео":"План и 3D-тур")),
            h("div",{className:"sv-quick"},
              h("a",{href:base+"/proposal"},icon("download"),"КП и презентация"),
              h("a",{href:base+"/about"},"О проекте",icon("right")))),
          auto?h(ServiceViews):h("a",{href:base+"/plan",className:"sv-illustration","aria-label":"Открыть план Магнума 1"},
            h("img",{src:asset(project.art),alt:"План двух помещений «Магнума 1» в объёме"}),
            h("span",null,"Эскиз",h("b",null,"·"),"Выбрать зал",icon("right"))))),
      aboutOpen&&h(About,{project}),
      !auto&&h(Magnum,{selected:zone,onSelect:select}),
      h(Handouts,{project,auto,property,zone}),
      h(Gallery,{id,property:project}),
      h(Inquiry,{project:draft,property,zone,clearZone:()=>select(null)}),
      h(Cards,{project}));
  }
  return ProjectStory;
}

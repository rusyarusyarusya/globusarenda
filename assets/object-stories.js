import { createMagnum, rooms } from "./magnum-view.js";
import { createFrame } from "./steel-frame.js";
import { createFacade } from "./service-facade.js";

export function createStories({React, asset, Brief, Gallery, Cards, Inquiry, Modal, ShareButton, icon}) {
  const {createElement:h,useState,useRef,useEffect}=React;
  const Magnum=createMagnum({React,asset});
  const Frame=createFrame({React,icon});
  const Facade=createFacade({React,icon});

  function ServiceViews(){
    const base="#project-autoservice/";
    const read=()=>location.hash===base+"garage"?"garage":"facade";
    const [mode,show]=useState(read);
    const [full,setFull]=useState(false),[dialog,open]=useState(false);
    const media=useRef(null);
    useEffect(()=>{
      function sync(){
        // Older offers may still link to the former walkthrough.
        if(/^#project-autoservice\/(?:video|gallery)(?:\/|$)/.test(location.hash)){
          history.replaceState(history.state,"",base+"facade");
        }
        if(location.hash===base+"garage"||location.hash===base+"facade"){
          show(read());
          requestAnimationFrame(()=>media.current?.scrollIntoView({block:"center",behavior:"instant"}));
        }
      }
      const resize=()=>setFull(document.fullscreenElement===media.current);
      sync();
      window.addEventListener("hashchange",sync);
      document.addEventListener("fullscreenchange",resize);
      return ()=>{
        window.removeEventListener("hashchange",sync);
        document.removeEventListener("fullscreenchange",resize);
      };
    },[]);
    async function expand(){
      if(document.fullscreenElement===media.current){
        await document.exitFullscreen();
        return;
      }
      try{
        if(document.fullscreenEnabled&&media.current?.requestFullscreen){
          await media.current.requestFullscreen();
          return;
        }
      }catch{/* In-app browsers may restrict fullscreen. */}
      if(media.current)open(true);
    }
    function choose(id){
      show(id);
      history.replaceState(history.state,"",base+id);
    }
    const switches=()=>h("div",{className:"sv-switch",role:"group","aria-label":"Выберите здание"},
      [["facade","Стоянка"],["garage","Гаражи"]].map(([id,name])=>
        h("button",{type:"button",key:id,"aria-pressed":mode===id,onClick:()=>choose(id)},name)));
    const Model=mode==="garage"?Frame:Facade;
    const label=full?"Свернуть":"Развернуть";
    return h("div",{className:"sv-media",id:"project-autoservice/facade",ref:media},
      h("div",{className:"sv-toolbar"},switches(),
        h("button",{className:"sv-enlarge",type:"button",title:label+" 3D-модель","aria-label":label+" 3D-модель",
          "aria-pressed":full,onClick:expand},icon(full?"close":"expand"),h("span",null,label))),
      h(Model,{expanded:full||dialog}),
      dialog && h(Modal,{title:"Стоянка и гаражи",dismiss:()=>open(false)},
        h("div",{className:"sv-model-dialog"},switches(),h(Model))));
  }

  function Handouts({project,auto,property,zone}) {
    return h("section",{id:"project-"+project.id+"/proposal",className:"wrap sv-files"},
      h("div",null,h("h2",null,"Материалы для аренды"),
        h("p",null,auto?"Впишите габариты автомобиля в лист для обсуждения. На просмотре проверьте ширину ворот и место для разворота.":"В КП есть виды фасада и примерный план. На второй странице PDF можно заполнить бланк условий.")),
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
      const sync=()=>{
        if(!location.hash.startsWith(base+"/plan/"))return;
        const room=readZone();
        choose(room);
        // Switching rooms (or reopening the same one) keeps the same page section.
        if(room)document.getElementById("project-magnum-1/plan")?.scrollIntoView({behavior:"instant"});
      };
      window.addEventListener("hashchange",sync);
      return ()=>window.removeEventListener("hashchange",sync);
    },[base]);
    const draft=zone?{...project,subject:project.subject+", "+zone.name.toLowerCase()+" ("+zone.area+" м² на примерном плане)"}:project;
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
            project.mapUrl&&h("div",{className:"mag-routes"},[["auto","На машине"],["pd","Пешком"],["mt","На транспорте"]].map(([mode,label])=>h("a",{key:mode,href:"https://yandex.ru/maps/?rtext=~"+encodeURIComponent(project.address)+"&rtt="+mode,rel:"noreferrer",target:"_blank"},label,icon("send"))), h("a",{target:"_blank",rel:"noreferrer",href:"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(project.address)},"Google Карты",icon("send"))),
            h("p",null,project.intro),
            h("div",{className:"future-actions"},
              h("a",{className:"btn primary",href:base+"/contacts"},auto?"Связаться":"Обсудить аренду",icon("send")),
              h("a",{className:"sv-jump",href:base+(auto?"/facade":"/plan")},icon(auto?"rotate":"grid"),auto?"Рассмотреть в 3D":"План и 3D-тур")),
            h("div",{className:"sv-quick"},
              h("a",{href:base+"/proposal"},icon("download"),"КП и презентация"),
              h("a",{href:base+"/about"},"О проекте",icon("right")))),
          auto?h(ServiceViews):h("figure",{className:"mag-cover"},
            h("a",{href:base+"/gallery",className:"sv-illustration","aria-label":"Открыть галерею Магнума 1"},
              h("img",{src:asset(project.art),width:1536,height:1024,fetchPriority:"high",alt:"Два входа под арочными козырьками «Магнум» на Набережной, 22А"}),
              h("span",null,icon("camera"),"Галерея",icon("right"))),
            h("figcaption",null,"По панораме Яндекс Карт, 2025 · ИИ-ретушь")))),
      aboutOpen&&h(About,{project}),
      !auto&&h(Magnum,{selected:zone,onSelect:select}),
      h(Handouts,{project,auto,property,zone}),
      h(Gallery,{id,property:project}),
      h(Inquiry,{project:draft,property,zone,clearZone:()=>select(null)}),
      h(Cards,{project}));
  }
  return ProjectStory;
}

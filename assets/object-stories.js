import { createMagnum, rooms } from "./magnum-view.js";
import { createWorkshop } from "./workshop.js";
import { createStay } from "./rental-options.js";

export function createStories({React, asset, Kit, Gallery, Cards, Inquiry, Modal, icon}) {
  const {createElement:h,useState,useRef,useEffect}=React;
  const Magnum=createMagnum({React,asset});
  const Model=createWorkshop({React,icon});
  const Stay=createStay({React,icon});

  function ServiceViews(){
    const base="#project-autoservice/";
    const [full,setFull]=useState(false),[dialog,open]=useState(false);
    const media=useRef(null);
    useEffect(()=>{
      function sync(){
        if (/^#project-autoservice\/(?:video|gallery|garage|facade)(?:\/|$)/.test(location.hash)) {
          history.replaceState(history.state,"",base+"workshop");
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
    const legend=()=>h("span",{className:"workshop-key"},"Обстановка и оборудование показаны для примера");
    const label=full?"Свернуть":"Развернуть";
    return h("div",{className:"sv-media",id:"project-autoservice/workshop",ref:media},
      h("div",{className:"sv-toolbar"},legend(),
        h("button",{className:"sv-enlarge",type:"button",title:label+" 3D-модель","aria-label":label+" 3D-модель",
          "aria-pressed":full,onClick:expand},icon(full?"close":"expand"),h("span",null,label))),
      h(Model,{expanded:full||dialog}),
      dialog && h(Modal,{title:"Автосервис · Примерная схема",dismiss:()=>open(false)},
        h("div",{className:"sv-model-dialog"},legend(),h(Model))));
  }

  function ProjectStory({project, property, About, aboutOpen}){
    const auto=project.kind==="auto",id=project.id, base="#project-"+id;
    const [crew,setCrew]=useState("");
    const [topic,setTopic]=useState("Аренда бокса");
    const prepare=summary=>{
      setCrew(summary);
      setTopic("Проживание бригады");
      const form=document.querySelector(".sv-story .idea-form");
      if(form)form.open=true;
      location.hash=base+"/contacts";
      requestAnimationFrame(()=>form?.scrollIntoView({block:"center",behavior:"instant"}));
    };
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
              h("a",{className:"btn primary",href:base+"/contacts"},"Обсудить аренду",icon("send")),
              h("a",{className:"sv-jump"+(auto?" stay-link":""),href:base+(auto?"/stay":"/plan")},icon(auto?"right":"grid"),auto?"Проживание бригады":"План и 3D-тур")),
            h("div",{className:"sv-quick"},
              h("a",{href:base+"/proposal"},icon("download"),"КП и договор"),
              h("a",{href:base+"/about"},"О проекте",icon("right")))),
          auto?h(ServiceViews):h("figure",{className:"mag-cover"},
            h("a",{href:base+"/gallery",className:"sv-illustration","aria-label":"Открыть галерею Магнума 1"},
              h("img",{src:asset(project.art),width:1536,height:1024,fetchPriority:"high",alt:"Два входа под арочными козырьками «Магнум» на Набережной, 22А"}),
              h("span",null,icon("camera"),"Галерея",icon("right"))),
            h("figcaption",null,"По панораме Яндекс Карт, 2025 · ИИ-ретушь без старой рекламы")))),
      aboutOpen&&h(About,{project}),
      auto&&h(Stay,{onPrepare:prepare}),
      !auto&&h(Magnum,{selected:zone,onSelect:select}),
      h(Kit,{project,property,zone}),
      h(Gallery,{id,property:project}),
      h(Inquiry,{project:draft,property,zone,team:auto?{summary:topic==="Проживание бригады"?crew:"",topic,select:setTopic}:null,clearZone:()=>select(null)}),
      h(Cards,{project}));
  }
  return ProjectStory;
}

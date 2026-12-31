import {createDetails,officeViews} from "./detail-view.js";

const path="#project-abk/";
const descriptions=[
  "Для небольшой команды или индивидуального приёма клиентов.",
  "Для разных отделов или команды с отдельной переговорной.",
  "Для общей рабочей зоны. Согласуем, какие перегородки можно изменить."
];
const features=["Переговорная","Зона приёма","Тихий кабинет","Место для хранения"];
const symbols={
  pin:"M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  arrow:"M5 12h14m-6-6 6 6-6 6",
  check:"m5 12 4 4L19 6",
  plus:"M4 12h16M12 4v16",
  eye:"M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  single:"M4 21V4h16v17M2 21h20M9 21v-7h6v7M8 8h1m6 0h1",
  block:"M2 20h20M4 20V4h16v16M12 4v16M9 12h.1m5.9 0h.1",
  joined:"M9 4H3v16h6M15 4h6v16h-6M7 12h10m-3-3 3 3-3 3M10 9l-3 3 3 3"
};

export function createAbk({React,About,Inquiry,Files,Cards,Gallery,Preview}){
  const {createElement:h,useState,useEffect}=React;
  const {Study,useScene}=createDetails(React);
  const icon=(id,size=19)=>h("svg",{width:size,height:size,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",
    strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},h("path",{d:symbols[id]}));

  return function AbkPage({project,property,aboutOpen}){
    const [scene,pick,ref]=useScene("abk");
    const [choice,setChoice]=useState(()=>officeViews.includes(scene)?scene:"joined");
    const [people,count]=useState(""),[extras,extra]=useState([]);
    const topic=project.examples[officeViews.indexOf(choice)];
    useEffect(()=>{if(officeViews.includes(scene))setChoice(scene)},[scene]);

    // A visit to the form or a change of view must not discard a tenant's draft.
    function chooseFormat(id){
      setChoice(id);
      pick(id,false);
    }
    function showSelection(){
      pick(choice);
      requestAnimationFrame(()=>{
        ref.current?.scrollIntoView({block:"center",behavior:"instant"});
        ref.current?.querySelector("canvas")?.focus({preventScroll:true});
      });
    }
    function draft(){
      const panel=document.querySelector(".abk-page .idea-form");
      if(panel)panel.open=true;
      requestAnimationFrame(()=>panel?.scrollIntoView({block:"center",behavior:"instant"}));
    }
    const summary=[
      people?"Количество рабочих мест — "+people+".":"",
      extras.length?"Пожелания — "+extras.map(s=>s.toLowerCase()).join(", ")+".":""
    ].filter(Boolean).join(" ");
    const office={topic,select:t=>chooseFormat(officeViews[project.examples.indexOf(t)]),summary};
    return h("main",{className:"upcoming-page abk-page","data-kind":"abk","data-light":scene==="evening"?"evening":"day"},
      h("section",{className:"abk-hero",id:"project-overview"},
        h("div",{className:"wrap abk-main"},
          h("div",{className:"abk-copy"},
            h("span",{className:"abk-status"},h("i"),project.label),
            h("h1",null,"Бизнес-центр ",h("span",null,"АБК")),
            h("div",{className:"abk-loc"},icon("pin",21),"Центр Надыма"),
            h("p",null,project.intro),
            h("div",{className:"abk-actions future-actions"},
              h("a",{className:"btn primary",href:path+"format"},"Подобрать офис",icon("arrow")),
              h("a",{className:"btn choose-brief",href:path+"proposal"},"КП и договор")),
            h(Preview,{id:project.id})),
          h("div",{ref,className:"dv-abk"},h(Study,{scene,choose:pick,format:choice})))),
      aboutOpen&&h(About,{project}),
      h("section",{className:"wrap abk-format",id:"project-abk/format","aria-labelledby":"abk-title"},
        h("div",{className:"abk-heading"},h("h2",{id:"abk-title"},"Какой офис вам нужен?"),
          h("button",{type:"button",onClick:showSelection},icon("eye"),"Показать на фасаде")),
        h("div",{className:"abk-options",role:"group","aria-label":"Формат офиса"},
          officeViews.map((id,i)=>h("button",{type:"button",key:id,"aria-pressed":choice===id,onClick:()=>chooseFormat(id)},
            h("span",{className:"abk-type"},icon(id,24),h("strong",null,project.examples[i]),
              h("span",{className:"abk-radio"},choice===id&&icon("check",16))),
            h("span",null,descriptions[i])))),
        h("div",{className:"abk-preferences"},
          h("label",null,"Рабочих мест",
            h("input",{type:"text",inputMode:"numeric",maxLength:4,placeholder:"Сколько?",value:people,
              onChange:e=>count(e.target.value.replace(/[^0-9]/g,"").replace(/^0+/,""))})),
          h("div",{role:"group","aria-label":"Пожелания к офису"},
            h("strong",null,"Что ещё понадобится?"),
            h("div",{className:"abk-chips"},features.map(f=>h("button",{type:"button",key:f,"aria-pressed":extras.includes(f),
              onClick:()=>extra(extras.includes(f)?extras.filter(item=>item!==f):[...extras,f])},
              icon(extras.includes(f)?"check":"plus",16),f))))),
        h("div",{className:"abk-end"},
          h("a",{href:path+"contacts",onClick:draft,className:"btn primary"},"Подготовить запрос",icon("arrow")),
          h("p",null,"Перенесём пожелания в черновик. Состав блока и перепланировку согласуем до начала работ. Дата открытия пока не назначена."))),
      h(Files,{project,property}),
      h(Gallery,{id:project.id,property:project,contacts:property}),
      h(Inquiry,{project,property,office}),
      h(Cards,{project}));
  };
}

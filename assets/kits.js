// A package always belongs to a single property. Both ZIP exports and individual
// downloads read the same files (also works with embedded data URLs offline).
import {projects} from "./projects.js";
import {publicLink} from "./public-link.js";

const files = {
  pdf: ["proposal.pdf", "Коммерческое предложение"],
  word: ["proposal.docx", "Коммерческое предложение"],
  pptx: ["presentation.pptx", "Презентация"],
  offer: ["offer.docx", "Оферта"],
  lease: ["lease.docx", "Договор аренды и акты"],
  letter: ["letterhead.docx", "Фирменный бланк"],
};
export const forms=["lease","offer","letter"];
const sales=["pdf","word","pptx"];
const common=["brief","terms","excel"];
const supplements={
  globus: {visit:["Globus-visit.pdf","Памятка для просмотра"],events:["Globus-events.pdf","Афиша и замер потока"]},
  naberezhnaya: {plan:["Globus-26A.pdf","Примерный план первого этажа"]},
  "magnum-1": {plan:["assets/magnum-plan.svg","Примерный план"]},
};
const nameFor=id=>projects.find(p=>p.id===id).name;
export function kitFile(id,key){
  const [src,title] = files[key] || ({
    brief:["Globus-brief-"+id+".pdf",id==="globus"?"Вопросы к просмотру":"Лист для обсуждения"],
    terms:["Globus-negotiation.docx","Рабочий лист переговоров"],
    excel:["Globus-viewing.xlsx","Сравнение помещений"],
    ...supplements[id]
  })[key];
  const ext=src.split(".").pop();
  return {url:files[key]?"kits/"+id+"/"+src:src,title,ext,download:nameFor(id)+" — "+title+"."+ext};
}
export async function kitBytes(src) {
  const reply=await fetch(src);
  if (!reply.ok || reply.headers.get("content-type")?.includes("text/html")) throw Error("Нет документа");
  const bytes=new Uint8Array(await reply.arrayBuffer());
  if(!bytes.length) throw Error("Пустой документ");
  return bytes;
}
export async function collectKit(id,asset,keys=[...sales,...forms,...common,...Object.keys(supplements[id]??{})]){
  return Object.fromEntries(await Promise.all(keys.map(async key=>{
    const f=kitFile(id,key);
    const data=await kitBytes(asset(f.url));
    if(f.ext==="pdf" && String.fromCharCode(...data.subarray(0,5))!=="%PDF-")throw Error("Повреждённый PDF");
    if(/^(docx|xlsx|pptx)$/.test(f.ext) && (data[0]!==80 || data[1]!==75))throw Error("Повреждённый документ");
    return [f.title+"."+f.ext,data];
  })));
}

export function createKits({React,asset,saveFile,icon,Modal,ShareButton,vcard}) {
  const {createElement:h,useState,useRef}=React;
  const downloadIcon=()=>icon("download");
  function Sheet({id,file,children,style=""}){
    const f=kitFile(id,file);
    return h("a",{className:style,href:asset(f.url),download:f.download,
      "aria-label":"Скачать · "+f.title+" · "+f.ext.toUpperCase()},children,downloadIcon());
  }
  function LegalLinks({id}){
    return h("div",{className:"kit-forms"},
      forms.map(key=>h(Sheet,{id,file:key,key,style:"kit-form"},
        h("span",null,kitFile(id,key).title),
        h("small",null,"Word"))));
  }
  const pageUrl=(id,n)=>asset("kits/"+id+"/page-"+n+".jpg");
  function Preview({id,dismiss}){
    const [page,show]=useState(1), [zoom,enlarge]=useState(false), [missing,fail]=useState(false);
    const holder=useRef(null), start=useRef(null);
    const turn=n=>{
      const next=Math.max(1,Math.min(4,n));
      if(next===page)return;
      show(next);enlarge(false);fail(false);
      holder.current?.scrollTo(0,0);
    };
    const swipe=e=>{
      const from=start.current;
      start.current=null;
      if(!from || zoom || e.touches.length)return;
      const to=e.changedTouches[0], dx=to.clientX-from.clientX;
      if(Math.abs(dx)>Math.max(48,Math.abs(to.clientY-from.clientY)*1.5)){
        turn(page+(dx<0?1:-1));
      }
    };
    const keys=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const target={Home:1,End:4,ArrowLeft:page-1,ArrowRight:page+1}[e.key];
      if(target!==undefined){e.preventDefault();turn(target)}
    };
    const control=(step,label,symbol)=>h("button",{type:"button",disabled:page+step<1||page+step>4,
      title:label,"aria-label":label,onClick:()=>turn(page+step)},icon(symbol));
    return h(Modal,{title:nameFor(id),dismiss,keys},
      h("div",{className:"kit-reader"},
        h("div",{className:"kit-page",ref:holder,
          onTouchStart:e=>{start.current=!zoom&&e.touches.length===1?e.touches[0]:null},
          onTouchCancel:()=>{start.current=null},onTouchEnd:swipe},
          missing?h("p",{role:"alert"},"Не удалось загрузить страницу. Скачайте полное КП в PDF."):
          h("button",{type:"button",className:"kit-sheet","aria-label":zoom?"Уменьшить страницу":"Увеличить страницу",
            "aria-pressed":zoom,onClick:()=>{enlarge(!zoom);holder.current?.scrollTo(0,0)}},
            h("img",{src:pageUrl(id,page),key:page,onError:()=>fail(true),alt:"КП · "+nameFor(id)+" · страница "+page}))),
        h("div",{className:"kit-pager"},
          control(-1,"Предыдущая страница","left"),h("span",{"aria-live":"polite"},page+" / 4"),control(1,"Следующая страница","right"),
          h("button",{type:"button",disabled:missing,"aria-label":zoom?"Уменьшить":"Увеличить",onClick:()=>{enlarge(!zoom);holder.current?.scrollTo(0,0)}},icon(zoom?"minus":"plus")),
          h(Sheet,{id,file:"pdf",style:"kit-reader-pdf"},"PDF"))));
  }
  function DocumentLink({id}){
    const address=publicLink(id)+(id==="globus"?"#documents":"/proposal");
    const [copied,report]=useState("");
    React.useEffect(()=>{
      if(copied!=="ok") return;
      const t=setTimeout(()=>report(""),4000);
      return ()=>clearTimeout(t);
    },[copied]);
    const copy=async()=>{
      try{await navigator.clipboard.writeText(address); report("ok")}
      catch{report("manual")}
    };
    return h("div",{className:"kit-share"},
      h("button",{type:"button",onClick:copy,"aria-live":"polite"},icon("copy"),copied==="ok"?"Ссылка скопирована":"Ссылка на документы"),
      copied==="manual"&&h("input",{readOnly:true,autoFocus:true,value:address,onFocus:e=>e.target.select(),
        onClick:e=>e.target.select(),"aria-label":"Скопируйте ссылку на документы"}));
  }
  function Folder({id,property,project}){
    const [state,set]=useState("");
    const save=async()=>{
      if(state==="busy")return;
      set("busy");
      try{
        if(id==="globus"){
          const {downloadDocuments}=await import("./documents-BXHOrbee.js");
          await downloadDocuments(property);
        }else{
          const [{r:zip},data]=await Promise.all([import("./browser-Df4Ca0Bo.js"),collectKit(id,asset)]);
          data["Контакты по аренде.vcf"]=new TextEncoder().encode(vcard({...property,...project,address:project.address||"",mapUrl:project.mapUrl||""}).replace(/\r?\n/g,"\r\n"));
          saveFile(new Blob([zip(data,{level:1})],{type:"application/zip"}),nameFor(id)+" — документы.zip");
        }
        set("done");
      }catch{set("failed")}
    };
    return h("div",{className:"kit-archive"},
      h("button",{className:"kit-zip",type:"button",disabled:state==="busy",onClick:save},
        downloadIcon(),state==="busy"?"Собираем…":"Скачать комплект",h("small",null,"ZIP")),
      h("span",{role:"status"},state==="failed"?"Не удалось собрать ZIP. Скачайте файлы по отдельности.":state==="done"?"Архив готов к скачиванию.":""));
  }
  function Kit({project,property,zone,children}){
    const id=project.id,main=id==="globus";
    const [opened,open]=useState(false);
    const panel="kit-"+id;
    const preview=h("button",{type:"button",className:"kit-cover","aria-haspopup":"dialog",
      onClick:()=>open(true),"aria-label":"Листать КП · "+nameFor(id)},
      h("img",{className:"kit-paper kit-back",src:pageUrl(id,2),alt:"",loading:"lazy",decoding:"async"}),
      h("img",{className:"kit-paper kit-front",src:pageUrl(id,1),alt:"",loading:"lazy",decoding:"async"}),
      h("span",null,icon("expand"),"Листать КП"));
    const resources=[...common,...Object.keys(supplements[id]??{})];
    const root=main?"div":"section";
    return h(root,{className:"kit"+(main?"":" wrap"),"data-site":id,id:main?undefined:"project-"+id+"/proposal","aria-labelledby":panel},
      h("div",{className:"kit-intro"},
        h("h2",{id:panel},"КП и договор аренды"),
        h("div",{className:"kit-primary",key:id},h(DocumentLink,{id}),h(Folder,{id,property,project}))),
      h("div",{className:"kit-layout"},
        preview,
        h("div",{className:"kit-downloads"},
          h("h3",null,nameFor(id)),
          h("p",null,"КП в PDF и Word, презентация в PowerPoint. На последней странице PDF можно заполнить условия аренды."),
          h("div",{className:"kit-formats"},sales.map((key,i)=>h(Sheet,{key,id,file:key,style:"kit-format"},["PDF","Word","PowerPoint"][i]))),
          h("div",{id:main?"lease":undefined},h(LegalLinks,{id})),
          h("p",{className:"kit-notice"},"Договор и оферта — проекты для согласования. До отправки заполните реквизиты и проверьте условия с юристом. Бланки не являются публичной офертой."))),
      h("div",{className:"kit-extras"},
        resources.map(k=>h(Sheet,{id,key:k,file:k,style:"kit-extra"+(k==="brief"?" choose-brief":"")},kitFile(id,k).title+" · "+({docx:"Word",xlsx:"Excel"}[kitFile(id,k).ext]||kitFile(id,k).ext.toUpperCase()))),
        !main&&id!=="naberezhnaya"&&h(ShareButton,{id,contacts:property,zone})),
      children,
      opened&&h(Preview,{id,dismiss:()=>open(false)}));
  }
  return {Kit,LegalLinks};
}

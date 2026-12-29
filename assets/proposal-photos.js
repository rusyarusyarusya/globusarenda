import {photos, published} from "./media.js";

// Only the current tab owns these URLs. The public gallery reads published,
// never the attachments, and the source file name isn't copied into the offer.
const maxFiles = 4;
const maxBytes = 15 * 1024 * 1024;
async function localImage(file) {
  if (file.size>maxBytes || !["image/jpeg","image/png","image/webp"].includes(file.type)) {
    throw new Error("Выберите JPG, PNG или WebP размером до 15 МБ.");
  }
  const src=URL.createObjectURL(file);
  try {
    const img=new Image();
    img.src=src;
    await img.decode();
    const ratio=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="#ffffff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.89));
    if(!jpeg) throw new Error("Не удалось подготовить изображение");
    return URL.createObjectURL(jpeg);
  } finally {
    URL.revokeObjectURL(src);
  }
}

export function createAttachments({React, asset, saveFile}) {
  const {createElement:h,useRef,useState,useEffect}=React;
  function Attachments({id}) {
    const input=useRef(null);
    const [busy,work]=useState(false);
    const [message,say]=useState("");
    const [images,list]=useState([]);
    const mounted=useRef(true);
    const current=useRef([]);
    function update(urls) {
      current.current=urls;
      photos[id]=[...published[id],...urls.map((url,i)=>[url,"Фото к запросу "+(i+1),"Добавлено составителем КП"])];
      list(urls);
    }
    useEffect(()=>{
      mounted.current=true;
      return ()=>{
        mounted.current=false;
        current.current.forEach(url=>URL.revokeObjectURL(url));
        photos[id]=[...published[id]];
      };
    },[id]);
    async function add(event) {
      const files=Array.from(event.target.files);
      event.target.value="";
      if(!files.length) return;
      if(files.length+images.length>maxFiles) {
        say("Одновременно можно добавить до четырёх фотографий.");
        return;
      }
      work(true);
      say("");
      const next=[];
      try {
        for (const file of files) next.push(await localImage(file));
        if(mounted.current) update([...images,...next]);
        else next.forEach(url=>URL.revokeObjectURL(url));
      } catch {
        next.forEach(url=>URL.revokeObjectURL(url));
        say("Не удалось открыть файл. Выберите JPG, PNG или WebP до 15 МБ.");
      } finally {
        work(false);
      }
    }
    const remove=url=>{
      update(images.filter(item=>item!==url));
      URL.revokeObjectURL(url);
      say("");
    };
    return h("details",{className:"gl-attach"},
      h("summary",null,images.length?"Фото в вашем КП · "+images.length+" из 4":"Добавить свои фотографии в КП"),
      h("p",null,"Например, снимки с просмотра. Добавьте до четырёх файлов JPG, PNG или WebP по 15 МБ. Фото войдут в КП из конструктора и его архив. Готовые бланки в разделе «КП и договор» не изменятся. Они останутся в этой вкладке до смены объекта или перезагрузки. Сайт их не отправляет и не публикует."),
      h("input",{ref:input,type:"file",multiple:true,accept:"image/jpeg,image/png,image/webp",hidden:true,onChange:add}),
      h("div",{className:"gl-uploads"},
        images.map((url,i)=>h("figure",{key:url},
          h("img",{src:url,alt:"Фото к запросу "+(i+1)}),
          h("button",{disabled:busy,onClick:()=>remove(url),"aria-label":"Удалить фото "+(i+1)},"Удалить"))),
        images.length<maxFiles&&h("button",{className:"btn secondary",disabled:busy,onClick:()=>input.current.click()},busy?"Обработка…":"Выбрать фото")),
      h("div",{role:"status"},message || (images.length ? "Фотографии готовы. Выберите формат КП для скачивания." : "")));
  }

  function Worksheet() {
    return h("a",{className:"gl-worksheet",href:asset("Globus-negotiation.docx"),download:"Рабочий лист переговоров.docx"},
      h("span",null,h("strong",null,"Рабочий лист переговоров"),h("small",null,"Сравните условия, отметьте вопросы к осмотру и запишите договорённости.")),
      h("b",null,"Word ↓"));
  }
  return {Attachments,Worksheet};
}

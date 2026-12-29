import {phones as rentalPhones} from "./phones.js";
import { pptx } from "./slides-CrAfH_Vq.js";
import { discussion,briefUrl } from "./river-word.js";
import { publicLink } from "./public-link.js";
import QRCode from "./browser-Mfnuq5tu.js";

const { Slide, packSlides } = pptx;
const navy = "073F57", teal = "006973", sky = "AFEDF1", mist = "ECF8FA", white = "FFFFFF", coral = "B83721";
const head = {color:navy, bold:true}, body = {color:navy};
const light = {color:white, bold:true};

async function imageBytes(source, width, height, jpeg = false) {
  const img = new Image();
  img.src = source;
  await img.decode();
  const canvas = document.createElement("canvas");
  const ratio = Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  canvas.width = width || Math.max(1,Math.round(img.naturalWidth*ratio));
  canvas.height = height || Math.max(1,Math.round(img.naturalHeight*ratio));
  const ctx = canvas.getContext("2d");
  if (jpeg) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const blob = await new Promise(resolve=>canvas.toBlob(resolve,jpeg ? "image/jpeg" : "image/png",.92));
  if (!blob) throw new Error("Не удалось подготовить иллюстрацию");
  return {bytes:new Uint8Array(await blob.arrayBuffer()), aspect:canvas.width/canvas.height};
}

async function floorPlan(asset, zone) {
  const response = await fetch(asset("assets/river-plan.svg"));
  if (!response.ok) throw new Error("Не удалось загрузить план");
  const doc = new DOMParser().parseFromString(await response.text(),"image/svg+xml");
  const labels = Array.from(doc.querySelectorAll("g[id][aria-label]"),group=>{
    const [name,area] = group.getAttribute("aria-label").split(", ");
    return {id:group.id,name,area};
  });
  if (!labels.length) throw new Error("Не удалось прочитать план");
  if (zone) {
    const outline = doc.getElementById(zone.id)?.firstElementChild?.cloneNode(false);
    if (!outline) throw new Error("Зона отсутствует на плане");
    outline.removeAttribute("stroke-dasharray");
    outline.setAttribute("stroke","#"+coral);
    outline.setAttribute("stroke-width","10");
    outline.setAttribute("stroke-linejoin","round");
    outline.setAttribute("fill","none");
    doc.documentElement.append(outline);
  }
  const src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)],{type:"image/svg+xml"}));
  try {
    return {labels, image:(await imageBytes(src,1728,1200)).bytes};
  } finally {
    URL.revokeObjectURL(src);
  }
}

// Differentiate a visitor's local attachments from published photographs, even
// in a mixed deck. Keep full frames and omit filenames and EXIF information.
async function addPhotos(photos, asset, media, create) {
  for (let i=0; i<photos.length; i+=4) {
    const batch = photos.slice(i,i+4);
    const slide = create("Фотографии");
    const cols = Math.min(batch.length,2), w = 900/cols-18, h = batch.length>2 ? 150 : 332;
    for (const [index,[source,caption,description]] of batch.entries()) {
      const local = /^(blob:|data:)/i.test(source);
      const {bytes,aspect} = await imageBytes(local ? source : asset(source),null,null,true);
      const file = "photo-"+(i+index+1)+".jpg";
      media[file] = bytes;
      const x = 39+index%cols*(w+18), y = 114+Math.floor(index/cols)*191;
      const iw = Math.min(w,h*aspect), ih = iw/aspect;
      const label = local ? "Фото к запросу "+(i+index+1)+"  ·  Добавлено составителем КП" : caption;
      slide.box(x,y,w,h,mist);
      slide.image(file,local ? label : description || label,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
      slide.text(label,x,y+h,w,32,14,head);
    }
  }
}

export async function buildSlides({zone,project,property,asset,photos = []}) {
  const {title:focus,tip,label}=discussion(zone);
  const site = publicLink(project.id);
  const url = publicLink(project.id,zone);
  const plan = await floorPlan(asset,zone);
  const media = {"plan.png":plan.image};
  for (const view of ["front","night"]) {
    media[view+".png"] = (await imageBytes(asset("river-"+view+".webp"))).bytes;
  }
  media["brand.png"] = (await imageBytes(asset("brand-river.svg"),128,128)).bytes;
  const code = await QRCode.toDataURL(url,{width:620,margin:4,errorCorrectionLevel:"M",color:{dark:"#073F57",light:"#FFFFFF"}});
  media["qr.png"] = (await imageBytes(code)).bytes;
  const deck = [];
  function create(title, bg=white, cover=false) {
    const slide = new Slide(title,bg);
    deck.push(slide);
    const dark = bg===navy, accent = dark ? sky : teal;
    slide.image("brand.png","Глобус",39,20,26,26,site);
    slide.text(cover ? "КОММЕРЧЕСКОЕ ПРЕДЛОЖЕНИЕ" : project.name,74,20,490,26,13,{color:accent,bold:true,url:site});
    slide.text("НАДЫМ   /   "+String(deck.length).padStart(2,"0"),730,20,191,26,12,{color:accent,align:"r",bold:true});
    slide.text(title,39,cover ? 75 : 55,882,cover ? 64 : 48,cover ? 46 : 32,dark ? light : head);
    slide.line(39,497,921,497,.9,dark ? "357187" : "B1DCE0");
    slide.text("Проект ТЦ  ·  "+project.address,39,500,525,28,11,{color:accent,url:project.mapUrl});
    rentalPhones.forEach((p,i)=>slide.text(p.label,569+178*i,500,174,28,12,{color:accent,align:"r",bold:true,url:p.tel}));
    return slide;
  }

  const cover = create(project.name,mist,true);
  cover.text(project.about || project.address,41,143,840,34,20,body);
  cover.image("front.png","3D по проекту. Главный фасад",283,117,677,406.2,url);
  cover.box(40,233,5,73,teal);
  cover.text(zone?.id==="islands" ? "Вся зона островов" : zone?.name || "Аренда помещений",58,230,260,32,19,head);
  cover.text(zone ? zone.area+" м²" : "Первый этаж",57,261,256,48,31,head);
  cover.text(zone?.description || "Откройте план, чтобы сравнить залы и выбрать место для вашего бизнеса.",40,315,243,104,16,body);
  cover.box(40,436,234,40,teal);
  cover.text("Открыть примерный план",40,436,234,40,15,{...light,align:"ctr",url:zone?url:url+"/plan"});
  cover.text("3D по проекту",634,449,287,28,13,{color:teal,align:"r"});

  const routes = create("Входы и подъезд к зданию",navy);
  routes.image("night.png","3D по проекту. Вечерний вид",329,99,631,378.6,url);
  [
    ["Вход с Набережной","Вход ведёт в общий холл. По проекту слева расположено кафе, справа — магазин."],
    ["Парковка и транспорт","По проекту две парковки на 20 и 7 мест. На Набережной отмечена остановка."],
    ["Разгрузка","Со стороны двора проектом предусмотрен навес для разгрузки."]
  ].forEach(([title,info],i)=>{
    const y = 126+i*117;
    routes.text("0"+(i+1),39,y,32,28,14,{color:sky,bold:true});
    routes.text(title,76,y,284,28,18,light);
    routes.text(info,76,y+30,268,76,15,{color:"D8F1F3"});
  });
  routes.text("3D по проекту  /  вечерний вид",556,449,365,28,13,{color:sky,align:"r"});

  const map = create("Примерный план первого этажа");
  map.image("plan.png","Примерный план первого этажа",39,108,540,375,zone?url:url+"/plan");
  map.text("Проектные площади",608,110,305,34,20,head);
  plan.labels.forEach(({id,name,area},i)=>{
    const active = id===zone?.id, y = 153+i*41;
    const style = {color:active ? white : navy,bold:active,url:publicLink(project.id,{id})};
    map.box(608,y,313,38,active ? coral : mist);
    map.text(id==="islands"?"Вся зона островов":name,619,y,192,38,14.5,style);
    map.text(area,806,y,104,38,14.5,{...style,bold:true,align:"r"});
  });
  map.text("Нажмите на зону, чтобы открыть её на сайте. Для островов указана общая площадь. Размер одной точки обсудим отдельно.",608,402,313,79,14,{color:teal});

  await addPhotos(photos,asset,media,create);
  const terms = create(focus);
  terms.box(39,109,882,49,mist);
  terms.box(39,109,5,49,teal);
  terms.text(tip,56,109,850,49,16,body);
  const rows = [
    ["Параметр","Что указать","Ваши пожелания"],
    ["Помещение",zone?.id==="islands"?"Укажите площадь одного острова":"Расположение и площадь",zone?.id==="islands"?"Остров · ______ м²":label],
    ["Формат бизнеса","Вид деятельности и режим работы",""],
    ["Инженерные условия","Мощность, вода, вентиляция",""],
    ["Сроки","Начало аренды, срок и время на ремонт",""],
    ["Бюджет","Ставка и состав ежемесячных платежей",""],
  ];
  terms.table("Лист пожеланий",39,165,[188,354,340],[38,52,52,52,52,52],rows.map((row,i)=>row.map((value,j)=>({
    value,bold:!i||!j,color:i ? navy : white,size:15,background:i ? j===2 ? "D4F5F6" : mist : navy
  }))));
  terms.text("Заполните правую колонку. Условия аренды согласуем индивидуально.",39,465,590,25,13,{color:teal});
  terms.box(679,464,242,27,teal);
  terms.text("Лист для обсуждения · PDF",679,464,242,27,14,{...light,align:"ctr",url:briefUrl});

  const contact = create("Обсудим аренду?",navy);
  const selection = label || "Подбор помещения";
  const subject = encodeURIComponent(project.name+" — "+selection);
  contact.text(selection,39,125,563,42,23,{color:sky,bold:true});
  contact.text("Пришлите заполненную таблицу или позвоните нам. Уточним доступность места и обсудим бюджет, сроки и подготовку помещения.",39,174,520,86,18,{color:white});
  const channels = [
    ...rentalPhones.map(p=>["Телефон",p.label,p.tel]),
    ["Почта",property.email,"mailto:"+property.email+"?subject="+subject],
    ["ВКонтакте",property.vk.replace(/^https?:\/\//,""),property.vk],
  ];
  channels.forEach(([key,value,link],i)=>{
    contact.text(key,39,271+i*43,119,38,16,{color:sky,url:link});
    contact.text(value,165,271+i*43,400,38,21,{...light,url:link});
  });
  contact.image("qr.png","Открыть на сайте",628,114,255,255,url);
  contact.text(zone ? "Открыть выбранную зону" : "Открыть страницу проекта",580,380,350,44,17,{...light,align:"ctr",url});
  contact.text("Предложение не является публичной офертой.",39,451,802,28,13,{color:sky});
  return packSlides(deck,media);
}

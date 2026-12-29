import {phones as rentalPhones} from "./phones.js";
// PowerPoint uses editable text, tables and vector shapes. All units are
// points on a 960 × 540 slide. Images keep the full, uncropped frame.
import QR from "./browser-Mfnuq5tu.js";
import { A as fields, E as asset, N as layouts } from "./index-Dt-WTfA-.js";
import { a as eventsTitle, i as eventPhotos, r as collage, t as drawPlan } from "./printPlan-CCicy3k0.js";
import { visit, viewingKit } from "./sales-media.js";
import { publicLink } from "./public-link.js";

const ink="171916", gold="FFCC32", ivory="F6F5EF", white="FFFFFF";
const darkText="4F524B", lightText="D6D7D0", green="00644A";
const bold={color:ink,bold:true}, muted={color:darkText};
const center={...bold,align:"ctr"}, highlight={bold:true,color:gold};
const number=n=>String(n).padStart(2,"0");

async function load(file) {
  const response=await fetch(asset(file),{mode:"same-origin"});
  if(!response.ok) throw new Error("Не удалось открыть иллюстрацию");
  return new Uint8Array(await response.arrayBuffer());
}

async function illustration(file) {
  const image=new Image();
  image.src=asset(file);
  await image.decode();
  const canvas=document.createElement("canvas");
  canvas.width=image.naturalWidth;
  canvas.height=image.naturalHeight;
  canvas.getContext("2d").drawImage(image,0,0);
  return Uint8Array.from(atob(canvas.toDataURL("image/jpeg",.92).split(",")[1]),c=>c.charCodeAt(0));
}

function plan(slide,property) {
  const scale=1.08, x=v=>38+scale*v, y=v=>141+scale*v;
  const dot=(u,v,r,color)=>slide.box(x(u-r),y(v-r),2*r*scale,2*r*scale,color,true);
  slide.group("Примерный план помещений",38,141,528*scale,308*scale,()=>drawPlan(property,{
    fill:(u,v,w,h,c)=>slide.box(x(u),y(v),w*scale,h*scale,c),
    wall:(u,v,a,b,w,c)=>slide.line(x(u),y(v),x(a),y(b),w*scale,c),
    dot:(u,v,r)=>dot(u,v,r,ink),
    label:(t,u,v,s,faint)=>slide.text(t,x(u)-92,y(v)-s*1.16,184,s*1.56,s*scale,{...center,bold:!faint,color:faint?darkText:ink})
  },{
    destination:"free",
    draw(points){
      // Editable green dashes follow the same waypoints as the printed plan.
      points.slice(1).forEach(([u,v],i)=>{
        const [a,b]=points[i], dx=u-a, dy=v-b, distance=Math.hypot(dx,dy);
        if(!distance) return;
        for(let d=0; d<distance; d+=10){
          const t=d/distance, end=Math.min(d+6,distance)/distance;
          slide.line(x(a+dx*t),y(b+dy*t),x(a+dx*end),y(b+dy*end),3,green);
        }
      });
      const [u,v]=points.at(-1);
      dot(u,v,5.4,green);
      dot(u,v,2,white);
    }
  }));
}

// Never use photos attached by a visitor as an image of the property.
function showPhoto(slide,media,photo,x,y,w,h) {
  media[photo.file]=photo.data;
  const [iw,ih]=photo.fit(w,h);
  slide.image(photo.file,photo.title,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
}

function gallery(create,media,photos) {
  for(let i=0;i<photos.length;i+=2){
    const pair=photos.slice(i,i+2);
    const slide=create(visit.photoHeading(pair),pair[0].personal?"Приложение арендатора":"Торговый центр");
    const width=pair.length===1?884:434;
    pair.forEach((photo,n)=>{
      const x=38+450*n;
      slide.box(x,132,width,264,ivory);
      showPhoto(slide,media,photo,x,132,width,264);
      slide.text(photo.title,x,399,width,33,photo.title.length>38?13:16,bold);
      if(photo.caption)slide.text(photo.caption,x,431,width,52,13,muted);
    });
  }
}

function request(slide,options) {
  const tip=options?.pricing==="suggest"
    ? "Вы предложили бюджет. Ставку, состав платежей и срок аренды согласуем вместе."
    : "Заполните нужные строки в PowerPoint и пришлите файл нам. Ставку можно запросить или предложить.";
  slide.text(tip,39,119,880,29,15,muted);
  const rows=fields(options).map(([name,value],index)=>[
    {value:name.replace("₽","руб."),size:13,bold:true,background:index===5?gold:"EFEEE7"},
    {value:value||"—",size:value.length>55?12.5:14,bold:index===5,color:value?ink:darkText,background:index===5?"FFF3C8":"F9F9F6"}
  ]);
  const heights=[54,46,46,46];
  slide.table("Помещение и срок",38,163,[163,271],heights,rows.slice(0,4));
  slide.table("Ставка и бюджет",488,163,[163,271],heights,rows.slice(4,8));
  slide.table("Дополнительные пожелания",38,363,[163,721],[49,68],rows.slice(8));
}

export async function buildZavDeck({Slide,packSlides},property,options) {
  const web=publicLink(property.id);

  const [kit,brand,map,events,layout]=await Promise.all([
    viewingKit(property,asset),load("brand.png"),QR.toDataURL(property.mapUrl,{width:540,margin:4}),
    eventPhotos(property,load),options?.layout?load("idea-"+options.layout+".png"):null
  ]);
  const media={"brand.png":brand,"gallery.png":kit.qr,
    "map.png":Uint8Array.from(atob(map.split(",")[1]),c=>c.charCodeAt(0))};
  const photos=kit.pages.flat().map((photo,i)=>({...photo,file:"photo-"+(i+1)+".jpg"}));
  const attachments=photos.filter(p=>p.personal);
  const [first,...others]=photos.filter(p=>!p.personal);
  const deck=[];
  function create(title,category,bg=white,cover=false) {
    const slide=new Slide(title,bg);
    deck.push(slide);
    const dark=bg===ink, text=dark?white:ink;
    slide.image("brand.png","Глобус",37,20,32,32,web);
    slide.text("Глобус",77,18,145,24,18,{bold:true,color:text,url:web});
    slide.text("А Р Е Н Д А",78,40,95,11,8.5,{color:text,bold:true});
    slide.text(category.toUpperCase(),254,21,661,31,12,{align:"r",bold:true,color:dark?gold:ink});
    if(!cover)slide.text(title,36,65,887,56,36,{bold:true,color:text});
    return slide;
  }

  const cover=create("Помещение с витриной","Коммерческое предложение",gold,true);
  cover.text("ТЦ «Глобус»",36,108,390,59,50,bold);
  cover.text("на Заводской",36,161,390,59,50,bold);
  cover.line(39,247,97,247,4,ink);
  cover.text("Две зоны на этаже",38,269,377,42,25,bold);
  cover.text("Витрина у «Монетки»\nи правое крыло по запросу",39,318,336,62,20,{color:ink});
  cover.box(38,391,266,45,ink);
  cover.text("Обсудить просмотр",38,391,266,45,16,{...center,color:white,url:kit.email});
  cover.text("Фото на Яндекс Картах",39,446,260,26,15,{...bold,url:visit.gallery});
  if(first) {
    showPhoto(cover,media,first,437,68,485,325);
    cover.text(first.title,437,396,485,34,15,{...bold,align:"r"});
    if(first.caption)cover.text(first.caption,437,430,485,48,13,{color:ink,align:"r"});
  } else {
    media["facade.png"]=await load("facade.png");
    cover.image("facade.png","3D-модель фасада",355,130,605,605/2.22,web);
    cover.text("3D-модель фасада",565,429,357,26,13,{...bold,align:"r",url:web});
  }
  gallery(create,media,others);

  const route=create("Как найти витрину в зоне 1","Первый этаж");
  plan(route,property);
  [["Общий вход","Войдите под красным козырьком. Напротив будет кафе."],
   ["Поворот направо","Пройдите вдоль коридора. Слева увидите «Тундру»."],
   ["Зона 1 · Витрина","Сразу за «Тундрой», перед входом в «Монетку»."]].forEach(([title,text],i)=>{
    const y=150+109*i;
    route.box(633,y,32,28,gold);
    route.text(number(i+1),633,y,32,28,13,center);
    route.text(title,677,y,242,28,17,bold);
    route.text(text,677,y+28,247,63,15,muted);
  });
  route.text("Открыть план на сайте",633,456,290,28,14,{bold:true,color:green,url:web+"#spaces/free"});
  route.text("Примерный план без масштаба",52,448,334,21,13,bold);

  const optionsPage=create("Какую зону посмотреть?","Два варианта размещения");
  kit.zones.forEach(({title,description,action,email},index)=>{
    const x=38+451*index;
    optionsPage.box(x,140,433,296,index?ivory:gold);
    optionsPage.text(title,x+19,155,396,44,23,{...bold,url:web+(index?"#spaces/east":"#spaces/free")});
    optionsPage.line(x+20,211,x+411,211,1,index?"C5C5BC":"C59E20");
    optionsPage.text(description,x+20,217,386,132,18,{color:ink});
    optionsPage.text("Открыть примерный план",x+21,315,355,36,15,{bold:true,color:green,url:web+(index?"#spaces/east":"#spaces/free")});
    optionsPage.box(x+20,361,339,50,ink);
    optionsPage.text(action,x+20,361,339,50,16,{...center,color:white,url:email});
  });
  optionsPage.text("Укажите номер зоны в пожеланиях. Площадь, дату передачи и ставку согласуем отдельно.",39,445,882,35,15,muted);
  const traffic=create("Кто приходит в торговый центр","Соседи по центру",ink);
  traffic.box(38,141,420,270,gold);
  traffic.text("«Монетка»",60,161,376,36,25,bold);
  traffic.text("Магазин в конце коридора",61,200,375,31,16,bold);
  traffic.text("Покупатели идут от общего входа мимо витрины. На просмотре оцените видимость вывески со стороны входа и магазина.",61,248,363,120,20,{color:ink});
  const hall=property.tenants.find(t=>t.id==="hall");
  traffic.text("Globus Music Hall",489,161,430,36,25,{...bold,color:white});
  traffic.text("Кафе напротив главного входа",490,200,426,31,16,highlight);
  if(property.audience){
    traffic.text("15",488,240,213,58,43,highlight);
    traffic.text("4",718,240,195,58,43,highlight);
    traffic.text("дат в афише\nдекабря 2026",490,302,208,48,17,{color:white});
    traffic.text("квиза среди\nэтих анонсов",719,302,200,48,17,{color:white});
  }
  if(hall?.events)traffic.text("Календарь · PDF",490,366,178,32,16,{...highlight,url:web+"Globus-events.pdf"});
  traffic.text("Отзывы о кафе",689,366,226,32,16,{...highlight,url:"https://yandex.ru/maps/org/globus/90152552865/reviews/"});
  traffic.text("По афише кафе. Чтобы оценить поток у витрины, сравните число проходов днём и перед игрой.",39,430,883,48,15,{color:lightText});
  const kitchen=create("Каменные тандыры в аренду","Кухня Globus на Заводской",ivory);
  const ovenLink=web+"#tandoor";
  media["tandoor.png"]=await load("assets/tandoor.png");
  kitchen.image("tandoor.png","Иллюстрация каменного тандыра",38,144,425,255,ovenLink);
  kitchen.text("Иллюстрация",39,407,420,23,12,muted);
  kitchen.text("Для кафе или пекарни",494,143,424,40,24,bold);
  kitchen.text("На кухне Globus можно арендовать каменные тандыры и готовить лепёшки, самсу и другие блюда без покупки печей.",495,194,420,113,18,{color:ink});
  kitchen.text("Обсудим график, объём заказов и стоимость аренды. Открыты и к другим вариантам сотрудничества.",495,308,420,98,17,muted);
  kitchen.box(494,411,423,50,gold);
  kitchen.text("Связаться по поводу кухни",499,423,413,31,17,{...center,url:ovenLink});


  if(property.loadingNote){
    const service=create("Витрина и приём поставок","Объект в 3D",ivory);
    for(const [i,key,title,description] of [
      [0,"space","Витрина со стороны коридора","Размер помещения и место для вывески уточним вместе на просмотре."],
      [1,"dock","Ворота на правом выступе здания","Для разгрузки согласуем время, габариты автомобиля и маршрут до помещения."]
    ]){
      const x=38+450*i;
      const file=key+".jpg";
      media[file]=await illustration("view-"+key+".webp");
      service.box(x,134,434,242,"FFCD35");
      service.image(file,"3D · "+title,x+(434-242*1080/875)/2,134,242*1080/875,242,web+"#photos");
      service.text(title,x,386,434,31,18,bold);
      service.text(description,x,420,428,58,15,muted);
    }
  }

  if(events){
    const slide=create(eventsTitle,"Globus Music Hall",ink);
    const group=collage(events,true);
    group.frames.forEach(({data,type,caption,x,y,w,h},i)=>{
      const key="evening-"+i+"."+type;
      media[key]=data;
      slide.image(key,caption||eventsTitle,(960-group.width)/2+x,303-group.height/2+y,w,h,property.vk);
    });
  }
  if(layout){
    const kind=options.layout;
    const slide=create(layouts[kind].purpose||"Помещение без мебели","Вариант размещения",ivory);
    media["layout.png"]=layout;
    slide.image("layout.png",slide.title,512,108,395,395*1240/1330);
    slide.text("Что уточнить на просмотре",40,182,463,48,23,bold);
    slide.text({
      coffee:"Где подключить кофемашину к воде и электросети? Сколько места останется для выдачи заказов?",
      flowers:"Где разместить витрину и холодильник? Можно ли подвести воду к рабочему столу?",
      empty:"Каковы размеры помещения? Где расположены розетки и какие коммуникации доступны?"
    }[kind],41,230,403,129,19,{color:ink});
    slide.text("3D-эскиз для обсуждения. Назначение помещения и оснащение согласуем отдельно.",41,391,403,73,15,muted);
  }

  const checklist=create(visit.heading,"Фотографии и осмотр");
  checklist.text("Скачать лист вопросов",666,79,250,33,15,{bold:true,color:green,url:web+"Globus-brief-globus.pdf",align:"r"});
  checklist.box(38,136,315,342,ink);
  checklist.text(visit.galleryTitle,52,147,287,34,19,{...center,color:white});
  checklist.image("gallery.png","Снимки на Яндекс Картах",98,193,195,195,visit.gallery);
  checklist.box(51,406,289,52,gold);
  checklist.text(visit.galleryLink,51,406,289,52,14,{...center,url:visit.gallery});
  visit.checklist.forEach(([title,text],i)=>{
    const y=136+i*87;
    checklist.box(389,y+3,36,29,gold);
    checklist.text(number(i+1),389,y+3,36,29,14,center);
    checklist.text(title,440,y,480,32,19,bold);
    checklist.text(text,440,y+32,475,44,16,muted);
  });

  gallery(create,media,attachments);
  request(create("Пожелания арендатора",options?"Предварительный запрос":"Бланк для заполнения"),options);

  const contact=create("Договоримся о просмотре","Отдел аренды",ink);
  contact.text("Выберите удобный способ связи. Обсудим время встречи и условия аренды.",39,122,883,34,18,{color:white});
  [...rentalPhones.map(p=>["Телефон",p.label,p.tel]),["Почта",property.email,kit.email],
    ["ВКонтакте",property.vk.replace(/^https?:\/\//,""),property.vk]].forEach(([name,value,url],i)=>{
    const y=166+i*69;
    contact.text(name,40,y,473,21,13,highlight);
    contact.text(value,39,y+21,517,42,26,{...bold,color:white,url});
  });
  contact.image("map.png","Яндекс Карты",633,180,218,218,property.mapUrl);
  contact.text("Открыть на Яндекс Картах",563,409,358,29,16,{...highlight,align:"ctr",url:property.mapUrl});
  contact.text("Все условия согласуем индивидуально. Предложение не является публичной офертой.",39,452,880,26,13,{color:lightText});

  const date=new Date().toLocaleDateString("ru-RU",{timeZone:"Asia/Yekaterinburg",dateStyle:"long"});
  deck.forEach((slide,i)=>{
    const fg=slide.bg===ink?lightText:ink;
    slide.line(38,494,922,494,.75,slide.bg===ink?"656761":slide.bg===gold?"BA9211":"CBCBC3");
    slide.text(property.address,38,499,330,33,12,{bold:true,color:fg,url:property.mapUrl});
    if(i===0)slide.text(date,375,499,185,33,12,{color:fg});
    if(slide===route)slide.text("Пунктир — путь к зоне 1",367,499,170,33,11,muted);
    rentalPhones.forEach((p,col)=>slide.text(p.label,540+151*col,499,147,33,11.5,{bold:true,align:"r",color:fg,url:p.tel}));
    slide.text(number(i+1)+"  /  "+number(deck.length),846,499,76,33,12,{bold:true,align:"r",color:fg});
  });
  return packSlides(deck,media);
}

import {phones as rentalPhones} from "./phones.js";
// A4 proposal for Zavodskaya. All assets are resolved by the caller, so the
// same renderer can be used on Pages and in the single-file offline edition.
import { visit } from "./sales-media.js";
import { publicLink } from "./public-link.js";
import { a as eventTitle, r as photoLayout, t as renderPlan } from "./printPlan-CCicy3k0.js";

const ink = "#191915", gold = "#ffce32", muted = "#54564f", white = "#ffffff";
const warm = "#f6f5ef", cream = "#fff3c6", rule = "#d8dad1";
const count = value => String(value).padStart(2,"0");

export async function renderProposal({
  doc, logo, qr, property, fields, customized, kit, routes, notice, extras, events, load
}) {
  const left = 34, pageWidth = doc.internal.pageSize.getWidth();
  const right = pageWidth-left, width = right-left;
  const site = publicLink(property.id);
  const email = "mailto:"+property.email;
  const formattedDate = new Date().toLocaleDateString("ru-RU",{
    day:"numeric",month:"long",year:"numeric",timeZone:"Asia/Yekaterinburg"
  });
  // Never turn an image attached by a visitor into a photo of the property.
  const images = kit.pages.flat();
  const shared = images.filter(photo => !photo.personal);
  const local = images.filter(photo => photo.personal);
  const cover = shared.shift();
  const facade = cover ? null : await load("facade.png");

  const type = (size, color=ink, bold=false) =>
    doc.setFont("Manrope",bold?"bold":"normal").setFontSize(size).setTextColor(color);
  const box = (x,y,w,h,color) => doc.setFillColor(color).rect(x,y,w,h,"F");
  const line = (x,y,w,color=rule) => doc.setDrawColor(color).setLineWidth(.65).line(x,y,x+w,y);
  const hit = (x,y,w,h,url) => doc.link(x,y,w,h,{url});
  const label = (value,x,y,size,color=ink,weight=true,align="left") =>
    type(size,color,weight).text(value,x,y,{align});
  function copy(value,x,y,w,size=11.5,color=muted,leading=16,bold=false) {
    const rows=type(size,color,bold).splitTextToSize(value,w);
    if(rows.length) doc.text(rows,x,y,{lineHeightFactor:leading/size});
    return y+leading*rows.length;
  }
  function link(value,url,x,y,size=11,color=ink,bold=true) {
    label(value,x,y,size,color,bold);
    const end=x+doc.getTextWidth(value)+14;
    doc.setDrawColor(color).setLineWidth(1.05).line(end-7,y,end,y-7);
    doc.lines([[7,0],[0,7]],end-7,y-7);
    hit(x,y-size-4,end-x,size+10,url);
  }
  function coverTitle(value,x,y,w,size) {
    const natural=type(size,ink,true).getTextWidth(value);
    label(value,x,y,Math.min(size,size*w/natural));
  }
  function photoFrame(photo,x,y,w,h,bg=warm) {
    const [iw,ih]=photo.fit(w,h);
    box(x,y,w,h,bg);
    doc.addImage(photo.data,"JPEG",x+(w-iw)/2,y+(h-ih)/2,iw,ih);
  }
  function header(index,total) {
    if(!index) box(0,0,pageWidth,503,gold);
    doc.addImage(logo,"PNG",left,22,34,34,"logo","FAST");
    label("Глобус",75,39,17);
    label("А Р Е Н Д А",76,53,7.5);
    hit(left,20,118,39,site);
    label("Коммерческое предложение",right,36,11,ink,true,"right");
    label(formattedDate,right,52,10,muted,false,"right");
    line(left,70,width,index?rule:"#cb9f17");
    line(left,800,width);
    const small=Math.min(8.2,8.2*(width-62)/type(8.2).getTextWidth(notice));
    label(notice,left,820,small,muted,false);
    label(count(index+1)+" / "+count(total),right,821,10,ink,true,"right");
  }
  function heading(text,detail=property.name+"   /   "+property.address) {
    coverTitle(text,left,119,width,31.5);
    label(detail,left,143,11,muted,false);
    hit(left,128,width,20,property.mapUrl);
  }
  function contact(title,href=email) {
    box(left,714,width,69,gold);
    label(title,left+15,740,14);
    label(property.email,left+15,764,11.5,ink,false);
    hit(left,714,300,69,href);
    rentalPhones.forEach((p,row)=>{
      label(p.label,right-17,733+row*20,13,ink,true,"right");
      hit(right-190,717+row*20,190,20,p.tel);
    });
    label(property.vk.replace(/^https?:\/\//,""),right-17,772,10.5,ink,false,"right");
    hit(right-190,757,190,23,property.vk);
  }

  function titlePage() {
    label("АРЕНДА В ТЦ «ГЛОБУС»    /    ЗАВОДСКАЯ",left,102,10.5);
    link("Фото на Яндекс Картах",routes.gallery,right-145,102,10.5);
    coverTitle("Аренда на Заводской",left,159,width,44);
    link(property.address,property.mapUrl,left,189,15);
    if(cover) {
      const [cw,ch]=cover.fit(width,260);
      const title=(cover.title||"ТЦ «Глобус»").trim().replace(/\s+/g," ");
      const caption=(cover.caption||"").trim().replace(/\s+/g," ");
      const portrait=cw/ch<1.32;
      if(portrait) {
        const side=Math.min(cw,277);
        photoFrame(cover,left,210,side,266,cream);
        const x=left+side+20;
        const lines=type(15.5,ink,true).splitTextToSize(title,right-x).length;
        const start=lines>3 ? 231 : 246;
        const bottom=copy(title,x,start,right-x,15.5,ink,22,true);
        if(caption) copy(caption,x,bottom+5,right-x,10.5,ink,14);
      } else {
        const text=title+(caption ? " · "+caption : "");
        const lines=type(10.5).splitTextToSize(text,width).length;
        const height=251-lines*14;
        photoFrame(cover,left,210,width,height,cream);
        copy(text,left,230+height,width,10.5,ink,14);
      }
    } else {
      doc.addImage(facade,"PNG",0,190,pageWidth,pageWidth/2.22,"facade","FAST");
      label("Общий вход под красным козырьком",left,477,11);
      label("3D-визуализация",right,477,10,ink,false,"right");
    }
    label("Зона 1 · По пути в «Монетку»",left,550,23);
    link("Схема входа",site+"#spaces/free",right-100,548,11);
    copy(property.vacancy.description,left,577,width,13,ink,19);
    box(left,612,width,50,cream);
    label("Зона 2",left+13,642,13);
    copy("Справа от «Монетки» на плане. До просмотра уточните, свободно ли помещение и где вход.",left+84,634,width-102,11.5,ink,15);
    hit(left,612,width,50,site+"#spaces/east");
    box(left,676,width,108,ink);
    label("По вопросам аренды",left+16,703,11,gold);
    rentalPhones.forEach((p,col)=>{
      label(p.label,left+16+col*170,735,14.5,white);
      hit(left+10+col*170,714,167,28,p.tel);
    });
    link(property.email,email,left+16,760,11,white,false);
    link("ВКонтакте",property.vk,left+236,760,11,white);
    label("Яндекс",right-111,723,11,white,true,"right");
    label("Карты",right-111,739,11,white,true,"right");
    doc.addImage(qr,"PNG",right-96,688,84,84,"map","FAST");
    hit(right-164,676,164,108,property.mapUrl);
  }

  function floorPage() {
    heading("Примерный план помещений");
    const top=167;
    doc.saveGraphicsState();
    doc.setLineCap("square");
    renderPlan(property,{
      fill:(x,y,w,h,color)=>box(left+x,top+y,w,h,color),
      wall:(x,y,x2,y2,weight,color)=>doc.setDrawColor(color).setLineWidth(weight).line(left+x,top+y,left+x2,top+y2),
      dot:(x,y,r)=>doc.setFillColor(ink).circle(left+x,top+y,r,"F"),
      label:(name,x,y,size,secondary)=>label(name,left+x,top+y,size,secondary?muted:ink,!secondary,"center")
    });
    doc.restoreGraphicsState();
    hit(left,top,width,158,site+"#spaces");
    link("Открыть примерный план",site+"#spaces",left,350);
    link("Маршрут на машине",routes.drive,left+186,350);
    link("Пройти пешком",routes.walk,left+376,350);

    const audience=property.audience;
    label("Днём за продуктами, вечером в кафе",left,405,22);
    copy("По соседству работают продуктовый магазин «Монетка» и кафе Globus Music Hall. В кафе проходят квизы и другие мероприятия.",left,431,width,12,ink,17);
    if(audience) {
      box(left,474,width,92,ink);
      label("15 дат",left+15,518,28,gold);
      label("в афише декабря 2026 года",left+15,544,11,white,false);
      box(left+width/2,491,.75,56,"#6a6b61");
      label("4 квиза",left+width/2+18,518,28,gold);
      label("и 7 корпоративов за месяц",left+width/2+18,544,11,white,false);
    }
    link("Каменные тандыры в аренду",site+"#tandoor",left,584,11.5);
    copy("На кухне Globus можно готовить выпечку и другие блюда без покупки печей. Обсудим график, стоимость аренды и другие варианты сотрудничества.",left,600,width,10.5,muted,13);
    const hall=property.tenants.find(item=>item.id==="hall");
    link("Календарь · PDF",site+"Globus-events.pdf",left,634);
    if(hall?.events) link("Афиша Globus Music Hall",hall.events,left+182,634);
    link("Отзывы о кафе","https://yandex.ru/maps/org/globus/90152552865/reviews/",left+376,634);
    if(property.loadingNote) {
      label("Разгрузка",left,675,15);
      copy(property.loadingNote,left+110,673,width-110,11,ink,15);
    }
    contact(visit.booking,kit.email);
  }

  function visitPage() {
    heading(visit.heading);
    box(left,163,width,144,ink);
    label(visit.galleryTitle,left+17,199,20,white);
    copy(visit.galleryText,left+17,224,width-176,11,white,14);
    box(left+17,249,228,39,gold);
    link(visit.galleryLink,visit.gallery,left+30,273,11);
    hit(left+17,249,228,39,visit.gallery);
    link("Адрес в 2ГИС","https://2gis.ru/search/"+encodeURIComponent(property.address),left+264,273,11,white);
    doc.addImage(kit.qr,"PNG",right-130,177,116,116,"gallery","FAST");
    hit(right-130,177,116,116,visit.gallery);
    const panel=(width-10)/2;
    kit.zones.forEach(({title,description,action,email},index)=>{
      const x=left+index*(panel+10);
      box(x,318,panel,120,index?warm:cream);
      link(title,site+(index?"#spaces/east":"#spaces/free"),x+12,341,12.4);
      copy(description,x+12,363,panel-24,10.5,muted,13.5);
      link(action,email,x+12,424,10.6);
    });
    label("Что проверить на месте",left,468,17);
    link("Заполнить лист вопросов",site+"Globus-brief-globus.pdf",right-162,467,10.4);
    visit.checklist.forEach(([name,detail],index)=>{
      const y=482+index*42;
      line(left,y,width);
      doc.setDrawColor(ink).setLineWidth(.9).rect(left+2,y+16,12,12);
      label(name,left+28,y+26,11);
      copy(detail,left+175,y+18,width-177,10.6,muted,14);
    });
    line(left,650,width);
    label("Мои заметки",left,676,11.5);
    line(left,698,width);
    contact(visit.booking,kit.email);
  }

  function formPage() {
    heading("Пожелания арендатора");
    copy(customized ? "Проверьте ваши параметры и пришлите КП по почте. Можно приложить свой проект договора."
      : "Заполните от руки или соберите КП на сайте. Можно приложить свой проект договора.",left,170,width,11,ink);
    box(left,191,width,32,ink);
    label("Параметр",left+12,212,10.5,white);
    label(customized?"Ваш запрос":"Ваши пожелания",left+185,212,10.5,gold);
    // Keep long values intact, with equal padding above and below each answer.
    const content=width-199, available=399;
    let size=11.5, rows, padding;
    do {
      rows=fields.map(([key,value])=>({key,lines:type(size).splitTextToSize(value||" ",content)}));
      padding=(available-rows.reduce((n,r)=>n+r.lines.length*size*1.3,0))/rows.length;
      if(padding>=10) break;
      size-=.25;
    } while(size>7);
    let y=223;
    for(const {key,lines} of rows) {
      const height=lines.length*size*1.3+padding;
      box(left,y,172,height,warm);
      label(key,left+12,y+height/2+3.6,10.5);
      type(size).text(lines,left+185,y+padding/2+size,{lineHeightFactor:1.3});
      y+=height;
      line(left,y,width);
    }
    link("Собрать КП на сайте",site+"#documents",left,653,11.5);
    link("Google Карты",routes.navigator,left+182,653,11.5);
    if(routes.coords) {
      label("GPS-ориентир · центр карты",right,650,9.5,muted,false,"right");
      label(routes.coords,right,668,11,ink,true,"right");
      hit(right-160,634,160,40,property.mapUrl);
    }
    copy("В пожеланиях укажите номер зоны. Ставку, срок и расходы согласуем в договоре.",left,693,width,10.75);
    contact(customized?"Обсудим ваши условия":"Предложите свои условия");
  }

  function photoPage(pair) {
    heading(visit.photoHeading(pair));
    const step=566/pair.length;
    pair.forEach((photo,index)=>{
      const top=164+index*step;
      const title=(photo.title||"ТЦ «Глобус»").trim().replace(/\s+/g," ");
      const caption=(photo.caption||"").trim().replace(/\s+/g," ");
      const rows=type(12,ink,true).splitTextToSize(title,width).length;
      const notes=caption ? type(10.5).splitTextToSize(caption,width).length : 0;
      const height=step-32-rows*17-notes*14;
      photoFrame(photo,left,top,width,height);
      const end=copy(title,left,top+height+20,width,12,ink,17,true);
      if(caption) copy(caption,left,end+1,width,10.5,muted,14);
    });
    if(pair[0].personal) label("Добавлено составителем КП",left,761,10.5,muted);
    else link("Галерея объекта",site+"#photos",left,761);
    link(visit.galleryLink,visit.gallery,right-206,761);
  }
  async function extraPage(item) {
    heading(item.title);
    const image=await load(item.image);
    const info=doc.getImageProperties(image);
    const ratio=Math.min(width/info.width,473/info.height);
    const iw=ratio*info.width, ih=ratio*info.height;
    box(left,167,width,473,item.concept?cream:warm);
    doc.addImage(image,info.fileType,left+(width-iw)/2,167+(473-ih)/2,iw,ih);
    label(item.badge,left,666,12);
    copy(item.caption,left,690,width,11,muted,15);
    link("Фото на Яндекс Картах",visit.gallery,left,768);
  }
  function eventPage() {
    heading(eventTitle);
    const layout=photoLayout(events,false);
    const x=left+(width-layout.width)/2;
    for(const frame of layout.frames) {
      doc.addImage(frame.data,frame.type==="jpg"?"JPEG":"PNG",x+frame.x,159+frame.y,frame.w,frame.h);
    }
    link("Группа кафе ВКонтакте",property.vk,left,784);
  }
  const pages=[titlePage,floorPage];
  function addPhotos(list) {
    for(let i=0;i<list.length;i+=2) pages.push(()=>photoPage(list.slice(i,i+2)));
  }
  addPhotos(shared);
  if(events) pages.push(eventPage);
  pages.push(visitPage,formPage);
  addPhotos(local);
  for(const item of extras) pages.push(()=>extraPage(item));
  for(let i=0;i<pages.length;i++) {
    if(i) doc.addPage();
    header(i,pages.length);
    await pages[i]();
  }
  return doc.output("blob");
}

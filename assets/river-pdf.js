import {phones as rentalPhones} from "./phones.js";
// Render locally, including the print QR and fonts. Keep drawings, project
// photographs and files attached by visitors visibly distinct on every sheet.
import { jsPDF } from "./jspdf.es.min-B3wgwqTW.js";
import QRCode from "./browser-Mfnuq5tu.js";

import { discussion,briefUrl } from "./river-word.js";
import { publicLink } from "./public-link.js";
const ink = "#073F57", teal = "#006973", slate = "#325968", mist = "#EDF8FA";
const white = "#FFFFFF", aqua = "#AFEAF0", rule = "#CAECEF", coral = "#B83721";

async function localFile(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Не удалось загрузить материалы КП");
  return response;
}

async function loadFont(doc, asset, weight) {
  const name = "Manrope-" + weight + ".ttf";
  const data = new Uint8Array(await (await localFile(asset("fonts/" + name))).arrayBuffer());
  let binary = "";
  for (let i=0; i<data.length; i+=8192) binary += String.fromCharCode(...data.subarray(i,i+8192));
  doc.addFileToVFS(name,btoa(binary));
  doc.addFont(name,"Manrope",weight === "Bold" ? "bold" : "normal");
}

async function raster(src, width, height, { transparent = false, crop = false } = {}) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!transparent) {
    ctx.fillStyle = mist;
    ctx.fillRect(0,0,width,height);
  }
  const ratio = (crop ? Math.max : Math.min)(width/image.naturalWidth,height/image.naturalHeight);
  const w = image.naturalWidth * ratio, h = image.naturalHeight * ratio;
  ctx.drawImage(image,(width-w)/2,(height-h)/2,w,h);
  return canvas.toDataURL(transparent ? "image/png" : "image/jpeg",0.94);
}

async function planImage(asset, zone) {
  const raw = await (await localFile(asset("assets/river-plan.svg"))).text();
  const doc = new DOMParser().parseFromString(raw,"image/svg+xml");
  if (doc.documentElement.localName !== "svg") throw new Error("Не удалось прочитать схему этажа");
  if (zone) {
    const shape = doc.getElementById(zone.id)?.firstElementChild;
    if (!shape) throw new Error("Проверьте выбранную зону");
    const border = shape.cloneNode(false);
    border.removeAttribute("stroke-dasharray");
    border.setAttribute("stroke",coral);
    border.setAttribute("stroke-linejoin","round");
    border.setAttribute("stroke-width","10");
    border.setAttribute("fill","none");
    doc.documentElement.append(border);
  }
  const src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)],{type:"image/svg+xml"}));
  try {
    return await raster(src,2160,1500,{transparent:true});
  } finally {
    URL.revokeObjectURL(src);
  }
}

export async function buildPdf({zone, project, property, asset, photos = []}) {
  const pageUrl = publicLink(project.id, zone);
  const pdf = new jsPDF({unit:"pt",format:"a4",compress:true,putOnlyUsedFonts:true});
  const width = pdf.internal.pageSize.getWidth(), height = pdf.internal.pageSize.getHeight();
  const left=36, right=width-left, inner=right-left;
  // Group adjacent, similarly oriented photos in pairs, preserving their order.
  // Read one at a time. Canvas export also excludes EXIF and location metadata.
  const albums = [];
  let officialCover;
  for (const [file, caption, description] of photos) {
    const submitted = /^(blob:|data:)/i.test(file);
    const src = submitted ? file : asset(file);
    const image = new Image();
    image.src = src;
    await image.decode();
    const ratio = image.naturalWidth/image.naturalHeight;
    const portrait = ratio < 1.1;
    if (!submitted && ratio >= 1.2 && !officialCover) officialCover=src;
    const scale = Math.min(1,1550/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height = Math.max(1,Math.round(image.naturalHeight*scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = white;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    const jpeg = await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.91));
    const data = new Uint8Array(await jpeg.arrayBuffer());
    canvas.height=0;
    const last=albums[albums.length-1];
    const item = {data,ratio,portrait,caption,description,submitted};
    if(last?.length===1 && last[0].portrait===portrait) last.push(item);
    else albums.push([item]);
  }
  const total=2+albums.length;
  const {title,tip,label:selection}=discussion(zone);
  const label=selection || "Площади по запросу";
  pdf.setProperties({title:project.name+" · "+label,subject:"Коммерческое предложение по аренде",author:"Глобус"});
  pdf.setLanguage("ru-RU");

  const [qr,logo,plan,facade] = await Promise.all([
    QRCode.toDataURL(pageUrl,{ errorCorrectionLevel:"M", scale:9, margin:4, color:{dark:"#062F42",light:white} }),
    raster(asset("brand-river.svg"),164,164,{transparent:true}),
    planImage(asset,zone),
    officialCover ? raster(officialCover,1568,720,{crop:true}) :
      raster(asset("river-front.webp"),1375,825,{transparent:true}),
    loadFont(pdf,asset,"Regular"), loadFont(pdf,asset,"Bold"),
  ]);

  const pen = (size,color=ink,bold=false) => pdf.setFont("Manrope",bold?"bold":"normal").setFontSize(size).setTextColor(color);
  const line = (str,x,y,size,color=ink,bold=false,align="left") => pen(size,color,bold).text(str,x,y,{align});
  const box = (x,y,w,h,color,r=0) => {
    pdf.setFillColor(color);
    if (r) pdf.roundedRect(x,y,w,h,r,r,"F");
    else pdf.rect(x,y,w,h,"F");
  };
  const paragraph = (str,x,y,w,size=11.5,color=slate,count=3) => {
    const font=pen(size,color);
    const lines=font.splitTextToSize(str,w);
    if (lines.length>count) {
      lines.length=count;
      let last=lines[count-1];
      while(last.length && font.getTextWidth(last+"…")>w) last=last.slice(0,-1);
      lines[count-1]=last+"…";
    }
    font.text(lines,x,y,{lineHeightFactor:1.4});
  };
  const link = (str,url,x,y,size,color=teal,bold=true) => {
    line(str,x,y,size,color,bold);
    const end=x+pdf.getTextWidth(str);
    pdf.setDrawColor(color).setLineWidth(.45).line(x,y+3,end,y+3);
    pdf.link(x,y-size-3,end-x,size+10,{url});
  };
  function header(page, title) {
    pdf.addImage(logo,"PNG",left,25,31,31,"logo","FAST");
    line("Глобус",left+38,39,15,ink,true);
    line("А Р Е Н Д А",left+39,52,8,teal,true);
    pdf.link(left,22,104,36,{url:pageUrl});
    line(title,right-58,44,10,teal,true,"right");
    const p = n=>String(n).padStart(2,"0");
    line(p(page)+"  /  "+p(total),right,44,9.5,ink,true,"right");
    box(left,68,inner,1,rule);
  }
  function footer() {
    paragraph("Доступность помещений уточняется. Площади и условия аренды предварительные и подлежат согласованию. Предложение не является публичной офертой.",left,689,inner,9.4,slate,2);
    box(0,721,width,height-721,ink);
    line("Обсудить аренду",left,755,17,white,true);
    rentalPhones.forEach((p,row)=>link(p.label,p.tel,left,782+row*25,12,white));
    link(property.email,"mailto:"+property.email,left+142,782,11.8,white);
    line("ВКонтакте",left+142,809,10,aqua,true);
    link(property.vk.replace(/^https?:\/\//,""),property.vk,left+204,809,10,white,false);
    line(zone ? (zone.id==="islands"?"Вся зона":"На плане") : "Страница",right-98,778,10,aqua,true,"right");
    line(zone ? zone.area+" м²" : "проекта",right-98,792,10,aqua,true,"right");
    pdf.addImage(qr,"PNG",right-86,739,86,86,"qr","FAST");
    pdf.link(right-158,739,158,86,{url:pageUrl});
  }

  header(1,"Коммерческое предложение");
  line(project.name,left,117,33,ink,true);
  link(project.address,project.mapUrl,left,144,11.6,teal,false);
  if (officialCover) {
    pdf.addImage(facade,"JPEG",left,168,inner,240,"facade");
    line("Фотография объекта",left,426,9.5,teal,true);
  } else {
    box(left,169,inner,244,"#D8F4F6",12);
    // A small wave motif ties the illustration to the riverfront project.
    for(let i=0; i<8; i++){
      pdf.setDrawColor("#BEE9EF").setLineWidth(.6);
      pdf.lines([[inner*.27,56,inner*.6,-50,inner-30,-5]],left+15,209+i*7);
    }
    pdf.addImage(facade,"PNG",left+16,135,inner-32,(inner-32)*.6,"facade","FAST");
    line("3D-визуализация по проекту",left+15,398,9,teal,true);
  }
  line(zone?"ВЫБРАННАЯ ЗОНА ПО ПРОЕКТУ":"ПРЕДЛОЖЕНИЕ ПО АРЕНДЕ",left,455,9.5,teal,true);
  line(zone ? label : "Какое помещение вы ищете?",left,485,23,ink,true);
  paragraph(zone?.description || "По проекту в торговом центре предусмотрены кафе, сетевой магазин, три торговых зала и зона островной торговли.",left,509,inner,11.7,slate);
  box(left,547,inner,117,mist,10);
  box(left+16,562,4,17,teal,2);
  line(title,left+29,575,15,ink,true);
  paragraph(tip,left+16,597,inner-32,11.3,slate);
  box(left+15,626,203,27,teal,6);
  line("Лист для обсуждения · PDF",left+116.5,643,11,white,true,"center");
  pdf.link(left+15,626,203,27,{url:briefUrl});
  link(zone?"Показать на примерном плане":"Открыть примерный план",zone?pageUrl:pageUrl+"/plan",left+243,643,11);
  footer();

  pdf.addPage();
  header(2,project.name);
  line("Примерный план первого этажа",left,116,28,ink,true);
  if (zone) {
    pdf.setDrawColor(coral).setLineWidth(1.5).rect(left+1,132,10,10);
    line(label+" по проекту",left+20,142,11.5,coral,true);
  } else {
    line("Границы и площади уточним перед заключением договора.",left,142,11.5,teal,true);
  }
  pdf.addImage(plan,"PNG",left,161,inner,inner/1.44,"plan","FAST");
  pdf.link(left,161,inner,inner/1.44,{url:zone?pageUrl:pageUrl+"/plan"});
  line("Вход и подъезд",left,557,15,ink,true);
  paragraph("Вход с Набережной ведёт в холл. Слева по проекту кафе, справа — зал магазина. Во дворе предусмотрен навес для разгрузки.",left,579,inner,11.3,slate);
  paragraph("По проекту на участке две парковки на 20 и 7 машин. На Набережной отмечена остановка общественного транспорта.",left,617,inner,11.3,slate);
  link("Открыть адрес на Яндекс Картах",project.mapUrl,left,662,10.8);
  link("Посмотреть 3D-модель",publicLink(project.id),right-128,662,10.8);
  footer();

  albums.forEach((items,i)=>{
    pdf.addPage();
    header(3+i,project.name);
    line("Фотографии к предложению",left,116,28,ink,true);
    const sideBySide=items.length===2 && items[0].portrait;
    const w=sideBySide ? (inner-14)/2 : inner;
    const h=sideBySide || items.length===1 ? 442 : 196;
    items.forEach(({data,ratio,caption,description,submitted},index)=>{
      const x=left+(sideBySide ? index*(w+14) : 0);
      const y=140+(sideBySide ? 0 : index*265);
      const pictureWidth=Math.min(w,h*ratio);
      const pictureHeight=pictureWidth/ratio;
      box(x,y,w,h,mist);
      pdf.addImage(data,"JPEG",x+(w-pictureWidth)/2,y+(h-pictureHeight)/2,pictureWidth,pictureHeight);
      paragraph(caption || "Фотография",x,y+h+18,w,12,ink,1);
      const note=submitted ? "Добавлено составителем КП" : description;
      if(note) paragraph(note,x,y+h+35,w,10,slate,2);
    });
    footer();
  });
  return pdf.output("blob");
}

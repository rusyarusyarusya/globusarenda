import {phones as rentalPhones} from "./phones.js";
// A printable 4:5 card. Render on demand from public data only, without
// access to enquiry text, attachments or the visitor's current URL.
import QRCode from "./browser-Mfnuq5tu.js";
import { published } from "./media.js";
import { publicLink } from "./public-link.js";

async function image(src) {
  const value = new Image();
  value.src = src;
  await value.decode();
  return value;
}

export async function renderCard({id, zone, contacts, asset}) {
  const river = id === "naberezhnaya";
  const abk=id==="abk",auto=id==="autoservice",magnum=id==="magnum-1";
  const ink = abk ? "#102c55" : river ? "#073f57" : magnum ? "#482812" : "#171916";
  const accent = abk ? "#b7d6ff" : river ? "#9be8f2" : magnum ? "#ffc08c" : "#ffcf32";
  const cover = published[id]?.[0];
  const [facade, logo, qr, photo] = await Promise.all([
    auto?image(asset("service-cutaway.webp")):image(asset(abk?"abk-0.webp":magnum?"magnum-facade-2025.webp":river ? "river-front.webp" : "facade.png")),
    image(asset(river ? "brand-river.svg" : "brand.svg")),
    QRCode.toDataURL(publicLink(id,zone),{
      errorCorrectionLevel:"M", scale:7, margin:4, color:{dark:ink,light:"#ffffff"}
    }).then(image),
    !auto && cover && image(asset(cover[0])).catch(()=>null),
    document.fonts.ready
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext("2d");
  const rect = (x,y,w,h,r,color) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fill();
  };
  const line = (text,x,y,size,weight=800,color=ink,width=954,align="left") => {
    c.textAlign = align;
    c.fillStyle = color;
    do { c.font = weight+' '+size--+'px Manrope, Arial, sans-serif'; }
    while (size>18 && c.measureText(text).width>width);
    c.fillText(text,x,y);
  };
  const sky = c.createLinearGradient(0,0,920,910);
  sky.addColorStop(0,abk?"#f1f7ff":river ? "#e9fdfb" : magnum ? "#fff3e6" : "#fff4c4");
  sky.addColorStop(1,accent);
  rect(0,0,1080,1350,0,sky);
  c.drawImage(logo,54,50,79,79);
  line("Глобус",149,91,45);
  line("А Р Е Н Д А",151,121,20);
  line("Н А Д Ы М",1016,103,29,800,ink,300,"right");
  line(abk?"Бизнес-центр АБК":magnum?"Магнум 1":auto?"Автосервис":river ? "Globus на Набережной" : "Globus на Заводской",58,246,91);
  line(abk?"Офисы в центре Надыма · 4 этажа":magnum?"ул. Набережная им. Оруджева, 22А":auto?"Подготовка к открытию":river ? "ул. Набережная им. Оруджева, 26А" : "ул. Заводская, 1/5",62,313,41,600);
  // The two transparent exports have different amounts of padding.
  if (auto) {
    c.drawImage(facade,103,309,874,437);
  } else if(abk){
    c.drawImage(facade,135,316,810,405);
  } else if(magnum){
    c.save();
    rect(60,355,960,357,24,"#fff");
    c.clip();
    c.drawImage(facade,0,70,1536,572,60,355,960,357);
    c.restore();
  } else if (photo && cover[0]==="zav-entry.webp") {
    const k=Math.max(960/photo.naturalWidth,411/photo.naturalHeight);
    const w=photo.naturalWidth*k, h=photo.naturalHeight*k;
    c.save();
    rect(60,345,960,411,24,"#fff");
    c.clip();
    c.drawImage(photo,540-w/2,345+(411-h)*.70,w,h);
    c.restore();
  } else if (photo) {
    const k=Math.min(952/photo.naturalWidth,352/photo.naturalHeight);
    const w=Math.round(photo.naturalWidth*k), h=Math.round(photo.naturalHeight*k);
    const x=Math.round(540-w/2), y=Math.round(537-h/2);
    c.save();
    rect(x,y,w,h,18,"#fff");
    c.clip();
    c.drawImage(photo,x,y,w,h);
    c.restore();
  } else if (river) c.drawImage(facade,14,207,1052,631);
  else c.drawImage(facade,-48,263,1176,530);
  line(abk?"3D-эскиз фасада по фотографии":magnum?"По панораме Яндекс Карт, 2025 · ИИ-ретушь":auto?"Примерная схема · 3D":photo ? cover[1]+(cover[0].startsWith("zav-")?" · ИИ-ретушь":"") : river ? "3D по проекту" : "3D-визуализация",1016,784,22,600,ink,950,"right");

  rect(0,795,1080,555,[48,48,0,0],ink);
  const heading = abk ? "Офис под вашу команду" : zone ? zone.name+" · ≈ "+zone.area+" м²" : auto?"Работа и проживание в Надыме":magnum?"Свободная часть рядом с Ozon":river ? "Обсудим аренду заранее" : "Место встречи на Заводской";
  line(heading,60,899,64,800,"white");
  const note = abk?"Объединение кабинетов — по согласованию. Принимаем заявки.":auto?"Комнаты для приезжей бригады и два санузла в здании сервиса."
    :magnum?"В здании работает пункт выдачи. Уточните площадь и ставку."
    :!river ? "Витрина по пути в «Монетку». Перед входом — просторная парковка."
    : zone?.id==="islands" ? "Примерный план. Указана площадь всей зоны островов."
    : zone ? "Примерный план. Уточните площадь и условия аренды."
    : "Кафе, магазин, торговые залы и места для островов";
  line(note,62,959,34,540,"white");
  rect(62,1007,956,2,1,"#ffffff44");
  line("По вопросам аренды",62,1075,31,750,accent);
  rentalPhones.forEach((p,row)=>line(p.label,60,1134+row*55,46,800,"white",650));
  line(contacts.email,62,1241,34,600,"white",650);
  line(contacts.vk.replace(/^https?:\/\//,""),62,1292,34,600,"white",650);
  rect(753,1036,265,265,16,"white");
  c.imageSmoothingEnabled = false;
  c.drawImage(qr,759,1042,253,253);
  line(zone ? "Примерный план" : "Об объекте",885,1332,24,730,accent,280,"center");
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("PNG")),"image/png"));
}

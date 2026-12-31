// Shared source for Zavodskaya proposal pages. The renders manifest is
// intentionally separate. A map link never downloads third-party photos.
import {photos} from "./media.js";
import {publicLink} from "./public-link.js";
import QR from "./browser-Mfnuq5tu.js";

export const visit = {
  heading: "Перед просмотром",
  photoHeading: pair => pair[0].personal ? "Фото к запросу" : "Фотографии объекта",
  gallery: publicLink("globus")+"#photos",
  galleryTitle: "Фотографии центра",
  galleryText: "Перед входом просторная парковка и благоустроенная площадка с лавочками.",
  galleryLink: "Открыть галерею",
  zones: [
    {
      title: "Зона 1 · Витрина в коридоре",
      description: "Войдите под красным козырьком и поверните направо. Витрина будет слева за «Тундрой», перед входом в «Монетку».",
      action: "Запросить просмотр витрины",
      request: "Хочу посмотреть витрину между «Тундрой» и «Монеткой». Когда можно встретиться?",
    },
    {
      title: "Зона 2 · Справа от «Монетки»",
      description: "На эскизе рядом обозначен дополнительный вход. До просмотра уточните, доступно ли помещение и где вход для посетителей.",
      action: "Уточнить доступность и вход",
      request: "Интересует зона 2 справа от «Монетки». Доступна ли она для аренды? Где вход для посетителей и когда можно посмотреть помещение?",
    },
  ],
  checklist: [
    ["Витрина и вход", "Измерьте ширину витрины и дверей. Уточните, где разместить вывеску."],
    ["Оборудование", "Сверьте габариты, доступную мощность и точки подключения."],
    ["Поставки", "Обсудите габариты машины, время разгрузки и путь от ворот до витрины."],
    ["Расходы и сроки", "Уточните ставку, НДС, коммунальные платежи и дату передачи помещения."],
  ],
  booking: "Договориться о просмотре",
};

function bytes(url) {
  return Uint8Array.from(atob(url.split(",")[1]), char => char.charCodeAt(0));
}

async function readPhoto([path, title, caption], asset) {
  const image = new Image();
  const personal = /^(blob:|data:image\/)/i.test(path);
  image.src = personal ? path : asset(path);
  await image.decode();
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
  const width = canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  const data = bytes(canvas.toDataURL("image/jpeg", .91));
  return {
    title, caption, data, personal,
    fit(w, h) {
      const ratio = Math.min(w / width, h / height);
      return [Math.round(width * ratio), Math.round(height * ratio)];
    },
  };
}

export async function viewingKit(property, asset) {
  const pages = [];
  for (const item of [...(photos[property.id] || [])]) {
    // A missing optional photo should not prevent downloading the documents.
    try {
      const photo = await readPhoto(item, asset);
      if (!pages.length || pages.at(-1).length === 2 || pages.at(-1)[0].personal !== photo.personal) pages.push([]);
      pages.at(-1).push(photo);
    } catch {
      if (/^(blob:|data:image\/)/i.test(item[0])) throw Error("Не удалось открыть фото к запросу");
      console.warn("Пропущен недоступный снимок объекта", item[0]);
    }
  }
  const qr = bytes(await QR.toDataURL(visit.gallery, {width:560, margin:4, errorCorrectionLevel:"M"}));
  const draft = (subject,body) => "mailto:"+property.email+
    "?subject="+encodeURIComponent(subject+" · "+property.address)+
    "&body="+encodeURIComponent("Здравствуйте! "+body);
  const email = draft("Просмотр помещения","Хочу обсудить варианты аренды в ТЦ «Глобус». Когда можно договориться о просмотре?");
  const zones = visit.zones.map(zone => ({...zone,email:draft(zone.title,zone.request)}));
  return {pages, qr, email, zones};
}

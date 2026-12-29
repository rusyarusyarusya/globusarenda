import {phones as rentalPhones} from "./phones.js";
// WordprocessingML: two editable A4 sheets. Photographs are optional and always separate from the plan.
import { publicLink } from "./public-link.js";

// One set of location-specific prompts for the Word, PDF and PowerPoint exports.
// The entire island zone is a reference area, never a proposed lease of one kiosk.
export const briefUrl = "https://rusyarusyarusya.github.io/globusarenda/Globus-brief-naberezhnaya.pdf";
export function discussion(zone) {
  const [title,field,tip]=({
    shop32:["Витрина и проход","Ширина витрины и входа","Сравните ширину витрины с габаритами оборудования. Уточните, где разместить вывеску между двумя соседними залами."],
    shop35:["Ориентиры в холле","Место для указателя","Пройдите от главного входа до конца торговой линии. Уточните, где можно установить указатель, чтобы посетители нашли зал."],
    shop71:["Вход и обслуживание","Размер зоны ожидания","Нанесите на план стойку и место для очереди. Уточните, подходит ли предусмотренное под аптеку помещение для вашего формата."],
    islands:["Размер отдельного острова","Размер одного острова","Укажите длину и ширину вашего острова. Согласуйте место подключения к электросети и ширину свободного прохода в холле."],
    market:["Путь товара до зала","Габариты поставок","Уточните путь от разгрузки до зала и размеры дверей. Запросите отдельную схему складских и подсобных помещений."],
    cafe:["Кухня и гостевой зал","Мощность оборудования","Приложите перечень кухонной техники. Обсудите вытяжку, воду и мощность, а также расположение столов у витрин."],
  })[zone?.id] || ["Выбор помещения","Что нужно для запуска","Отметьте подходящие зоны на плане. Для сравнения запросите ставки, состав ежемесячных расходов и сроки передачи помещений."];
  const label=zone ? (zone.id==="islands"?"Вся зона островов":zone.name)+" · "+zone.area+" м²" : "";
  return {title,field,tip,label};
}

const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packages = "http://schemas.openxmlformats.org/package/2006/relationships";
const mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const ink = "073F57", teal = "006D73", slate = "385F6D", white = "FFFFFF", mist = "EAF6F7";
const width = 9946; // A4 in twips, excluding the left and right margins.
const text = value => String(value).replaceAll("&","&amp;").replaceAll("<","&lt;")
  .replaceAll(">","&gt;").replaceAll('"',"&quot;").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,"");

function paragraph(value, size=11, color=ink, bold=false, options={}) {
  const {before=0, after=0, link, page=false, right=false, tab, field} = options;
  const style = '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' +
    (bold ? "<w:b/>" : "") + '<w:color w:val="'+color+'"/><w:sz w:val="'+size*2+'"/>' +
    (link ? '<w:u w:val="single"/>' : '') +
    '<w:lang w:val="ru-RU"/></w:rPr>';
  const run = "<w:r>"+style+'<w:t xml:space="preserve">'+text(value)+'</w:t>'+
    (tab ? '<w:tab/><w:t xml:space="preserve">'+text(tab)+'</w:t>' : "")+"</w:r>";
  let content = link ? '<w:hyperlink r:id="'+link+'">'+run+"</w:hyperlink>" : run;
  // Plain-text content controls keep the rows editable, including in Word's print layout.
  if (field) content='<w:sdt><w:sdtPr><w:alias w:val="'+text(field.label)+'"/><w:id w:val="'+
    field.id+'"/><w:text/></w:sdtPr><w:sdtContent>'+run+'</w:sdtContent></w:sdt>';
  return "<w:p><w:pPr>"+(page ? "<w:pageBreakBefore/>" : "")+
    (tab ? '<w:tabs><w:tab w:val="right" w:pos="'+width+'"/></w:tabs>' : "")+
    '<w:spacing w:before="'+before*20+'" w:after="'+after*20+'" w:line="260" w:lineRule="auto"/>'+
    (right ? '<w:jc w:val="right"/>' : "")+"</w:pPr>"+
    content+"</w:p>";
}

function table(widths, rows, padding=145) {
  const margins = ["top","left","bottom","right"].map(side =>
    '<w:'+side+' w:w="'+(side==="left"||side==="right"?220:padding)+'" w:type="dxa"/>').join("");
  const grid = widths.map(w => '<w:gridCol w:w="'+w+'"/>').join("");
  const body = rows.map(cells => "<w:tr><w:trPr><w:cantSplit/></w:trPr>"+
    cells.map(([color, content], index) =>
      '<w:tc><w:tcPr><w:tcW w:w="'+widths[index]+'" w:type="dxa"/>'+
      '<w:shd w:val="clear" w:fill="'+color+'"/><w:vAlign w:val="center"/>'+
      '</w:tcPr>'+content+"</w:tc>").join("")+"</w:tr>").join("");
  return '<w:tbl><w:tblPr><w:tblW w:w="'+width+'" w:type="dxa"/><w:jc w:val="center"/>'+
    '<w:tblLayout w:type="fixed"/><w:tblCellMar>'+margins+'</w:tblCellMar></w:tblPr>'+
    "<w:tblGrid>"+grid+"</w:tblGrid>"+body+"</w:tbl>";
}

async function renderPlan(url, zoneId) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Не удалось загрузить план");
  const doc = new DOMParser().parseFromString(await response.text(),"image/svg+xml");
  if (doc.documentElement.localName !== "svg") throw new Error("Не удалось прочитать схему");
  const shape = zoneId && doc.getElementById(zoneId)?.firstElementChild;
  if (shape) {
    const outline = shape.cloneNode(false);
    outline.setAttribute("fill","none");
    outline.setAttribute("stroke","#d43420");
    outline.setAttribute("stroke-width","10");
    outline.removeAttribute("stroke-dasharray");
    doc.documentElement.append(outline);
  }
  const image = new Image();
  const data = new XMLSerializer().serializeToString(doc);
  const src = URL.createObjectURL(new Blob([data], {type:"image/svg+xml"}));
  try {
    image.src=src;
    await image.decode();
    const canvas=document.createElement("canvas");
    canvas.width=2160;
    canvas.height=1500;
    canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
    const png=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
    return new Uint8Array(await png.arrayBuffer());
  } finally {
    URL.revokeObjectURL(src);
  }
}

function diagram(label, index=1, rel="plan", cx=6192000, cy=4300000) {
  const dims = 'cx="'+cx+'" cy="'+cy+'"';
  const drawing = "http://schemas.openxmlformats.org/drawingml/2006/";
  return '<w:p><w:pPr><w:spacing w:before="240" w:after="270" w:line="240" w:lineRule="auto"/>'+
    '<w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="'+drawing+'wordprocessingDrawing" '+
    'xmlns:a="'+drawing+'main" xmlns:pic="'+drawing+'picture"><wp:extent '+dims+'/>'+
    '<wp:docPr id="'+index+'" name="'+rel+'" descr="'+text(label)+'"/>'+
    '<a:graphic><a:graphicData uri="'+drawing+'picture"><pic:pic><pic:nvPicPr>'+
    '<pic:cNvPr id="'+index+'" name="'+rel+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill>'+
    '<a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'+
    '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext '+dims+'/></a:xfrm>'+
    '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData>'+
    '</a:graphic></wp:inline></w:drawing></w:r></w:p>';
}

async function photoSheet([path,title,caption],i,asset) {
  const image=new Image();
  image.src=/^(data:|blob:)/i.test(path)?path:asset(path);
  await image.decode();
  const ratio = Math.min(1,1600 / Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
  canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
  canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
  const scale=Math.min(6130000/canvas.width,3110000/canvas.height);
  return {id:"attachment"+i,title,caption,bytes:new Uint8Array(await blob.arrayBuffer()),
    width:Math.round(canvas.width*scale),height:Math.round(canvas.height*scale)};
}

function sheets(zone, project, property, images) {
  const total=2+Math.ceil(images.length/2);
  const header = page=>paragraph("GLOBUS    /    АРЕНДА",10,teal,true,
    {page:page>1,after:18,tab:"НАДЫМ    •    0"+page+"   /   0"+total});
  const {title,field,tip,label}=discussion(zone);
  const selected=label || "Помещение и площадь по согласованию";
  const values = [
    ["Помещение", zone ? zone.name : "__________________________"],
    [zone?.id==="islands" ? "Общая площадь зоны" : "Площадь", zone ? zone.area+" м² по проекту" : "_________ м²"],
    ["Вид деятельности", "__________________________"],
    ["Начало и срок аренды", "С _____________ на _______ мес."],
    ["Арендная плата", "______________ ₽ в месяц"],
    ["НДС и коммунальные услуги", "__________________________"],
    ["Обеспечительный платёж", "______________ ₽"],
    ["Арендные каникулы", "_________ дней"],
    [field, "__________________________"],
  ];
  const contacts = table([3400,3960,width-7360], [[
    [ink,rentalPhones.map((p,i)=>paragraph(p.label,10,white,true,{link:"phone"+i})).join("")],
    [ink,paragraph(property.email,10,white,false,{link:"mail"})],
    [ink,paragraph("ВКонтакте",10,white,true,{link:"vk",right:true})],
  ]],85);
  return [
    header(1),
    paragraph("Коммерческое предложение",25,ink,true,{after:5}),
    paragraph(project.name,16,teal,true,{after:4}),
    paragraph(project.address,10,teal,false,{after:16,link:"map"}),
    table([width],[[[ink,
      paragraph("АРЕНДА   /   ПРЕДВАРИТЕЛЬНЫЕ УСЛОВИЯ",9,"B2EFEB",true,{after:5})+
      paragraph(selected,17,white,true)]]],220),
    paragraph("Ваши пожелания",16,ink,true,{before:17,after:5}),
    paragraph("Заполните только те строки, которые важны для вашего бизнеса. Стоимость можно предложить или запросить у нас.",11,slate,false,{after:11}),
    table([4370,width-4370],values.map(([title,value],i)=>[
      [i%2?"E2F0F2":mist, paragraph(title,10,slate,true)],
      [i%2?"F1F7F8":"F8FBFC", paragraph(value,11,ink,i<2,{field:{label:title,id:101+i}})],
    ]),164),
    paragraph("Как обсудить аренду",15,ink,true,{before:17,after:5}),
    paragraph("Пришлите заполненный файл по почте или позвоните нам. Уточним доступность помещения и обсудим подготовку к открытию.",11,slate,false,{after:5}),
    paragraph("Открыть лист для обсуждения в PDF",11,teal,true,{link:"brief",after:11}),
    contacts,
    paragraph("Информация носит предварительный характер и не является публичной офертой. Площадь, сроки и условия аренды определяются по соглашению сторон.",9,slate,false,{before:10}),
    header(2),
    paragraph("Примерный план первого этажа",25,ink,true,{after:5}),
    paragraph(project.name+"    /    Проектная схема",12,teal,true,{after:4}),
    diagram("Примерный план первого этажа. "+selected),
    table([width],[[[mist,paragraph(selected,15,ink,true,{after:4})+
      paragraph(zone?.description || "Главный вход со стороны Набережной ведёт в холл. Слева расположено кафе, справа — большой торговый зал.",11,slate)]]],220),
    paragraph(title,15,ink,true,{before:15,after:4}),
    paragraph(tip,11,slate,false,{after:10}),
    paragraph("Открыть адрес на Яндекс Картах",11,teal,true,{link:"map",after:4}),
    paragraph(zone ? "Показать зону на примерном плане" : "Открыть примерный план на сайте",11,teal,true,{link:"site",after:10}),
    contacts,
    paragraph("План отражает проектное решение. Фактические границы и площади уточняются перед заключением договора. Наличие зоны на схеме не гарантирует её доступность.",9,slate,false,{before:10}),
    ...images.map(({id,title,caption,width,height},index)=>
      (index%2===0 ? header(3+index/2)+paragraph("Фотографии к предложению",23,ink,true,{after:5})+
        paragraph(project.name+"    /    "+selected,12,teal,true,{after:4}) : "")+
      diagram(title,index+2,id,width,height)+paragraph(title,14,ink,true,{after:3})+
      paragraph(caption||"",10,slate,false,{after:6})+
      (index%2===1 || index===images.length-1 ? contacts:"")),
  ].join("");
}

export async function buildProposal({zone, property, project, asset, photos=[]}) {
  const images=await Promise.all(photos.map((item,i)=>photoSheet(item,i,asset)));
  const [{r:zipSync},png]=await Promise.all([
    import("./browser-Df4Ca0Bo.js"),
    renderPlan(asset("assets/river-plan.svg"),zone?.id),
  ]);
  const encode=value=>new TextEncoder().encode(xml+value);
  const officeLinks = (entries)=>encode('<Relationships xmlns="'+packages+'">'+
    entries.map(([id,target,type="hyperlink"])=>'<Relationship Id="'+id+'" Type="'+office+'/'+type+
      '" Target="'+text(target)+'"'+(type==="hyperlink"?' TargetMode="External"':"")+'/>').join("")+
    '</Relationships>');
  const doc = '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '+
    'xmlns:r="'+office+'"><w:body>'+sheets(zone,project,property,images)+
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'+
    '<w:pgMar w:top="860" w:right="980" w:bottom="860" w:left="980" w:header="360" w:footer="360" w:gutter="0"/>'+
    '</w:sectPr></w:body></w:document>';
  const bytes = zipSync({
    "[Content_Types].xml":encode('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
      '<Default Extension="png" ContentType="image/png"/>'+
      '<Override PartName="/word/document.xml" ContentType="'+mime+'.main+xml"/></Types>'),
    "_rels/.rels":officeLinks([["document","word/document.xml","officeDocument"]]),
    "word/document.xml":encode(doc),
    "word/media/plan.png":png,
    ...Object.fromEntries(images.map(img=>["word/media/"+img.id+".png",img.bytes])),
    "word/_rels/document.xml.rels":officeLinks([
      ["plan","media/plan.png","image"],
      ...images.map(img=>[img.id,"media/"+img.id+".png","image"]),
      ...rentalPhones.map((p,i)=>["phone"+i,p.tel]),
      ["mail","mailto:"+property.email],
      ["vk",property.vk],
      ["brief",briefUrl],
      ["site",publicLink(project.id,zone)+(zone?"":"/plan")],
      ["map",project.mapUrl || "https://yandex.ru/maps/?text="+encodeURIComponent(project.address)],
    ]),
  });
  return new Blob([bytes],{type:mime});
}

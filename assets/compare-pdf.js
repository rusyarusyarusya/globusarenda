import {phones as rentalPhones} from "./phones.js";
import {jsPDF} from "./jspdf.es.min-B3wgwqTW.js";
import QR from "./browser-Mfnuq5tu.js";
import {publicLink} from "./public-link.js";
import {briefFile} from "./choices.js";
const colors={globus:["#ffcf31","#201d0d"],naberezhnaya:["#b4eef4","#073f57"],"magnum-1":["#ffd9bd","#502910"],autoservice:["#242b32","#fff"],abk:["#dbeaff","#102c55"]};
export async function comparison(rooms,contacts,asset){
 const pdf=new jsPDF({unit:"pt",format:"a4",compress:true,putOnlyUsedFonts:true});
 pdf.setProperties({title:"Моя подборка · Глобус",author:"Глобус · Аренда"});
 for(const style of ["Regular","Bold"]){
   const file="Manrope-"+style+".ttf";
   const data=new Uint8Array(await (await fetch(asset("fonts/"+file))).arrayBuffer());
   let text="";
   for(let i=0;i<data.length;i+=8192)text+=String.fromCharCode(...data.subarray(i,i+8192));
   pdf.addFileToVFS(file,btoa(text));pdf.addFont(file,"Manrope",style==="Regular"?"normal":"bold");
 }
 const ink="#181c20",text="#343e43",muted="#576067";
 const box=(x,y,w,h,color,r=8)=>pdf.setFillColor(color).roundedRect(x,y,w,h,r,r,"F");
 function line(value,x,y,sz,color=ink,weight="bold",max=520){
   pdf.setFont("Manrope",weight).setFontSize(sz).setTextColor(color);
   if(pdf.getTextWidth(value)>max)pdf.setFontSize(max*sz/pdf.getTextWidth(value));
   pdf.text(value,x,y);
 }
 function copy(value,x,y,max){
   pdf.setFont("Manrope","normal").setFontSize(11).setTextColor(text);
   pdf.text(pdf.splitTextToSize(value,max),x,y,{lineHeightFactor:1.3});
 }
 const link=(value,url,x,y,w)=>{
   line(value,x,y,10.3,ink,"bold",w);
   const len=pdf.getTextWidth(value);
   pdf.setDrawColor("#a5acae").setLineWidth(.6).line(x,y+3,x+len,y+3);
   pdf.link(x,y-12,len,18,{url});
 };
 const site=publicLink("globus");
 box(30,25,48,10,"#ffcb24",4);
 line("ГЛОБУС   /   АРЕНДА В НАДЫМЕ",89,34,10);
 line(new Date().toLocaleDateString("ru-RU",{timeZone:"Asia/Yekaterinburg"}),505,34,10);
 line("Моя подборка",30,83,34);
 line("Нажмите на вариант или отсканируйте QR-код, чтобы вернуться на сайт.",31,106,11.5,muted,"normal");
 let top=127;
 for(const [idx,r] of rooms.entries()){
   const [paper,color]=colors[r.id];
   const url=site+r.href;
   box(30,top,535,187,"#f5f6f4",13);
   box(42,top+11,395,25,paper);
   line("0"+(idx+1)+"   /   "+r.project.name+"    ·    "+r.state,53,top+28,10.3,color,"bold",375);
   line(r.name+"   /   "+r.extent,43,top+62,17,ink,"bold",392);
   pdf.link(40,top+9,400,59,{url});
   copy(r.desc,43,top+84,387);
   line("К обсуждению",43,top+120,10,ink);
   copy(r.question,43,top+137,390);
   link(r.href.startsWith("#spaces/") ? "Примерный план" : "Открыть на сайте",url,43,top+171,130);
   link("Скачать лист вопросов",site+briefFile(r.id),185,top+171,210);
   const qr=await QR.toDataURL(url,{width:460,margin:4,errorCorrectionLevel:"M"});
   pdf.addImage(qr,"PNG",446,top+39,107,107);
   pdf.link(446,top+39,107,107,{url});
   top+=198;
 }
 if(rooms.length<3){
   line("Заметки к просмотру",31,top+30,15);
   for(let y=top+65;y<=700;y+=32)pdf.setLineWidth(.6).setDrawColor("#d7dcd9").line(30,y,565,y);
 }
 box(30,729,535,52,"#ffcf31",10);
 rentalPhones.forEach((p,i)=>link(p.label,p.tel,46,749+19*i,128));
 link(contacts.email,"mailto:"+contacts.email,188,759,185);
 link("Группа ВКонтакте",contacts.vk,428,759,120);
 line("Доступность, площадь и стоимость уточняются. Предложение не является публичной офертой.",30,804,9,muted,"normal");
 return pdf.output("blob");
}

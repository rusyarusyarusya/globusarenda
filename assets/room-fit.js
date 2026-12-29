// Plan 06/2024-АР, sheet 3.16. Integer centimetres avoid rounding near walls.
const rooms = {shop32:[585,555], shop35:[585,600], shop71:[1185,600]};
const metres = cm => (cm/100).toFixed(2).replace(".",",");
const dimension = value => {
  const match=/^(\d{1,2})(?:[.,](\d{1,2}))?$/.exec(value.trim());
  return match ? Number(match[1])*100+Number((match[2]||"").padEnd(2,"0")) : 0;
};
const clamp=(v,max)=>Math.max(0,Math.min(Math.round(v),max));
export function createFit({React}){
  const {createElement:h,useState,useRef}=React;
  return function Fit({zone}){
    const [fields,change]=useState(["2,00","0,90"]);
    const [point,move]=useState(null);
    const drag=useRef(null);
    const room=rooms[zone?.id];
    if(!room)return null;
    const [W,H]=room, [w,d]=fields.map(dimension);
    const valid=w>0&&d>0, fits=valid&&w<=W&&d<=H;
    const place=(a,b)=>[clamp(a,W-w),clamp(b,H-d)];
    const [x,y]=place(...(point||[(W-w)/2,(H-d)/2]));
    const k=Math.min(264/W,202/H),rw=k*W,rh=k*H;
    const left=28+(264-rw)/2,top=26;
    const message=!valid?"Введите размеры от 0,01 до 99,99 м с точностью до сантиметра."
      :fits?"В пределах зала на примерном плане"
      :d<=W&&w<=H?"Попробуйте повернуть на 90°."
      :"Прямоугольник выходит за границы зала.";
    // Work in the local SVG coordinate system, including on a resized mobile screen.
    function locate(e){
      const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse());
      return [(pos.x-left)/k,(pos.y-top)/k];
    }
    function start(e){
      if(!fits||e.button!==0||!e.isPrimary)return;
      const [a,b]=locate(e);
      if(a<0||b<0||a>W||b>H)return;
      const hit=a>=x&&a<=x+w&&b>=y&&b<=y+d;
      drag.current={id:e.pointerId,dx:hit?a-x:w/2,dy:hit?b-y:d/2};
      e.currentTarget.setPointerCapture(e.pointerId);
      slide(e);
    }
    function slide(e){
      const saved=drag.current;
      if(!fits||saved?.id!==e.pointerId)return;
      const [a,b]=locate(e);
      move(place(a-saved.dx,b-saved.dy));
    }
    function stop(e){if(drag.current?.id===e.pointerId)drag.current=null}
    function key(e){
      if(!fits)return;
      const inc=e.shiftKey?1:10;
      const delta={ArrowUp:[0,-inc],ArrowDown:[0,inc],ArrowLeft:[-inc,0],ArrowRight:[inc,0]}[e.key];
      if(!delta)return;
      e.preventDefault();e.stopPropagation();
      move(place(x+delta[0],y+delta[1]));
    }
    function resize(values){change(values);move(null);drag.current=null}
    const walls=[["Слева",x],["Справа",W-w-x],["Сверху",y],["Снизу",H-d-y]];
    const controls=[["Ширина, м",0],["Глубина, м",1]].map(([label,i])=>h("label",{key:i},label,
      h("input",{type:"text",inputMode:"decimal",maxLength:8,value:fields[i],autoComplete:"off",
        "aria-invalid":!dimension(fields[i]),onChange:e=>resize(fields.map((a,j)=>j===i?e.target.value:a))})));
    const size=metres(W)+" × "+metres(H)+" м";
    const grid=[];
    for(let t=100;t<W;t+=100)grid.push(h("path",{key:"x"+t,d:"M"+(t*k)+" 0v"+rh}));
    for(let t=100;t<H;t+=100)grid.push(h("path",{key:"y"+t,d:"M0 "+(t*k)+"h"+rw}));
    return h("details",{className:"room-fit"},
      h("summary",null,h("span",null,"Примерить оборудование",h("small",null,"Примерный план · "+size)),
        h("svg",{width:18,height:18,viewBox:"0 0 20 20","aria-hidden":true},h("path",{d:"M4 7l6 6 6-6",stroke:"currentColor",strokeWidth:2,fill:"none"}))),
      h("div",{className:"fit-panel"},
        h("div",{className:"fit-fields"},...controls),
        h("div",{className:"fit-actions"},
          h("button",{type:"button",onClick:()=>resize([fields[1],fields[0]])},"Повернуть на 90°"),
          h("button",{type:"button",disabled:!fits,onClick:()=>move(null)},"По центру")),
        h("svg",{className:"fit-map",viewBox:"0 0 304 "+(rh+40),tabIndex:fits?0:-1,
          role:"group","aria-label":"Зал "+size+". Двигайте оборудование стрелками по 10 см или с Shift по 1 см.",
          "aria-keyshortcuts":"ArrowUp ArrowDown ArrowLeft ArrowRight",
          onPointerDown:start,onPointerMove:slide,onPointerUp:stop,onPointerCancel:stop,onLostPointerCapture:stop,onKeyDown:key},
          h("g",{transform:"translate("+left+" "+top+")"},
            h("rect",{width:rw,height:rh,fill:"#fff"}),
            h("g",{stroke:"#d5e8ee",strokeWidth:.9},grid),
            h("rect",{width:rw,height:rh,fill:"none",stroke:"#476f81",strokeWidth:2}),
            h("text",{x:rw/2,y:-8},metres(W)+" м"),
            h("text",{transform:"translate(-10 "+(rh/2)+") rotate(-90)"},metres(H)+" м"),
            fits&&h("g",{transform:"translate("+x*k+" "+y*k+")"},
              h("rect",{width:w*k,height:d*k,fill:"#047772",className:"fit-item"}),
              w*k>=20&&d*k>=20&&h("path",{d:"M-6 -3h12m-12 6h12",stroke:"#fff",strokeWidth:2,transform:"translate("+w*k/2+" "+d*k/2+")"})))),
        h("div",{className:"fit-reading","data-fit":fits,role:"status"},
          h("strong",null,message),
          fits&&h("div",{className:"fit-offsets"},walls.map(([key,v])=>h("span",{key},key+" "+metres(v)+" м")))),
        h("p",null,"Сетка 1 м. Перетащите блок или коснитесь нужной точки. Стрелки сдвигают его на 10 см, с Shift — на 1 см."),
        h("p",null,"Это примерка по чертежу. Двери, отделка, проходы и требования к монтажу не учтены. Перед заказом нужны обмеры.")));
  };
}

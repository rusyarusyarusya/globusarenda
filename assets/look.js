// The stage is mounted only for a user-initiated viewing session.
export function createLook({React,asset,button,Modal}){
 const {createElement:h,useState,useRef,useEffect}=React;
 const empty={x:0,y:0};
 return function Look({slides,index,set,move,label,startShow}){
   const [playing,play]=useState(startShow);
   const [zoom,scale]=useState(1);
   const [delta,pan]=useState(empty);
   const stage=useRef(null),drag=useRef(null);
   const active=slides[index];
   const clear=()=>{drag.current=null;scale(1);pan(empty)};
   const stop=()=>{clear();play(false)};
   const change=n=>{stop();move(n)};
   const jump=n=>{stop();set(n)};
   const resize=amount=>{play(false);scale(amount);pan(empty);drag.current=null;};
   useEffect(()=>{
     if(!playing)return;
     const advance=setTimeout(()=>index<slides.length-1?set(index+1):play(false),4600);
     const pause=()=>{if(document.hidden)play(false)};
     document.addEventListener("visibilitychange",pause);
     return ()=>{clearTimeout(advance);document.removeEventListener("visibilitychange",pause)};
   },[playing,index,slides.length]);
   const flip=()=>{
    clear();
    if(!playing&&index===slides.length-1)set(0);
    play(!playing);
   };
   const keys=e=>{
     const actions={ArrowLeft:()=>change(-1),ArrowRight:()=>change(1),Home:()=>jump(0),End:()=>jump(slides.length-1),
       "+":()=>resize(Math.min(3,zoom+1)),"=":()=>resize(Math.min(3,zoom+1)),"-":()=>resize(Math.max(1,zoom-1)),"0":stop};
     if(!e.ctrlKey&&!e.metaKey&&Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]();}
   };
   function pointer(e){
     if(!e.isPrimary||e.button!==0)return;
     play(false);
     drag.current={x:e.clientX,y:e.clientY,ox:delta.x,oy:delta.y};
     e.currentTarget.setPointerCapture(e.pointerId);
   }
   function moveImage(e){
     const d=drag.current;
     if(!d||!e.isPrimary||zoom<=1)return;
     const img=stage.current.querySelector("img");
     const w=stage.current.clientWidth,h=stage.current.clientHeight;
     const fit=Math.min(w/img.naturalWidth,h/img.naturalHeight);
     const clamp=(x,b)=>Math.max(-Math.max(0,b),Math.min(Math.max(0,b),x));
     pan({x:clamp(d.ox+e.clientX-d.x,(zoom*img.naturalWidth*fit-w)/2),
          y:clamp(d.oy+e.clientY-d.y,(zoom*img.naturalHeight*fit-h)/2)});
   }
   function release(e){
     const d=drag.current;
     if(!d||!e.isPrimary)return;
     const dx=e.clientX-d.x;
     if(zoom===1&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(e.clientY-d.y)) change(dx<0?1:-1);
     drag.current=null;
   }
   return h(Modal,{title:label+" "+(index+1)+" из "+slides.length,dismiss:()=>set(null),keys},
    h("figure",{className:"gl-large look","data-image":active[0]},
      h("div",{ref:stage,className:"look-stage","data-zoom":zoom,onPointerDown:pointer,onPointerMove:moveImage,
        onPointerUp:release,onLostPointerCapture:()=>drag.current=null,onDoubleClick:()=>resize(zoom===1?2:1)},
       h("img",{src:asset(active[0]),alt:active[1],draggable:false,
         style:{transform:"translate("+delta.x+"px,"+delta.y+"px) scale("+zoom+")"}})),
      h("div",{className:"look-tools"},
        slides.length>1&&h("button",{type:"button","aria-pressed":playing,onClick:flip},playing?"Пауза":"Слайд-шоу"),
        h("div",null,button("minus","Уменьшить изображение",()=>resize(zoom-1),{disabled:zoom===1}),
         h("button",{type:"button","aria-label":"Вернуть исходный размер",onClick:stop},zoom+"×"),
         button("plus","Увеличить изображение",()=>resize(zoom+1),{disabled:zoom===3}))),
      h("figcaption",null,
       slides.length>1&&button("left","Предыдущий кадр",()=>change(-1)),
       h("div",{"aria-live":playing?"off":"polite"},h("strong",null,active[1]),h("span",null,active[2])),
       slides.length>1&&button("right","Следующий кадр",()=>change(1)))));
 };
}

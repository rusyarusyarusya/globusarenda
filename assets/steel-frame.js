// Schematic projection of the open structure in the owner's winter photo.
// Coordinates are proportional, not measurements. Repaint only on input/resize.
function paint(canvas,angle,zoom){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  const ratio=Math.min(devicePixelRatio||1,2.5);
  canvas.width=width*ratio;canvas.height=height*ratio;
  const ctx=canvas.getContext("2d");
  const c=Math.cos(angle),s=Math.sin(angle),rise=.385;
  const scale=zoom*Math.min(width/31,height/19);
  ctx.setTransform(scale*ratio,0,0,scale*ratio,width*.5*ratio,height*.59*ratio);
  const project=([x,y,z])=>[x*c+z*s,(z*c-x*s)*rise-y*.93];
  const polygon=(pts,col)=>{
    ctx.fillStyle=col;ctx.beginPath();
    for(const pt of pts)ctx.lineTo(...project(pt));
    ctx.closePath();ctx.fill();
  };
  const line=(p,q,w,color)=>{
    ctx.beginPath();ctx.moveTo(...project(p));ctx.lineTo(...project(q));
    ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  };
  const base=(w,l,y,off=0)=>[[-w+off,y,-l],[w+off,y,-l],[w+off,y,l],[-w+off,y,l]];
  const top=base(7,11,0),bottom=base(7,11,-.5);
  ctx.lineCap="round";ctx.lineJoin="round";
  for(let i=10;i>0;i--)polygon(base(7+i*.081,11+i*.063,-.62,.22),"#364c6010");
  for(const i of [c>0?2:0,s>0?3:1]) {
    const k=(i+1)%4;
    polygon([top[i],top[k],bottom[k],bottom[i]],i%2?"#879eb5":"#667f97");
  }
  polygon(top,"#f5f9fc");
  const beams=[];
  function beam(p,q,w=.118,type=0){
    const depth=([x,y,z])=>z*c-x*s+y*rise;
    beams.push({p,q,w,type,d:(depth(p)+depth(q))/2});
    const shade=([x,y,z])=>[Math.max(-7,Math.min(7,x+.36*y)),.01,Math.max(-11,Math.min(11,z+.2*y))];
    line(shade(p),shade(q),w*1.3,"#54769823");
  }
  for(let i=0;i<=8;i++){
    const z=-10+i*2.5;
    for(const x of [-5,0,5]){
      beam([x,0,z],[x,4,z],.235);
      beam([x-.13,.07,z],[x+.13,.07,z],.32,2);
    }
    beam([-5,4,z],[5,4,z],.17);
    for(const sign of [-1,1]){
      beam([0,5.57,z],[5.15*sign,3.96,z],.17);
      for(let j=1;j<=3;j++)beam([j*1.25*sign,4,z],[j*1.25*sign,5.57-j*.392,z],.083);
      beam([sign*5,3.33,z],[sign*4.23,4,z],.115);
      if(i<8){
        const x=sign*5;
        for(const y of [4,2.92])beam([x,y,z],[x,y,z+2.5],.095);
        for(const x of [1.7*sign,3.3*sign])beam([x,5.57-.312*Math.abs(x),z],[x,5.57-.312*Math.abs(x),z+2.5],.093);
        if(i===0||i===7){
          beam([x,0,z],[x,4,z+2.5],.071);
          beam([x,4,z],[x,0,z+2.5],.071);
        }
      }
    }
    beam([0,4,z],[0,5.57,z],.135);
    if(i<8)beam([0,5.57,z],[0,5.57,z+2.5],.143);
    if(i===0||i===8)for(const x of [-3.85,3.85])beam([x,0,z],[x,4,z],.12);
  }
  beams.sort((a,b)=>a.d-b.d);
  for(const {p,q,w,type} of beams){
    line(p,q,w,type===2?"#526372":"#18232c");
    const surface=([x,y,z])=>[x-w*.22*c,y+w*.16,z-w*.22*s];
    line(surface(p),surface(q),w*.42,type===2?"#f6c957":"#65727d");
  }
}
export function createFrame({React,icon}){
  const {createElement:h,useRef,useState,useEffect}=React;
  return function Frame(){
    const ref=useRef(null),angle=useRef(-.89),drag=useRef(null);
    const [zoom,set]=useState(1);
    const draw=()=>paint(ref.current,angle.current,zoom);
    useEffect(()=>{
      const observer=new ResizeObserver(draw);
      observer.observe(ref.current);
      return ()=>observer.disconnect();
    },[zoom]);
    const turn=delta=>{angle.current+=delta;draw();};
    const scale=d=>set(n=>Math.max(.7,Math.min(1.75,Math.round((n+d)*100)/100)));
    const reset=()=>{angle.current=-.89;set(1);draw();};
    const keyboard={ArrowLeft:()=>turn(-.25),ArrowRight:()=>turn(.25),"+":()=>scale(.15),"-":()=>scale(-.15),Home:reset};
    const control=(symbol,label,key,disabled)=>h("button",{type:"button",title:label,"aria-label":label,onClick:keyboard[key],disabled},icon(symbol));
    return h("div",{className:"sv-frame"},
      h("canvas",{ref,tabIndex:0,"aria-label":"Схема металлокаркаса. Вращайте мышью, пальцем или стрелками. Плюс и минус меняют масштаб.",
        onPointerDown:e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);},
        onPointerMove:e=>{if(drag.current!==null){turn((e.clientX-drag.current)*.009);drag.current=e.clientX;}},
        onLostPointerCapture:()=>drag.current=null,onKeyDown:e=>{if(Object.hasOwn(keyboard,e.key)){e.preventDefault();keyboard[e.key]();}}}),
      h("span",null,"Каркас гаражей · 3D-эскиз по фото"),
      h("div",{className:"sv-frame-tools"},
        control("left","Повернуть влево","ArrowLeft"),control("right","Повернуть вправо","ArrowRight"),
        control("plus","Увеличить","+",zoom>=1.75),control("minus","Уменьшить","-",zoom<=.7),
        control("reset","Исходный вид","Home")));
  };
}

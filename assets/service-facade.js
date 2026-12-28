// Orthographic facade study from the owner's winter photograph. Units here
// describe proportions visible in the photo, not construction dimensions.
const home = -.37;
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));

function draw(canvas, yaw, zoom, elevation) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if (!w || h<=100) return;
  const density=clamp(window.devicePixelRatio || 1,1,2.5);
  if(canvas.width!==Math.round(w*density))canvas.width=Math.round(w*density);
  if(canvas.height!==Math.round(h*density))canvas.height=Math.round(h*density);
  const ctx=canvas.getContext("2d");
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,w,h);
  ctx.translate(0,40);
  paint(ctx,w,h-100,yaw,zoom,elevation);
}
export function createFacade({React,icon}) {
  const {createElement:h,useState,useRef,useEffect}=React;
  return function Facade({expanded}) {
    const ref=useRef(null),grip=useRef(null);
    const [view,set]=useState({yaw:home,zoom:1,tilt:.32});
    const {yaw,zoom,tilt}=view;
    const pose=useRef(view);
    const tour=useRef(null);
    const [phase,status]=useState("idle"),playing=phase==="playing";
    function stop(){
      if(!tour.current)return;
      tour.current=null;
      status("idle");
      set(pose.current);
    }
    function toggle(){
      if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      if(playing){
        status("paused");
        set(pose.current);
      }else{
        if(!tour.current)tour.current={start:pose.current,elapsed:0};
        status("playing");
      }
    }
    useEffect(stop,[expanded]);
    useEffect(()=>{
      const motion=matchMedia("(prefers-reduced-motion: reduce)");
      const hide=()=>{if(document.hidden)stop();};
      motion.addEventListener("change",stop);
      document.addEventListener("visibilitychange",hide);
      return ()=>{
        motion.removeEventListener("change",stop);
        document.removeEventListener("visibilitychange",hide);
      };
    },[]);
    useEffect(()=>{
      if(!playing)return;
      const track=tour.current;
      if(!track)return;
      const start=track.start, target=start.yaw<0 ? .58 : -.58;
      const began=performance.now()-track.elapsed;
      let frame;
      function step(now){
        if(tour.current!==track||!ref.current)return;
        track.elapsed=Math.max(0,now-began);
        // One eased arc, back to the visitor's exact starting view.
        const t=Math.min(track.elapsed/6000,1);
        const mix=.5-.5*Math.cos(t*2*Math.PI);
        const v=pose.current={
          yaw:start.yaw+(target-start.yaw)*mix,
          tilt:start.tilt+(.24-start.tilt)*mix,
          zoom:start.zoom+(1-start.zoom)*mix
        };
        draw(ref.current,v.yaw,v.zoom,v.tilt);
        if(t===1)stop();
        else frame=requestAnimationFrame(step);
      }
      frame=requestAnimationFrame(step);
      return ()=>cancelAnimationFrame(frame);
    },[playing]);
    useEffect(()=>{
      const canvas=ref.current;
      const observer=new ResizeObserver(()=>{
        const v=pose.current;
        draw(canvas,v.yaw,v.zoom,v.tilt);
      });
      observer.observe(canvas);
      return ()=>observer.disconnect();
    },[]);
    useEffect(()=>{
      pose.current=view;
      const id=requestAnimationFrame(()=>draw(ref.current,yaw,zoom,tilt));
      return ()=>cancelAnimationFrame(id);
    },[view]);
    function change(amount,scale=0,vertical=0) {
      stop();
      set(v=>({yaw:clamp(v.yaw+amount,-.9,.9),
        zoom:clamp(Math.round((v.zoom+scale)*100)/100,.7,1.9),
        tilt:clamp(v.tilt+vertical,.05,.54)}));
    }
    const keys={
      ArrowLeft:()=>change(-.17),ArrowRight:()=>change(.17),
      ArrowUp:()=>change(0,0,.05),ArrowDown:()=>change(0,0,-.05),
      "+":()=>change(0,.15),"-":()=>change(0,-.15),
      Home:()=>{stop();set({yaw:home,zoom:1,tilt:.32});}
    };
    const motionLabel=playing?"Пауза":phase==="paused"?"Продолжить":"Облёт · 6 с";
    const action=playing?"Приостановить облёт фасада":phase==="paused"?"Продолжить облёт фасада":"Облёт фасада за 6 секунд";
    const tool=(name,title,key,disabled=false)=>h("button",{
      type:"button",title,"aria-label":title,onClick:keys[key],disabled},icon(name));
    return h("div",{className:"sv-frame sv-facade",
      style:{background:"radial-gradient(ellipse at 48% 45%,#485767,#293138 68%,#1e2329)",color:"#fff"}},
      h("canvas",{ref,tabIndex:0,role:"group",
        "aria-label":"Фасад стоянки. Поверните его пальцем или стрелками. Плюс и минус меняют масштаб. Home возвращает исходный вид.",
        onPointerDown:e=>{
          if(!e.isPrimary || e.button!==0)return;
          stop();
          grip.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove:e=>{
          const g=grip.current;
          if(!g || g.id!==e.pointerId)return;
          change((g.x-e.clientX)*2/e.currentTarget.clientWidth,0,
              e.pointerType==="mouse"?(e.clientY-g.y)*.002:0);
          g.x=e.clientX;g.y=e.clientY;
        },
        onLostPointerCapture:()=>{grip.current=null;},
        onKeyDown:e=>{
          if(e.metaKey||e.ctrlKey||e.altKey)return;
          const key=e.key==="=" ? "+" : e.key;
          if(Object.hasOwn(keys,key)){e.preventDefault();keys[key]();}
        }}),
      h("span",{style:{borderRadius:18,background:"#151e28da",padding:"5px 10px"}},"Стоянка · 3D-эскиз по фото"),
      h("div",{className:"sv-frame-tools",style:{color:"#172632"}},
        tool("left","Повернуть влево","ArrowLeft",!playing&&yaw<=-.9),
        tool("right","Повернуть вправо","ArrowRight",!playing&&yaw>=.9),
        tool("plus","Увеличить","+",!playing&&zoom>=1.9),tool("minus","Уменьшить","-",!playing&&zoom<=.7),
        tool("reset","Исходный вид","Home"),
        h("button",{className:"sv-orbit",type:"button",title:action,"aria-label":action,onClick:toggle,"data-phase":phase},
          h("svg",{width:14,height:14,viewBox:"0 0 14 14",fill:"currentColor","aria-hidden":true},
            h("path",{d:playing?"M2 1h4v12H2ZM8 1h4v12H8Z":"M2 1v12l10-6Z"})),
          h("span",null,motionLabel))));
  };
}
// Orthographic camera: x goes across the facade, d away from the visitor,
// z up. Surfaces are drawn back to front and kept on their actual planes.
function paint(g,width,height,yaw,zoom,tilt) {
  const c=Math.cos(yaw),s=Math.sin(yaw),v=Math.sin(tilt),u=Math.cos(tilt);
  const project=(x,d,z)=>[x*c+d*s,(x*s-d*c)*v-z*u];
  const W=1120,D=405,H=262;
  const base=[[-53,-206],[-39,-220],[1159,-220],[1173,-206],[1173,433],[1160,446],[-40,446],[-53,433]];
  const bounds=[...base.map(([x,d])=>project(x,d,-20)),
    ...[-15,W+15].flatMap(x=>[-19,D+12].map(y=>project(x,y,333)))];
  const xs=bounds.map(p=>p[0]),ys=bounds.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
  const scale=zoom*Math.min(width*.95/(r-l),height*.96/(b-t));
  g.save();
  g.translate(width/2,height/2);
  g.scale(scale,scale);
  g.translate(-(l+r)*.5,-(t+b)*.5);
  g.lineJoin="round";
  let seed=427;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  function path(vertices,color,weight=0) {
    g.beginPath();
    for(const p of vertices)g.lineTo(...p);
    if(weight){
      g.strokeStyle=color;g.lineWidth=weight;g.stroke();
    }else{
      g.fillStyle=color;g.closePath();g.fill();
    }
  }
  function grad(x,y,a,b,...colors) {
    const ink=g.createLinearGradient(x,y,a,b);
    colors.forEach((value,i)=>ink.addColorStop(i/(colors.length-1),value));
    return ink;
  }
  function haze(x,y,rx,ry,color) {
    g.save();
    g.translate(x,y);g.scale(rx,ry);
    const ink=g.createRadialGradient(0,0,0,0,0,1);
    ink.addColorStop(0,color);ink.addColorStop(1,color.slice(0,7)+"00");
    rect(-1,-1,2,2,ink);
    g.restore();
  }
  const along=[c,s*v],deep=[s,-c*v],down=[0,u];
  function plane(x,d,z,X,Y,draw) {
    g.save();
    g.transform(...X,...Y,...project(x,d,z));
    draw();
    g.restore();
  }
  const floor=(x,d,z,draw)=>plane(x,d,z,along,deep,draw);
  const front=(x,d,z,draw)=>plane(x,d,z,along,down,draw);
  const side=(x,d,z,draw)=>{if(Math.abs(s)>.001)plane(x,d,z,deep,down,draw)};
  const course=(vertices,z)=>vertices.map(([x,d])=>project(x,d,z));
  function slab(vertices,z,h,top,face,edge) {
    for(let i=0;i<vertices.length;i++){
      const a=vertices[i],b=vertices[(i+1)%vertices.length];
      if(c*(b[0]-a[0])+s*(b[1]-a[1])<=0)continue;
      path([project(...a,z),project(...b,z),project(...b,z+h),project(...a,z+h)],b[1]===a[1]?face:edge);
    }
    path(course(vertices,z+h),top);
  }
  const box=(x,d,z,w,b,h,top,face,edge)=>slab([[x,d],[x+w,d],[x+w,d+b],[x,d+b]],z,h,top,face,edge);
  const strip=(x,d,z,w,h,color)=>front(x,d,z,()=>rect(0,0,w,h,color));

  // Snow-covered plinth, chamfered ice edge and light contact shadows.
  g.save();
  g.shadowColor="#0d1e33a0";g.shadowBlur=scale*20;g.shadowOffsetY=scale*12;
  path(course(base,-19),"#70849c");
  g.restore();
  slab(base,-18,15,"#dbe6f5","#93a9c1","#7089a3");
  slab(base,-4,4,"#ecf3fa","#c8d6e5","#9bb2c9");
  floor(0,0,0,()=>{
    path(base,grad(-54,70,W,0,"#d1e2f5","#edf5fd","#e3edf8","#f4faff"));
    g.clip();
    for(let i=0;i<42;i++)
      haze(random()*(W+100)-50,-random()*250,70+100*random(),18+24*random(),i%2?"#9bb2d32b":"#ffffff76");
    // Wheel marks pressed into the forecourt. The gentle arcs taper at the gates.
    function track(center,bend,weight) {
      for(const wheel of [-1,1]) {
        const pos=(n,d=0)=>[center+wheel*30+bend*n*n+2*n+d,-n*228];
        const pts=Array.from({length:25},(_,i)=>pos(i/24));
        path(pts,"#f8fbff",weight+5);
        path(pts,"#91acc93a",weight+1);
        path(pts.map(([x,d])=>[x-3,d]),"#6987ac30",1.3);
        for(let j=0;j<39;j++)path([pos(j/39,-weight*.45),pos((j+.36)/39,weight*.45)],"#899fbd40",1.9);
      }
    }
    track(122,104,10);track(376,206,11);track(647,-152,10);track(685,-49,14);
    rect(-58,-31,W+93,D+88,grad(-58,0,8,0,"#526f953a","#5b7ba188"));
    rect(0,-62,W,63,grad(0,-62,0,0,"#6f8cab00","#6f8cab29","#54729699","#344861c5"));
    rect(-48,-14,50,D+31,grad(-48,0,0,0,"#526c8d00","#4c658390"));
  });
  // Silver corrugated sandwich panels. Fine grooves fade at small sizes.
  const metal=(x,y,w,h,tone,step=5)=>{
    const strength=clamp(step*scale*.72,.28,1);
    g.save();g.globalAlpha*=strength;
    for(let i=x+1;i<x+w-2;i+=step) {
      rect(i,y,1.3,h,tone);
      rect(i+1.3,y,1,h,"#ffffff2c");
    }
    g.restore();
  };
  side(s<0?0:W,0,H,()=>{
    rect(0,0,D,H,grad(0,0,0,H,"#273c50","#677b92","#8d9eb1","#8a9eaf"));
    metal(0,0,D,H,"#26394d43");
    for(let i=0;i<D;i+=62)rect(i,0,1.2,H,"#23384a48");
    rect(0,0,D,46,grad(0,0,0,46,"#101a298a","#18222c00"));
    rect(0,H-8,D,8,"#50697d");
  });
  front(0,0,H,()=>{
    rect(0,0,W,H,grad(0,0,0,H,"#596773","#a6b3bf","#bec7ce","#cbd3d9","#b8cadb"));
    rect(550,0,236,H,grad(0,0,0,H,"#202a33","#3f4b55","#54616e","#485866"));
    metal(0,0,W,H,"#2e455933",4.35);
    for(let i=0;i<W;i+=69.6)rect(i,0,1.15,H,"#29394442");
    rect(0,H-6,W,6,"#657684");
    rect(0,0,5,H,"#566979");rect(W-5,0,5,H,"#eff6ff");
    rect(0,0,W,28,grad(0,0,0,28,"#111c2877","#17213400"));
    rect(0,26,W,H-26,grad(0,0,W,0,"#18324b1d","#fffceb00","#f9f7e71c"));
  });

  // Framed glazing with separate panes and restrained reflections.
  function windowUnit(x,y,w,h,n,rows=1) {
    front(x,0,H-y,()=>{
      rect(-6,-3,w+9,h+11,grad(0,0,0,h+8,"#23334126","#172b4380"));
      rect(-3,-2,w+5,h+5,"#5b6b7b");
      rect(-1,-1,w+2,h+2,"#f6fcff");
      rect(0,0,w,h,grad(0,0,0,h,"#b5c3cc","#e9f2f8","#bac6cf"));
      const cell=(w-4)/n,unit=(h-4)/rows;
      for(let j=0;j<rows;j++)for(let i=0;i<n;i++) {
        const a=4+i*cell,b=4+j*unit,k=cell-4,q=unit-4;
        rect(a-1,b-1,k+2,q+2,"#90a0af");
        rect(a,b,k,q,grad(a,b,a+k*.2,b+q,"#1b2c37","#435b6d","#8195a3","#a7bdcb","#253746","#394e5e"));
        rect(a,b,k,3,"#0a1a2475");rect(a,b,1.5,q,"#1024337a");
        path([[a+k*.35,b+q],[a+k*.8,b],[a+k,b],[a+k*.53,b+q]],"#dff1fe20");
        rect(a+k,b,.8,q,"#fffffcad");
      }
    });
    box(x-3,-6,H-y-h-3,w+6,6,3,"#f5faff","#a3b2c1","#737f8b");
  }
  for(const x of [51,165,277,388])windowUnit(x,36,72,61,3);
  windowUnit(853,61,232,41,4,2);

  // The left and middle vehicle gates are lower than the right one.
  function opening(x,w,h,door=false) {
    front(x,0,h,()=>{
      rect(-4,-5,w+8,h+5,"#17242f");
      rect(-1,-2,w+2,h+2,"#070f17");
      rect(3,3,w-6,h-3,grad(0,0,0,h,"#0d1822","#1c2a38","#273748","#1a2a3a"));
      if(!door) {
        for(let j=20;j<h-4;j+=18) {
          rect(3,j,w-6,.95,"#0f1822");
          rect(3,j+1,w-6,.85,"#a3bbc523");
        }
        rect(w-21,h-10,13,4,"#adbcc5");
        rect(w-20,h-9,8,1,"#e6f4f4");
      }else{
        rect(7,48,3,7,"#919fa8");rect(7,49,9,2,"#e8edef");
        rect(w-5,20,2,6,"#8793a1");rect(w-5,h-25,2,6,"#8793a1");
      }
      rect(2,1,w-4,14,grad(0,1,0,15,"#060a10bc","#0f161700"));
      rect(1,1,13,h-1,grad(1,0,14,0,"#080f1689","#09151c00"));
      rect(2,h-3,w-4,3,"#101922");
    });
    for(const i of [x-4,x+w])box(i,-4,0,4,4,h+4,"#778999","#303e4d","#111b25");
    box(x-4,-4,h,w+8,4,4,"#5b6d80","#344555","#21303e");
  }
  opening(55,131,105);opening(311,126,105);opening(594,147,143);opening(787,46,92,true);

  // Black rainwater downpipes, brackets and wall-mounted floodlights.
  for(const [x,length] of [[26,125],[469,228],[844,150]]) {
    front(x-5,0,H,()=>rect(0,0,9,length,"#0f1b293f"));
    front(x,-4,H,()=>{
      rect(-2.6,0,5.2,length,grad(-2.6,0,2.6,0,"#162430","#384956","#1b2932","#415366"));
      for(let j=43;j<length;j+=77)rect(-3.3,j,6.6,2,"#26333b");
    });
  }
  for(const [x,z] of [[374,125],[667,161]]) {
    strip(x-8,0,z+8,16,16,"#1b2b3c72");
    box(x-5,-8,z-4,10,8,8,"#65788a","#31404c","#2d3946");
    box(x-8,-10,z-5,16,4,11,"#8091a1","#192735","#132231");
    strip(x-6,-10,z+3.5,12,7,"#edf7ff");
  }

  // Overhanging yellow fascia and snow on a shallow folded steel roof.
  box(-14,-18,H-4,W+28,D+29,67,"#e3ac25","#edaf0c","#c8880d");
  side(s<0?-14:W+14,-18,H+63,()=>{
    rect(0,0,D+29,67,grad(0,0,0,67,"#dc9f16","#bf8111","#cd921b"));
    metal(0,0,D+29,67,"#80540930",5);
  });
  front(-14,-18,H+63,()=>{
    rect(0,0,W+28,67,grad(0,0,0,67,"#ffe67f","#ffcb27","#fabb12","#efad0d"));
    metal(0,2,W+28,62,"#a1630430",4.4);
    rect(0,0,W+28,2.5,"#fff5b4");
    rect(0,63,W+28,1.5,"#ffdb4f");
    rect(0,65,W+28,2,"#a7700f");
    for(let i=7;i<W+26;i+=22)rect(i,59,1.5,1.6,"#ae7a0d");
  });
  floor(-11,-15,H+63,()=>{
    const w=W+22,d=D+23;
    rect(0,0,w,d,grad(0,0,0,d,"#fff","#ddecfc","#f5f9fe"));
    for(let x=6;x<w;x+=32) {
      rect(x,0,1.6,d,"#adbfd54d");rect(x+2,0,2.5,d,"#ffffffaf");
    }
    rect(0,0,w,5,"#ffffffc2");rect(0,d-3,w,3,"#c4d2e3");
    for(let i=0;i<38;i++)haze(52+random()*(w-104),18+random()*(d-38),52,18,"#ffffff76");
  });
  // Small wind drifts, kept clear of all the entrances.
  function drift(x,d,w,h) {
    const [a,b]=project(x,d,0);
    haze(a,b+1,w*.67,h*.48,"#57739769");
    const shape=[];
    for(let i=0;i<=18;i++){
      const k=i/18;
      shape.push([a+w*(k-.5),b-h*Math.sin(k*Math.PI)*(.84+.24*random())]);
    }
    path([...shape,[a+w*.1,b+1],[a-w*.24,b+1]],grad(0,b-h,0,b+2,"#fff","#eaf4fe","#c9daeb"));
  }
  for(const [x,w,h] of [[21,43,9],[245,88,6],[513,95,8],[1005,230,18],[1088,109,23]])drift(x,-8,w,h);
  for(const sign of [-1,1])for(let i=0;i<9;i++)
    drift(sign===-1?-26+random()*14:W+19+random()*11,-i*22-5,28+36*random(),7+12*random());
  g.restore();
}

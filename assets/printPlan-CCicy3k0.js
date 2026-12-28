import{d as e,f as t,i as n,r,u,v,x,y}from"./index-Dt-WTfA-.js";var c=`Вечера в Globus Music Hall`;async function l(e,t){let n=e.audience?.photos;return n?.length!==4||n.some(e=>!e.image)?null:Promise.all(n.map(async({image:e,caption:n})=>{let r=await t(e),u=r[0]===137?`png`:`jpg`,v=await createImageBitmap(new Blob([r.slice()])),x=v.width/v.height;return v.close(),{data:r,type:u,ratio:x,caption:n}}))}function i(e,t){let[n,r,u,v]=e.map(e=>e.ratio),x=[];if(t){let e=1/(1/r+1/v),t=(864+8*e)/(n+e+u),y=n*t+8,c=(t-8)*e;x.push([0,0,n*t,t],[y,0,c,c/r],[y+c+8,0,u*t,t],[y,c/r+8,c,c/v])}else{let e=(480-8*(1+u))/(1+u*(1/n+1/v)),t=480/r+8;x.push([0,t,e,e/n],[0,0,480,480/r],[e+8,t,480-e-8,(480-e-8)/u],[0,t+e/n+8,e,e/v])}let y=Math.max(...x.map(([e,,t])=>e+t)),c=Math.max(...x.map(([,e,,t])=>e+t)),l=Math.min(1,(t?352:617)/c);return{width:y*l,height:c*l,frames:x.map(([t,n,r,u],v)=>({...e[v],x:t*l,y:n*l,w:r*l,h:u*l}))}}var d=`#f6f5f0`,f=`#ffcd36`,p=`#ffffff`,m=`#e5e5dd`,h=`#191915`,g={width:528,height:158};
// Identical floor geometry for the printed map, slides and directions.
// The east unit uses its own approach from the facade, not the grocery aisle.
function _(property,{fill,wall,dot,label},route){
  const xscale=(g.width-32)/(e.right-e.left);
  const yscale=route?xscale:111/(e.annexFront-e.back);
  const X=value=>16+(value-e.left)*xscale;
  const Y=value=>13+(value-e.back)*yscale;
  const target=route?.destination??"free", right=target==="east";
  const entry=X(right?e.eastEntry:e.entry);
  const front=Y(e.front);
  const crown=front+(route?51:26);
  fill(0,0,g.width,route?308:g.height,d);
  for(const {id,rect:[a,b,c,k]} of x){
    const color=id===target?f:id==="passage"?"#fff8df":id==="east"||id==="free"?"#ffedb5":id==="aux"||id==="boiler"?m:p;
    fill(X(a),Y(b),X(c)-X(a),Y(k)-Y(b),color);
  }
  for(const detail of [...t,...(property.loadingNote?n:[])])
    fill(X(detail.x),Y(detail.z),detail.w*xscale,detail.d*yscale,detail.color);
  for(const {from,to,kind} of y){
    wall(X(from[0]),Y(from[1]),X(to[0]),Y(to[1]),({outer:1.65,inner:1.25,partition:.9,glass:.9})[kind],kind==="glass"?"#778380":h);
  }
  if(property.loadingNote)label("Погрузка",X(r.x),Y(r.z)+(route?21:15),route?10.5:9);
  label("Санузлы",X(5.8),Y(-2.85)+3,route?10:8.5,true);
  for(const id of ["hall","market"]){
    const shop=property.tenants.find(item=>item.id===id);
    if(!shop)continue;
    const [x1,y1]=id==="hall"?[-4.25,-2.17]:u[id];
    label(shop.name,X(x1),Y(y1)-2,route?13:12);
    label(shop.category,X(x1),Y(y1)+(route?15:12),route?11:9.5,true);
  }
  const stroke=(points,color)=>{
    for(let i=1;i<points.length;i++){
      const [x1,y1]=points[i-1],[x2,y2]=points[i],n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/6));
      const at=j=>[x1+(x2-x1)*j/n,y1+(y2-y1)*j/n];
      for(let j=0;j<n;j++) wall(...at(j),...at(j+.57),1.9,color);
    }
  };
  const path=v(target).map(([x,y])=>[X(x),Y(y)]);
  if(route)route.draw(path);
  else {stroke(path,"#006449");dot(...path.at(-1),2.1);}
  const step=route?92:79,size=route?27:20;
  for(const [i,id] of ["shop","free"].entries()){
    const [x1,y1]=u[id],spot=X(e.entry)+(i+1)*(step+8);
    wall(X(x1),Y(y1),spot,crown-size/2,.79,"#52524c");
    if(id!==target)dot(X(x1),Y(y1),route?2.2:1.6);
    fill(spot-step/2,crown-size/2,step,size,id===target?f:p);
    label(id==="shop"?"Тундра":"Зона 1",spot,crown+(route?4.3:3.5),route?12:10.5);
  }
  label("Зона 2",X(u.east[0]),Y(.55),route?12:10.5);
  label(right?"Вход 2":"Общий вход",entry,crown+4,route?11:10);
  if(!route)label("Пунктиром показан путь к зоне 1. Схема без масштаба.",g.width/2,150,9,true);
}
export{c as a,l as i,g as n,i as r,_ as t};
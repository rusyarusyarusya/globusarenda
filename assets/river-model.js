// Exterior study. Ground coordinates follow the 57 × 30 m grid and 6 m rear
// extension. Heights, cladding, lighting and site furniture are illustrative.
const rad = Math.PI / 180;
const elevations = {
  front: [23, 20],
  side: [68, 15],
  rear: [153, 19],
  night: [5, 10],
};
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const outline = [[0,0],[57,0],[57,36],[18,36]];
const slab = [[-2,-13],[63,-13],[64,-12],[64,37],[63,38],[17,38],[-2,1]];

function paint(ctx, width, height, yaw, tilt, zoom, night) {
  const sx = Math.sin(yaw), cx = Math.cos(yaw);
  const sy = Math.sin(tilt), cy = Math.cos(tilt);
  // Orthographic projection. Keep the entire site in frame, even during a turn.
  const project = (x,y,z = 0) => [x*cx + y*sx, sy*(x*sx - y*cx) - z*cy];
  const bounds = [...slab.map(([x,y]) => project(x,y,-1)), ...outline.map(([x,y]) => project(x,y,8.4))];
  const xs = bounds.map(p => p[0]), ys = bounds.map(p => p[1]);
  const l = Math.min(...xs), r = Math.max(...xs), t = Math.min(...ys), b = Math.max(...ys);
  const scale = zoom * Math.min(width * .94 / (r-l),height * .9 / (b-t));
  const tint = (day,dark) => night ? dark : day;
  ctx.save();
  ctx.translate(width/2, height/2);
  ctx.scale(scale,scale);
  ctx.translate(-(l+r)/2, -(t+b)/2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  function path(points, color, line = 0) {
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    if (line) {
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function rect(x,y,w,h,fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x,y,w,h);
  }
  function gradient(x,y,a,b,...colors) {
    const g = ctx.createLinearGradient(x,y,a,b);
    colors.forEach((color,index) => g.addColorStop(index/(colors.length-1),color));
    return g;
  }
  function glow(x,y,rx,ry,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const g = ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+"00");
    rect(-1,-1,2,2,g);
    ctx.restore();
  }
  function plane(origin, u, v, fn) {
    const [x,y] = project(...origin);
    ctx.save();
    ctx.transform(...project(...u), ...project(...v), x,y);
    fn();
    ctx.restore();
  }
  const floor = (height,fn) => plane([0,0,height],[1,0,0],[0,1,0],fn);
  const flat = (points,z) => points.map(([x,y]) => project(x,y,z));
  function extrude(points,base,top,cap,wall) {
    for (let i=0;i<points.length;i++) {
      const a = points[i], b = points[(i+1)%points.length];
      const dx=b[0]-a[0], dy=b[1]-a[1];
      if (sx*dy + cx*dx <= 0) continue;
      const side = typeof wall === "function" ? wall(dx,dy) : wall;
      path([project(...a,base),project(...b,base),project(...b,top),project(...a,top)],side);
    }
    path(flat(points,top),cap);
  }

  // Floating site model, kerbs and the two parking aisles.
  ctx.save();
  ctx.shadowBlur = clamp(scale*1.6,4,54);
  ctx.shadowOffsetY = scale*.93;
  ctx.shadowColor = "#0b38584d";
  path(flat(slab,-.53),tint("#c0d5df","#192a40"));
  ctx.restore();
  extrude(slab,-.66,0,tint("#e4e9eb","#253041"),(dx,dy) =>
    dx>0 ? tint("#abbcc5","#242c40") : tint("#95a7b4","#152339"));
  floor(.01, () => {
    ctx.beginPath();
    for(const p of slab) ctx.lineTo(...p);
    ctx.closePath();
    ctx.clip();
    path([[-1.8,-12.8],[62.9,-12.8],[63.8,-11.9],[63.8,36.9],[63,37.8],[17.2,37.8],[-1.8,1]],
      gradient(0,0,48,31,tint("#b9c1c6","#34465d"),tint("#96a5af","#172536")));
    rect(-1.8,-12.7,65,.8,tint("#91ac70","#354d52"));
    rect(63,-11,.7,46,tint("#8ba774","#304749"));
    rect(-1.8,-11.85,65,.12,tint("#e4ede2","#798696"));
    rect(-1.8,-10.4,65,.15,tint("#edf1f2","#778696"));
    const stripe = tint("#f1f5f4","#8695a6");
    for (let i=0;i<=20;i++) {
      const x = 1 + i*2.7;
      if (Math.abs(x-12)<1.4 || Math.abs(x-36)<1.5) continue;
      rect(x,-10.4,.09,5.1,stripe);
      rect(x,-5.32,.42,.09,stripe);
    }
    for (let i=0;i<=6;i++) rect(58,1+i*2.6,4.7,.08,stripe);
    rect(62.65,1,.08,15.65,stripe);
    for (const x of [12,36]) {
      rect(x-1.8,-12.8,3.6,8.2,tint("#d3d9dd","#425163"));
      for (let i=0; i<7;i++) rect(x-1.4,-10.25+i*.67,2.8,.31,stripe);
    }
    path([[-1.8,-4.9],[57.85,-4.9],[57.85,29.8],[14.5,30],[-1.8,.35]],tint("#d8dede","#475362"));
    rect(-1.8,-4.94,59.6,.12,tint("#fafbfa","#778697"));
    for (let i=0;i<=58;i+=2) rect(i,-4.8,.035,4.5,"#34465d25");
    for (let i=0;i<3;i++) rect(-1.8,-4.8+i*1.6,59.5,.035,"#34465d25");
    if (night) {
      for (const x of [0,11,23,33,39,55]) glow(x,-8,7,5,"#ffe4b898");
      for (const x of [12,36]) glow(x,-1,8,8,"#ffedb9be");
    }
    path([[-.45,-.7],[57.8,-.7],[60.3,3],[60.3,36.7],[17.7,36.7]],tint("#1c364333","#1221316b"));
    rect(-.3,-2.5,57.6,2.5,gradient(0,-2.5,0,0,"#14273900","#182a4260"));
    rect(56.7,-.2,3.1,36,gradient(56.7,0,59.8,0,"#17253c89","#12273c00"));
  });

  // Per-elevation drawing coordinates. u follows the façade, d points out,
  // and h is above pavement. Only currently visible faces are drawn.
  function wall(x,y,ux,uy,len,draw) {
    const nx=uy, ny=-ux, facing=sx*nx-cx*ny;
    if (facing <= 0.001) return;
    const pos = (u,d,h) => [x+u*ux+d*nx,y+u*uy+d*ny,h];
    const pt = (u,d,h) => project(...pos(u,d,h));
    const right = sx*ux-cx*uy > 0;
    const front = (d,fn) => plane(pos(0,d,0),[ux,uy,0],[0,0,1],fn);
    function face(u,z,w,h,d,color,edge,top) {
      const side = right ? u+w : u;
      if (d>0) {
        path([pt(side,0,z),pt(side,d,z),pt(side,d,z+h),pt(side,0,z+h)],edge);
        path([pt(u,0,z+h),pt(u+w,0,z+h),pt(u+w,d,z+h),pt(u,d,z+h)],top);
      }
      path([pt(u,d,z),pt(u+w,d,z),pt(u+w,d,z+h),pt(u,d,z+h)],color);
    }
    function pane(u,w,z,h,n) {
      front(.02,() => {
        rect(u,z,w,h,gradient(u,z,u+w*.25,z+h,...(night ?
          ["#b29066","#ffdfae","#fff7de","#e0ebf6"] :
          ["#182c37","#435761","#233542","#7194a8"])));
        ctx.save();
        ctx.beginPath(); ctx.rect(u,z,w,h); ctx.clip();
        for (let k=0; k<w*2; k++) {
          const a=u+k*.52, c=.5+.85*(.5+Math.sin((k+1)*16.722)*.5);
          path([[a-.5,z+.6],[a,z+1.6+c],[a+.5,z+.6]],night?"#956e4030":"#142f2b70");
        }
        for (let i=0;i<n;i++) {
          const s=w/n,x=u+s*i;
          path([[x,z],[x+s*.36,z],[x+s*1.55,z+h],[x+s*.65,z+h]],night?"#fff9d280":"#b0daec3a");
          rect(x,z,.099,h,night?"#fff8de":"#9fb0b9");
          rect(x+.092,z,.052,h,"#1a2c394f");
          for (let j=1;j<7;j++) rect(x+s*j/7,z,.018,h,"#afc9d24f");
        }
        ctx.restore();
        rect(u,z,w,.14,tint("#46565f","#c3ae92"));
        rect(u,z+h*.74,w,.10,tint("#b9c4c9","#fffdfb"));
        rect(u,z+h-.52,w,.52,gradient(u,z+h-.52,u,z+h,"#10253800","#0a183290"));
      });
    }
    function panel(u,z,w,h,d,accent=false) {
      const white=tint("#fafaf5","#898f9c"), shadow=tint("#b8c2c8","#475064");
      face(u,z,w,h,d,white,shadow,tint("#ffffff","#939ead"));
      front(d,() => {
        rect(u,z,w,h,gradient(u,z,u+w*.35,z+h,...(night ?
          ["#747887","#9398a0","#727986"] : ["#e7eaeb","#fffef8","#f5f7f9"])));
        const col=accent? 2 : Math.max(1, Math.round(w/4.5));
        const line=tint("#b5c0c6","#616b79");
        for (let i=0;i<=col;i++) rect(u+w*i/col,z,.031,h,line);
        for (let i=z+h-1.25;i>z;i-=1.24) rect(u,i,w,.036,line);
        if (night) {
          glow(u+w*.5,z,w*.74,3.7,"#f6f3de8a");
          if (accent) glow(u+w*.5,z+h-1.35,w*.7,2.2,"#76b1ffb5");
        }
      });
    }
    function doors(center,w,d,red) {
      const a=center-w/2, base=.42;
      if (red) {
        face(a-.95,0,w+1.9,4.6,d,tint("#ef263b","#c10726"),"#9b2437","#ff5662");
        front(d,()=>rect(a-.95,0,w+1.9,4.6,gradient(a,0,a+w,4.6,"#b10b26","#f02539","#f93548")));
      }
      front(d,() => {
        rect(a-.09,base-.06,w+.18,2.7,"#e0e5e5");
        rect(a,base,w,2.54,gradient(a,base,a+w,base+2.4,...(night?["#ffffe2","#fff1c8","#d6a984"]:["#172a34","#567181","#152633"])));
        rect(a,base+2.1,w,.068,"#c8d4d7");
        rect(center-.047,base,.094,2.1,"#d0dada");
        for (const x of [center-.16,center+.16]) rect(x,base+.62,.046,.77,"#f2d4ae");
        if (night) glow(center,base+1.35,w*1.6,3.2,"#fffed880");
      });
    }
    function steps(c,w,d,side) {
      for (let i=0;i<3;i++) {
        const depth=d+1.9-i*.31,h=(i+1)*.14;
        face(c-w/2,h-.14,w,.14,depth,tint("#727e87","#303844"),"#62727b",tint("#b5bcc0","#626f7c"));
      }
      if (!side) return;
      const x = c+side*w/2, y=x+side*6;
      const p = [pt(x,d+.13,.42),pt(y,d+.13,.02),pt(y,d+1.17,.02),pt(x,d+1.17,.42)];
      path(p,tint("#bac4c9","#646c78"));
      path([p[3],p[2],pt(x,d+1.17,.02)],"#616d74");
      for (const depth of [d+.15,d+1.17]) {
        const steel=tint("#273641","#31364a");
        path([pt(x,depth,1.35),pt(y,depth,.96)],steel,.075);
        path([pt(x,depth,1.15),pt(y,depth,.76)],steel,.055);
        for(let i=0; i<=3;i++) {
          const a=x+side*2*i, z=.42-i*.135;
          path([pt(a,depth,z),pt(a,depth,z+.93)],steel,.055);
        }
      }
    }
    front(0,()=>{
      rect(0,0,len,7.28,gradient(0,0,0,7.28,...(night?["#1e2638","#465267"]:["#45525a","#66747a"])));
      rect(0,0,len,.31,tint("#454e58","#192433"));
      for(let i=0;i<len;i+=.38) rect(i,.31,.028,6.97,"#1525283b");
    });
    draw({front,face,pane,panel,doors,steps,pt,right,len});
  }
  // Rear screen and return along the splayed flank.
  const shutter = (w,offset,len) => {
    w.front(.01, () => {
      rect(offset,0,len,6.45,tint("#222b36","#131f31"));
      for (let j=offset+2; j<offset+len-1;j+=6) {
        rect(j,.1,3,3.3,tint("#53595f","#594b48"));
        for(let z=.18;z<3.4;z+=.26) rect(j,z,3,.04,"#0f1d2860");
        if(night) glow(j+1.5,2,4,5,"#ffe6b368");
      }
      rect(offset,0,len,.23,"#64727b");
      rect(offset,6.25,len,.09,"#af0b2a");
    });
    const n=Math.round(len/.26);
    for(let j=0;j<=n;j++) {
      const u=offset+(w.right?j:n-j)*(len-.1)/n;
      const thick=j%11===0;
      w.face(u,.17,thick ? .16 : .052,6.16,.16,thick?"#ff344a":"#cd2336","#741929","#ec5968");
    }
  };

  const rear = () => wall(57,36,-1,0,39,w=>shutter(w,0,39));
  const left = () => wall(18,36,-1/Math.sqrt(5),-2/Math.sqrt(5),18*Math.sqrt(5),w=>{
    w.pane(11.5,4.6,3.23,1.18,3);
    w.pane(25.3,3.6,3.23,1.18,2);
    w.doors(14,1.4,.14,false);
    w.doors(24,1.5,.28,true);
    w.steps(24,3.2,.28,0);
    w.panel(w.len-4.6,4.6,4.6,2.7,.12);
    shutter(w,0,6.7);
  });
  const right = () => wall(57,0,0,1,36,w=>{
    w.pane(0,6.4,.42,4.2,4);
    // Return face of the steel post on the corner, also visible in river-corner.js.
    w.front(.03,()=>{
      rect(0,.42,.15,4.2,tint("#6c7984","#586579"));
      rect(.115,.42,.035,4.2,tint("#455365","#333f52"));
    });
    w.panel(0,4.6,8.7,2.98,.24);
    w.panel(6.4,0,2.3,4.62,.24);
    w.pane(15.6,4.2,3.16,1.26,2);
    w.pane(24.1,2.5,3.16,1.26,2);
    w.doors(12,1.78,.38,true);
    w.steps(12,3.7,.38,0);
    w.doors(22,1.18,.3,true);
    w.steps(22,2,.28,0);
    shutter(w,30,6);
  });

  function entrance(w) {
    w.pane(28.2,15.5,.34,5.9,10);
    w.front(.06,()=>{
      rect(28.25,6.18,15.5,1.04,tint("#424c53","#333d54"));
      rect(28.25,0,15.5,.45,"#5b6b75");
    });
    w.panel(25.3,0,3.04,7.78,.63);
    w.panel(43.66,0,3.04,7.78,.63);
    w.panel(32.35,0,7.3,8.04,1.04,true);
    w.doors(36,2.15,1.05,false);
    w.front(1.07,()=>{
      // Raised letters, kept in the projected façade plane at every angle.
      ctx.save();
      ctx.translate(36,5.76);
      ctx.scale(.01,-.01);
      ctx.font="900 169px Manrope, sans-serif";
      ctx.textAlign="center";
      const text="Globus";
      const s=610/ctx.measureText(text).width;
      ctx.scale(s,1);
      ctx.lineJoin="round";
      ctx.lineWidth=7;
      ctx.strokeStyle=tint("#18336d","#9fdfff");
      ctx.strokeText(text,4,7);
      ctx.fillStyle=tint("#1b3c77","#76deff");
      ctx.fillText(text,4,7);
      ctx.fillStyle=gradient(0,-132,0,0,tint("#548ef3","#ffffff"),tint("#0040a6","#80edff"));
      ctx.fillText(text,0,0);
      ctx.restore();
    });
    w.steps(36,8.1,1.04,1);
  }
  const facade = () => wall(0,0,1,0,57,w=>{
    w.pane(0,17,.33,4.3,10);
    w.pane(52,5,.42,4.2,3);
    w.front(.03,()=>{
      rect(56.85,.42,.15,4.2,tint("#c6cdd0","#8894a8"));
      rect(56.965,.42,.035,4.2,tint("#e2e8ea","#adb6c8"));
    });
    w.front(.06,()=>{
      rect(0,.04,17,.38,tint("#56636b","#59647a"));
      rect(52,.04,5,.38,tint("#56636b","#59647a"));
    });
    w.panel(0,4.6,24.5,2.98,.39);
    w.panel(17,0,7.5,4.6,.39);
    w.panel(47.65,0,4.4,4.6,.39);
    w.panel(47.65,4.6,9.42,2.98,.39);
    w.doors(12,1.77,.48,true);
    w.steps(12,5.4,.48,-1);
    entrance(w);
  });

  if (cx<=.014) forecourt();
  // The roof follows the splayed wall rather than a rectangular bounding box.
  floor(7.27,()=>{
    path(outline,gradient(7,30,47,4,tint("#e1e7e9","#475670"),tint("#b1c1ca","#293951")));
    ctx.save();
    ctx.beginPath();
    for(const p of outline) ctx.lineTo(...p);
    ctx.closePath();
    ctx.clip();
    const seam=tint("#9cabb86e","#11253e5e");
    for(let i=0;i<57;i+=1.08) {
      rect(i,0,.042,36,seam);
      rect(i+.05,0,.048,36,tint("#ffffffb0","#8998aa5c"));
    }
    for(let y=6;y<36;y+=6) rect(0,y,57,.046,seam);
    path([...outline,outline[0]],tint("#6f7e8a9c","#1f2c40"),.93);
    path([...outline,outline[0]],tint("#eef3f5","#758597"),.42);
    rect(32.2,0,7.65,.81,"#25344339");
    rect(0,29.75,57,.23,tint("#b0bfc7","#607186"));
    ctx.restore();
  });
  if (cx<0) { rear(); left(); right(); }
  else { left(); right(); facade(); }

  // Small vehicles give the façade a sense of scale. Each cabin is lofted
  // through successive cross-sections, so the glazing turns with the camera.
  function parkedCar(x,body,trim,roof) {
    const pos=(a,b,h)=>project(x+a,-7.85+b,h);
    floor(.04,()=>{
      glow(x,-7.85,1.83,3.2,"#0b1a2b8f");
      rect(x-.85,-9.86,1.83,4.26,"#12253666");
    });
    const pts = (rows,h)=>rows.map(([a,b])=>pos(a,b,h));
    const rim=[[-.83,-2.1],[.83,-2.1],[.96,-1.89],[.96,1.86],[.79,2.15],[-.79,2.15],[-.96,1.86],[-.96,-1.89]];
    const base=pts(rim,.27),belt=pts(rim,.94);
    const windowColor=tint("#263d52","#16263e");
    const frontGlass=tint("#486579","#1c2e45");
    for (let i=0;i<rim.length;i++) {
      const j=(i+1)%rim.length;
      const dx=rim[j][0]-rim[i][0],dy=rim[j][1]-rim[i][1];
      if(dx*cx+dy*sx<=0) continue;
      path([base[i],base[j],belt[j],belt[i]],i===6?trim:body);
      path([base[i],base[j]],"#24323c",.085);
      path([belt[i],belt[j]],trim,.068);
    }
    path(belt,roof);
    for(const y of [-1.27,1.29]) {
      const edge=sx>0?1:-1;
      for (const [radius,color] of [[.345,"#17222a"],[.19,"#a6b0b8"],[.077,"#535e64"]]) {
        path(Array.from({length:14},(_,i)=>pos(edge*.97,y+Math.sin(i*Math.PI/7)*radius,.39+Math.cos(i*Math.PI/7)*radius)),color);
      }
    }
    const low=[[-.88,-1.91],[.88,-1.91],[.89,1.17],[-.89,1.17]];
    const high=[[-.73,-1.43],[.73,-1.43],[.72,.37],[-.72,.37]];
    const cabin=pts(high,1.57),glass=pts(low,.945);
    for (const i of [cx>0?0:2,sx>0?1:3]) {
      const j=(i+1)%4;
      path([glass[i],glass[j],cabin[j],cabin[i]],i%2?windowColor:frontGlass);
      path([glass[i],cabin[i],cabin[j],glass[j]],body,.08);
      if (i%2) {
        const sign=i===1?1:-1;
        path([pos(.89*sign,-.63,.95),pos(.73*sign,-.66,1.57)],"#152631",.105);
      }
    }
    path(cabin,roof);
    path([cabin[3],cabin[0]],"#ffffff6c",.063);
    const bumper=cx>0?-2.11:2.15;
    for(const sign of [-1,1])
      path([pos(sign*.54,bumper,.73),pos(sign*.8,bumper,.74)],cx>0?"#e72d33":"#fcf1db",.136);
    path([pos(-.24,bumper,.58),pos(.24,bumper,.58)],"#d7e3ec",.11);
  }

  // Forecourt.
  function forecourt() {
    const post=tint("#2f3b44","#19232e");
    const bollard=(x,y) => {
      const a=project(x,y,.01), b=project(x,y,4.25), c=project(x+.85,y,4.25);
      path([a,b,c],post,.12);
      path([b,c],tint("#37454a","#efffff"),.095);
      path([a,project(x,y,.48)],post,.27);
      if(night) glow(c[0],c[1],1.35,1.25,"#ffeabecc");
    };
    const bench=(x,y,dir) => {
      const n=17;
      const rows=[];
      for(let i=0;i<n;i++) {
        const a=(dir+120*i/n)*rad;
        rows.push([x+Math.cos(a)*3,y+Math.sin(a)*3]);
      }
      for(let i=n-1;i>=0;i--) {
        const a=(dir+120*i/n)*rad;
        rows.push([x+Math.cos(a)*2.12,y+Math.sin(a)*2.12]);
      }
      extrude(rows,0,.51,tint("#f63540","#e12742"),"#ae1a2e");
    };
    floor(.02,()=>{
      for(const x of [20,27]) glow(x,-2.3,3.7,1.48,"#14253870");
      if (!night) for(const x of [1,26.2,32.4,39.6,56.8])
        path([[x,-8],[x+1.95,-5.4]],"#18273857",.18);
    });
    if(!night) {
      const cars=[
        [5.04,"#225386","#16365f","#3978ad"],
        [7.71,"#a5b2ba","#768693","#d4dde0"],
        [50.95,"#c04a33","#963923","#ee7555"],
      ];
      if(sx<0) cars.reverse();
      for(const car of cars) parkedCar(...car);
    }
    bench(20,-.24,212);
    bench(26.6,-.45,214);
    for(const x of [33.84,38.16]) {
      extrude([[x-.17,-10],[x+.17,-10],[x+.17,-6],[x-.17,-6]],.02,.49,
        tint("#f3373d","#be3248"),"#ad2536");
    }
    for(const x of [1,26.2,32.4,39.6,56.8]) bollard(x,-9.85);
  }
  if (cx>.014) forecourt();
  ctx.restore();
}

export function mountRiver(canvas) {
  const ctx=canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is unavailable");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let yaw=elevations.front[0]*rad, tilt=elevations.front[1]*rad, zoom=1, night=false;
  let width=0,height=0,frame=0,animation=null,drag=null,disposed=false;
  const previous={touchAction:canvas.style.touchAction, cursor:canvas.style.cursor};
  canvas.style.touchAction="pan-y pinch-zoom";
  canvas.style.cursor="grab";

  function draw(time) {
    frame=0;
    if (disposed || !width || !height) return;
    if(animation) {
      const a=animation;
      const t=reduced.matches?1:clamp((time-a.start)/a.duration,0,1);
      const p=t*t*(3-2*t);
      yaw=a.yaw + a.ry*p;
      tilt=a.tilt + a.rt*p;
      zoom=a.zoom + a.rz*p;
      if (t<1) request();
      else animation=null;
    }
    ctx.clearRect(0,0,canvas.width,canvas.height);
    paint(ctx,canvas.width,canvas.height,yaw,tilt,zoom,night);
  }
  function request() {
    if (!frame && !disposed) frame=requestAnimationFrame(draw);
  }
  function resize() {
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if (!width || !height) return;
    const dpr=Math.min(Math.max(window.devicePixelRatio||1,1.25),2.5,3000/Math.max(width,height));
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w || canvas.height!==h) {
      canvas.width=w;
      canvas.height=h;
    }
    request();
  }
  function moveTo(y,t,z,ms) {
    const delta=y-yaw;
    const ry=Math.atan2(Math.sin(delta),Math.cos(delta)),rt=t-tilt,rz=z-zoom;
    if (reduced.matches || Math.abs(ry)+Math.abs(rt)+Math.abs(rz)<.001) {
      yaw=y; tilt=t; zoom=z;
      animation=null;
    } else {
      animation={start:performance.now(),duration:ms,yaw,tilt,zoom,ry,rt,rz};
    }
    request();
  }
  function setView(name) {
    if (!Object.hasOwn(elevations,name)) return;
    night=name==="night";
    const [angle,height]=elevations[name];
    moveTo(angle*rad,height*rad,1,660);
  }
  function begin(e) {
    if (!e.isPrimary || e.button!==0 || drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt};
    canvas.style.cursor="grabbing";
    animation=null;
  }
  function move(e) {
    if (!drag || e.pointerId!==drag.id) return;
    yaw=drag.yaw-(e.clientX-drag.x)/width * Math.PI*1.45;
    tilt=clamp(drag.tilt+(e.clientY-drag.y)/height * 1.22,5*rad,68*rad);
    request();
  }
  function end(e) {
    if (!drag || e.pointerId!==drag.id) return;
    drag=null;
    canvas.style.cursor="grab";
    if(canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  }
  const events={pointerdown:begin,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end};
  for(const [name,handler] of Object.entries(events)) canvas.addEventListener(name,handler);
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("resize",resize);
  resize();

  return {
    setView,
    zoom(factor) {
      if(!Number.isFinite(factor)||factor<=0) return;
      // Repeated zoom taps build on the target, without dropping a pending turn.
      const target=animation?animation.zoom+animation.rz:zoom;
      const y=animation?animation.yaw+animation.ry:yaw;
      const t=animation?animation.tilt+animation.rt:tilt;
      moveTo(y,t,clamp(target*factor,.75,2.45),210);
    },
    reset:()=>setView("front"),
    dispose() {
      disposed=true;
      if(frame) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize",resize);
      if(drag) end({pointerId:drag.id});
      for(const [name,handler] of Object.entries(events)) canvas.removeEventListener(name,handler);
      Object.assign(canvas.style,previous);
    },
  };
}

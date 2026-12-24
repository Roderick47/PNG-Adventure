const test=require("node:test"),assert=require("node:assert/strict");
const L=require("../coast/city-level.js"),Base=require("../coast/level.js");
const Run=require("../coast/world/buai-run.js"),Controller=require("../coast/player/controller.js");
const Art=require("../coast/environment/city-art.js");
const fs=require("node:fs");

test("expanded city is exactly three times original and objectives sit on stable surfaces",()=>{
  assert.equal(L.WORLD_WIDTH,Base.WORLD_WIDTH*3);
  assert.equal(L.customers.length,7);
  assert.ok(L.stocks.reduce((n,s)=>n+s.units,0)>L.customers.length);
  assert.ok(L.upper.length>=30);
  assert.ok(L.chaseAt>L.WORLD_WIDTH*.49&&L.chaseAt<L.WORLD_WIDTH*.51);
  for(const obj of [...L.stocks,...L.customers,L.checkpoint,L.finish]){
    assert.ok(L.surfaces.some(s=>s.y===obj.y&&obj.x>s.x+10&&obj.x<s.x+s.w-10),JSON.stringify(obj));
  }
  for(const l of L.ladders){
    for(const y of [l.y,l.y+l.h])assert.ok(L.surfaces.some(s=>s.y===y&&l.x+8>=s.x+8&&l.x+8<=s.x+s.w-8),JSON.stringify(l));
  }
});

test("all primary route gaps can be jumped in both directions using real player physics",()=>{
  const level={...L,surfaces:L.platforms,nearbyLadder:()=>null};
  const p={},c=Controller.create(level,p);
  for(let i=0;i<L.platforms.length-1;i++){
    for(const dir of [1,-1]){
      const from=L.platforms[dir===1?i:i+1],to=L.platforms[dir===1?i+1:i];
      c.reset(dir===1?from.x+from.w-30:from.x+30,from.y);
      p.vx=dir*c.settings.maxSpeed;
      c.requestJump();
      let reached=false;
      for(let j=0;j<170;j++){
        c.step({[dir===1?"right":"left"]:true,jump:true},1/120);
        if(p.grounded&&Math.abs(p.feet-to.y)<1&&p.x>=to.x&&p.x<=to.x+to.w){reached=true;break;}
      }
      assert.ok(reached,"gap "+i+" direction "+dir);
    }
  }
});

test("every high route has a connected permanent ladder path",()=>{
  const connected=new Set(L.platforms);
  for(let pass=0;pass<L.ladders.length;pass++){
    for(const l of L.ladders){
      const ends=L.surfaces.filter(s=>[l.y,l.y+l.h].includes(s.y)&&l.x+8>=s.x&&l.x+8<=s.x+s.w);
      if(ends.some(s=>connected.has(s)))ends.forEach(s=>connected.add(s));
    }
  }
  for(const s of L.upper)assert.ok(connected.has(s),JSON.stringify(s));
});

function pose(item){return {x:item.x,feet:item.y,grounded:true};}
test("collecting stocks is persistent, sales consume one each, duplicate sale earns nothing",()=>{
  const q=Run.create(L);
  assert.equal(q.sell(pose(L.customers[0])).type,"empty");
  assert.equal(q.collect(pose(L.stocks[0])).length,1);
  assert.equal(q.collect(pose(L.stocks[0])).length,0);
  assert.equal(q.status().inventory,2);
  assert.equal(q.sell(pose(L.customers[0])).type,"sale");
  assert.equal(q.sell(pose(L.customers[0])).type,"already");
  assert.equal(q.status().inventory,1);
  assert.equal(q.status().cash,2);
  assert.equal(q.status().sold,1);
  assert.equal(q.sell({x:L.customers[1].x,feet:L.customers[1].y+70}),null);
});

test("all seven customers can be served from normal supplies; reset clears the run",()=>{
  const q=Run.create(L);
  assert.equal(q.nextTarget({x:83,feet:432}).type,"stock");
  for(const s of L.stocks.slice(0,4))q.collect(pose(s));
  assert.equal(q.status().inventory,8);
  assert.equal(q.nextTarget({x:3100,feet:207}).type,"customer");
  for(const c of L.customers)assert.equal(q.sell(pose(c)).type,"sale");
  assert.ok(q.complete());
  assert.equal(q.status().inventory,1);
  assert.equal(q.status().cash,14);
  assert.equal(q.nextTarget(pose(L.finish)).type,"finish");
  q.reset();assert.equal(q.complete(),false);assert.equal(q.status().cash,0);
  assert.equal(q.status().picked.size,0);
});

test("police activate only after early sales and midpoint; chase, catch, and respawn preserve progress",()=>{
  const q=Run.create(L);
  const p={x:L.chaseAt+10,feet:385};
  assert.equal(q.tick(p,.1).started,false);
  for(const s of L.stocks.slice(0,2))q.collect(pose(s));
  for(const c of L.customers.slice(0,3))q.sell(pose(c));
  assert.equal(q.tick({x:L.chaseAt-1,feet:385},.1).started,false);
  assert.equal(q.tick(p,.1).started,true);
  const start=q.status().officers[0].x;
  for(let j=0;j<20;j++)q.tick(p,.1);
  assert.ok(q.status().officers[0].x>start);
  let caught=false;
  for(let j=0;j<40;j++)caught=q.tick(p,.1).caught||caught;
  assert.ok(caught);
  q.respawn({x:L.checkpoint.x,feet:L.checkpoint.y});
  assert.ok(q.status().grace>0);
  assert.equal(q.status().sold,3);
  assert.equal(q.status().cash,6);
  assert.equal(q.tick({x:7100,feet:365},.1).reinforced,true);
  assert.equal(q.status().officers.length,2);
  assert.equal(q.tick({x:7100,feet:365},.1).reinforced,false);
});

test("distinct character palettes render and officer route respects ground and jumps",()=>{
  const signatures=new Set();
  for(const variant of [...L.customers.map(c=>c.variant),"constable","sergeant"]){
    const calls=[];let fillStyle;
    const g={save(){},restore(){},translate(){},scale(){},set fillStyle(x){fillStyle=x},fillRect(...a){calls.push([fillStyle,...a])}};
    Art.person(g,{x:0,y:0,variant,face:1,moving:true},.2,variant==="constable"||variant==="sergeant");
    assert.ok(calls.length>20);signatures.add(JSON.stringify(calls));
  }
  assert.equal(signatures.size,9);
  const q=Run.create(L);
  assert.deepEqual(q.routePose(250),{feet:432,airborne:false});
  assert.equal(q.routePose(440).airborne,true);
});

test("Level 1 uses city modules and caches them while Level 2 remains independent",()=>{
  const html=fs.readFileSync(require.resolve("../coast/index.html"),"utf8");
  const lake=fs.readFileSync(require.resolve("../coast/lake.html"),"utf8");
  const sw=fs.readFileSync(require.resolve("../sw.js"),"utf8");
  for(const file of ["city-level.js","world/buai-run.js","environment/city-art.js"]){
    assert.ok(html.includes(file));assert.ok(sw.includes(file));assert.ok(!lake.includes(file));
  }
  assert.match(html,/id="mission"/);assert.match(html,/data-control="move"/);
});

test("actual Level 1 page boots, collects buai, sells, chases and finishes via shared game engine",()=>{
  const vm=require("node:vm"),path=require("node:path"),root=path.resolve(__dirname,"../coast");
  const els={},listeners={};
  const ctx=new Proxy({}, {get(t,k){if(k==="createLinearGradient")return ()=>({addColorStop(){}});return ()=>{};},set(){return true}});
  const element=id=>els[id]||(els[id]={textContent:"",innerHTML:"",classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},addEventListener(type,fn){listeners[id+":"+type]=fn},getContext(){return ctx},focus(){}});
  const document={hidden:false,getElementById:element,
    createElement(tag){return tag==="canvas"?{width:0,height:0,getContext(){return ctx}}:{};},
    querySelectorAll(){return [{dataset:{control:"move"},style:{setProperty(){}},classList:{toggle(){}},addEventListener(type,fn){listeners["stick:"+type]=fn}},{dataset:{control:"jump"},addEventListener(type,fn){listeners["jump:"+type]=fn}}]},
    addEventListener(type,fn){listeners["document:"+type]=fn}};
  let frame,controller,player;
  const sandbox={document,performance:{now:()=>0},requestAnimationFrame(fn){frame=fn},localStorage:{getItem:()=>null,setItem(){}},setTimeout(){},
    addEventListener(type,fn){listeners["window:"+type]=fn}};
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  for(const match of html.matchAll(/<script src="([^"]+)"/g)){
    const file=match[1];
    if(file==="./game.js"){
      const original=sandbox.CoastController;
      sandbox.CoastController={...original,create(...args){player=args[1];controller=original.create(...args);return controller}};
    }
    vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  }
  assert.match(element("overlay").innerHTML,/BUAI RUN/);
  listeners["overlay:click"]({target:{closest(){return {dataset:{action:"play"}}}}});
  let now=16;
  const step=()=>frame(now+=16);
  const place=obj=>{controller.reset(obj.x,obj.y);step()};
  for(const stock of L.stocks.slice(0,4))place(stock);
  assert.equal(element("coins").textContent,"8");
  const sell=c=>{place(c);listeners["window:keydown"]({code:"KeyE",repeat:false,preventDefault(){}});step()};
  for(const c of L.customers.slice(0,3))sell(c);
  assert.equal(element("sales").textContent,"3/7");
  place({x:5100,y:385});
  assert.match(element("pursuit").textContent,/POLICE CHASE/);
  // Reaching home early cannot complete the mission.
  place(L.finish);assert.match(element("status").textContent,/Serve all seven/);
  assert.doesNotMatch(element("overlay").innerHTML,/SAFE AT HOME/);
  for(const c of L.customers.slice(3))sell(c);
  assert.equal(element("sales").textContent,"7/7");
  place(L.finish);
  assert.match(element("overlay").innerHTML,/SAFE AT HOME/);
  assert.match(element("overlay").innerHTML,/K14/);
});

test("every authored ladder can actually be climbed up and down with the player controller",()=>{
  const p={},c=Controller.create(L,p);
  for(const ladder of L.ladders){
    c.reset(ladder.x+8,ladder.y+ladder.h);
    for(let i=0;i<120;i++)c.step({up:true},1/120);
    assert.ok(Math.abs(p.feet-ladder.y)<=10,"ascent "+JSON.stringify(ladder));
    c.reset(ladder.x+8,ladder.y);
    for(let i=0;i<120;i++)c.step({down:true},1/120);
    assert.ok(Math.abs(p.feet-(ladder.y+ladder.h))<=10,"descent "+JSON.stringify(ladder));
  }
});

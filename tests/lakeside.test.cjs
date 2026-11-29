const test=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const L=require("../coast/lake-level.js"),C=require("../coast/player/controller.js");
const P=require("../coast/world/platforms.js"),F=require("../coast/world/canoes.js");
const I=require("../coast/world/interactions.js"),A=require("../coast/environment/lakeside.js");
test("lake layout has safe spawn, checkpoint, finish and reachable permanent jumps",()=>{
 assert.equal(L.platforms[0].y,L.FLOOR);
 assert.ok(L.platforms.some(p=>L.checkpoint.x>=p.x&&L.checkpoint.x<p.x+p.w&&p.y===L.checkpoint.feet));
 assert.ok(L.platforms.some(p=>L.finish.x>=p.x&&L.finish.x<p.x+p.w&&p.y===L.finish.y));
 for(let i=1;i<L.platforms.length;i++){
  const a=L.platforms[i-1],b=L.platforms[i];
  // Try several input timings; narrow decks require braking rather than
  // holding right at full speed for the entire jump.
  let landed=false;
  for(const runup of [8,16,28]){
   for(const releaseAt of [0,16,32,48,64,96,140]){
    const player={},ctl=C.create(L,player);
    ctl.reset(a.x+a.w-24-runup,a.y);
    for(let j=0;j<8;j++)ctl.step({right:true},1/120);
    ctl.requestJump();
    let airborne=false;
    for(let j=0;j<150;j++){
     ctl.step({right:j<releaseAt,jump:true},1/120);
     if(!player.grounded)airborne=true;
     if(airborne&&player.grounded&&player.x>=b.x&&player.x<=b.x+b.w&&player.feet<=b.y){
      landed=true;break;
     }
     if(player.feet>L.WATER_Y+80)break;
    }
    if(landed)break;
   }
   if(landed)break;
  }
  assert.ok(landed,"jump "+i+" to "+b.x);
 }
});
test("stage collisions, coin locations and interactions belong to the lake",()=>{
 for(const [x,y] of L.coinGroups)assert.ok(L.surfaces.some(p=>x>=p.x&&x<=p.x+p.w&&p.y-y===42));
 assert.equal(L.landing(420,440,83,28),L.platforms[0]);
 assert.equal(L.landing(440,420,83,28),null);
 assert.ok(L.nearbyLadder(763,330));
 assert.equal(I.create(L.objects).interact({x:170,feet:432}).id,"park-welcome");
 const manager=P.create();F.install(manager,L.canoes);
 assert.equal(manager.size(),2);
});
test("photo texture exists and lake drawing is bounded and independent of physics",()=>{
 const data=fs.readFileSync(path.join(__dirname,"../coast/environment/lakeside-photo.png"));
 assert.equal(data.readUInt32BE(16),128);assert.equal(data.readUInt32BE(20),26);
 let count=0;const g={fillRect(){count++}};
 A.draw(g,1800,3,null,{reducedMotion:true});A.scenery(g,1800,3,L);
 A.platform(g,L.platforms[0],{},0);assert.ok(count>0&&count<5000);
});
test("level pages share the actual player, controls and game engine",()=>{
 const coast=fs.readFileSync(path.join(__dirname,"../coast/index.html"),"utf8");
 const lake=fs.readFileSync(path.join(__dirname,"../coast/lake.html"),"utf8");
 assert.match(coast,/href="\.\/lake\.html"/);
 for(const s of ["player/character.js","player/controller.js","input/touch.js","game.js"])assert.ok(lake.includes(s));
 assert.ok(lake.includes("lake-level.js"));
});

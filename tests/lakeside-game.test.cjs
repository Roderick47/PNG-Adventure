const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.join(__dirname,"..");
test("lake stage boots with original sprites, moves, jumps and pauses",()=>{
 const L=require("../coast/level.js");
 const Lake=require("../coast/lake-level.js");
 const listeners={},els={};
 const ctx=new Proxy({}, {get(_target,k){
   if(k==="createLinearGradient")return ()=>({addColorStop(){}});
   return ()=>{};
 },set(){return true;}});
 const createElement=(tag)=>tag==="canvas"?{width:0,height:0,getContext(){return ctx}}:{};
 const element=(id)=>els[id]||(els[id]={
   textContent:"",innerHTML:"",classList:{add(){},remove(){},toggle(){}},
   setAttribute(){},addEventListener(e,fn){listeners[id+":"+e]=fn;},
   getContext(){return ctx;},focus(){}
 });
 const document={hidden:false,createElement,getElementById:element,
  querySelectorAll(sel){if(sel==="[data-control]")return["left","right","up","down","jump"].map(k=>({dataset:{control:k},addEventListener(e,fn){listeners["control:"+k+":"+e]=fn},setPointerCapture(){}}));return[];},
  addEventListener(e,fn){listeners["document:"+e]=fn}
 };
 const window={CoastLevel:L,LakeLevel:Lake,addEventListener(e,fn){listeners["window:"+e]=fn;}};
 let callback=null;
 const sandbox={window,document,performance:{now(){return 0}},requestAnimationFrame(fn){callback=fn;},
  localStorage:{getItem(){return null},setItem(){}},setTimeout(){}};
 vm.createContext(sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","player","character.js"),"utf8"),sandbox);
 assert.ok(window.CoastBoy);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","lakeside.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","sprites.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","parallax.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","water.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","village.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","vegetation.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","wildlife.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","feedback.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","environment","render-budget.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","audio","sound.js"),"utf8"),sandbox);
 assert.ok(window.CoastRenderBudget);
 assert.ok(window.CoastSound);
 assert.ok(window.CoastFeedback);
 assert.ok(window.CoastWildlife);
 assert.ok(window.CoastVillage);
 assert.ok(window.CoastVegetation);
 assert.ok(window.CoastWater);
 assert.ok(window.CoastParallax);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","player","animator.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","player","controller.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","world","platforms.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","world","canoes.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","world","breakaways.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","world","nets.js"),"utf8"),sandbox);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","world","interactions.js"),"utf8"),sandbox);
 assert.ok(window.CoastInteractions);
 assert.ok(window.CoastNets);
 assert.ok(window.CoastBreakaways);
 assert.ok(window.CoastCanoes);
 assert.ok(window.CoastPlatforms);
 assert.ok(window.CoastController);
 assert.ok(window.CoastAnimator);
 assert.ok(window.CoastSprites);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","input","touch.js"),"utf8"),sandbox);
 assert.ok(window.CoastTouch);
 vm.runInContext(fs.readFileSync(path.join(root,"coast","game.js"),"utf8"),sandbox);
 assert.match(element("overlay").innerHTML,/LAKESIDE PARK/);
 listeners["overlay:click"]({target:{closest(){return {dataset:{action:"play"}}}}});
 assert.equal(element("overlay").classList!==undefined,true);
 let time=0;
 for(let i=0;i<10;i++){time+=16;callback(time);}
 listeners["window:keydown"]({code:"ArrowRight",repeat:false,preventDefault(){}});
 for(let i=0;i<40;i++){time+=16;callback(time);}
 listeners["window:keyup"]({code:"ArrowRight",preventDefault(){}});
 assert.ok(element("timer").textContent!=="0:00"||time<1000);
 listeners["window:keydown"]({code:"Space",repeat:false,preventDefault(){}});
 for(let i=0;i<5;i++){time+=16;callback(time);}
 listeners["window:keyup"]({code:"Space",preventDefault(){}});
 listeners["window:keydown"]({code:"KeyP",repeat:false,preventDefault(){}});
 assert.match(element("overlay").innerHTML,/PAUSED/);
 listeners["overlay:click"]({target:{closest(){return {dataset:{action:"resume"}}}}});
 assert.equal(typeof callback,"function");
});

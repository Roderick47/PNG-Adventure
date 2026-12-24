/* Pure quest progress and police pursuit simulation for Level 1.
 * No timers, DOM, audio or real-world advice. Positions are virtual game pixels.
 */
(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.BuaiRun=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  const SALE_PRICE=2, RANGE=55, HEIGHT=26;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function create(level){
    const picked=new Set(), sold=new Set(), officers=[];
    let inventory=0,cash=0,chasing=false,second=false,grace=0;
    function reset(){picked.clear();sold.clear();officers.length=0;inventory=0;cash=0;chasing=false;second=false;grace=0;}
    function near(player,obj,range=RANGE,height=HEIGHT){
      return Math.abs(player.x-obj.x)<=range&&Math.abs(player.feet-obj.y)<=height;
    }
    function collect(player){
      const taken=[];
      for(const stock of level.stocks){
        if(picked.has(stock.id)||!near(player,stock,32,34))continue;
        picked.add(stock.id);inventory+=stock.units;taken.push(stock);
      }
      return taken;
    }
    function customerNear(player){
      return level.customers.filter(c=>near(player,c)).sort((a,b)=>Math.abs(player.x-a.x)-Math.abs(player.x-b.x))[0]||null;
    }
    function sell(player){
      const c=customerNear(player);
      if(!c)return null;
      if(sold.has(c.id))return {type:"already",customer:c};
      if(inventory<1)return {type:"empty",customer:c};
      sold.add(c.id);inventory--;cash+=SALE_PRICE;
      return {type:"sale",customer:c,price:SALE_PRICE};
    }
    function earlyComplete(){return level.customers.slice(0,3).every(c=>sold.has(c.id));}
    function nextTarget(player){
      const remaining=level.customers.filter(c=>!sold.has(c.id));
      if(remaining.length===0)return {...level.finish,type:"finish",name:"Home"};
      // Stock up before the market so the player needn't double back during the chase.
      const stock=level.stocks.filter(s=>!picked.has(s.id));
      if(inventory===0||(player.x<3124&&inventory<remaining.length)){
        const s=stock.sort((a,b)=>Math.abs(a.x-player.x)-Math.abs(b.x-player.x))[0];
        if(s)return {...s,type:"stock",name:s.label};
      }
      if(!earlyComplete())return {...level.customers.find(c=>!sold.has(c.id)),type:"customer"};
      return {...remaining[0],type:"customer"};
    }
    // Main-route interpolation keeps officers physically grounded on platforms and
    // visibly jumping across gaps. Upper routes remain a deliberate escape opportunity.
    function routePose(x){
      const route=level.platforms;
      const index=route.findIndex(p=>x>=p.x&&x<=p.x+p.w);
      if(index>=0)return {feet:route[index].y,airborne:false};
      for(let i=0;i<route.length-1;i++){
        const a=route[i],b=route[i+1],end=a.x+a.w;
        if(x>end&&x<b.x){
          const t=(x-end)/(b.x-end);
          return {feet:a.y+(b.y-a.y)*t-55*Math.sin(Math.PI*t),airborne:true};
        }
      }
      return {feet:x<route[0].x?route[0].y:route[route.length-1].y,airborne:false};
    }
    function spawn(x,variant){
      const px=clamp(x,30,level.WORLD_WIDTH-30);
      officers.push({x:px,...routePose(px),variant,face:1,moving:true});
    }
    function respawn(player){
      if(!chasing)return;
      officers.length=0;
      spawn(player.x-620,"constable");
      if(second)spawn(player.x-1000,"sergeant");
      grace=3;
    }
    function tick(player,elapsed){
      const dt=clamp(Number.isFinite(elapsed)?elapsed:0,0,.10);
      let started=false,reinforced=false,caught=false;
      grace=Math.max(0,grace-dt);
      if(!chasing&&earlyComplete()&&player.x>=level.chaseAt){
        chasing=true;started=true;spawn(player.x-570,"constable");grace=2.5;
      }
      if(chasing&&!second&&player.x>=7000){
        second=true;reinforced=true;spawn(player.x-550,"sergeant");
      }
      for(const o of officers){
        const dx=player.x-o.x,dist=Math.abs(dx);
        o.face=dx<0?-1:1;
        o.moving=dist>19;
        const speed=o.variant==="sergeant"?218:207;
        if(o.moving)o.x=clamp(o.x+o.face*Math.min(dist-19,speed*dt),30,level.WORLD_WIDTH-30);
        Object.assign(o,routePose(o.x));
        if(grace<=0&&Math.abs(o.x-player.x)<33&&Math.abs(o.feet-player.feet)<44)caught=true;
      }
      return {started,reinforced,caught};
    }
    function status(){return {inventory,cash,sold:sold.size,total:level.customers.length,chasing,grace,
      picked:new Set(picked),served:new Set(sold),officers:officers.map(o=>({...o}))};}
    return Object.freeze({reset,collect,sell,customerNear,nextTarget,tick,respawn,status,earlyComplete,
      complete:()=>sold.size===level.customers.length,routePose});
  }
  return Object.freeze({SALE_PRICE,RANGE,HEIGHT,create});
});

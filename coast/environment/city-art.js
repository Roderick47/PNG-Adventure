/* Original bitmap-style PNG city characters and props. All artwork is drawn
 * from authored pixel shapes (no external sprites or game assets).
 */
(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.CityArt=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  const palettes={
    vendor:{skin:"#a66a49",light:"#d49b69",hair:"#282735",shirt:"#d35f55",shade:"#9c3d48",pants:"#287e78",accessory:"basket"},
    worker:{skin:"#965f40",light:"#c58b5c",hair:"#23272e",shirt:"#e9a743",shade:"#ab713b",pants:"#4a626d",accessory:"helmet"},
    elder:{skin:"#956142",light:"#cc9565",hair:"#a3a4a0",shirt:"#506e9d",shade:"#394e78",pants:"#b78e58",accessory:"cane"},
    student:{skin:"#b1774d",light:"#e0a774",hair:"#292935",shirt:"#ebd5a0",shade:"#bea47b",pants:"#284d67",accessory:"bag"},
    fisher:{skin:"#8c593d",light:"#bf875e",hair:"#2c2c34",shirt:"#49a49b",shade:"#34776e",pants:"#73604e",accessory:"hat"},
    clerk:{skin:"#a36a46",light:"#d49a69",hair:"#222c35",shirt:"#845d9f",shade:"#57457d",pants:"#cfb675",accessory:"glasses"},
    gardener:{skin:"#9b6244",light:"#cb9361",hair:"#342c37",shirt:"#7da453",shade:"#4c7742",pants:"#8d654b",accessory:"scarf"},
    constable:{skin:"#976345",light:"#c98c60",hair:"#292c35",shirt:"#354b71",shade:"#203455",pants:"#25374e",accessory:"police"},
    sergeant:{skin:"#aa7048",light:"#d59a64",hair:"#282b33",shirt:"#4e617e",shade:"#293a54",pants:"#283a51",accessory:"police"}
  };
  const ink="#202e39";
  function px(g,x,y,w,h,c){if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function person(g,obj,time,officer=false){
    const p=palettes[obj.variant]||palettes.vendor;
    const walking=officer&&obj.moving&&!obj.airborne;
    const stride=walking?Math.round(Math.sin(time*17+(obj.variant==="sergeant"?2:0))*5):0;
    const bob=walking?Math.abs(stride)*.25:0;
    const y=obj.feet??obj.y;
    g.save();g.translate(Math.round(obj.x),Math.round(y-bob));g.scale(officer&&obj.face<0?-1:1,1);
    // Silhouette, shoes and staggered legs.
    px(g,-12,-21,24,20,ink);
    px(g,-10,-20,9,15,p.pants);px(g,2,-20,9,15,p.pants);
    px(g,-13-stride,-6,12,6,ink);px(g,1+stride,-6,12,6,ink);
    px(g,-11-stride,-7,9,3,p.pants);px(g,3+stride,-7,8,3,p.pants);
    // Torso and separate sleeve/hand shapes.
    px(g,-13,-43,26,25,ink);px(g,-11,-41,22,21,p.shirt);
    px(g,-11,-41,5,21,p.shade);px(g,-17,-39+stride/2,7,19,ink);
    px(g,-16,-38+stride/2,5,12,p.shade);px(g,-16,-26+stride/2,5,5,p.skin);
    px(g,11,-40-stride/2,7,20,ink);px(g,12,-38-stride/2,5,12,p.shirt);px(g,12,-26-stride/2,5,5,p.light);
    px(g,-6,-47,13,8,p.skin);
    px(g,-10,-64,21,20,ink);px(g,-8,-62,17,17,p.skin);
    px(g,-5,-60,14,12,p.light);px(g,-9,-64,21,5,p.hair);
    px(g,-9,-61,4,8,p.hair);px(g,1,-56,3,3,ink);px(g,7,-56,2,3,ink);
    px(g,4,-50,5,2,"#774b40");
    if(p.accessory==="basket"){
      px(g,-13,-66,16,6,p.hair);px(g,-12,-58,4,10,p.hair);
      px(g,-20,-23,13,13,"#704734");px(g,-18,-21,9,9,"#d5a26c");px(g,-17,-16,8,2,"#9d714b");
      px(g,-7,-39,7,3,"#ffe2aa");px(g,-4,-36,3,12,"#f1b877");
    }else if(p.accessory==="helmet"){
      px(g,-12,-66,24,6,"#805b33");px(g,-10,-70,20,7,"#ffd36a");px(g,-13,-64,28,4,"#f8bd49");
      px(g,-8,-36,16,3,"#f6e2a1");px(g,-8,-27,16,3,"#f6e2a1");
    }else if(p.accessory==="cane"){
      px(g,-8,-62,5,6,"#c6c7bb");px(g,-5,-48,14,6,"#c6c7bb");
      px(g,17,-27,3,27,"#754b34");px(g,14,-29,8,4,"#b98555");
      px(g,-2,-39,3,18,"#c7c6a7");
    }else if(p.accessory==="bag"){
      px(g,-19,-39,10,19,"#c77b46");px(g,-18,-34,5,10,"#e6aa68");px(g,-8,-41,4,19,"#8c6349");
      px(g,2,-41,5,5,"#7b9baf");
    }else if(p.accessory==="hat"){
      px(g,-10,-69,21,8,"#c6a46c");px(g,-16,-62,33,4,"#e4c88b");
      px(g,-11,-65,22,3,"#8b6548");px(g,-10,-33,20,3,"#cfe4c7");
    }else if(p.accessory==="glasses"){
      px(g,-5,-58,7,5,"#303e47");px(g,4,-58,7,5,"#303e47");px(g,1,-57,4,2,"#303e47");
      px(g,-7,-38,14,4,"#ebd6b3");px(g,1,-32,7,8,"#e8c47d");
    }else if(p.accessory==="scarf"){
      px(g,-11,-66,24,6,"#b66e50");px(g,-11,-63,4,15,"#e5a476");
      px(g,-9,-42,18,5,"#eed390");px(g,7,-41,4,12,"#d8b771");
      px(g,12,-24,11,11,"#9d704a");px(g,14,-25,8,4,"#72a254");
    }else if(p.accessory==="police"){
      px(g,-13,-69,26,5,ink);px(g,-11,-72,22,5,p.shirt);
      px(g,-14,-65,29,4,ink);px(g,0,-70,5,4,"#e9c869");
      px(g,-11,-41,8,3,"#b7c6cb");px(g,6,-41,8,3,"#b7c6cb");
      px(g,5,-35,5,6,"#f1ca69");px(g,-8,-34,7,3,"#ccd9d8");
      px(g,-12,-23,24,5,ink);px(g,-3,-23,6,4,"#d4c4a2");
      if(obj.variant==="sergeant"){px(g,-15,-35,5,2,"#e0c27a");px(g,-15,-31,5,2,"#e0c27a");}
    }
    g.restore();
  }
  function basket(g,s,time){
    let y=s.y;
    px(g,s.x-17,y-24,34,24,"#704b32");px(g,s.x-14,y-21,28,18,"#c89356");
    for(let i=0;i<4;i++)px(g,s.x-11+i*7,y-17,3,14,"#e6c48a");
    for(let i=0;i<5;i++){
      const x=s.x-13+i*5,yy=y-31+(i%2)*4;
      px(g,x,yy,8,13,"#795638");px(g,x+1,yy,6,9,i%2?"#a7bc54":"#d69249");px(g,x+2,yy-3,2,4,"#547a3c");
    }
    px(g,s.x-19,y-25,38,5,"#e6ba7b");px(g,s.x-12,y-8,24,3,"#a97a48");
    px(g,s.x-3,y-40-(Math.sin(time*3)>0?2:0),6,6,"#fce9a4");
  }
  function text(g,x,y,label,color="#fff2bd"){
    g.font="bold 13px monospace";g.textAlign="center";g.fillStyle="#163645";g.fillText(label,x+1,y+2);
    g.fillStyle=color;g.fillText(label,x,y);g.textAlign="left";
  }
  function draw(g,camera,time,level,quest,player,reducedMotion=false){
    const s=quest.status(),t=reducedMotion?0:time;
    const visible=x=>x>=camera-90&&x<=camera+1050;
    for(const stock of level.stocks)if(visible(stock.x)&&!s.picked.has(stock.id)){
      basket(g,stock,t);text(g,stock.x,stock.y-47,"+"+stock.units+" BUAI");
    }
    for(const c of level.customers)if(visible(c.x)){
      person(g,c,t);const served=s.served.has(c.id),near=quest.customerNear(player)?.id===c.id;
      text(g,c.x,c.y-79,served?"SOLD":near?"UP / E TO SELL":"K",served?"#a8e1b5":"#ffda83");
    }
    for(const o of s.officers)if(visible(o.x)){
      person(g,o,t,true);text(g,o.x,o.feet-82,"!", "#ff9d89");
    }
  }
  function terrain(g,s){
    const {x,y,w,kind}=s;
    if(!["hill","road","ledge"].includes(kind))return false;
    const ledge=kind==="ledge",road=kind==="road";
    const depth=ledge?18:Math.max(15,480-y);
    px(g,x,y,w,depth,road?"#53636a":"#805f4d");
    px(g,x,y,w,7,road?"#9babaa":"#78a568");
    px(g,x,y+7,w,5,road?"#46565f":"#487b53");
    for(let k=12;k<w-5;k+=29){
      if(road){px(g,x+k,y+2,15,2,"#ead7a1");}
      else{px(g,x+k,y+12,11,5,"#ad8b6b");if(depth>39)px(g,x+k+7,y+30,9,4,"#604b43");}
    }
    if(ledge){px(g,x+8,y+depth,8,16,"#6b5143");px(g,x+w-18,y+depth,8,16,"#6b5143");}
    return true;
  }
  function scenery(g,camera,level){
    for(const p of level.platforms){
      if(p.x>camera+1050||p.x+p.w<camera-90)continue;
      if(p.kind==="road"){
        // Layered, muted shopfronts behind the playable road.
        for(let i=0;i<2;i++){
          const x=p.x+26+i*132,y=p.y-106-i*9;
          const color=i%2?"#b9a48a":"#af826e";
          px(g,x,y,105,p.y-y,"#7e756f");px(g,x+3,y+4,99,p.y-y-4,color);
          px(g,x-4,y,113,8,"#777e80");
          px(g,x+15,y+24,22,22,"#668c91");px(g,x+61,y+24,22,22,"#668c91");
          px(g,x+43,p.y-39,24,39,"#536974");
          px(g,x+5,y+52,96,7,i%2?"#d5ab68":"#a76b61");
        }
      }else if(p.kind==="hill"){
        // Broad stepped ridgeline and patches of tropical grass.
        px(g,p.x+16,p.y-31,45,31,"#6b9771");px(g,p.x+30,p.y-45,23,18,"#8eb67b");
        px(g,p.x+p.w-65,p.y-15,45,15,"#719d68");
      }
    }
  }
  return Object.freeze({palettes,person,basket,draw,terrain,scenery});
});

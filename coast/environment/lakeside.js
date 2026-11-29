/* Photo-derived pixel scenery and original lake tiles. Art never changes collision. */
(function(root,factory){
 const api=factory(root);
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 if(root)root.LakesideArt=api;
})(typeof window!=="undefined"?window:globalThis,function(root){
 "use strict";
 const W=960,H=540;
 const photo=typeof root.Image==="function"?new root.Image():null;
 if(photo)photo.src="./environment/lakeside-photo.png";
 const px=(g,x,y,w,h,c)=>{if(w>0&&h>0){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}};
 const hash=n=>((Math.sin(n*12.9898+78.233)*43758.5453)%1+1)%1;
 function tree(g,x,y,s,seed){
  const p=(a,b,w,h,c)=>px(g,x+a*s,y+b*s,w*s,h*s,c);
  p(-6,-104,12,104,"#584633");p(-4,-100,4,100,"#9b7751");
  for(let i=0;i<5;i++){p(-7-i*7,-83-i*7,14,7,"#69503a");p(i*8,-75-i*8,13,8,"#69503a");}
  for(let i=0;i<42;i++){
   const dx=(hash(seed+i*3)-.5)*132,dy=-104+(hash(seed+i*3+1)-.5)*70;
   if(Math.abs(dx)>48&&Math.abs(dy+104)>24)continue;
   p(dx,dy,20+hash(seed+i*3+2)*24,14+hash(seed+i+200)*16,["#244b34","#35633a","#477e3f","#68994a","#91b94f"][i%5]);
  }
 }
 function bench(g,x,y){
  px(g,x,y-24,42,4,"#37564e");px(g,x,y-17,42,4,"#527469");
  px(g,x-2,y-9,46,4,"#78543b");px(g,x+4,y-5,4,5,"#394c43");px(g,x+35,y-5,4,5,"#394c43");
 }
 function draw(g,camera,time,art,options={}){
  const t=options.reducedMotion?0:time;
  px(g,0,0,W,H,"#b8d9dc");
  px(g,0,290,W,250,"#659b91");
  // Actual photo reduced to a 16-colour pixel texture. Mirror alternate
  // panels, so scrolling does not introduce a sharp repeated edge.
  if(photo&&photo.complete&&photo.naturalWidth){
   const span=1280,shift=camera*.18,first=Math.floor(shift/span);
   g.save();g.imageSmoothingEnabled=false;
   for(let i=first;i<=first+1;i++){
    const x=i*span-shift;g.save();
    if(i%2){g.translate(Math.round(x+span),0);g.scale(-1,1);g.drawImage(photo,0,0,span,340);}
    else g.drawImage(photo,Math.round(x),0,span,340);
    g.restore();
   }
   g.restore();
  }else{
   for(let i=-1;i<8;i++){
    const x=i*175-(camera*.18)%175;tree(g,x+60,310,.8,i+20);
    px(g,x,306,180,9,"#77934b");
   }
  }
  // Far shoreline and reflections under the photo, extending into the lake.
  for(let i=0;i<30;i++){
   const x=((i*71-camera*.12)%1100+1100)%1100-60;
   const y=341+hash(i+8)*116;
   px(g,x,y+Math.sin(t*.8+i)*2,25+hash(i)*66,2,["#9fc5aa","#77b6ad","#4e8e88"][i%3]);
  }
  // A low grassy island with the distinctive spreading park tree.
  const x=340-(camera*.32)%1380;
  for(const ix of [x,x+1380]){
   px(g,ix-100,357,200,12,"#8c8158");px(g,ix-88,350,176,9,"#8ca84a");
   tree(g,ix-25,350,1.03,81);bench(g,ix+43,350);
  }
 }
 function platform(g,s,art,camera=0){
  if(s.kind==="ledge"){
   px(g,s.x,s.y,s.w,7,"#83b441");px(g,s.x,s.y+7,s.w,13,"#624b38");
   for(let i=0;i<s.w;i+=12)px(g,s.x+i,s.y+9,Math.min(8,s.w-i),6,"#98734d");
   return;
  }
  if(s.kind!=="shore"){art.plank(g,s.x,s.y,s.w,s.kind);return;}
  const {x,y,w}=s;
  px(g,x,y,w,540-y,"#604936");px(g,x,y,w,8,"#83b441");
  px(g,x,y+8,w,5,"#426e32");
  const from=Math.max(0,Math.floor((camera-x-40)/12)*12),to=Math.min(w,camera+1000-x);
  for(let i=from;i<to;i+=12){
   px(g,x+i,y+5,Math.min(7,w-i),6+hash(i+x)*7,"#609137");
   for(let row=y+20;row<540;row+=17){
    const c=["#89684b","#71523b","#a08056","#503e33"][Math.floor(hash(x+i+row)*4)];
    px(g,x+i,row+hash(i+row)*5,Math.min(9,w-i),5,c);
   }
  }
 }
 function scenery(g,camera,time,level,options={}){
  for(const s of level.platforms){
   if(s.kind!=="shore"||s.x+s.w<camera-100||s.x>camera+1060)continue;
   if(s.w>=155){tree(g,s.x+s.w*.73,s.y,.88,s.x+2);bench(g,s.x+s.w*.28,s.y);}
   for(let i=15;i<s.w;i+=64){
    const x=s.x+i;if(x<camera-30||x>camera+990)continue;
    px(g,x,s.y-7,3,7,"#54873b");px(g,x+3,s.y-11,3,11,"#78a943");
   }
  }
  for(let i=0;i<12;i++){
   const x=Math.floor(camera/90)*90+i*90;
   if(level.surfaces.some(s=>x>=s.x-12&&x<=s.x+s.w+12))continue;
   const y=493+hash(x)*28;
   px(g,x,y,25,5,"#376f4c");px(g,x+3,y-3,19,4,"#79a747");
   if(i%3===0){px(g,x+10,y-8,6,5,"#d789ac");px(g,x+12,y-10,3,3,"#f2b9cb");}
  }
 }
 return {draw,platform,scenery};
});

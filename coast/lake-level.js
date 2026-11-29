/* Stage 02: Lakeside Park — separate authored layout, shared physics. */
(function(root,factory){
  const api=factory(typeof module!=="undefined"&&module.exports?require("./level.js"):root.CoastLevel);
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.LakeLevel=api;
})(typeof window!=="undefined"?window:globalThis,function(base){
  "use strict";
  const FLOOR=432,WATER_Y=base.WATER_Y,WORLD_WIDTH=3968;
  const platforms=[
    [0,432,380,"shore"],[434,402,168,"boardwalk"],[650,370,190,"shore"],
    [900,414,155,"boardwalk"],[1110,390,220,"shore"],[1400,421,104,"boardwalk"],
    [1560,383,156,"shore"],[1780,345,145,"boardwalk"],[1980,390,340,"shore"],
    [2400,420,118,"boardwalk"],[2580,365,150,"shore"],[2795,410,130,"boardwalk"],
    [2990,350,168,"shore"],[3220,395,150,"boardwalk"],[3435,420,533,"shore"]
  ].map(([x,y,w,kind])=>({x,y,w,kind}));
  const upper=[
    {x:710,y:292,w:110,kind:"shore"},{x:1180,y:312,w:120,kind:"shore"},
    {x:2080,y:307,w:130,kind:"shore"},{x:3030,y:272,w:110,kind:"shore"}
  ];
  const surfaces=platforms.concat(upper);
  const ladders=[{x:755,y:292,h:78},{x:1230,y:312,h:78},{x:2130,y:307,h:83}];
  const coinGroups=platforms.flatMap(s=>[.3,.7].map(f=>[Math.round(s.x+s.w*f),s.y-42]))
    .concat(upper.map(s=>[s.x+s.w/2,s.y-42]));
  const fish=[{x:408,phase:.4},{x:870,phase:1.3},{x:1363,phase:.5},
    {x:1747,phase:1.1},{x:2359,phase:.2},{x:2762,phase:1.5},{x:3400,phase:.7}];
  const crabs=[{x:1188,min:1140,max:1290,y:371},{x:2650,min:2600,max:2704,y:346},
    {x:3670,min:3600,max:3790,y:401}];
  const checkpoint={x:2008,y:390,feet:390},finish={x:3860,y:420};
  const canoes=[
    {id:"canoe-lake-west",minX:820,maxX:920,y:446,w:100,speed:48,phase:0},
    {id:"canoe-lake-east",minX:2290,maxX:2410,y:445,w:106,speed:52,phase:.4}
  ];
  const breakaways=[{id:"plank-lake-overlook",x:1118,y:324,w:56},{id:"plank-lake-crossing",x:2805,y:344,w:94}];
  const objects=[
    {id:"park-welcome",kind:"sign",x:170,y:432,text:"Welcome to Lakeside Park! Follow the shore and cross the little islands."},
    {id:"park-visitor",kind:"villager",x:690,y:370,text:"The lake is peaceful, but watch the ripples before you leap."},
    {id:"park-rest",kind:"villager",x:2200,y:390,text:"Rest beneath the trees. The eastern footbridge leads to the park gate."},
    {id:"park-gate",kind:"sign",x:3510,y:420,text:"Nearly there! Follow the lakeside path to the exit."}
  ];
  function nearbyLadder(x,feet){
    return ladders.find(l=>Math.abs(x-(l.x+8))<22&&feet>=l.y-15&&feet<=l.y+l.h+15)||null;
  }
  function landing(previousFeet,nextFeet,x,width,items=surfaces){
    return base.landing(previousFeet,nextFeet,x,width,items);
  }
  return {...base,FLOOR,WATER_Y,WORLD_WIDTH,platforms,upper,surfaces,ladders,
    houses:[],coinGroups,fish,crabs,checkpoint,finish,canoes,breakaways,objects,nearbyLadder,landing};
});

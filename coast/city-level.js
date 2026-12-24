/* Stage 1: Buai Run. Original, hand-authored urban/coastal platform route.
 * Every required pickup/customer is on a permanent, bidirectionally reachable surface.
 */
(function(root,factory){
  const api=factory(typeof module!=="undefined"&&module.exports?require("./level.js"):root.CoastLevel);
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.CityLevel=api;
})(typeof window!=="undefined"?window:globalThis,function(base){
  "use strict";
  const WORLD_WIDTH=base.WORLD_WIDTH*3, FLOOR=432, WATER_Y=base.WATER_Y;
  // Low route: coastal jetties, market roads, hillside terraces, high stilt settlement.
  const platforms=[
    [0,432,420,"shore"],[464,405,280,"boardwalk"],[788,365,290,"boardwalk"],
    [1120,410,290,"shore"],[1452,360,290,"hill"],[1784,306,320,"hill"],
    [2146,352,275,"hill"],[2465,404,300,"shore"],[2810,365,270,"boardwalk"],
    [3124,410,280,"road"],[3448,380,320,"road"],[3812,430,300,"road"],
    [4156,380,310,"hill"],[4512,335,290,"hill"],[4848,385,320,"road"],
    [5212,430,290,"road"],[5546,376,300,"hill"],[5890,322,290,"hill"],
    [6224,268,300,"hill"],[6568,312,280,"hill"],[6892,365,300,"road"],
    [7236,410,280,"road"],[7560,365,300,"boardwalk"],[7904,310,300,"boardwalk"],
    [8248,360,300,"boardwalk"],[8592,410,280,"shore"],[8916,356,300,"hill"],
    [9260,304,290,"hill"],[9594,358,280,"boardwalk"],[9918,405,258,"road"]
  ].map(([x,y,w,kind])=>({x,y,w,kind}));
  // Elevated branches deliberately require reversing direction on a ladder or jump.
  const upper=[
    [160,353,180,"roof"],[530,327,150,"roof"],[845,286,176,"roof"],
    [1195,331,160,"roof"],[1510,281,175,"ledge"],[1825,227,195,"ledge"],
    [1770,165,166,"ledge"],[2180,273,185,"ledge"],[2515,325,180,"roof"],
    [2850,286,170,"roof"],[2960,207,170,"roof"],[3180,331,160,"roof"],
    [3495,301,190,"roof"],[3420,222,170,"roof"],[3870,351,160,"roof"],
    [4198,301,185,"ledge"],[4290,222,160,"roof"],[4555,256,190,"ledge"],
    [4500,177,170,"roof"],[4890,306,155,"roof"],[5265,351,150,"roof"],
    [5590,297,185,"ledge"],[5690,218,160,"roof"],[5935,243,175,"ledge"],
    [6260,189,175,"ledge"],[6355,165,145,"roof"],[6615,233,175,"ledge"],
    [6940,286,180,"roof"],[7280,331,165,"roof"],[7610,286,170,"roof"],
    [7695,207,170,"roof"],[7950,231,175,"roof"],[8240,281,175,"roof"],
    [8335,202,160,"roof"],[8640,331,165,"roof"],[8960,277,175,"ledge"],
    [9300,225,180,"ledge"],[9400,165,145,"roof"],[9640,279,180,"roof"]
  ].map(([x,y,w,kind])=>({x,y,w,kind}));
  const surfaces=platforms.concat(upper);
  const ladders=[
    [260,353,79],[600,327,78],[925,286,79],[1260,331,79],
    [1570,281,79],[1850,227,79],[1900,165,62],[2250,273,79],
    [2580,325,79],[2940,286,79],[2995,207,79],[3250,331,79],
    [3570,301,79],[3510,222,79],[3940,351,79],[4260,301,79],[4350,222,79],
    [4630,256,79],[4580,177,79],[4970,306,79],[5335,351,79],
    [5640,297,79],[5730,218,79],[6000,243,79],[6330,189,79],[6400,165,24],
    [6685,233,79],[7015,286,79],[7350,331,79],[7680,286,79],[7760,207,79],
    [8015,231,79],[8300,281,79],[8370,202,79],[8710,331,79],
    [9025,277,79],[9390,225,79],[9450,165,60],[9710,279,79]
  ].map(([x,y,h])=>({x,y,h}));
  const stocks=[
    {id:"market-basket",x:215,y:432,units:2,label:"Market basket"},
    {id:"jetty-crate",x:890,y:286,units:2,label:"Jetty crate"},
    {id:"garden-basket",x:1798,y:165,units:2,label:"Hillside garden"},
    {id:"tree-stall",x:3080,y:207,units:2,label:"Tree stall"},
    {id:"reserve",x:7150,y:365,units:2,label:"Spare supply"}
  ];
  const customers=[
    {id:"vendor",x:3450,y:222,name:"Market auntie",variant:"vendor"},
    {id:"worker",x:3998,y:351,name:"Road worker",variant:"worker"},
    {id:"elder",x:4540,y:177,name:"Village elder",variant:"elder"},
    {id:"student",x:5808,y:218,name:"Student",variant:"student"},
    {id:"fisher",x:6380,y:165,name:"Fisherman",variant:"fisher"},
    {id:"clerk",x:7815,y:207,name:"Shopkeeper",variant:"clerk"},
    {id:"gardener",x:9510,y:165,name:"Gardener",variant:"gardener"}
  ];
  const checkpoint={x:5000,y:385,feet:385},finish={x:10090,y:405};
  const chaseAt=5100;
  const zones=[
    {x:0,name:"KOKI JETTIES"},{x:1452,name:"HILLSIDE GARDENS"},{x:3124,name:"CITY MARKET"},
    {x:5212,name:"RIDGE ROAD"},{x:7560,name:"STILT HEIGHTS"},{x:8916,name:"UPPER SETTLEMENT"}
  ];
  const houses=[
    [305,321,.9,0],[960,250,.9,1],[1230,290,1,2],[2540,280,.95,0],
    [2935,160,.9,1],[3500,176,.95,2],[4230,181,.92,0],[4510,137,.88,1],
    [5590,182,.9,2],[6340,115,.85,0],[7660,166,.95,1],[7920,190,.9,2],
    [8350,163,.94,0],[9340,110,.92,1]
  ].map(([x,y,scale,tint])=>({x,y,scale,tint}));
  const objects=[
    {id:"start",kind:"sign",x:100,y:432,text:"Collect baskets of buai. Find the customers marked with K and move UP or press E to sell."},
    {id:"market",kind:"sign",x:3200,y:410,text:"Market district: look above you. Three customers are waiting."},
    {id:"ridge",kind:"sign",x:5290,y:430,text:"Police are coming! Keep moving and use the upper paths."},
    {id:"exit",kind:"sign",x:10010,y:405,text:"Get home after serving all seven customers."}
  ];
  const crabs=[{x:690,min:635,max:725,y:386},{x:2380,min:2290,max:2405,y:333},
    {x:2720,min:2640,max:2750,y:385},{x:8450,min:8390,max:8530,y:341}];
  const fish=[{x:442,phase:.4},{x:766,phase:1.3},{x:1099,phase:.2},{x:2787,phase:.9},{x:7882,phase:1.4}];
  const canoes=[
    {id:"canoe-city-jetty",minX:380,maxX:490,y:445,w:96,speed:48,phase:0},
    {id:"canoe-city-dock",minX:2720,maxX:2850,y:445,w:104,speed:52,phase:.2}
  ];
  const breakaways=[{id:"plank-city-jetty",x:744,y:320,w:44},{id:"plank-city-high",x:7866,y:250,w:35}];
  function nearbyLadder(x,feet){
    return ladders.find(l=>Math.abs(x-(l.x+8))<22&&feet>=l.y-15&&feet<=l.y+l.h+15)||null;
  }
  function landing(previousFeet,nextFeet,x,width,items=surfaces){
    return base.landing(previousFeet,nextFeet,x,width,items);
  }
  return {...base,WORLD_WIDTH,FLOOR,WATER_Y,platforms,upper,surfaces,ladders,houses,
    stocks,customers,checkpoint,finish,chaseAt,zones,objects,crabs,fish,canoes,breakaways,
    coinGroups:[],nearbyLadder,landing};
});

const test=require("node:test");
const assert=require("node:assert/strict");
const Touch=require("../coast/input/touch.js");

function harness(){
  const changes=[],buttons={},handlers={};
  for(const name of Touch.ACTIONS){
    const classes=new Set();
    const el={
      dataset:{control:name},
      captures:[],
      attrs:{},
      classList:{toggle(cls,on){if(on)classes.add(cls);else classes.delete(cls)}},
      setAttribute(k,v){el.attrs[k]=v},
      setPointerCapture(id){el.captures.push(id)},
      addEventListener(type,fn){handlers[name+":"+type]=fn},
      classes
    };
    buttons[name]=el;
  }
  const control=Touch.create(Object.values(buttons),(k,v)=>changes.push([k,v]));
  function fire(action,type,id,extra={}){
    const event={
      pointerId:id,pointerType:"touch",button:0,cancelable:true,
      prevented:false,preventDefault(){this.prevented=true},...extra
    };
    handlers[action+":"+type](event);
    return event;
  }
  return {buttons,control,changes,fire};
}

test("defines exactly the five original gameplay actions",()=>{
 assert.deepEqual(Array.from(Touch.ACTIONS),["left","right","up","down","jump"]);
});

test("one pointer press/release toggles visual feedback and aria state",()=>{
 const h=harness();
 const e=h.fire("jump","pointerdown",10);
 assert.equal(e.prevented,true);
 assert.equal(h.control.isPressed("jump"),true);
 assert.equal(h.buttons.jump.attrs["aria-pressed"],"true");
 assert.equal(h.buttons.jump.classes.has("is-pressed"),true);
 assert.deepEqual(h.changes,[["jump",true]]);
 h.fire("jump","pointerup",10);
 assert.equal(h.control.isPressed("jump"),false);
 assert.equal(h.buttons.jump.attrs["aria-pressed"],"false");
 assert.deepEqual(h.changes,[["jump",true],["jump",false]]);
});

test("can walk, jump and climb simultaneously with separate fingers",()=>{
 const h=harness();
 h.fire("right","pointerdown",1);
 h.fire("jump","pointerdown",2);
 h.fire("up","pointerdown",3);
 assert.equal(h.control.pointerCount(),3);
 for(const action of ["right","jump","up"])assert.equal(h.control.isPressed(action),true);
 h.fire("jump","pointerup",2);
 assert.equal(h.control.isPressed("jump"),false);
 assert.equal(h.control.isPressed("right"),true);
 assert.equal(h.control.isPressed("up"),true);
});

test("two fingers holding same button release independently",()=>{
 const h=harness();
 h.fire("left","pointerdown",4);
 h.fire("left","pointerdown",5);
 assert.deepEqual(h.changes,[["left",true]]);
 h.fire("left","pointerup",4);
 assert.equal(h.control.isPressed("left"),true);
 assert.deepEqual(h.changes,[["left",true]]);
 h.fire("left","pointerup",5);
 assert.equal(h.control.isPressed("left"),false);
 assert.deepEqual(h.changes,[["left",true],["left",false]]);
});

test("cancel, lost capture and duplicate release do not produce ghost input",()=>{
 const h=harness();
 h.fire("down","pointerdown",9);
 h.fire("down","pointercancel",9);
 h.fire("down","lostpointercapture",9);
 h.fire("down","pointerup",9);
 assert.deepEqual(h.changes,[["down",true],["down",false]]);
 h.fire("up","pointerdown",11);
 h.fire("up","lostpointercapture",11);
 assert.equal(h.control.isPressed("up"),false);
});

test("clear releases all actions after blur, pause or restart",()=>{
 const h=harness();
 h.fire("right","pointerdown",7);
 h.fire("jump","pointerdown",8);
 h.control.clear();
 assert.equal(h.control.pointerCount(),0);
 assert.equal(h.control.isPressed("right"),false);
 assert.equal(h.control.isPressed("jump"),false);
 assert.equal(h.buttons.jump.classes.has("is-pressed"),false);
 h.fire("jump","pointerup",8);
 assert.equal(h.control.isPressed("jump"),false);
});

test("mouse secondary button ignored and input schema is validated",()=>{
 const h=harness();
 h.fire("right","pointerdown",14,{pointerType:"mouse",button:2});
 assert.equal(h.control.isPressed("right"),false);
 assert.throws(()=>Touch.create([]),TypeError);
 const bad={dataset:{control:"fire"},addEventListener(){}};
 assert.throws(()=>Touch.create([bad],()=>{}),/Unknown touch action/);
});

test("touch module contains no physics or render loop dependency",()=>{
 const module=require("../coast/input/touch.js");
 assert.equal(typeof module.create,"function");
 assert.equal("movePlayer" in module,false);
});

function joystickHarness(){
  const handlers={}, changes=[], props={}, classes=new Set();
  const stick={
    dataset:{control:"move"},
    getBoundingClientRect:()=>({left:10,top:20,width:100,height:100}),
    style:{setProperty(k,v){props[k]=v}},
    classList:{toggle(k,v){if(v)classes.add(k);else classes.delete(k)}},
    setPointerCapture(id){stick.captured=id},
    hasPointerCapture(id){return stick.captured===id},
    releasePointerCapture(){stick.captured=null},
    addEventListener(type,fn){handlers["move:"+type]=fn}
  };
  const jump={dataset:{control:"jump"},setPointerCapture(){},
    addEventListener(type,fn){handlers["jump:"+type]=fn}};
  const control=Touch.create([stick,jump],(action,held)=>changes.push([action,held]));
  function fire(target,type,id,x=60,y=70){
    handlers[target+":"+type]({pointerId:id,pointerType:"touch",button:0,clientX:x,clientY:y,cancelable:true,preventDefault(){}});
  }
  return {stick,control,changes,props,classes,fire};
}

test("joystick uses neutral dead zone, all four directions and diagonal movement without lifting",()=>{
  const h=joystickHarness(), p=(x,y)=>h.fire("move","pointermove",1,x,y);
  h.fire("move","pointerdown",1,62,72);
  assert.equal(h.stick.captured,1);
  assert.deepEqual(h.changes,[]);
  p(90,70);
  assert.equal(h.control.isPressed("right"),true);
  p(100,30);
  assert.equal(h.control.isPressed("right"),true);
  assert.equal(h.control.isPressed("up"),true);
  p(30,70);
  assert.equal(h.control.isPressed("left"),true);
  assert.equal(h.control.isPressed("right"),false);
  assert.equal(h.control.isPressed("up"),false);
  p(60,100);
  assert.equal(h.control.isPressed("down"),true);
  assert.equal(h.control.isPressed("left"),false);
  p(60,70);
  assert.ok(Touch.ACTIONS.every(action=>!h.control.isPressed(action)));
  h.fire("move","pointerup",1);
  assert.equal(h.props["--stick-x"],"0px");
  assert.equal(h.props["--stick-y"],"0px");
  assert.equal(h.classes.has("is-pressed"),false);
  assert.equal(h.control.pointerCount(),0);
});

test("drag beyond circle is clamped; jump and joystick have independent pointer ownership",()=>{
  const h=joystickHarness();
  h.fire("move","pointerdown",1,1000,-1000);
  const distance=Math.hypot(parseFloat(h.props["--stick-x"]),parseFloat(h.props["--stick-y"]));
  assert.ok(Math.abs(distance-28)<.001);
  h.fire("jump","pointerdown",2);
  h.fire("move","pointerdown",3,0,70);
  h.fire("move","pointermove",3,0,70);
  assert.equal(h.control.pointerCount(),2);
  assert.ok(h.control.isPressed("right")&&h.control.isPressed("up")&&h.control.isPressed("jump"));
  h.fire("move","pointerup",3);
  h.fire("move","pointercancel",1);
  assert.equal(h.control.isPressed("right"),false);
  assert.equal(h.control.isPressed("up"),false);
  assert.equal(h.control.isPressed("jump"),true);
  h.fire("jump","pointerup",2);
  assert.equal(h.control.pointerCount(),0);
});

test("lost capture and clear recenter the joystick, and stale moves cannot restart it",()=>{
  const h=joystickHarness();
  h.fire("move","pointerdown",1,10,70);
  h.fire("move","lostpointercapture",1);
  h.fire("move","pointermove",1,90,70);
  assert.equal(h.control.isPressed("left"),false);
  assert.equal(h.control.isPressed("right"),false);
  h.fire("move","pointerdown",2,90,70);
  h.fire("jump","pointerdown",3);
  h.control.clear();
  h.fire("move","pointermove",2,10,70);
  assert.equal(h.control.pointerCount(),0);
  assert.ok(Touch.ACTIONS.every(action=>!h.control.isPressed(action)));
  assert.equal(h.props["--stick-x"],"0px");
});

test("both playable adventure stages use the movement joystick and separate jump button",()=>{
  const fs=require("node:fs");
  for(const file of ["../coast/index.html","../coast/lake.html"]){
    const html=fs.readFileSync(require.resolve(file),"utf8");
    assert.match(html,/data-control="move"/);
    assert.match(html,/class="joystick-thumb"/);
    assert.match(html,/data-control="jump"/);
    assert.doesNotMatch(html,/data-control="(?:left|right|up|down)"/);
  }
});

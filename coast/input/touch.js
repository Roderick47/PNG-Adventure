/* Multitouch input adapter. No movement or physics rules.
 * One captured pointer owns the joystick; other fingers own their action buttons.
 * Releasing one finger never releases another active finger.
 */
(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.CoastTouch=api;
})(typeof window!=="undefined"?window:(typeof globalThis!=="undefined"?globalThis:this),function(){
  "use strict";
  const ACTIONS=Object.freeze(["left","right","up","down","jump"]);
  function create(buttons,onChange){
    if(typeof onChange!=="function")throw new TypeError("onChange callback required");
    const pointers=new Map();
    const pressed=new Set();
    const buttonFor=new Map();
    let stick=null,stickPointer=null;
    const stickActions=new Set();
    function resetStick(){
      const id=stickPointer;
      stickPointer=null;
      stickActions.clear();
      if(!stick)return;
      stick.style.setProperty("--stick-x","0px");
      stick.style.setProperty("--stick-y","0px");
      stick.classList.toggle("is-pressed",false);
      if(id!==null&&stick.hasPointerCapture?.(id)){
        try{stick.releasePointerCapture(id);}catch(_){}
      }
    }
    function moveStick(event){
      const rect=stick.getBoundingClientRect();
      const radius=Math.max(1,Math.min(rect.width,rect.height)*.28);
      const dx=event.clientX-(rect.left+rect.width/2);
      const dy=event.clientY-(rect.top+rect.height/2);
      const scale=Math.max(radius,Math.hypot(dx,dy));
      const x=dx/scale,y=dy/scale;
      stick.style.setProperty("--stick-x",x*radius+"px");
      stick.style.setProperty("--stick-y",y*radius+"px");
      // Hysteresis keeps slight thumb jitter from repeatedly triggering talk.
      for(const [action,value] of [["left",-x],["right",x],["up",-y],["down",y]]){
        if(value>=(stickActions.has(action) ? .20 : .32))stickActions.add(action);
        else stickActions.delete(action);
      }
      sync();
    }
    function bindStick(el){
      if(stick)throw new Error("Duplicate movement joystick");
      stick=el;
      el.addEventListener("pointerdown",event=>{
        if(event.cancelable)event.preventDefault();
        if(event.pointerType==="mouse"&&event.button!==0)return;
        if(stickPointer!==null||pointers.has(event.pointerId))return;
        stickPointer=event.pointerId;
        try{el.setPointerCapture(stickPointer);}catch(_){}
        el.classList.toggle("is-pressed",true);
        moveStick(event);
      });
      el.addEventListener("pointermove",event=>{
        if(event.pointerId!==stickPointer)return;
        if(event.cancelable)event.preventDefault();
        moveStick(event);
      });
      const release=event=>{
        if(event.pointerId!==stickPointer)return;
        if(event.cancelable)event.preventDefault();
        resetStick();
        sync();
      };
      for(const type of ["pointerup","pointercancel","lostpointercapture"]){
        el.addEventListener(type,release);
      }
      el.addEventListener("contextmenu",event=>event.preventDefault());
    }
    for(const button of buttons){
      const action=button.dataset&&button.dataset.control;
      if(action==="move"){bindStick(button);continue;}
      if(!ACTIONS.includes(action))throw new Error("Unknown touch action: "+action);
      if(buttonFor.has(action))throw new Error("Duplicate touch action: "+action);
      buttonFor.set(action,button);
      button.addEventListener("pointerdown",event=>{
        if(event.cancelable)event.preventDefault();
        // Do not bind mouse clicks to the gameplay buttons. Pointer touches
        // and pen input use pointer events, keyboard uses the normal keydown.
        if(event.pointerType==="mouse"&&event.button!==0)return;
        if(event.pointerId===stickPointer||pointers.has(event.pointerId))return;
        pointers.set(event.pointerId,action);
        if(button.setPointerCapture){
          try{button.setPointerCapture(event.pointerId);}catch(_){}
        }
        sync();
      });
      const release=event=>{
        if(event.cancelable)event.preventDefault();
        if(pointers.get(event.pointerId)!==action)return;
        pointers.delete(event.pointerId);
        sync();
      };
      for(const type of ["pointerup","pointercancel","lostpointercapture"]){
        button.addEventListener(type,release);
      }
      // Avoid a compatibility click activating an unrelated control.
      button.addEventListener("contextmenu",event=>event.preventDefault());
    }
    function sync(){
      const next=new Set([...pointers.values(),...stickActions]);
      for(const action of ACTIONS){
        if(pressed.has(action)===next.has(action))continue;
        if(next.has(action))pressed.add(action);
        else pressed.delete(action);
        const button=buttonFor.get(action);
        if(button){
          if(button.classList)button.classList.toggle("is-pressed",next.has(action));
          if(button.setAttribute)button.setAttribute("aria-pressed",String(next.has(action)));
        }
        onChange(action,next.has(action));
      }
    }
    function clear(){
      pointers.clear();
      resetStick();
      sync();
    }
    return Object.freeze({
      clear,
      isPressed:action=>pressed.has(action),
      pointerCount:()=>pointers.size+(stickPointer===null?0:1)
    });
  }
  return Object.freeze({ACTIONS,create});
});

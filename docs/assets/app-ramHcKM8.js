import{C as e,O as t,T as n,_ as r,a as i,c as a,d as o,f as s,g as c,h as l,i as u,j as d,l as f,m as p,n as m,nt as h,o as g,p as _,r as v,s as y,t as b,u as x,v as ee,w as S,y as te}from"./ui-LLqY8HCy.js";import{C as ne,E as re,S as ie,T as ae,_ as oe,a as se,b as ce,c as le,d as ue,f as de,g as fe,h as pe,i as me,l as he,m as C,o as ge,p as _e,r as ve,s as ye,u as be,v as xe,w as Se,x as Ce,y as we}from"./map-CoTUFPqu.js";import{r as Te}from"./store-library-B3IACRuX.js";var Ee=[`north`,`north-east`,`east`,`south-east`,`south`,`south-west`,`west`,`north-west`],De=e=>`${Math.max(2,Math.round(e/2)*2)} m`;function Oe(e){let t=[];for(let n=1;n<e.length;n++){let r=e[n-1],i=e[n];if(S(r.level)!==S(i.level))continue;let a=i.x-r.x,o=i.z-r.z,s=Math.hypot(a,o);if(s<.01)continue;let c=Math.round(Math.atan2(a,-o)/(Math.PI/4))%8;c<0&&(c+=8);let l=t[t.length-1];l&&l.bucket===c?l.distance+=s:t.push({bucket:c,distance:s})}let n=[];for(let e of t){let t=n[n.length-1];t&&e.distance<1.4?t.distance+=e.distance:n.push({...e})}let r=[];for(let e of n){let t=r[r.length-1];t&&t.bucket===e.bucket?t.distance+=e.distance:r.push({...e})}return r.filter(e=>e.distance>=.9)}function ke(e){if(e===0)return`keep going`;let t=e>0?`right`:`left`,n=Math.abs(e);return n>=6?`double back to the ${t}`:n>=3?`make a sharp ${t}`:n===2?`turn ${t}`:`bear ${t}`}function Ae(e){let t=Oe(e);if(!t.length)return null;let n=t[0],r=`Head ${Ee[n.bucket]} for ${De(n.distance)}`,i=n.bucket,a=0;for(let e=1;e<t.length&&a<2;e++){let n=t[e];if(n.distance<2.2)continue;let o=n.bucket-i;for(;o>4;)o-=8;for(;o<-4;)o+=8;r+=o===0?` and keep on for ${De(n.distance)}`:`, then ${ke(o)} and walk ${De(n.distance)}`,i=n.bucket,a++}return`${r}.`}function je(e){let t=[],n=[],r=e[0]?S(e[0].level):0;for(let i of e){S(i.level)!==r&&(n.length&&t.push(n),n=[],r=S(i.level));let e=n[n.length-1];(!e||Math.hypot(e.x-i.x,e.z-i.z)>.02)&&n.push(i)}return n.length&&t.push(n),t}function Me(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].z-e[n-1].z);return t}function Ne(t){if(!t.transfer)return Me(t.path)<4?`It is only a few steps away.`:Ae(t.path)??`It is only a few steps away.`;let n=je(t.path),r=[],i=null,a=null;for(let e of n){let n=S(e[0]?.level),r=Me(e)>=1.4?Ae(e):null;r&&(n===S(t.transfer.fromLevel)&&!i?i=r:n===S(t.transfer.toLevel)&&!a&&(a=r))}i&&r.push(i);let o=t.transfer.toLevel>t.transfer.fromLevel,s=t.transfer.kind===`lift`?`Take the lift`:`Take the stairs`,c=o?`up`:`down`,l=Math.round(t.transfer.seconds);return r.push(`${s} ${c} to the ${e(t.transfer.toLevel)} — about ${l} seconds.`),a&&r.push(a),r.join(` `)}var Pe=[{name:`The weekly shop`,note:`23 lines · fresh to frozen`,list:`milk, eggs, sourdough, 2 onions, garlic, 4 bananas,
avocados, cherry tomatoes, chicken breast, salmon,
frozen peas, ice cream, coffee, olive oil, pasta,
tomato sauce, cheddar, yoghurt, butter, dark chocolate,
sparkling water, laundry detergent, toilet paper`},{name:`Weeknight pasta`,note:`8 lines · one pot`,list:`spaghetti, tomato sauce, parmesan, garlic, basil, olive oil, salad, sparkling water`},{name:`Breakfast restock`,note:`7 lines · slow morning`,list:`sourdough, butter, eggs, milk, coffee, bananas, yoghurt`},{name:`A small top-up`,note:`5 lines · in and out`,list:`milk, bananas, toilet paper, dark chocolate, frozen peas`}],Fe=`groceryrun:v1`,Ie=Le(),w={screen:`home`,rawList:Ie.rawList??``,overrides:{},ignored:[],items:[],unresolved:[],profile:Ie.profile??`quickest`,plans:{},plan:null,initialItems:[],initialPlan:null,startedAt:null,entryDone:!1,current:null,doneItems:new Set,doneStops:[],skipped:[],trail:[],anchor:null,voiceOn:Ie.voiceOn??!0,pttOn:Ie.pttOn??!0,shoppers:[],group:null,groupRun:null,joiningRoom:null,roomBriefKey:null,syncStatus:`local`,syncDetail:`This browser`,notice:null};function Le(){try{let e=localStorage.getItem(Fe);return e?JSON.parse(e):{}}catch{return{}}}function T(){try{localStorage.setItem(Fe,JSON.stringify({rawList:w.rawList,profile:w.profile,voiceOn:w.voiceOn,pttOn:w.pttOn}))}catch{}}var E=()=>w.items.filter(e=>!w.doneItems.has(e.key)),D=()=>!w.plan||!w.current?null:w.plan.stops.find(e=>e.id===w.current)??null,Re=()=>!w.plan||!w.current?-1:w.plan.stops.findIndex(e=>e.id===w.current),ze=()=>w.initialPlan?.stops.length??w.plan?.stops.length??0,Be=()=>{if(!w.items.length)return 0;let e=w.doneItems.size;return Math.max(0,Math.min(1,e/w.items.length))},O=()=>E().length===0;function k(e){return te(e,w.overrides)}function Ve(){let e=te(w.rawList,w.overrides);return w.items=e.items,w.unresolved=e.unresolved,w.ignored=w.ignored.filter(t=>e.unresolved.some(e=>e.raw===t)),e}function He(e,t=w.profile){w.rawList=e,w.profile=t;let n=Ve();if(!n.items.length)return null;let i=r(n.items,t);return Ue(),w.plan=i,w.initialPlan=i,w.initialItems=n.items.map(e=>({...e})),w.plans={[t]:i},w.screen=`plan`,T(),i}function Ue(){w.startedAt=null,w.entryDone=!1,w.current=null,w.doneItems=new Set,w.doneStops=[],w.skipped=[],w.trail=[],w.anchor=null,w.notice=null}function We(e){w.profile=e;let t=w.plans[e];if(t&&!w.startedAt)return w.plan=t,t;if(!w.items.length)return null;if(w.startedAt){let t=A();return w.plans={...w.plans,[e]:t},T(),t}let n=r(w.items,e);return w.plan=n,w.plans={...w.plans,[e]:n},T(),n}function Ge(){if(w.plan&&w.items.length){if(!w.startedAt){w.initialPlan=w.initialPlan??w.plan,w.initialItems=w.initialItems.length?w.initialItems:w.items.map(e=>({...e})),w.startedAt=Date.now(),w.entryDone=!w.plan.cartStop;let e=w.plan.cartStop??w.plan.start;w.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:S(e.level)},w.current=w.plan.stops[0]?.id??null,w.trail=[]}w.screen=`shop`,T()}}function Ke(){if(!w.plan)return;let e=w.plan.cartStop;w.entryDone=!0,e&&(w.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:S(e.level)}),w.current||=w.plan.stops[0]?.id??null}function qe(){let e=D();e&&w.anchor&&w.anchor.id!==e.id&&(Je(t(w.anchor.point,w.anchor.level,{x:e.x,z:e.z},S(e.level)).path),w.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:S(e.level)})}function Je(e){for(let t of e){let e=w.trail[w.trail.length-1];(!e||e.level!==t.level||Math.hypot(e.x-t.x,e.z-t.z)>.05)&&w.trail.push(t)}}function Ye(){if(w.anchor)return w.anchor;let e=w.plan?.start??{id:`entrance`,x:0,z:12.85,short:`Entrance`,level:0};return{id:e.id,label:`The doors`,point:{x:e.x,z:e.z},level:S(e.level)}}function A(){if(!w.plan)return null;let e=E();if(!e.length)return w.current=null,null;let t=Ye(),n=w.initialPlan?.bagPlan,i=n?n.cart?`cart`:`basket`:void 0,a=r(e,w.profile,{start:{point:t.point,id:t.id,label:t.label,level:t.level},previous:w.plan,container:i});return w.plan=a,w.current=a.stops[0]?.id??null,a}function Xe(){if(w.plan?.cartStop&&!w.entryDone){Ke();return}let e=D();if(e){qe();for(let t of e.items)w.doneItems.add(t.key);w.doneStops.includes(e.id)||w.doneStops.push(e.id),w.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:S(e.level)},A(),w.current&&=w.plan?.stops[0]?.id??null}}function Ze(e){w.doneItems.has(e)?w.doneItems.delete(e):w.doneItems.add(e)}function Qe(e,t=`skipped`){let n=w.items.find(t=>t.key===e);return n?(qe(),w.doneItems.add(e),w.skipped.push({item:n,reason:t}),A(),n):null}function $e(e,t){let n=w.items.findIndex(t=>t.key===e);if(n<0)return null;qe();let r=w.items[n];return w.skipped.push({item:r,reason:`swapped`}),w.items=w.items.map(n=>n.key===e?{...n,def:t,raw:t.name}:n),A(),w.items[n]}function et(e,t){let n=w.items.findIndex(t=>t.key===e);return n<0||!d().stopById.get(t)?null:(qe(),w.items=w.items.map(n=>n.key===e?{...n,def:{...n.def,stopId:t,category:n.def.category}}:n),A(),w.items[n])}function tt(e){let t=d().stopById.get(e);t&&(w.anchor={id:t.id,label:t.short,point:{x:t.x,z:t.z},level:S(t.level)},w.entryDone=!0,A())}function nt(){(w.current||O())&&(w.current=null,w.screen=`recap`)}function rt(e){w.voiceOn=e,T()}function it(e){w.pttOn=e,T()}function at(){return w.shoppers.length||(w.shoppers=re()),w.shoppers}function j(){at();let e=w.startedAt&&E().length?E():w.items;return w.group=ae(e,w.shoppers),w.group}function ot(){let e=w.startedAt&&E().length?E():w.items;return e.length?(at(),w.group=ae(e,w.shoppers),w.screen=`group`,w.group):null}function st(){if(w.group||j(),!w.group)return null;let e=ct();return w.roomBriefKey=lt(e),w.groupRun=le(w.group,Date.now(),e,we(w.group)),w.joiningRoom=null,w.screen=`group-live`,w.groupRun}function ct(){return at(),{version:1,rawList:w.rawList,overrides:{...w.overrides},ignored:[...w.ignored],shoppers:w.shoppers.map(e=>({...e,favourites:[...e.favourites]}))}}function lt(e){return JSON.stringify([e.rawList,e.overrides,e.ignored,e.shoppers])}function ut(e){let t=e.trim().toUpperCase().slice(0,8);return w.joiningRoom=t,w.groupRun=null,w.group=null,w.roomBriefKey=null,w.screen=`group-live`,t}function dt(){w.joiningRoom=null,w.groupRun=null,w.screen=w.group?`group`:`home`}function ft(e){w.rawList=e.rawList,w.overrides={...e.overrides},w.ignored=[...e.ignored],w.shoppers=e.shoppers.map(e=>({...e,favourites:[...e.favourites]})),w.roomBriefKey=lt(e);let t=Ve();if(!t.items.length)return null;let n=r(t.items,w.profile);return Ue(),w.items=t.items,w.plan=n,w.initialPlan=n,w.initialItems=t.items.map(e=>({...e})),w.plans={[w.profile]:n},w.group=ae(t.items,w.shoppers),T(),w.group}function pt(e){return!w.group||!w.groupRun?null:(w.groupRun=ge(w.groupRun,w.group,e),w.groupRun)}function mt(e){return w.groupRun?(w.groupRun={...w.groupRun,auto:e,endedAt:e?null:w.groupRun.endedAt},w.groupRun):null}function ht(e,t){if(!w.groupRun)return null;let n=w.groupRun.live[e];return!n||n.status!==`shopping`?null:(w.groupRun={...w.groupRun,live:{...w.groupRun.live,[e]:{...n,delay:Math.max(0,Math.round(t)),updatedAt:Date.now()}}},w.groupRun)}function gt(){if(!w.groupRun)return null;if(w.groupRun.routes){let e=w.group??j();e&&(w.group=ne(e,w.groupRun.routes,{speedFor:Se}))}return w.screen=`group-live`,w.groupRun}function _t(e=Date.now()){return w.groupRun?(w.groupRun={...w.groupRun,endedAt:e,auto:!1},w.groupRun):null}function vt(e,t){if(!w.group||!w.groupRun)return null;let n=be(w.group,w.groupRun,e,t);if(!n)return null;w.group=n.group,w.groupRun=oe(w.groupRun,n.routes,n.stop.id,e,t);let r=w.group.shoppers.find(t=>t.profile.id===e),i=w.groupRun.live[e];return r&&i&&!r.plan.stops.length&&i.status===`shopping`&&(w.groupRun={...w.groupRun,live:{...w.groupRun.live,[e]:{...i,index:0,status:`checkout`,updatedAt:Date.now()}}}),n}function yt(e){if(e.brief){let t=lt(e.brief);if(w.roomBriefKey!==t&&!ft(e.brief))return null}else if(!w.group)return null;if(!w.group)return null;let t=new Set(w.group.shoppers.map(e=>e.profile.id));if(!Object.keys(e.live).every(e=>t.has(e)))return null;let n=w.groupRun,r=n&&n.code===e.code?_e(n,e):e,i=JSON.stringify(n?.claims??[]),a=JSON.stringify(r.claims??[]),o=!n||(r.seq??0)>(n.seq??0);if(r.routes){if(i!==a){let e=w.items.length?ae(w.items,w.shoppers):w.group;w.group=ie(e,r.routes,r.claims??[],{speedFor:Se}).group}else o&&(w.group=ne(w.group,r.routes,{speedFor:Se}))}return w.groupRun=r,w.joiningRoom=null,w.screen=`group-live`,r}function bt(e,t,n){if(!w.group||!w.groupRun)return null;let r=ye(w.group,w.groupRun,e,t,n);return r?(w.group=r.group,w.groupRun=fe(w.groupRun,r.routes,r.claim),r):null}function xt(e=Date.now()){if(!w.group||!w.groupRun)return null;let t=pe(w.group,w.groupRun,e);return t?(w.group=t.group,w.groupRun={...w.groupRun,routes:t.routes,live:t.live,seq:t.rebalance.seq,rebalances:[...w.groupRun.rebalances??[],t.rebalance]},t):null}function St(e,t=Date.now()){if(!w.group||!w.groupRun)return null;let n=de(w.group,w.groupRun,e,t);return n?(w.group=n.group,w.groupRun={...w.groupRun,routes:n.routes,live:n.live,seq:(w.groupRun.seq??0)+1},n):null}function Ct(e,t){w.syncStatus=e,w.syncDetail=t}function wt(e){return w.shoppers=w.shoppers.map(t=>t.id===e?{...t,hasCart:!t.hasCart}:t),j()}function Tt(e){let t=[`gentle`,`steady`,`brisk`];return w.shoppers=w.shoppers.map(n=>{if(n.id!==e)return n;let r=t.indexOf(n.pace);return{...n,pace:t[(r+1)%t.length]}}),j()}var M=()=>w.plan?.checkout??w.initialPlan?.checkout??d().checkouts[0],Et=()=>document.getElementById(`overlay-root`);function N(){document.querySelectorAll(`dialog.gr-dialog`).forEach(e=>{e.open&&e.close(),e.remove()})}function P(e,t={}){N();let n=document.createElement(`dialog`);return n.className=`gr-dialog ${t.wide?`is-wide`:``}`,n.innerHTML=`<button class="dialog-x" data-close aria-label="Close dialog">${i(`close`,18)}</button>${e}`,Et().appendChild(n),n.showModal(),requestAnimationFrame(()=>n.classList.add(`is-open`)),n.addEventListener(`click`,e=>{e.target===n&&n.close()}),n.addEventListener(`close`,()=>n.remove()),n}var Dt=e=>g({def:e});function Ot(e,t,n){let r=d().stopById.get(e.stopId),i=Dt(e).map(e=>`<span class="tag tag-${e.kind}">${u(e.label)}</span>`).join(``);return`<button class="swap-option" data-action="${t}" data-key="${u(n)}" data-item="${u(e.id)}">
    <span class="swap-option-name">${u(e.name)}</span>
    <span class="swap-option-meta">${u(r?.short??e.category)} · ${e.weight.toFixed(2)} kg</span>
    <span class="swap-option-tags">${i}</span>
  </button>`}function kt(e){let t=w.items.find(t=>t.key===e);if(!t)return;let n=new Set(w.items.map(e=>e.def.id)),r=h.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.category===t.def.category),a=h.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.stopId===t.def.stopId),o=h.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.temp===t.def.temp&&e.temp!==`ambient`),s=[];for(let e of[...r,...a,...o])s.some(t=>t.id===e.id)||s.push(e);let c=s.slice(0,5);P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Swap it</p>
      <h2>Something else for <br><em>${u(t.def.name)}</em>?</h2>
      <p class="dialog-lede">A close match, a different size, or the same thing from another shelf. The route updates from where you stand.</p>
    </div>
    <div class="swap-grid">
      ${c.map(t=>Ot(t,`choose-swap`,e)).join(``)||`<p class="empty-note">No close matches in the catalogue. Try “Moved” if it's elsewhere in the store.</p>`}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep looking</button>
      <button class="btn ghost" data-action="move-prompt" data-key="${u(e)}">${i(`move`,14)} It's moved</button>
      <button class="btn link" data-action="skip-prompt" data-key="${u(e)}">Skip this item</button>
    </div>
  `,{wide:!0})}function At(e){let t=w.items.find(t=>t.key===e);if(!t)return;let n=l().filter(e=>e.kind!==`service`||e.zone!==`checkout`),r=new Map;for(let e of n){let t=r.get(e.zoneLabel)??[];t.push(e),r.set(e.zoneLabel,t)}P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> It moved</p>
      <h2>Where did you find <br><em>${u(t.def.name)}</em>?</h2>
      <p class="dialog-lede">Tap the shelf or department you're standing at. We'll pin the item there and re-solve the rest of the run.</p>
    </div>
    <div class="move-groups">
      ${[...r.entries()].map(([n,r])=>`
        <div class="move-group">
          <p class="eyebrow">${u(n)}</p>
          <div class="move-grid">
            ${r.map(n=>`<button class="move-option ${n.id===t.def.stopId?`is-current`:``}" data-action="choose-move" data-key="${u(e)}" data-stop="${u(n.id)}">
              <strong>${u(n.short)}</strong><small>${u(n.shelf??``)}</small>
            </button>`).join(``)}
          </div>
        </div>`).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Never mind</button>
      <button class="btn link" data-action="skip-prompt" data-key="${u(e)}">It's not here at all</button>
    </div>
  `,{wide:!0})}function jt(e){let t=w.items.find(t=>t.key===e);if(!t)return;let n=D(),r=n?n.short:w.anchor?.label??`where you are`;P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Change of plan</p>
      <h2>Leave the ${u(t.def.name)} <br><em>behind?</em></h2>
      <p class="dialog-lede">We'll take it off the list and re-solve the rest of the run from ${u(r)}. You can always come back to this list later.</p>
    </div>
    <div class="skip-summary">
      <span>${u(t.def.name)}</span>
      <span>${t.qty} × ${t.def.weight.toFixed(2)} kg</span>
      <span class="tag-row">${s(t)}</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it on the list</button>
      <button class="btn ghost" data-action="swap-prompt" data-key="${u(e)}">${i(`swap`,14)} Find a substitute</button>
      <button class="btn primary" data-action="skip-item" data-key="${u(e)}" data-reason="unavailable">Skip & re-route ${i(`arrow`,15)}</button>
    </div>
  `)}function Mt(){let e=d(),t=e.stops.filter(e=>e.kind!==`cart`).map(e=>({id:e.id,label:e.kind===`entrance`?`The doors`:e.zoneLabel,detail:e.shelf??e.short}));for(let n of e.checkouts)t.push({id:n.id,label:`Checkout`,detail:n.service??n.short});let n=new Set;return t.filter(e=>{let t=`${e.label}|${e.detail}`;return!n.has(t)&&(n.add(t),!0)})}function Nt(){P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Where am I?</p>
      <h2>Find the nearest <br><em>sign or shelf tag.</em></h2>
      <p class="dialog-lede">Tap what you can see. We'll move the “you are here” pin, then re-solve the rest of the run from that point.</p>
    </div>
    <div class="sign-grid">
      ${Mt().map(e=>`<button class="sign-option" data-action="reanchor" data-stop="${u(e.id)}">
        <span>${u(e.label)}</span><small>${u(e.detail)}</small>
      </button>`).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay on the route</button>
      <span class="dialog-fine">${i(`compass`,13)} The pin is a local simulation; no device location is used.</span>
    </div>
  `,{wide:!0})}function Pt(){P(`
    <div class="voice-dialog">
      <span class="voice-dialog-mark">${i(`sound`,30)}</span>
      <p class="kicker">Hands-free</p>
      <h2>Read each stop <br><em>out loud?</em></h2>
      <p class="dialog-lede">Voice guidance and push to talk are on by default. GroceryRun reads the next shelf, the direction and the item count as you move, and listens only while you hold the mic. You can switch either off at any time. Nothing is sent anywhere — it uses the voice built into your browser.</p>
      <div class="voice-points">
        <span>${i(`pin`,14)} One instruction per stop</span>
        <span>${i(`refresh`,14)} Updated when the route changes</span>
        <span>${i(`lock`,14)} Mic only while held</span>
      </div>
      <div class="dialog-actions centered">
        <button class="btn ghost" data-close>Not now</button>
        <button class="btn primary" data-action="voice-enable">${i(`sound`,16)} Turn on voice</button>
      </div>
    </div>
  `)}function Ft(e){let t=w.group,n=w.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),a=n.live[e];if(!r||!a)return;let o=C(r,a);if(!o||a.status!==`shopping`||o.id===r.plan.checkout.id){P(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>Nothing left<br><em>to hand over.</em></h2>
        <p class="dialog-lede">${u(r.profile.name)} is already at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);return}let s=t.shoppers.filter(t=>{let r=n.live[t.profile.id];return t.profile.id!==e&&r?.status===`shopping`});s.length?P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Hand off a stop</p>
      <h2>Who takes<br><em>${u(o.short)}?</em></h2>
      <p class="dialog-lede">${f(o.items.length,`item`)} moves to the front of their remaining route. Both routes are rebuilt from the door, so the map and the timings stay honest.</p>
    </div>
    <div class="handoff-list">
      ${s.map(t=>{let r=n.live[t.profile.id],a=C(t,r);return`<button class="handoff-option" data-action="handoff-stop" data-from="${u(e)}" data-to="${u(t.profile.id)}" style="--shopper:${t.profile.colour}">
          <span class="avatar">${u(t.profile.initials)}</span>
          <span class="handoff-copy"><strong>${u(t.profile.name)}</strong><small>Next: ${u(a?.short??`the till`)} · ${b(xe(t,r))} left</small></span>
          <span class="handoff-go">${i(`arrow`,14)}</span>
        </button>`}).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it here</button>
    </div>
  `):P(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished. Keep this stop, or hand it over when someone steps back in.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `)}function It(e){let t=w.group,n=w.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),a=n.live[e];if(!r||!a)return;let s=C(r,a),c=s&&a.status===`shopping`&&s.id!==r.plan.checkout.id?s.items:[];if(!s||!c.length){P(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>Nothing left<br><em>on this stop.</em></h2>
        <p class="dialog-lede">${u(r.profile.name)} is at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);return}let l=t.shoppers.filter(t=>{let r=n.live[t.profile.id];return t.profile.id!==e&&r?.status===`shopping`});l.length?P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Claim an item · ${u(s.short)}</p>
      <h2>Who picks up<br><em>what?</em></h2>
      <p class="dialog-lede">Tap a name to move one line into their route. They take the item, ${u(r.profile.name)} keeps the rest of the stop, and both routes are re-solved.</p>
    </div>
    <div class="claim-list">
      ${c.map(t=>`<div class="claim-row">
        <div class="claim-copy">
          <strong>${u(t.def.name)}</strong>
          <small>${o(t.qty)}×${t.def.brand?` · ${u(t.def.brand)}`:``}${g(t).length?` · ${g(t).map(e=>u(e.label)).join(` · `)}`:``}</small>
        </div>
        <div class="claim-targets">
          ${l.map(n=>`<button class="claim-target" data-action="claim-item" data-from="${u(e)}" data-to="${u(n.profile.id)}" data-key="${u(t.key)}" style="--shopper:${n.profile.colour}" title="Give ${u(t.def.name)} to ${u(n.profile.name)}" aria-label="Give ${u(t.def.name)} to ${u(n.profile.name)}">
            <span class="avatar">${u(n.profile.initials)}</span>
          </button>`).join(``)}
        </div>
      </div>`).join(``)}
    </div>
    <p class="claim-note">${i(`refresh`,13)} A claimed line joins their route at the cheapest point; a cleared stop drops off ${u(r.profile.name)}'s walk.</p>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Leave it as it is</button>
    </div>
  `):P(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished, so ${u(r.profile.name)} keeps the stop.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `)}function Lt(){let e=w.group,t=w.groupRun;if(!e||!t)return;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`),r=n.reduce((e,n)=>{let r=t.live[n.profile.id];return e+Math.max(0,n.plan.stops.length-r.index)},0);P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Live re-split</p>
      <h2>Re-solve<br><em>the rest?</em></h2>
      <p class="dialog-lede">Finished stops stay finished. Every unvisited stop is fair game: ${f(r,`stop`)} across ${f(n.length,`shopper`)} will be re-ordered from where each person stands, with heavy lines kept with a cart.</p>
    </div>
    <div class="group-intro-points">
      <span>${i(`route`,16)} Nearest order from here</span>
      <span>${i(`weight`,16)} Heavy keeps a cart</span>
      <span>${i(`flag`,16)} Same lane, re-timed</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep the routes</button>
      <button class="btn primary" data-action="rebalance-run">${i(`refresh`,15)} Re-split ${f(r,`stop`)}</button>
    </div>
  `)}function Rt(){let e=w.group,t=w.groupRun;if(!e||!t)return;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`);n.length?P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Running late</p>
      <h2>Who is behind<br><em>the clock?</em></h2>
      <p class="dialog-lede">Add a delay to a shopper and their ETA moves. Re-split the rest afterwards and the group carries the minutes together.</p>
    </div>
    <div class="claim-list">
      ${n.map(e=>{let n=t.live[e.profile.id],r=n.delay??0;return`<div class="claim-row" style="--shopper:${e.profile.colour}">
          <span class="avatar">${u(e.profile.initials)}</span>
          <div class="claim-copy">
            <strong>${u(e.profile.name)}</strong>
            <small>${r?`${b(r)} behind · ~${b(xe(e,n))} left`:`On time · ~${b(xe(e,n))} left`}</small>
          </div>
          <div class="claim-targets">
            <button class="delay-chip" data-action="set-delay" data-shopper="${u(e.profile.id)}" data-seconds="${r+120}" aria-label="Add 2 minutes to ${u(e.profile.name)}">+2</button>
            <button class="delay-chip" data-action="set-delay" data-shopper="${u(e.profile.id)}" data-seconds="${r+300}" aria-label="Add 5 minutes to ${u(e.profile.name)}">+5</button>
            ${r?`<button class="delay-chip is-clear" data-action="set-delay" data-shopper="${u(e.profile.id)}" data-seconds="0" aria-label="Clear ${u(e.profile.name)}'s delay">Clear</button>`:``}
          </div>
        </div>`}).join(``)}
    </div>
    <p class="claim-note">${i(`route`,13)} Re-split the rest to move work away from the late shopper.</p>
    <div class="dialog-actions"><button class="btn ghost" data-close>Done</button></div>
  `):P(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Running late</p>
        <h2>Everyone is<br><em>already at the till.</em></h2>
        <p class="dialog-lede">There is no one left on the floor to delay.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `)}function zt(e){let t=w.group,n=w.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),a=n.live[e];if(!r||!a)return;let o=Math.max(0,r.plan.stops.length-a.index),s=t.shoppers.filter(t=>t.profile.id!==e&&n.live[t.profile.id]?.status===`shopping`);P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Leave the run</p>
      <h2>Take ${u(r.profile.name)}<br><em>out?</em></h2>
      <p class="dialog-lede">${f(o,`unvisited stop`)} would move to ${s.length?s.map(e=>u(e.profile.name)).join(` and `):`nobody — there is no one else on the floor`}. Finished stops stay with ${u(r.profile.name)}.</p>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay in the run</button>
      <button class="btn primary" data-action="leave-run" data-shopper="${u(e)}" ${s.length?``:`disabled`}>${i(`door`,15)} Leave and hand over</button>
    </div>
  `)}var F=null;function Bt(e,t=`The route, in three dimensions`){let n=d();if(n.bundle.id!==`meridian-market`){P(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> The 3D twin</p>
        <h2>This store lives in <em>two dimensions</em>.</h2>
        <p class="dialog-lede">${u(n.bundle.name)} was authored in Store Studio. Its route is solved on the same walkable floor, but the 3D twin is still Meridian-only — it would otherwise show you the wrong shop.</p>
      </div>
      <div class="dialog-actions">
        <a class="btn primary" href="./studio.html">${i(`store`,15)} Open Store Studio</a>
        <button class="btn ghost" data-close>Back to the plan</button>
      </div>
    `);return}F&&I();let r=e?{title:t,stops:e.stops.map((e,t)=>({id:e.id,short:e.short,name:e.name,x:e.x,z:e.z,level:e.level??0,items:e.items.length,number:t+1})),checkout:{short:e.checkout.short,name:e.checkout.name,x:e.checkout.x,z:e.checkout.z,level:e.checkout.level??0},entry:{short:e.start.short,name:e.start.name,x:e.start.x,z:e.start.z,level:e.start.level??0},path:e.path.map(e=>({x:e.x,z:e.z,level:e.level??0})),distance:e.distance,duration:e.duration,profile:e.profile,levels:e.levels}:null,a=`/GroceryRun/`,o=document.createElement(`div`);o.className=`twin-overlay`,o.setAttribute(`role`,`dialog`),o.setAttribute(`aria-modal`,`true`),o.setAttribute(`aria-label`,`The 3D twin of Meridian Market with your route`),o.innerHTML=`
    <div class="twin-bar">
      <div class="twin-title">
        <span class="twin-mark">${i(`cube`,18)}</span>
        <div>
          <p class="kicker">The 3D twin · Meridian Market</p>
          <h2>${u(e?t:`Walk the store`)}</h2>
        </div>
      </div>
      <div class="twin-meta">
        ${e?`<span>${e.stops.length} stops</span><span>${m(e.distance)}</span><span>${b(e.duration)}</span>${e.levels.length>1?`<span>2 levels</span>`:``}`:`<span>No route loaded yet</span>`}
        <button class="twin-close" data-twin-close aria-label="Close the 3D twin">${i(`close`,18)} <span>Close</span></button>
      </div>
    </div>
    <div class="twin-frame-wrap">
      <div class="twin-loading"><span class="load-ring"></span><p>Opening the doors. Building the light.</p></div>
      <iframe
        title="Meridian Market 3D walkthrough"
        src="${a}twin.html?embed=1&quality=performance"
        allow="fullscreen"
        loading="eager"
      ></iframe>
    </div>
    <div class="twin-foot">
      <span>${i(`info`,13)} A guided walk from the entrance, with the route and floor plan following you.</span>
      <a href="${a}twin.html" target="_blank" rel="noopener">${i(`cube`,13)} Open the full walkthrough</a>
    </div>
  `,document.body.appendChild(o),document.body.classList.add(`twin-open`),requestAnimationFrame(()=>o.classList.add(`is-open`)),F=o;let s=o.querySelector(`iframe`),c=()=>o.querySelector(`.twin-loading`)?.classList.add(`is-hidden`),l=()=>{r&&s.contentWindow?.postMessage({type:`groceryrun:plan`,plan:r},`*`)};s.addEventListener(`load`,()=>{l(),window.setTimeout(l,900),window.setTimeout(l,2600),window.setTimeout(c,12e3)});let f=e=>{e.data?.type===`groceryrun:twin-ready`&&(c(),l())};window.addEventListener(`message`,f);let p=e=>{e.key===`Escape`&&I()};document.addEventListener(`keydown`,p),o.querySelector(`[data-twin-close]`)?.addEventListener(`click`,I),o.addEventListener(`click`,e=>{e.target===o&&I()});function h(){window.removeEventListener(`message`,f),document.removeEventListener(`keydown`,p),o.remove(),document.body.classList.remove(`twin-open`),F=null}o.addEventListener(`groceryrun:close`,h)}function I(){F&&F.dispatchEvent(new Event(`groceryrun:close`))}var Vt=`groceryrun:sync-url`,Ht=`groceryrun:sync-client`;function Ut(){try{let e=sessionStorage.getItem(Ht);if(e)return e;let t=Math.random().toString(36).slice(2,10);return sessionStorage.setItem(Ht,t),t}catch{return Math.random().toString(36).slice(2,10)}}function Wt(){return``}function Gt(){try{return localStorage.getItem(Vt)??Wt()}catch{return Wt()}}function Kt(e){try{e?localStorage.setItem(Vt,e):localStorage.removeItem(Vt)}catch{}}function qt(e){let t=e.trim().replace(/\/+$/,``);return t?t.startsWith(`ws://`)||t.startsWith(`wss://`)?t:t.startsWith(`http://`)?`ws://${t.slice(7)}`:t.startsWith(`https://`)?`wss://${t.slice(8)}`:`wss://${t}`:``}var Jt=class{room;client=Ut();handlers;channel=null;socket=null;closed=!1;retry=0;retryTimer=0;url;constructor(e,t,n){this.room=e.toUpperCase(),this.url=qt(t),this.handlers=n,this.connect()}connect(){this.closed||(this.url?this.connectRemote():this.connectLocal())}connectLocal(){try{this.channel=new BroadcastChannel(`groceryrun-room-${this.room}`),this.channel.onmessage=e=>this.receive(e.data),this.handlers.onStatus(`local`,`This browser`),this.post({type:`hello`,client:this.client})}catch{this.handlers.onStatus(`error`,`No room transport`)}}connectRemote(){this.handlers.onStatus(`connecting`,`Cloud room`);let e=`${this.url}/room/${this.room}?client=${encodeURIComponent(this.client)}`,t;try{t=new WebSocket(e)}catch{this.handlers.onStatus(`error`,`Bad sync URL`);return}this.socket=t,t.onopen=()=>{this.retry=0,this.handlers.onStatus(`live`,`Cloud room`),this.post({type:`hello`,client:this.client})},t.onmessage=e=>{try{this.receive(JSON.parse(String(e.data)))}catch{}},t.onclose=()=>{this.socket=null,!this.closed&&this.url&&(this.handlers.onStatus(`error`,`Reconnecting`),this.retry=Math.min(this.retry+1,5),this.retryTimer=window.setTimeout(()=>this.connectRemote(),1200*this.retry))},t.onerror=()=>{}}receive(e){e&&typeof e==`object`&&e.client!==this.client&&(e.type===`hello`?this.handlers.onHello?.():(e.type===`snapshot`||e.type===`start`)&&e.run?.code===this.room&&this.handlers.onRun(e.run,e.type))}post(e){this.closed||(this.channel?this.channel.postMessage(e):this.socket?.readyState===WebSocket.OPEN&&this.socket.send(JSON.stringify(e)))}publish(e,t=`snapshot`){this.post({type:t,run:e,client:this.client})}close(){this.closed=!0,window.clearTimeout(this.retryTimer),this.socket&&=(this.socket.close(),null),this.channel&&=(this.post({type:`bye`,client:this.client}),this.channel.close(),null)}},Yt=()=>{let e=window;return e.SpeechRecognition??e.webkitSpeechRecognition??null},Xt=()=>!!Yt();function Zt(e){let t=Yt();if(!t)return e.onError?.(`unsupported`),null;let n=new t;n.lang=`en-IN`,n.continuous=!1,n.interimResults=!0,n.maxAlternatives=1;let r=!0,i=!1;n.onstart=()=>e.onStart?.(),n.onresult=t=>{let n=``;for(let a=t.resultIndex;a<t.results.length;a++){let o=t.results[a],s=o[0]?.transcript??``;o.isFinal?(i=!0,r=!1,e.onResult(s.trim())):n+=s}n&&e.onInterim?.(n.trim())},n.onerror=t=>{r=!1,e.onError?.(t.error)},n.onend=()=>{let t=r;r=!1,e.onEnd?.(),t&&!i&&e.onError?.(`no-speech`)};try{n.start()}catch{return e.onError?.(`start-failed`),null}return{stop:()=>{if(r)try{n.stop()}catch{}},abort:()=>{r=!1;try{n.abort()}catch{}},active:()=>r}}var L=(e,...t)=>t.some(t=>e.includes(t));function Qt(e){let t=` ${e.toLowerCase().replace(/[.,!?;:'"“”]/g,` `).replace(/\s+/g,` `)} `;return t.trim()?L(t,` where am i `,` lost `,` find me `,` re anchor `,` reanchor `)?`lost`:L(t,` what can i say `,` help `,` commands `,` how does this work `)?`help`:L(t,` voice off `,` mute `,` quiet `,` stop talking `)?`mute`:L(t,` voice on `,` unmute `,` speak up `)?`unmute`:L(t,` next stop `,` next `,` done here `,` move on `,` finished `,` continue `,` carry on `)?`next`:L(t,` repeat `,` again `,` say that `,` what did you say `)?`repeat`:L(t,` checkout `,` check out `,` till `,` pay `)?`checkout`:L(t,` bag `,` packing `,` pack `)?`bag`:L(t,` skip `,` out of stock `,` not here `,` missing `,` unavailable `)?`skip`:L(t,` substitute `,` swap `,` alternative `,` replace `)?`swap`:L(t,` found `,` got it `,` i have it `,` mark it `,` checked `)?`found`:L(t,` pause `,` take a break `,` hold on `,` stop `)?`pause`:L(t,` yes `,` confirm `,` do it `,` go ahead `)?`yes`:L(t,` no `,` cancel `,` never mind `,` nope `)?`no`:L(t,` start `,` begin `,` let s go `,` lets go `,` go `)?`start`:L(t,` where `)?`lost`:`unknown`:`unknown`}var $t=`Try: next stop, repeat, found it, skip, substitute, where am I, bag plan, pause, or help.`,en=`
<svg viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="19" fill="#10382c"/>
  <path d="M12.5 20a7.5 7.5 0 1 0 7.5-7.5" fill="none" stroke="#f3eee3" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M27.5 12.5v15" stroke="#d9a441" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M10 26.5h20" stroke="#f3eee3" stroke-opacity=".28" stroke-width="1"/>
</svg>`,R=()=>d().bundle,tn=()=>R().id===`meridian-market`,z=()=>R().name,nn=()=>R().size;function rn(e){let t=(t,n,r,i=!1)=>{let a=e===t||t===`group`&&e===`group-live`;return`
    <button class="topnav-link ${a?`is-active`:``}" data-action="${r}" ${i?`disabled`:``} ${a?`aria-current="page"`:``}>
      <span class="nav-dot"></span>${n}
    </button>`};return`
    <div class="topbar-inner">
      <button class="brand" data-action="home" aria-label="GroceryRun — go to the list">
        <span class="brand-mark">${en}</span>
        <span class="brand-word">GroceryRun</span>
        <span class="brand-sub">${u(z())}</span>
      </button>
      <nav class="topnav" aria-label="Main">
        ${t(`home`,`The list`,`home`)}
        ${t(`plan`,`Plan`,`nav-plan`,!w.plan)}
        ${t(`shop`,`Shop`,`resume-or-start`,!w.plan)}
        ${t(`group`,`Group`,`open-group`,!w.items.length)}
      </nav>
      <div class="topbar-right">
        <span class="store-pill"><i></i> <b>${u(z())}</b> <span>${u(nn())}</span></span>
        <button class="icon-btn install-btn" data-action="install" title="Install GroceryRun" aria-label="Install GroceryRun" hidden>
          ${i(`download`,17)}
        </button>
        <button class="icon-btn" data-action="open-twin" title="Open the 3D twin" aria-label="Open the 3D twin">
          ${i(`cube`,18)}
        </button>
        <button class="icon-btn" data-action="open-studio" title="Author a store in Store Studio" aria-label="Author a store in Store Studio">
          ${i(`store`,18)}
        </button>
      </div>
    </div>`}function an(){let e=sn(w.rawList),t=Pe.map((e,t)=>`
      <button class="sample-chip ${t===0&&!w.rawList?`is-suggested`:``}" data-action="sample" data-sample="${t}">
        <span>${u(e.name)}</span><small>${u(e.note)}</small>
      </button>`).join(``);return`
  <section class="home-page">
    <div class="home-hero">
      <div class="home-copy">
        <p class="kicker reveal"><span class="rule"></span> The shopping optimizer · ${u(z())}</p>
        <h1 class="reveal d1">The grocery run,<br><em>solved.</em></h1>
        <p class="lede reveal d2">
          Paste a list. GroceryRun walks the store before you do — heavy things
          where they belong, the cold run kept in one window, and one calm
          instruction at a time.
        </p>
        <div class="hero-points reveal d3">
          <span>${i(`route`,15)} One route, not forty decisions</span>
          <span>${i(`weight`,15)} Heavy base · soft on top</span>
          <span>${i(`mic`,15)} Hands-free in the aisles</span>
        </div>
        <p class="hero-fine reveal d4">${i(`lock`,13)} Local-first. No account, no tracking. Your list stays on this device unless you join a room.</p>
      </div>

      <div class="list-card reveal d2" id="list-card">
        <div class="list-head">
          <div>
            <p class="eyebrow">Your list</p>
            <h2>What's for the week?</h2>
          </div>
          <span class="list-count" id="list-count">${on(w.rawList)}</span>
        </div>
        <form data-form="list" autocomplete="off">
          <label class="sr-only" for="list-input">Grocery list</label>
          <textarea id="list-input" name="list" rows="7" placeholder="milk&#10;sourdough&#10;2 onions, garlic&#10;chicken for Sunday…">${u(w.rawList)}</textarea>
          <div class="list-preview" id="list-preview">${e}</div>
          <div class="samples">
            <span class="samples-label">Or try</span>
            ${t}
          </div>
          <button class="btn primary wide" type="submit">
            <span>Plan my run</span><span class="btn-arrow">${i(`arrow`,18)}</span>
          </button>
        </form>
        <p class="fine">${i(`store`,13)} ${u(z())}, tonight · ${R().stops.length+R().checkouts.length} stops · ${R().levels.length} ${R().levels.length===1?`level`:`levels`}</p>
      </div>
    </div>

    <div class="home-strip">
      <div class="strip-cell">
        <span class="strip-num">01</span>
        <div><h3>A route, not a list</h3><p>Forty stops become six readable phases. The map shows the shape before your feet do.</p></div>
      </div>
      <div class="strip-cell">
        <span class="strip-num">02</span>
        <div><h3>Cold in one window</h3><p>Frozen and chilled items are clustered late — but never so late that the ice cream suffers.</p></div>
      </div>
      <div class="strip-cell">
        <span class="strip-num">03</span>
        <div><h3>Replanned live</h3><p>Item missing? Substituted? Moved? The route bends around it from where you're standing.</p></div>
      </div>
    </div>

    <section class="home-fieldnote">
      <div class="fieldnote-map">
        <div class="map-frame">${me()}</div>
        <span class="map-tag">${u(z())} · ${tn()?`the demo floor`:`authored in Studio`}</span>
      </div>
      <div class="fieldnote-copy">
        <p class="kicker"><span class="rule"></span> Under the hood</p>
        <h2>A real solver,<br>not a checklist.</h2>
        <p>
          The route is solved on the actual walkable floorplan, with a cost model
          for distance, turns, carrying, cold-chain time, fragile stacking and
          bagging order. Three profiles let you choose what to optimise.
        </p>
        <div class="feature-grid">
          <div class="feature"><span>${i(`compass`,18)}</span><h4>One-way friendly</h4><p>Reversals carry their own cost, so the route stops doubling back.</p></div>
          <div class="feature"><span>${i(`bag`,18)}</span><h4>Bag plan included</h4><p>Cart or basket, cold bags, heavy base, and the soft things on top.</p></div>
          <div class="feature"><span>${i(`users`,18)}</span><h4>Split with friends</h4><p>Three routes, balanced finish times, one checkout rendezvous.</p></div>
        </div>
      </div>
    </section>

    <section class="home-steps">
      <p class="kicker"><span class="rule"></span> How a run goes</p>
      <div class="steps-grid">
        <div class="step"><span>1</span><h3>Paste it</h3><p>Write it like you'd text a friend. Quantities, brands and “a few” all work.</p></div>
        <div class="step"><span>2</span><h3>Read the shape</h3><p>Get the route, the parking plan, the cold window and the reason for every move.</p></div>
        <div class="step"><span>3</span><h3>Follow one line</h3><p>At each stop, one instruction. Found it, swap it, skip it — the route re-draws.</p></div>
      </div>
      <div class="steps-quote">
        <p>“The best shopping list is not a list. It's a route you can stop thinking about.”</p>
        <span>— the GroceryRun field notes</span>
      </div>
    </section>

    ${cn()}
  </section>`}function on(e){let t=k(e);return t.items.length?`${t.items.length}`:`—`}function sn(e){let t=k(e),n=p(t.items),r=c(t.items),a=t.items.reduce((e,t)=>e+ee(t),0),o=t.unresolved.filter(e=>!w.ignored.includes(e.raw));if(!t.items.length&&!o.length)return`<p class="preview-empty">Start with a few lines — or borrow one of ours below.</p>`;let s=t.items.slice(0,5).map(e=>`<span class="preview-item">${u(e.def.name)}</span>`).join(``),l=t.items.length>5?`<span class="preview-more">+${t.items.length-5}</span>`:``,d=o.length?`<div class="unresolved">
        <p class="unresolved-head">${i(`info`,14)} We couldn't place ${f(o.length,`line`)}.</p>
        ${o.slice(0,3).map(e=>`
          <div class="unresolved-row">
            <span class="unresolved-raw">${u(e.raw)}</span>
            <div class="unresolved-picks">
              ${e.suggestions.slice(0,2).map(t=>`<button type="button" class="tiny-choice" data-action="resolve" data-raw="${u(e.raw)}" data-item="${u(t.id)}">${u(t.name)}</button>`).join(``)}
              <button type="button" class="tiny-choice is-skip" data-action="ignore-unresolved" data-raw="${u(e.raw)}">Leave out</button>
            </div>
          </div>`).join(``)}
      </div>`:``;return`
    <div class="preview-summary">
      <span><strong>${f(t.items.length,`item`)}</strong> across ${f(n.length,`stop`)}</span>
      <span class="preview-dot">·</span>
      <span>${r?`1 cart`:`1 basket`}</span>
      <span class="preview-dot">·</span>
      <span>${a.toFixed(1)} kg</span>
    </div>
    <div class="preview-names">${s}${l}</div>
    ${d}`}function cn(){return`
  <footer class="site-foot">
    <div class="foot-brand">
      <span class="foot-mark">${en}</span>
      <div><strong>GroceryRun</strong><span>A calmer way round the supermarket.</span></div>
    </div>
    <div class="foot-meta">
      <span>${tn()?`Meridian Market is fictional. The solver is not.`:`${u(z())} was authored in Store Studio. The solver is not fictional.`}</span>
      <span>Built with TypeScript · works offline · local-first</span>
    </div>
    <div class="foot-links">
      <button data-action="open-twin">${i(`cube`,14)} The 3D twin</button>
      <button data-action="open-studio">${i(`store`,14)} Store Studio</button>
      <span>v1.0 · 2026</span>
    </div>
  </footer>`}function ln(e,t,n){return`<div class="metric"><span class="metric-label">${u(e)}</span><span class="metric-value">${u(t)}</span><span class="metric-note">${u(n)}</span></div>`}function un(){return`<div class="seg profile-tabs" role="group" aria-label="Route profile">
    ${Object.keys(_).map(e=>{let t=_[e],n=w.plans[e];return`<button data-action="profile" data-profile="${e}" class="${w.profile===e?`on`:``}" aria-pressed="${w.profile===e}">
        <span>${u(t.label)}</span>
        <small>${n?x(n.duration):`—`}</small>
      </button>`}).join(``)}
  </div>`}function dn(e){let t=e.def,n=t.temp===`frozen`?`#6b93a8`:t.temp===`chilled`?`#7f96a0`:t.chemical?`#7a4a57`:t.heavy?`#10382c`:t.fragile>=.6?`#c0603c`:`#b6a98e`;return`<span class="chip" title="${u(t.name)}${e.qty>1?` × ${e.qty}`:``}">
    <i style="background:${n}"></i>${e.qty>1?`<b>${e.qty}×</b> `:``}${u(t.name)}
  </span>`}function fn(e,t){return`<div class="stop-row" data-stop-id="${u(e.id)}" id="stop-${u(e.id)}">
    <span class="stop-index">${t+1}</span>
    <div class="stop-copy">
      <div class="stop-title">
        <strong>${u(e.short)}</strong>
        ${S(e.level)>0?`<span class="stop-level">↑ ${u(n(e.level))}</span>`:`<span class="stop-zone">${u(e.zoneLabel)}${e.aisle?` · Aisle ${e.aisle}`:``}</span>`}
        <span class="stop-eta">${e.eta>20?`in ${y(e.eta)}`:`start here`}</span>
      </div>
      <p class="stop-shelf">${i(`pin`,12)} ${u(e.shelf??`Ask a colleague — it moves.`)}</p>
      <div class="chips">${e.items.map(dn).join(``)}</div>
    </div>
  </div>`}function pn(e){let t=t=>{let n=e.layers.find(e=>e.position===t)?.items??[];return n.length?`<div class="bag-layer"><span>${t}</span><p>${n.slice(0,3).map(e=>u(e.def.name)).join(`, `)}${n.length>3?` +${n.length-3}`:``}</p></div>`:``};return`<div class="bag-card bag-${e.kind}">
    <div class="bag-card-head">
      <span class="bag-symbol">${i(e.kind===`cold`?`snow`:e.kind===`chemical`?`chemical`:`bag`,16)}</span>
      <div><strong>${u(e.label)}</strong><span>${e.kind} · ${e.weight.toFixed(1)} kg · ${e.volume.toFixed(1)} L</span></div>
    </div>
    <div class="bag-layers">${t(`bottom`)}${t(`middle`)}${t(`top`)}</div>
  </div>`}function mn(e){let t=e.bagPlan;return`<section class="panel bag-panel">
    <div class="panel-head">
      <div><p class="kicker"><span class="rule"></span> At the till</p><h2>Pack it once, properly.</h2></div>
      <span class="bag-summary">${u(t.summary)}</span>
    </div>
    <p class="panel-deck">${u(t.entry)}</p>
    <div class="bag-grid">${t.bags.map(pn).join(``)||`<p class="empty-note">No bags needed for this run.</p>`}</div>
    ${t.tips.length?`<ul class="tip-list">${t.tips.map(e=>`<li>${i(`spark`,13)} ${u(e)}</li>`).join(``)}</ul>`:``}
  </section>`}function hn(e){let t=e.checkout,n=t.serviceWait??60;return`<section class="checkout-panel">
    <div class="checkout-mark">${i(`flag`,20)}</div>
    <div class="checkout-copy">
      <p class="kicker">Checkout</p>
      <h3>${u(t.name)}</h3>
      <p>${t.id.startsWith(`self`)?`Self-checkout is usually quicker for a small run.`:`Aim for this lane — roughly ${y(n)} in the queue at this hour.`}</p>
    </div>
    <div class="checkout-meta">
      <span>${i(`clock`,14)} arrive ~${y(t.eta)}</span>
      <span>${i(`bag`,14)} ${u(e.bagPlan.summary)}</span>
    </div>
  </section>`}function gn(e){let t=e.why.map((e,t)=>`<li><span>${String(t+1).padStart(2,`0`)}</span><p>${u(e)}</p></li>`).join(``);return`<section class="why-panel">
    <div class="why-head">
      <span class="why-icon">${i(`spark`,18)}</span>
      <div><p class="kicker light">The reasoning</p><h2>Why this order</h2></div>
      <span class="why-profile">${u(_[e.profile].label)}</span>
    </div>
    <p class="why-deck">${u(_[e.profile].blurb)}</p>
    <ol class="why-list">${t}</ol>
  </section>`}function _n(){let e=[`quickest`,`gentlest`,`bagging`],t=e.map(e=>w.plans[e]?.duration??0),n=Math.max(...t,1);return`<div class="compare-card">
    <p class="eyebrow">Three ways round</p>
    <div class="compare-rows">
      ${e.map(e=>{let t=w.plans[e];return`<button class="compare-row ${w.profile===e?`is-active`:``}" data-action="profile" data-profile="${e}">
          <span class="compare-name">${u(_[e].label)}</span>
          <span class="compare-bar"><i style="width:${t?Math.max(8,Math.round(t.duration/n*100)):0}%"></i></span>
          <span class="compare-value">${t?x(t.duration):`—`}</span>
        </button>`}).join(``)}
    </div>
    <p class="compare-note">Same list, different priorities. Pick the run that fits the day.</p>
  </div>`}function vn(){let e=w.plan;if(!e)return yn();let t=w.startedAt!==null,n=t?w.items.filter(e=>!w.doneItems.has(e.key)):e.items,r=t?`The rest of your run.`:e.stops.length?`${v(e.duration)}, ${m(e.distance)}.`:`A very short run.`,o=t?`${f(n.length,`item`)} left across ${f(e.stops.length,`stop`)}. Replanned from where you stopped.`:`${f(e.items.length,`item`)} across ${f(e.stops.length,`stop`)} and ${f(e.phases.length,`phase`)}. ${e.why[0]??``}`,s=e.metrics.savedSeconds,c=e.metrics.coldMinutes,l=e.stops.length;return`
  <div class="plan-page">
    ${t?`<div class="run-banner">
      <span class="live-dot"></span>
      <span><strong>Mid-run</strong> · ${f(w.doneItems.size,`item`)} handled · ${f(l,`stop`)} left</span>
      <button class="btn small primary" data-action="resume-shop">Resume the run ${i(`arrow`,14)}</button>
    </div>`:``}
    <header class="plan-head">
      <div class="plan-intro">
        <p class="kicker"><span class="rule"></span> ${t?`Live route · ${u(z())}`:`Your run · ${u(z())}`}</p>
        <h1>${u(r)}</h1>
        <p class="lede">${u(o)}</p>
      </div>
      <div class="plan-actions">
        ${un()}
        <div class="action-row">
          <button class="btn primary" data-action="${t?`resume-shop`:`start-shop`}">
            ${t?`Resume shopping`:`Start shopping`} ${i(`arrow`,17)}
          </button>
          <button class="btn ghost" data-action="open-group">${i(`users`,16)} Split with friends</button>
          <button class="btn ghost icon-only" data-action="open-twin" title="Open the 3D route" aria-label="Open the 3D route">${i(`cube`,17)}</button>
          <button class="btn link" data-action="home">Edit list</button>
        </div>
      </div>
    </header>

    <div class="metric-row">
      ${ln(`Door to door`,v(e.duration),`including counters & till`)}
      ${ln(`Walked`,m(e.distance),`${l} stops · ${e.breakdown.reversalsCount} reversals`)}
      ${ln(`Saved`,s>20?`${Math.round(s/60)} min`:`—`,`against list order`)}
      ${ln(`Cold window`,c>0?`${Math.round(c)} min`:`—`,`frozen → checkout`)}
    </div>

    <div class="plan-layout">
      <div class="plan-col">
        ${gn(e)}

        <section class="phases">
          <div class="section-head">
            <div><p class="kicker"><span class="rule"></span> The route</p><h2>${f(e.phases.length,`readable phase`)}</h2></div>
            <span class="section-meta">${f(e.stops.length,`stop`)} · ${m(e.distance)}</span>
          </div>
          ${e.phases.map(t=>`
            <article class="phase">
              <div class="phase-rail"><span class="phase-num">${String(t.index).padStart(2,`0`)}</span><span class="phase-line"></span></div>
              <div class="phase-body">
                <header class="phase-head">
                  <div><p class="phase-kicker">${u(t.kicker)}</p><h3>${u(t.title)}</h3></div>
                  <span class="phase-meta">${y(t.end-t.start)} · ${Math.round(t.distance)} m</span>
                </header>
                ${t.stops.map(t=>fn(t,e.stops.indexOf(t))).join(``)}
              </div>
            </article>`).join(``)}
        </section>

        ${mn(e)}
        ${hn(e)}
      </div>

      <aside class="map-col">
        <figure class="map-card">
          <div class="map-head">
            <div><p class="kicker light">The floor</p><h2>One look, whole run</h2></div>
            <button class="map-tool" data-action="open-twin">${i(`cube`,15)} 3D route</button>
          </div>
          <div class="map-stage">${ve({plan:e,current:t?w.current:null,doneStops:w.doneStops,trail:w.trail,anchor:t&&w.anchor?{x:w.anchor.point.x,z:w.anchor.point.z,level:w.anchor.level,label:w.anchor.label}:null,ariaLabel:`${z()} floor plan with the optimised shopping route`})}</div>
          <figcaption class="map-foot">
            <span><i class="legend-line"></i> Route</span>
            <span><i class="legend-dot"></i> Stop</span>
            <span><i class="legend-flag">${i(`flag`,12)}</i> Checkout</span>
            <span class="map-hint">${i(`info`,12)} Tap a number to jump to the stop.</span>
          </figcaption>
        </figure>

        ${t?`
          <div class="compare-card">
            <p class="eyebrow">Mid-run</p>
            <p class="midrun-line">${f(w.doneStops.length,`stop`)} done · ${f(w.items.filter(e=>!w.doneItems.has(e.key)).length,`item`)} left</p>
            <div class="mini-progress"><i style="width:${a(Be())}"></i></div>
            <p class="compare-note">The route was re-solved from your last stop. Skip something and it bends again.</p>
          </div>`:_n()}

        <div class="map-notes">
          <h3>Good to know</h3>
          <ul>
            <li>${i(`clock`,14)} The clock includes service counters and the queue, not just walking.</li>
            <li>${i(`weight`,15)} Heavy items are a soft cost, not a hard “last” rule — sometimes early is smarter.</li>
            <li>${i(`refresh`,14)} Every change re-solves the remainder from where you stand.</li>
          </ul>
        </div>

        <div class="twin-teaser" data-action="open-twin">
          <div class="twin-teaser-art">${me()}</div>
          <div><p class="eyebrow">See it for real</p><h3>Walk the route in the 3D twin.</h3><span>${i(`cube`,13)} Open the store preview</span></div>
        </div>
      </aside>
    </div>
  </div>`}function yn(){return`<div class="empty-page">
    <p class="kicker">Nothing to route yet</p>
    <h1>Start with a list.</h1>
    <p>Add a few lines and we'll walk the store before you do.</p>
    <button class="btn primary" data-action="home">Back to the list ${i(`arrow`,16)}</button>
  </div>`}function bn(e){let t=Re();if(t<0)return null;let n=+!!e.cartStop;return e.legs[n+t]??null}function xn(e){let t=w.doneItems.has(e.key);return`<li class="shop-item ${t?`is-done`:``}" data-shop-item="${u(e.key)}">
    <button class="check-btn" data-action="toggle-item" data-key="${u(e.key)}" aria-pressed="${t}" aria-label="${t?`Unmark`:`Mark`} ${u(e.def.name)} as found">
      ${i(`check`,15)}
    </button>
    <div class="shop-item-body">
      <div class="shop-item-name">${e.qty>1?`<b>${e.qty}×</b>`:``} ${u(e.def.name)}</div>
      <div class="shop-item-tags">${s(e)}${e.def.unit?`<span class="tag tag-plain">${u(e.def.unit)}</span>`:``}</div>
    </div>
    <div class="shop-item-tools">
      <button data-action="swap-prompt" data-key="${u(e.key)}" ${t?`disabled`:``}>${i(`swap`,12)} Swap</button>
      <button data-action="move-prompt" data-key="${u(e.key)}" ${t?`disabled`:``}>${i(`move`,12)} Moved</button>
      <button data-action="skip-prompt" data-key="${u(e.key)}" ${t?`disabled`:``}>${i(`skip`,12)} Skip</button>
    </div>
  </li>`}function Sn(e,t){let n=e.stops.slice(t+1,t+4);return n.length?`<div class="up-next">
    <p class="eyebrow">Then</p>
    <ol>
      ${n.map(e=>`<li><span>${u(e.short)}</span><small>${f(e.items.length,`item`)}</small></li>`).join(``)}
    </ol>
  </div>`:``}function Cn(){let e=w.plan;if(!e)return yn();let t=D(),n=Re(),r=!w.entryDone&&e.cartStop,o=!t&&O(),s=w.doneStops.length,c=Math.min(ze(),s+1),l=a(Be()),d=``;if(r){let t=e.stops[0];d=`<div class="shop-kicker"><span class="stop-pip">0</span> Before the first aisle</div>
      <h1>Take a ${e.cartStop?.id===`baskets`?`basket`:`cart`}.</h1>
      <p class="shop-direction">${u(e.cartStop?.shelf??`By the doors`)} · ${e.cartStop?.id===`baskets`?`A basket is enough for this list.`:`The list is heavy enough to earn wheels.`}</p>
      ${t?`<p class="shop-note">${i(`pin`,13)} First stop after this: <strong>${u(t.short)}</strong> — ${u(t.shelf??``)}</p>`:``}`}else if(o){let t=M(),n=w.initialPlan?.bagPlan??e.bagPlan;d=`<div class="shop-kicker"><span class="stop-pip">${i(`flag`,10)}</span> Last stop</div>
      <h1>${u(t.short)}.</h1>
      <p class="shop-direction">${u(t.name)} · ${y(t.serviceWait??60)} queue · ${u(n.summary)}</p>
      <p class="shop-note">${i(`bag`,13)} ${u(n.entry)}</p>`}else if(t){let n=bn(e);d=`<div class="shop-kicker"><span class="stop-pip">${c}</span> Stop ${c} of ${ze()} · ${u(t.zoneLabel)}</div>
      <h1>${u(t.short)}.</h1>
      <p class="shop-direction">${u(n?Ne(n):`It is only a few steps away.`)}</p>
      <p class="shop-note">${i(`pin`,13)} ${u(t.shelf??`Ask a colleague — the shelf may have moved.`)} ${t.aisle&&!(t.shelf??``).toLowerCase().includes(`aisle ${t.aisle}`)?`<span>· Aisle ${t.aisle}</span>`:``}</p>`}return`
  <div class="shop-page">
    <div class="shop-progress">
      <div class="shop-progress-left">
        <span class="live-dot"></span>
        <span class="shop-progress-label">${r?`Collecting the wheels`:o?`At the till`:`Live run`}</span>
        <span class="shop-progress-meta">${w.doneItems.size} of ${w.items.length} picked · ${f(w.skipped.length,`change`)}</span>
      </div>
      <div class="progress-track"><i style="width:${l}"></i></div>
      <button class="btn small ghost shop-pause" data-action="pause-run">${i(`pause`,13)} Pause</button>
    </div>

    <div class="shop-layout">
      <section class="shop-main">
        <div class="shop-focus">
          ${d}
        </div>

        ${r?`
          <div class="shop-entry-preview">
            ${e.stops.slice(0,3).map((e,t)=>`<div class="entry-stop"><span>${t+1}</span><div><strong>${u(e.short)}</strong><small>${f(e.items.length,`item`)}</small></div></div>`).join(``)}
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="take-cart">Got it — start the run ${i(`arrow`,18)}</button>
            <button class="btn ghost" data-action="lost">${i(`compass`,15)} Where am I?</button>
          </div>
        `:o?`
          <div class="checkout-big">
            <div class="checkout-figure">${i(`flag`,30)}</div>
            <div class="checkout-facts">
              <div><span>Lane</span><strong>${u(M().short)}</strong></div>
              <div><span>Queue</span><strong>${y(M().serviceWait??60)}</strong></div>
              <div><span>Bags</span><strong>${u(e.bagPlan.summary)}</strong></div>
            </div>
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="finish-run">Check out — finish the run ${i(`flag`,17)}</button>
            <button class="btn ghost" data-action="open-group">${i(`users`,15)} Split the next one</button>
          </div>
          <p class="shop-fine">${i(`spark`,12)} Nothing left on the list. Take your time at the till.</p>
        `:t?`
          <ul class="shop-items">
            ${t.items.map(xn).join(``)}
          </ul>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="done-stop">Done here — next stop ${i(`arrow`,18)}</button>
            <button class="btn ghost" data-action="lost">${i(`compass`,15)} Where am I?</button>
          </div>
          <p class="shop-fine">${i(`refresh`,12)} Skipped or substituted something? The route re-solves from this stop.</p>
          ${Sn(e,n)}
        `:`
          <p class="empty-note">The route is complete. Head to the checkout.</p>
          <button class="btn primary" data-action="finish-run">Finish run</button>
        `}

        <div class="shop-voice-row">
          ${wn()}
          <button class="btn ghost small" data-action="speak-stop">${i(`sound`,14)} Read this stop</button>
        </div>

        <div class="shop-tools-mobile">
          ${Tn()}
          <button class="tool-row" data-action="toggle-ptt">${i(`mic`,16)}<span><strong>Push to talk</strong><small>${w.pttOn?`On · hold to speak`:`Off · tap to enable`}</small></span></button>
        </div>
      </section>

      <aside class="shop-side">
        <figure class="map-card shop-map-card">
          <div class="map-head">
            <div><p class="kicker light">Remaining route</p><h2>${r?`The shape of the shop`:`${f(e.stops.length,`stop`)} to go`}</h2></div>
            <button class="map-tool" data-action="open-twin">${i(`cube`,15)} 3D</button>
          </div>
          <div class="map-stage">${ve({plan:e,current:t?.id??null,doneStops:w.doneStops,trail:w.trail,anchor:w.anchor?{x:w.anchor.point.x,z:w.anchor.point.z,level:w.anchor.level,label:w.anchor.label}:null,numberOffset:s,compact:!1,ariaLabel:`The remaining route through ${z()}`})}</div>
          <figcaption class="map-foot">
            <span><i class="legend-you"></i> You</span>
            <span><i class="legend-dot"></i> Next</span>
            <span><i class="legend-line"></i> Remaining</span>
          </figcaption>
        </figure>

        <div class="shop-tool-card">
          <p class="eyebrow">Hands-free</p>
          ${Tn()}
          <button class="tool-row" data-action="toggle-ptt">${i(`mic`,16)}<span><strong>Push to talk</strong><small>${w.pttOn?`On · hold the mic`:`Off · tap to enable`}</small></span></button>
          <button class="tool-row" data-action="speak-stop">${i(`sound`,16)}<span><strong>Read this stop</strong><small>One instruction, out loud</small></span></button>
          <button class="tool-row" data-action="lost">${i(`compass`,16)}<span><strong>Where am I?</strong><small>Re-anchor from the nearest sign</small></span></button>
          <button class="tool-row is-quiet" data-action="pause-run">${i(`back`,16)}<span><strong>Pause the run</strong><small>Keep everything as it is</small></span></button>
        </div>
      </aside>
    </div>
  </div>`}function wn(){return Xt()?w.pttOn?`<button class="ptt-block" data-ptt type="button" aria-label="Hold to talk. Try next stop, repeat, skip, or where am I.">
    <span class="ptt-mic">${i(`mic`,18)}</span>
    <span class="ptt-copy"><strong>Hold to talk</strong><small>“Next stop” · “Repeat” · “Skip” · “Where am I?”</small></span>
    <span class="ptt-key">Hold</span>
  </button>`:`<button class="ptt-block is-off" data-action="toggle-ptt" type="button">
      <span class="ptt-mic">${i(`mic`,18)}</span>
      <span class="ptt-copy"><strong>Push to talk is off</strong><small>Tap to turn the microphone back on</small></span>
      <span class="ptt-key">Off</span>
    </button>`:`<div class="ptt-block is-unsupported">
      <span class="ptt-mic">${i(`mute`,18)}</span>
      <span class="ptt-copy"><strong>Push to talk isn't available here</strong><small>Chrome, Edge and Safari support it. The buttons below still work.</small></span>
    </div>`}function Tn(){return`<button class="tool-toggle ${w.voiceOn?`is-on`:``}" data-action="voice" aria-pressed="${w.voiceOn}">
    <span class="tool-toggle-icon">${i(w.voiceOn?`sound`:`mute`,17)}</span>
    <span><strong>Voice guidance</strong><small>${w.voiceOn?`Reading each stop aloud`:`Tap to read stops aloud`}</small></span>
    <span class="switch"><i></i></span>
  </button>`}function En(e){let t=e.plan,n=t.stops.slice(0,4),r=t.stops.length-n.length;return`<article class="shopper-card" style="--shopper:${e.profile.colour}">
    <header class="shopper-head">
      <span class="avatar">${u(e.profile.initials)}</span>
      <div class="shopper-id">
        <h3>${u(e.profile.name)}</h3>
        <button class="pace-chip" data-action="cycle-pace" data-shopper="${u(e.profile.id)}" title="Change pace">${u(e.profile.pace)} pace ${i(`refresh`,10)}</button>
      </div>
      <button class="cart-chip ${e.profile.hasCart?`is-on`:``}" data-action="toggle-cart" data-shopper="${u(e.profile.id)}" aria-pressed="${e.profile.hasCart}">
        ${i(e.profile.hasCart?`cart`:`basket`,14)} ${e.profile.hasCart?`Cart`:`Basket`}
      </button>
    </header>
    ${e.profile.needsLift?`<p class="shopper-tag">${i(`users`,12)} Lift-friendly · quieter aisles</p>`:``}
    <div class="shopper-metrics">
      <div><span>Items</span><strong>${t.items.length}</strong></div>
      <div><span>Finish</span><strong>${b(e.finish)}</strong></div>
      <div><span>Fits in</span><strong>${u(t.bagPlan.summary)}</strong></div>
    </div>
    <ol class="shopper-stops">
      ${n.map((e,t)=>`<li><span class="shop-dot">${t+1}</span><strong>${u(e.short)}</strong><small>${f(e.items.length,`item`)}${S(e.level)>0?` · ↑`:``}</small></li>`).join(``)}
      ${r>0?`<li class="more-stops">+ ${f(r,`stop`)} more</li>`:``}
    </ol>
    <div class="shopper-foot">
      <span>${i(`pin`,12)} ${u(t.checkout.short)} rendezvous</span>
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${u(e.profile.id)}">${i(`cube`,13)} 3D route</button>
    </div>
  </article>`}function Dn(){let e=w.group;if(!e)return`<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>Add a list first.</h1>
      <p>We'll split it fairly, then bring everyone back to one till.</p>
      <button class="btn primary" data-action="home">Back to the list ${i(`arrow`,16)}</button>
    </div>`;let t=Math.max(...e.shoppers.map(e=>e.finish),1),n=e.shoppers.reduce((e,t)=>e+t.plan.items.length,0);return`
  <div class="group-page">
    <header class="group-head">
      <div class="group-intro">
        <p class="kicker"><span class="rule"></span> Group run · ${f(e.shoppers.length,`shopper`)}</p>
        <h1>Many hands.<br><em>One finish line.</em></h1>
        <p class="lede">
          ${f(n,`item`)} split by weight, pace and what each person actually
          wants to fetch. Service counters are claimed once. Everyone meets at
          ${u(e.lane)} when the last shopper is done.
        </p>
        <div class="group-actions">
          ${w.groupRun?`<button class="btn primary" data-action="${w.groupRun.endedAt?`start-group-run`:`resume-group-run`}">${i(`play`,15)} ${w.groupRun.endedAt?`Start a new room`:`Resume room ${u(w.groupRun.code)}`}</button>`:`<button class="btn primary" data-action="start-group-run">${i(`play`,15)} Start the group run</button>`}
          <button class="btn ghost" data-action="open-twin-plan" data-shopper="${u(e.shoppers[0]?.profile.id??``)}">${i(`cube`,15)} Walk ${u(e.shoppers[0]?.profile.name??`the first route`)}'s route</button>
          <button class="btn ghost" data-action="join-room-dialog">${i(`users`,15)} Join a room</button>
          <button class="btn ghost" data-action="plan">${i(`list`,15)} Back to the plan</button>
        </div>
      </div>
      <div class="group-stats">
        <div class="gs"><span>Rendezvous</span><strong>${b(e.rendezvous)}</strong><small>from the doors</small></div>
        <div class="gs"><span>Finish spread</span><strong>${Math.round(e.finishSpread*100)}%</strong><small>fastest to slowest</small></div>
        <div class="gs"><span>Shared</span><strong>${u(e.lane)}</strong><small>everyone checks out here</small></div>
      </div>
    </header>

    <section class="balance-card">
      <div class="balance-head"><div><p class="eyebrow">Fair share</p><h2>Everyone lands together.</h2></div><span>${f(n,`item`)} · ${Math.round(e.finishSpread*100)}% spread</span></div>
      <div class="balance-rows">
        ${e.shoppers.map(e=>`<div class="balance-row" style="--shopper:${e.profile.colour}">
          <span class="balance-name">${u(e.profile.name)}</span>
          <div class="balance-track"><i style="width:${Math.max(8,Math.round(e.finish/t*100))}%"></i><b style="left:${Math.max(8,Math.round(e.finish/t*100))}%"></b></div>
          <span class="balance-time">${b(e.finish)}</span>
        </div>`).join(``)}
      </div>
      <div class="balance-scale"><span>Doors</span><span>Rendezvous · ${b(e.rendezvous)}</span></div>
    </section>

    <div class="shopper-grid">
      ${e.shoppers.map(En).join(``)}
    </div>

    <figure class="group-map-card">
      <div class="map-head">
        <div><p class="kicker light">All three routes</p><h2>Two floors, three threads</h2></div>
        <div class="shopper-legend">
          ${e.shoppers.map(e=>`<span><i style="background:${e.profile.colour}"></i>${u(e.profile.name)}</span>`).join(``)}
        </div>
      </div>
      <div class="group-map-stage">${ve({group:e,ariaLabel:`Three shopper routes across the ${z()} floor plan`})}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Each shopper's stops</span>
        <span><i class="legend-flag">${i(`flag`,12)}</i> Shared checkout · ${u(e.lane)}</span>
        <span class="map-hint">Balance first, then the shortest way round.</span>
      </figcaption>
    </figure>

    ${e.shared.length?`<div class="shared-notes">
      ${e.shared.map(e=>`<span>${i(`spark`,13)} ${u(e)}</span>`).join(``)}
    </div>`:``}

    <div class="group-footnote">
      <p>${i(`info`,13)} Start the room to see live status. A phone that joins with the code gets this list and split automatically. With no server configured it syncs across tabs on this device; connect the included Cloudflare Worker for separate phones.</p>
      <button class="btn link" data-action="open-group" title="Re-plan with current settings">${i(`refresh`,13)} Rebalance</button>
    </div>
  </div>`}function On(e){return e.status===`left`?`Left the room`:e.status===`done`?`Finished`:e.status===`checkout`?`At the till`:e.index===0?`First stop`:`On the floor`}function kn(e,t){if(t.status===`left`)return`Stops handed to the floor`;if(t.status===`done`)return`Checked out · waiting at the rendezvous`;let r=C(e,t);return r?t.status===`checkout`?`Queue at ${r.short}`:`${r.short} · ${f(r.items.length,`item`)}${S(r.level)>0?` · ${n(r.level)}`:``}`:`Route complete`}function An(e){if(!e||!e.items.length)return``;let t=e.items.slice(0,2).map(e=>e.def.name),n=e.items.length-t.length;return`${t.join(`, `)}${n>0?` +${n}`:``}`}function jn(e,t,n){let r=e.plan,a=r.stops.length,o=Ce(e,t),s=ue(e,t),c=xe(e,t),l=a?Math.max(t.status===`shopping`&&o===0?3:0,Math.round(o/a*100)):0,d=C(e,t),f=t.status===`left`?`Left the run`:t.status===`done`?`Finished`:t.status===`checkout`?`Mark checked out`:`Got it`,p=!!(d&&t.status===`shopping`&&d.items.length&&w.group?.shoppers.some(t=>t.profile.id!==e.profile.id&&n.live[t.profile.id]?.status===`shopping`));return`<article class="gl-card ${t.status===`done`?`is-done`:``} ${t.status===`left`?`is-left`:``}" style="--shopper:${e.profile.colour}">
    <header class="gl-card-head">
      <span class="avatar">${u(e.profile.initials)}</span>
      <div class="gl-card-id"><h3>${u(e.profile.name)}</h3><span>${On(t)}</span></div>
      <span class="gl-carry">${i(e.profile.hasCart?`cart`:`basket`,13)} ${e.profile.hasCart?`Cart`:`Basket`}</span>
    </header>
    <div class="gl-next">
      <span class="gl-next-label">${t.status===`done`?`At the rendezvous`:t.status===`left`?`Off the floor`:t.status===`checkout`?`Next`:`Next stop`}</span>
      <strong>${u(kn(e,t))}</strong>
      ${d&&t.status===`shopping`?`<small>${u(d.zoneLabel)}${d.shelf?` · ${u(d.shelf)}`:``}</small>`:`<small>${t.status===`left`?`Their remaining stops were handed over.`:`${u(r.checkout.short)} · the group meets here`}</small>`}
      ${d&&t.status===`shopping`&&d.items.length?`<span class="gl-next-items">${u(An(d))}</span>`:``}
    </div>
    <div class="gl-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${a}" aria-valuenow="${o}" aria-label="${u(e.profile.name)}'s stops">
      <i style="width:${l}%"></i>
    </div>
    <div class="gl-meta">
      <span><strong>${o}</strong> / ${a} stops</span>
      <span><strong>${s}</strong> / ${r.items.length} items</span>
      <span class="${t.delay?`is-late`:``}">${t.status===`done`?`Done`:t.status===`left`?`Out`:`~${b(c)} left${t.delay?` · +${b(t.delay)}`:``}`}</span>
    </div>
    <div class="gl-card-foot">
      <button class="btn ${t.status===`done`||t.status===`left`?`ghost`:`primary`} small" data-action="group-advance" data-shopper="${u(e.profile.id)}" ${t.status===`done`||t.status===`left`?`disabled`:``}>
        ${i(t.status===`done`||t.status===`left`?`check`:`arrow`,14)} ${f}
      </button>
      ${p?`<button class="mini-action" data-action="claim-prompt" data-shopper="${u(e.profile.id)}">${i(`tag`,13)} Claim item</button>`:``}
      ${t.status===`shopping`&&d?`<button class="mini-action" data-action="handoff-prompt" data-shopper="${u(e.profile.id)}">${i(`users`,13)} Hand off</button>`:``}
      ${t.status===`shopping`?`<button class="mini-action" data-action="leave-prompt" data-shopper="${u(e.profile.id)}">${i(`door`,13)} Leave</button>`:``}
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${u(e.profile.id)}">${i(`cube`,13)} 3D route</button>
    </div>
  </article>`}function Mn(){let e=w.group,t=w.groupRun;if(w.joiningRoom&&(!e||!t))return`<div class="group-live-page join-page">
      <div class="join-card">
        <span class="join-mark">${i(`users`,28)}</span>
        <p class="kicker"><span class="rule"></span> Group run · room ${u(w.joiningRoom)}</p>
        <h1>Waiting for<br><em>the room.</em></h1>
        <p class="lede">The host is sending the list, the shopper split and the routes. Keep this tab open — the room will fill itself in.</p>
        <div class="join-dots" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="join-actions">
          <button class="btn ghost" data-action="cancel-join">${i(`arrow`,15)} Leave the room</button>
          <button class="btn ghost" data-action="connect-sync">${i(`cloud`,15)} Room server</button>
        </div>
        <p class="join-note">${i(`lock`,13)} The room shares the list, names and stop progress — not prices, receipts or audio.</p>
      </div>
    </div>`;if(!e||!t)return`<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>No live room yet.</h1>
      <p>Split the list first, then start the run to see everyone on the floor.</p>
      <button class="btn primary" data-action="open-group">${i(`users`,16)} Plan the group run</button>
    </div>`;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`done`).length,r=ce(t,e),a=((t.endedAt??Date.now())-t.startedAt)/1e3,o=e.shoppers.reduce((e,n)=>e+ue(n,t.live[n.profile.id]??{profileId:n.profile.id,index:0,status:`shopping`,updatedAt:0}),0),s=e.shoppers.reduce((e,t)=>e+t.plan.items.length,0),c=[...t.handoffs??[]].sort((e,t)=>t.seq-e.seq)[0],l=[...t.claims??[]].sort((e,t)=>t.seq-e.seq)[0],d=[...t.rebalances??[]].sort((e,t)=>t.seq-e.seq)[0],p=c?e.shoppers.flatMap(e=>e.plan.stops).find(e=>e.id===c.stopId):null,m=c?e.shoppers.find(e=>e.profile.id===c.from):null,h=c?e.shoppers.find(e=>e.profile.id===c.to):null,g=l?e.shoppers.flatMap(e=>e.plan.stops).flatMap(e=>e.items).find(e=>e.key===l.itemKey):null,_=l?e.shoppers.find(e=>e.profile.id===l.from):null,v=l?e.shoppers.find(e=>e.profile.id===l.to):null,y=[c&&p&&m&&h?{kind:`handoff`,seq:c.seq}:null,l&&g&&_&&v?{kind:`claim`,seq:l.seq}:null,d?{kind:`rebalance`,seq:d.seq}:null].filter(e=>!!e).sort((e,t)=>t.seq-e.seq)[0],ee=w.syncStatus===`live`?`Cloud room live`:w.syncStatus===`connecting`?`Joining the cloud room`:w.syncStatus===`error`?`Cloud room reconnecting`:`Same-browser demo`;return`
  <div class="group-live-page">
    <header class="gl-head">
      <div class="gl-head-copy">
        <p class="kicker"><span class="rule"></span> Group run · room ${u(t.code)}</p>
        <h1>${r?`Everyone is in.`:`The run is live.`}<br><em>${r?`One trolley each, one till.`:`Three aisles, one finish line.`}</em></h1>
        <p class="lede">
          ${r?`${f(s,`item`)} picked across ${f(e.shoppers.length,`shopper`)} in ${b(a)}. The receipt is ready when you are.`:`Each phone follows its own route. Confirm a stop here and the rest of the group sees it. Everyone meets at the same lane.`}
        </p>
        <div class="gl-actions">
          ${r?`<button class="btn primary" data-action="start-over">${i(`refresh`,15)} Shop it again</button>
               <button class="btn ghost" data-action="home">${i(`list`,15)} A new list</button>`:`<button class="btn ghost" data-action="copy-code">${i(`link`,15)} Copy room ${u(t.code)}</button>
               <button class="btn ghost" data-action="toggle-group-auto">${i(t.auto?`pause`:`play`,15)} ${t.auto?`Pause demo`:`Auto demo`}</button>
               <button class="btn ghost" data-action="finish-group-run">${i(`flag`,15)} End run</button>
               <button class="btn link" data-action="rebalance-prompt">${i(`route`,14)} Re-split the rest</button>
               <button class="btn link" data-action="delay-prompt">${i(`clock`,14)} Running late?</button>`}
          <button class="btn link" data-action="open-group">${i(`settings`,14)} Rebalance the plan</button>
        </div>
      </div>
      <div class="gl-stats">
        <div class="gl-stat"><span>Elapsed</span><strong data-group-clock>${x(a)}</strong><small>since the doors</small></div>
        <div class="gl-stat"><span>Picked</span><strong>${o}<i> / ${s}</i></strong><small>across the group</small></div>
        <div class="gl-stat"><span>Checked out</span><strong>${n}<i> / ${e.shoppers.length}</i></strong><small>at ${u(e.lane)}</small></div>
      </div>
    </header>

    ${r?`<div class="gl-finish-banner">
      <span class="gl-finish-mark">${i(`check`,24)}</span>
      <div><strong>${f(s,`item`)} in ${f(e.shoppers.length,`bag`)}.</strong><small>Planned rendezvous ${b(e.rendezvous)} · actual ${b(a)} · ${Math.round(e.finishSpread*100)}% planned spread.</small></div>
      <button class="btn ghost small" data-action="open-twin">${i(`cube`,14)} See the store</button>
    </div>`:``}

    ${y?.kind===`handoff`&&p&&m&&h?`<div class="gl-handoff">
      <span class="gl-handoff-mark">${i(`users`,16)}</span>
      <div><strong>${u(p.short)} handed to ${u(h.profile.name)}.</strong><small>${u(m.profile.name)}'s route and ${u(h.profile.name)}'s route were rebuilt in their new order.</small></div>
      <span class="gl-handoff-seq">#${c.seq}</span>
    </div>`:``}

    ${y?.kind===`claim`&&g&&_&&v?`<div class="gl-handoff is-claim">
      <span class="gl-handoff-mark">${i(`tag`,16)}</span>
      <div><strong>${u(g.def.name)} claimed by ${u(v.profile.name)}.</strong><small>One line moved from ${u(_.profile.name)}'s next stop; both routes were re-solved.</small></div>
      <span class="gl-handoff-seq">#${l.seq}</span>
    </div>`:``}

    ${y?.kind===`rebalance`&&d?`<div class="gl-handoff is-rebalance">
      <span class="gl-handoff-mark">${i(`route`,16)}</span>
      <div><strong>The remaining stops were re-split.</strong><small>${f(d.stops,`unvisited stop`)} reordered across ${f(e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`).length,`shopper`)}; longest finish ${b(e.rendezvous)}.</small></div>
      <span class="gl-handoff-seq">#${d.seq}</span>
    </div>`:``}

    <div class="gl-grid">
      ${e.shoppers.map(e=>jn(e,t.live[e.profile.id]??{profileId:e.profile.id,index:0,status:`shopping`,updatedAt:t.startedAt},t)).join(``)}
    </div>

    <figure class="group-map-card live-map-card">
      <div class="map-head">
        <div><p class="kicker light">${r?`The run, complete`:`Live on the floor`}</p><h2>${r?`Three threads, one till`:`Where everyone is now`}</h2></div>
        <div class="shopper-legend">
          ${e.shoppers.map(e=>`<span><i style="background:${e.profile.colour}"></i>${u(e.profile.name)}</span>`).join(``)}
        </div>
      </div>
      <div class="group-map-stage">${ve({group:e,groupRun:t,ariaLabel:`Live positions of every shopper in ${z()}`})}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Next stop</span>
        <span>${i(`flag`,12)} Everyone checks out at ${u(e.lane)}</span>
        <span class="map-hint">${t.auto?`Auto demo is moving the group.`:`Tap a shopper's next stop to move them on.`}</span>
      </figcaption>
    </figure>

    <div class="sync-card is-${w.syncStatus}">
      <span class="sync-dot"></span>
      <div class="sync-copy">
        <strong>${ee}</strong>
        <small>${w.syncStatus===`live`?`Every tap travels through the Cloudflare room. Close a tab and the run keeps going.`:w.syncStatus===`local`?`Open this page in a second tab to see the same room move. For phones, connect the included Cloudflare Worker and join with the room code — the list comes with it.`:w.syncDetail}</small>
      </div>
      <button class="btn ghost small" data-action="connect-sync">${i(`cloud`,14)} ${w.syncStatus===`live`?`Change room server`:`Connect sync`}</button>
    </div>
  </div>`}function Nn(e){return(e.def.price??0)*e.qty}function Pn(){let e=w.initialPlan??w.plan;if(!e)return`<div class="empty-page"><p class="kicker">Nothing shopped yet</p><h1>Let's plan a run.</h1><button class="btn primary" data-action="home">Back to the list</button></div>`;let t=w.skipped.filter(e=>e.reason!==`swapped`),n=new Set(t.map(e=>e.item.key)),r=w.items.filter(e=>!n.has(e.key)),a=r.reduce((e,t)=>e+Nn(t),0),o=r.some(e=>(e.def.price??0)>0),s=new Date,c=r.map(e=>`<li>
    <span class="receipt-qty">${e.qty}×</span>
    <span class="receipt-name">${u(e.def.name)}<small>${u(e.def.brand??z())}</small></span>
    <span class="receipt-price">${e.def.price?`£${Nn(e).toFixed(2)}`:`—`}</span>
  </li>`).join(``);return`
  <div class="recap-page">
    <header class="recap-head">
      <div>
        <p class="kicker"><span class="rule"></span> Run complete · ${s.toLocaleDateString([],{weekday:`long`,day:`numeric`,month:`long`})}</p>
        <h1>That's the shop.<br><em>Go home lighter.</em></h1>
        <p class="lede">${f(r.length,`line`)} picked${t.length?`, ${f(t.length,`line`)} left behind`:``}, ${f(e.phases.length,`phase`)} walked, and one smooth exit through ${u(e.checkout.short)}.</p>
        <div class="recap-actions">
          <button class="btn primary" data-action="start-over">${i(`refresh`,16)} Shop it again</button>
          <button class="btn ghost" data-action="home">${i(`list`,15)} A new list</button>
          <button class="btn ghost" data-action="open-group">${i(`users`,15)} Split it next time</button>
        </div>
      </div>
      <div class="recap-stats">
        <div><span>Planned time</span><strong>${b(e.duration)}</strong></div>
        <div><span>Walked</span><strong>${m(e.distance)}</strong></div>
        <div><span>Cold window</span><strong>${e.metrics.coldMinutes?`${Math.round(e.metrics.coldMinutes)} min`:`—`}</strong></div>
        <div><span>Against list order</span><strong>${e.metrics.savedSeconds>20?`saved ${Math.round(e.metrics.savedSeconds/60)} min`:`even`}</strong></div>
        <div><span>Stops</span><strong>${e.stops.length}</strong></div>
        <div><span>Checkout</span><strong>${u(e.checkout.short)}</strong></div>
      </div>
    </header>

    <div class="recap-grid">
      <figure class="recap-map">
        <div class="map-head"><div><p class="kicker light">The shape of the day</p><h2>${w.trail.length>1?`The path you walked`:`Your route`}</h2></div><span class="map-tool static">${f(e.stops.length,`stop`)}</span></div>
        <div class="map-stage">${w.trail.length>1?se(w.trail,w.doneStops):ve({plan:e})}</div>
        <figcaption class="map-foot"><span><i class="legend-line"></i> Your run</span>${w.doneStops.length?`<span><i class="legend-dot"></i> ${f(w.doneStops.length,`stop`)} visited</span>`:``}</figcaption>
      </figure>

      <div class="receipt-wrap">
        <div class="receipt">
          <header>
            <span class="receipt-mark">${en}</span>
            <h2>GroceryRun</h2>
            <p>${u(z())} · ${u(nn())}</p>
            <p>${s.toLocaleDateString([],{day:`2-digit`,month:`short`,year:`numeric`})} · ${s.toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}</p>
          </header>
          <div class="receipt-rule"></div>
          <ul class="receipt-list">${c}</ul>
          <div class="receipt-rule"></div>
          <div class="receipt-total"><span>${f(r.length,`item`)}</span><strong>${o?`£${a.toFixed(2)}`:`—`}</strong></div>
          <div class="receipt-rule dashed"></div>
          <p class="receipt-note">${e.why[0]??`A calmer way round.`}</p>
          <p class="receipt-barcode" aria-hidden="true"></p>
          <p class="receipt-thanks">Thank you — come back soon.</p>
        </div>
        ${t.length?`<div class="skipped-card">
          <p class="eyebrow">Left behind</p>
          <ul>${t.map(e=>`<li><span>${u(e.item.def.name)}</span><small>${u(e.reason===`unavailable`?`out of stock`:e.reason)}</small></li>`).join(``)}</ul>
          <p>Nothing wasted — it wasn't in the basket.</p>
        </div>`:``}
      </div>
    </div>

    <div class="recap-foot">
      <span>${i(`leaf`,14)} Heavy base · cold clustered · soft on top</span>
      <span>${i(`cube`,14)} The route lives on in the 3D twin</span>
      <button class="btn link" data-action="open-twin">${i(`arrow`,13)} Walk it</button>
    </div>
  </div>`}var Fn={home:an,plan:vn,shop:Cn,group:Dn,"group-live":Mn,recap:Pn},B=null,In=!1;function Ln(){if(!(`speechSynthesis`in window))return null;let e=window.speechSynthesis.getVoices();return e.length?e.find(e=>/en-IN/i.test(e.lang)&&/veena|ravi|heera|india/i.test(e.name))??e.find(e=>/en-IN/i.test(e.lang))??e.find(e=>/en-GB/i.test(e.lang)&&/serena|kate|daniel|sonia|libby/i.test(e.name))??e.find(e=>/en-GB/i.test(e.lang))??e.find(e=>/en-US/i.test(e.lang)&&/samantha|ava|allison/i.test(e.name))??e.find(e=>/^en/i.test(e.lang))??e[0]??null:null}var V=()=>`speechSynthesis`in window&&typeof SpeechSynthesisUtterance<`u`;function H(){if(V()&&!In){In=!0;try{let e=new SpeechSynthesisUtterance(` `);e.volume=0,e.rate=2,window.speechSynthesis.speak(e),window.speechSynthesis.cancel(),B=Ln(),window.speechSynthesis.addEventListener?.(`voiceschanged`,()=>{B=Ln()})}catch{}}}function U(e){if(V())try{H(),window.speechSynthesis.cancel();let t=new SpeechSynthesisUtterance(e);B??=Ln(),B&&(t.voice=B),t.lang=B?.lang??`en-IN`,t.rate=.98,t.pitch=1.02,t.volume=1,window.speechSynthesis.speak(t)}catch{}}function W(){if(V())try{window.speechSynthesis.cancel()}catch{}}var Rn=document.getElementById(`view`),zn=document.getElementById(`topbar`),Bn=document.getElementById(`toast`);document.getElementById(`overlay-root`);var Vn=0,Hn=null,Un=0,G=null,K=null,Wn=``,Gn=0;function Kn(e=w.groupRun,t=`snapshot`,n=!0){if(!e)return;let r=Yn(e.code);n&&r?.publish(he(e),t)}function qn(e){Yn(e)}var Jn=!1;function Yn(e){let t=Gt();return K&&K.room===e&&Wn===t?K:(K?.close(),Wn=t,Ct(t?`connecting`:`local`,t?`Cloud room`:`This browser`),K=new Jt(e,t,{onRun:e=>{let t=!!w.joiningRoom,n=!!e.brief&&w.roomBriefKey!==lt(e.brief),r=()=>{let n=yt(e);n?(w.screen===`group-live`&&X(),t&&Y(`Room ${n.code} loaded. The list and the split came with it.`,4200)):Y(`That room snapshot did not match this store. Ask the host for a fresh code.`)};n&&!Jn?(Jn=!0,tr(`The room is handing over the list`,r).finally(()=>{Jn=!1})):r()},onStatus:(e,t)=>{Ct(e,t),e===`live`&&w.groupRun&&K?.publish(he(w.groupRun),`snapshot`),w.screen===`group-live`&&X()},onHello:()=>{w.groupRun&&K&&K.publish(he(w.groupRun),`snapshot`)}}))}function q(e=`snapshot`){w.groupRun&&K&&K.publish(he(w.groupRun),e)}function Xn(e){return w.group?.shoppers.find(t=>t.profile.id===e)?.profile.name??`That shopper`}function J(){window.clearInterval(Gn),Gn=0}function Zn(){J(),Gn=window.setInterval(()=>{if(!w.groupRun?.auto||w.screen!==`group-live`||!w.group){J();return}let e=w.group,t=e.shoppers.filter(e=>{let t=w.groupRun?.live[e.profile.id]?.status;return t===`shopping`||t===`checkout`});if(!t.length)J();else{for(let e of t)pt(e.profile.id);q(),X(),w.groupRun&&ce(w.groupRun,e)&&(J(),Y(`Everyone is in. The group run is complete.`))}},1800)}function Qn(){document.querySelectorAll(`.install-btn`).forEach(e=>{e.hidden=!G})}function Y(e,t=3400){Bn&&(Bn.innerHTML=`<span class="toast-mark">${i(`spark`,15)}</span><span>${u(e)}</span>`,Bn.classList.add(`is-on`),window.clearTimeout(Vn),Vn=window.setTimeout(()=>Bn.classList.remove(`is-on`),t))}function X(){zn.innerHTML=rn(w.screen),Qn();let e=Hn!==w.screen;Rn.innerHTML=Fn[w.screen](),document.body.dataset.screen=w.screen,e&&(window.scrollTo({top:0,behavior:`instant`}),Hn=w.screen)}function $n(){let e=k(w.rawList),t=document.getElementById(`list-count`);t&&(t.textContent=e.items.length?String(e.items.length):`—`);let n=document.getElementById(`list-preview`);n&&(n.innerHTML=sn(w.rawList))}var er=e=>new Promise(t=>window.setTimeout(t,e));async function tr(e,t){let n=document.getElementById(`veil`),r=document.getElementById(`veil-note`);if(!n||!r)return t();r.textContent=e,n.hidden=!1,requestAnimationFrame(()=>n.classList.add(`is-on`)),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(()=>e())));let i=performance.now(),a;try{a=t()}finally{let e=Math.max(0,460-(performance.now()-i));e&&await er(e),n.classList.remove(`is-on`),window.setTimeout(()=>{n.hidden=!0},240)}return a}function nr(){if(w.screen!==`plan`)return;let e=[`quickest`,`gentlest`,`bagging`].map(e=>w.plans[e]?.duration??0),t=Math.max(...e,1);document.querySelectorAll(`.profile-tabs [data-profile]`).forEach(e=>{let t=e.dataset.profile,n=w.plans[t],r=e.querySelector(`small`);r&&(r.textContent=n?x(n.duration):`—`)}),document.querySelectorAll(`.compare-row[data-profile]`).forEach(e=>{let n=e.dataset.profile,r=w.plans[n],i=e.querySelector(`.compare-value`);i&&(i.textContent=r?x(r.duration):`—`);let a=e.querySelector(`.compare-bar i`);a&&(a.style.width=r?`${Math.max(8,Math.round(r.duration/t*100))}%`:`0%`)})}function rr(){let e=[`quickest`,`gentlest`,`bagging`].filter(e=>!w.plans[e]);if(!e.length)return;let t=()=>{if(w.screen!==`plan`||!w.items.length||w.startedAt)return;let n=e.shift();if(n){try{w.plans={...w.plans,[n]:ir(n)},nr()}catch{return}e.length&&window.setTimeout(t,90)}};window.setTimeout(t,160)}function ir(e){return r(w.items,e)}function ar(){let e=w.plan;if(!e)return null;if(!w.entryDone&&e.cartStop)return`First, take a ${e.cartStop.id===`baskets`?`basket`:`cart`}. ${e.cartStop.shelf??``}. Then we'll start the run.`;let t=D();if(t){let n=Re(),r=+!!e.cartStop,i=e.legs[r+n]??null,a=i?Ne(i):``,o=f(t.items.filter(e=>!w.doneItems.has(e.key)).length,`item`);return`Stop ${w.doneStops.length+1}. ${t.short}. ${a} ${o} to find.`}if(O()){let e=M();return`That's everything. Head to ${e.name} and check out. The queue is about ${Math.round((e.serviceWait??60)/60)} minutes.`}return null}function Z(){if(!w.voiceOn)return;H();let e=ar();e&&U(e)}var Q=null,or=0,sr=`“Next stop” · “Repeat” · “Skip” · “Where am I?”`;function $(e){document.querySelectorAll(`[data-ptt]`).forEach(t=>{t.classList.toggle(`is-listening`,e===`listening`);let n=t.querySelector(`.ptt-copy strong`),r=t.querySelector(`.ptt-copy small`);n&&(n.textContent=e===`listening`?`Listening…`:`Hold to talk`),r&&(r.textContent=e===`listening`?`Speak now, then let go`:sr),t.setAttribute(`aria-pressed`,String(e===`listening`))})}function cr(){return D()?.items.find(e=>!w.doneItems.has(e.key))??w.items.find(e=>!w.doneItems.has(e.key))??null}function lr(e,t){let n=w.plan;if(!n)Y(`There is no route open yet.`);else switch(e){case`next`:if(!w.entryDone&&n.cartStop){Ke(),X(),Y(`Cart in hand.`),U(`Cart in hand. First stop is up.`);return}if(O()){nt(),W(),X(),U(`That's the shop. Nicely done.`);return}if(D()){let e=D();Xe(),X(),Y(`${e?.short??`Stop`} done. Route re-solved.`),Z()}else Y(`The route is complete. Head to the checkout.`);return;case`repeat`:{let e=ar();e?U(e):Y(`Nothing to read yet. Add a list or start the run.`);return}case`lost`:Nt(),U(`Find the nearest sign or shelf tag on screen, then tap it.`);return;case`skip`:{let e=cr();if(!e){Y(`Nothing left to skip.`);return}jt(e.key),U(`Leave the ${e.def.name} behind? Say yes to confirm.`);return}case`swap`:{let e=cr();if(!e){Y(`Nothing left to substitute.`);return}kt(e.key),U(`Here are substitutes for ${e.def.name}. Tap one, or say no.`);return}case`found`:{let e=cr();if(!e){Y(`Everything on this route is already checked off.`);return}Ze(e.key),X(),Y(`Marked ${e.def.name}.`),U(`${e.def.name} marked as found.`);return}case`pause`:w.screen=`plan`,W(),X(),Y(`Run paused. Everything is where you left it.`);return;case`checkout`:if(O()){let e=M();U(`Head to ${e.name}. The queue is about ${Math.round((e.serviceWait??60)/60)} minutes.`)}else{let e=w.items.filter(e=>!w.doneItems.has(e.key)).length;U(`${e} ${e===1?`item`:`items`} left before checkout.`)}return;case`bag`:{let e=w.initialPlan?.bagPlan??n.bagPlan;U(`${e.summary}. ${e.tips[0]??``}`);return}case`start`:if(!w.plan){Y(`Add a list first.`);return}Ge(),X(),Z();return;case`mute`:rt(!1),W(),X(),Y(`Voice guidance off. Push to talk still listens when held.`);return;case`unmute`:rt(!0),H(),X(),U(`Voice on.`);return;case`help`:U($t),Y($t,5200);return;case`yes`:{let e=document.querySelector(`dialog.gr-dialog[open]`);if(!e){Y(`Nothing to confirm.`);return}let t=e.querySelector(`[data-action="skip-item"], [data-action="voice-enable"], [data-action="confirm-group"], [data-action="open-group"]`);t?t.click():Y(`Tap the option you want. A substitute needs one tap.`);return}case`no`:document.querySelector(`dialog.gr-dialog[open]`)?N():Y(`Nothing open to cancel.`);return;default:Y(`I didn't catch that. ${$t}`,5200);return}}function ur(){w.screen===`shop`?w.pttOn?Xt()?Q||(H(),or=performance.now(),Q=Zt({onStart:()=>$(`listening`),onInterim:e=>{let t=document.querySelector(`[data-ptt] .ptt-copy small`);t&&(t.textContent=`“${e}”`)},onResult:e=>{Q=null,$(`idle`),Y(`Heard “${e}”`),lr(Qt(e),e)},onError:e=>{Q=null,$(`idle`),e===`not-allowed`||e===`service-not-allowed`?Y(`Microphone permission was declined. Allow it in the browser, or use the buttons.`):e===`no-speech`?Y(`I did not hear anything. Hold the mic and speak.`):e!==`aborted`&&Y(`Voice input needs a moment. Try again, or use the buttons.`)},onEnd:()=>{Q=null,$(`idle`)}}),Q||Y(`The microphone could not start. Use the buttons instead.`)):Y(`Push to talk is not available in this browser. Use the buttons instead.`):Y(`Push to talk is off. Turn it on in the hands-free card.`):Y(`Open a run first, then hold to talk.`)}function dr(){if(!Q)return;let e=Math.max(0,420-(performance.now()-or)),t=Q;e?window.setTimeout(()=>t.stop(),e):t.stop()}function fr(){let e=Gt();P(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Group sync</p>
      <h2>One room.<br><em>Every phone.</em></h2>
      <p class="dialog-lede">GroceryRun ships with a tiny Cloudflare Worker for live group rooms. Deploy it on the free plan, paste the workers.dev URL here, and each phone keeps its own route while the room stays in step.</p>
    </div>
    <label class="field"><span>Room server URL</span><input id="sync-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://groceryrun-sync.you.workers.dev" value="${u(e)}" /></label>
    <div class="sync-steps">
      <span>${i(`cloud`,15)} <code>cd services/sync && npx wrangler deploy</code></span>
      <span>${i(`lock`,15)} The room shares the list, names and stop progress — never prices, receipts or audio.</span>
      <span>${i(`users`,15)} Without a server, open a second tab to try the same room.</span>
      <span>${i(`list`,15)} Joining by code brings the host's list and split; nothing to retype.</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep local</button>
      ${e?`<button class="btn ghost" data-action="clear-sync">Disconnect</button>`:``}
      <button class="btn primary" data-action="save-sync">${i(`cloud`,15)} Connect</button>
    </div>
  `)}function pr(){return w.plan?!0:(Y(`Add a list first — then we can plan the run.`),!1)}async function mr(){let e=w.rawList.trim();if(!e){Y(`Write a few items first.`),document.getElementById(`list-input`)?.focus();return}let t=k(e);if(!t.items.length){Y(`We could not place any of those lines yet. Pick a suggestion or add a simpler line.`);return}let n=w.profile;await tr(`Placing ${f(t.items.length,`item`)} across the store`,()=>{He(e,n)}),w.unresolved.length&&Y(`${f(w.unresolved.length,`line`)} left off — add a match from the list screen.`,4200),X(),rr()}async function hr(e){e!==w.profile&&(!w.startedAt&&w.plans[e]?(w.profile=e,w.plan=w.plans[e],X()):pr()&&(await tr(`Weighing the ${_[e].label.toLowerCase()} profile`,()=>We(e)),X(),nr()))}async function gr(){w.items.length?(await tr(`Balancing three shoppers`,()=>ot()),X()):Y(`A list first — then we can split it.`)}function _r(e,t){let n=t.dataset.key??``,r=t.dataset.profile;switch(e){case`home`:w.screen=`home`,W(),X(),$n();return;case`nav-plan`:if(!w.plan){Y(`No route yet.`);return}w.screen=`plan`,W(),X();return;case`plan`:if(!w.plan)return;w.screen=`plan`,X();return;case`sample`:{let e=Pe[Number(t.dataset.sample??-1)];if(!e)return;w.rawList=e.list,T(),X();return}case`resolve`:{let e=t.dataset.raw??``,n=t.dataset.item??``;if(!e||!n)return;w.overrides[e]=n,w.ignored=w.ignored.filter(t=>t!==e),Ve(),$n();return}case`ignore-unresolved`:{let e=t.dataset.raw??``;e&&!w.ignored.includes(e)&&w.ignored.push(e),$n();return}case`start-shop`:case`resume-shop`:case`resume-or-start`:if(!pr())return;Ge(),X(),Z();return;case`pause-run`:w.screen=`plan`,W(),X(),Y(`Run paused. Everything is where you left it.`);return;case`profile`:r&&hr(r);return;case`join-room-dialog`:P(`
        <div class="dialog-head">
          <p class="kicker"><span class="rule"></span> Join the group</p>
          <h2>Someone else<br><em>started the run.</em></h2>
          <p class="dialog-lede">Enter the room code. The room brings its list, the shopper split and the live routes — nothing to retype. No account, no phone number.</p>
        </div>
        <label class="field"><span>Room code</span><input id="room-code" type="text" inputmode="latin" autocomplete="off" spellcheck="false" maxlength="8" placeholder="7K2M" style="text-transform:uppercase;letter-spacing:.18em;font-size:18px" /></label>
        <div class="sync-steps">
          ${i(`list`,15)} <span>The host's list replaces the one on this phone.</span>
          ${i(`lock`,15)} <span>The room shares the list, names and stop progress — not prices, receipts or audio.</span>
        </div>
        <div class="dialog-actions">
          <button class="btn ghost" data-close>Not now</button>
          <button class="btn primary" data-action="join-room">${i(`users`,15)} Join room</button>
        </div>
      `);return;case`join-room`:{let e=(document.getElementById(`room-code`)?.value??``).trim().toUpperCase();if(!/^[A-Z0-9]{3,8}$/.test(e)){Y(`That room code looks short. It is four letters or digits.`);return}ut(e),N(),qn(e),X(),Y(`Joining room ${e}. Asking the host for the list and the routes…`,4200),window.setTimeout(()=>{w.joiningRoom===e&&Y(`Room ${e} is quiet. Keep the host tab open, or check the room server.`,5e3)},9e3);return}case`handoff-prompt`:{let e=t.dataset.shopper??``;e&&Ft(e);return}case`claim-prompt`:{let e=t.dataset.shopper??``;e&&It(e);return}case`claim-item`:{let e=bt(t.dataset.from??``,t.dataset.to??``,t.dataset.key??``);if(!e){Y(`That line already moved. Check the room and try again.`);return}N(),q(),X(),Y(`${e.item.def.name} claimed by ${e.to.name}.${e.emptied?` ${e.from.name}'s stop is cleared.`:``} Both routes re-solved.`,4200);return}case`rebalance-prompt`:Lt();return;case`rebalance-run`:{let e=xt();if(!e){N(),Y(`There is nothing left to re-split. Everyone is at the till or finished.`);return}N(),q(),X(),Y(`${f(e.rebalance.stops,`stop`)} re-split${e.moved?`, ${e.moved} moved across shoppers`:``}. Longest finish ${e.longest<90?`${Math.round(e.longest)} sec`:`${Math.round(e.longest/60)} min`}.`,4800);return}case`delay-prompt`:Rt();return;case`set-delay`:{let e=t.dataset.shopper??``,n=ht(e,Number(t.dataset.seconds??0));if(!n){Y(`That shopper is no longer on the floor.`);return}let r=n.live[e];q(),X(),Rt(),Y(r?.delay?`${Xn(e)} is marked ${Math.round((r.delay??0)/60)} min late. Re-split the rest to rebalance.`:`${Xn(e)} is back on time.`);return}case`leave-prompt`:{let e=t.dataset.shopper??``;e&&zt(e);return}case`leave-run`:{let e=St(t.dataset.shopper??``);if(!e){N(),Y(`That shopper cannot leave now. Check the room.`);return}N(),q(),X(),Y(`${e.left.name} left the run. ${f(e.moved,`stop`)} moved to the floor; both routes rebuilt.`,4600);return}case`handoff-stop`:{let e=vt(t.dataset.from??``,t.dataset.to??``);if(!e){Y(`That stop has already moved. Check the room and try again.`);return}N(),q(),X(),Y(`${e.stop.short} handed to ${e.to.name}. Both routes re-solved.`,4200);return}case`cancel-join`:K?.close(),K=null,Wn=``,dt(),Ct(`local`,`This browser`),X(),Y(`Left the room. The host keeps their run.`);return;case`start-group-run`:{let e=st();if(!e){Y(`Add a list first.`);return}Kn(e,`start`),X(),Y(`Room ${e.code} is open. Everyone meets at ${w.group?.lane??`the checkout`}.`);return}case`resume-group-run`:if(!w.groupRun)return;gt(),Kn(w.groupRun,`snapshot`),X(),w.groupRun.auto&&Zn(),Y(`Room ${w.groupRun.code} is back. Everyone keeps their place.`);return;case`group-advance`:{let e=t.dataset.shopper??``;if(!e||!w.groupRun)return;let n=pt(e);if(!n)return;q(),X(),w.group&&ce(n,w.group)&&(J(),Y(`Everyone is in. Nicely run.`));return}case`toggle-group-auto`:{if(!w.groupRun)return;let e=!w.groupRun.auto;mt(e),q(),X(),e?(Zn(),Y(`Auto demo on. The group will move every couple of seconds.`)):(J(),Y(`Auto demo paused. Step anyone on with their next-stop button.`));return}case`finish-group-run`:if(!w.groupRun)return;J(),_t(),q(),X(),Y(`Group run closed. The plan is still here.`);return;case`copy-code`:{let e=w.groupRun?.code??``;if(!e)return;navigator.clipboard?.writeText(e).then(()=>Y(`Room ${e} copied. Share it with the group.`),()=>Y(`Room code: ${e}`));return}case`connect-sync`:fr();return;case`save-sync`:{let e=qt(document.getElementById(`sync-url`)?.value??``);Kt(e),N(),w.groupRun&&Kn(w.groupRun,`snapshot`),X(),Y(e?`Cloud room connected. The code now works across phones.`:`Local mode. Two tabs on this device still sync.`);return}case`clear-sync`:Kt(``),N(),w.groupRun&&Kn(w.groupRun,`snapshot`),X(),Y(`Back to the same-browser room.`);return;case`open-group`:gr();return;case`confirm-group`:N(),gr();return;case`toggle-cart`:{let e=t.dataset.shopper??``;if(!e)return;wt(e),X();return}case`cycle-pace`:{let e=t.dataset.shopper??``;if(!e)return;Tt(e),X();return}case`install`:{if(!G){Y(`On iPhone: Share → Add to Home Screen. On desktop: use the install icon in the address bar.`);return}let e=G;G=null,Qn(),e.prompt(),e.userChoice?.then(e=>{e.outcome===`accepted`&&Y(`GroceryRun is on your home screen.`)});return}case`open-twin`:if(w.screen===`group`&&w.group?.shoppers.length){Bt(w.group.shoppers[0].plan,`${w.group.shoppers[0].profile.name}'s route`);return}Bt(w.plan,w.startedAt?`The rest of your route`:`The route, in three dimensions`);return;case`open-studio`:window.location.href=`./studio.html`;return;case`open-twin-plan`:{let e=t.dataset.shopper??``,n=w.group?.shoppers.find(t=>t.profile.id===e);n?Bt(n.plan,`${n.profile.name}'s route`):Bt(w.plan,`The route in three dimensions`);return}case`take-cart`:Ke(),X(),Y(`Cart in hand. First stop is up.`),Z();return;case`toggle-item`:if(!n)return;Ze(n),X();return;case`done-stop`:Xe(),X(),O()&&Y(`That is the whole list — head to the checkout.`),Z();return;case`finish-run`:nt(),W(),X(),w.voiceOn&&U(`That's the shop. Nicely done.`);return;case`lost`:Nt();return;case`reanchor`:{let e=t.dataset.stop??``;if(!e)return;tt(e);let n=d().stopById.get(e)?.short??`there`;N(),X(),Y(`Re-anchored at ${n}. Route updated.`),Z();return}case`swap-prompt`:n&&kt(n);return;case`choose-swap`:{let e=t.dataset.item??``,r=h.find(t=>t.id===e);if(!r)return;$e(n,r),N(),X(),Y(`Swapped for ${r.name}. Route updated.`),Z();return}case`move-prompt`:n&&At(n);return;case`choose-move`:{let e=t.dataset.stop??``;if(!e)return;let r=et(n,e);if(!r)return;let i=d().stopById.get(e)?.short??`its new shelf`;N(),X(),Y(`${r.def.name} pinned to ${i}. Route updated.`),Z();return}case`skip-prompt`:n&&jt(n);return;case`skip-item`:{let e=Qe(n,t.dataset.reason===`unavailable`?`unavailable`:`skipped`);if(!e)return;N(),X(),Y(`${e.def.name} skipped. Route re-solved.`),Z();return}case`voice`:if(!V()){Y(`No voice is available in this browser. The text instructions still work.`);return}w.voiceOn?(rt(!1),W(),X(),Y(`Voice guidance off.`)):Pt();return;case`toggle-ptt`:{let e=!w.pttOn;it(e),e||(Q?.abort(),Q=null),X(),Y(e?`Push to talk on. Hold the mic in the aisles.`:`Push to talk off.`);return}case`voice-enable`:H(),rt(!0),N(),X(),Z(),Y(`Voice guidance on. Tap the mic to turn it off.`);return;case`speak-stop`:{if(!V()){Y(`No voice is available in this browser.`);return}H();let e=ar();e&&U(e);return}case`start-over`:He(w.rawList,w.profile),X(),Y(`A fresh route is ready.`);return;case`open-group-intro`:P(`<div class="dialog-head"><p class="kicker"><span class="rule"></span> Split the run</p><h2>Three shoppers.<br><em>One finish line.</em></h2><p class="dialog-lede">The list is divided by weight, pace and favourites. Everyone gets a fair share.</p></div><div class="dialog-actions"><button class="btn ghost" data-close>Keep it solo</button><button class="btn primary" data-action="open-group">Plan the group run ${i(`arrow`,15)}</button></div>`);return;default:return}}document.addEventListener(`click`,e=>{if(e.target.closest(`[data-close]`)){e.preventDefault(),N();return}let t=e.target.closest(`[data-action]`);t&&(e.preventDefault(),_r(t.dataset.action??``,t))}),document.addEventListener(`submit`,e=>{e.target.dataset.form===`list`&&(e.preventDefault(),mr())}),document.addEventListener(`input`,e=>{let t=e.target;if(t.id!==`list-input`)return;w.rawList=t.value,T();let n=k(w.rawList),r=document.getElementById(`list-count`);r&&(r.textContent=n.items.length?String(n.items.length):`—`),window.clearTimeout(Un),Un=window.setTimeout(()=>{let e=document.getElementById(`list-preview`);e&&(e.innerHTML=sn(w.rawList))},130)}),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`[data-map-level]`);if(t){let e=t.closest(`.map-canvas`),n=t.dataset.mapLevel,r=e?.querySelector(`.map-svg`);if(!e||!r||n===void 0)return;r.dataset.level=n;let i=e.getAttribute(`data-ground-view`),a=e.getAttribute(`data-mezz-view`),o=n===`1`?a:i;o&&r.setAttribute(`viewBox`,o);for(let t of e.querySelectorAll(`[data-map-level]`)){let e=t.dataset.mapLevel===n;t.classList.toggle(`is-active`,e),t.setAttribute(`aria-pressed`,String(e))}return}let n=e.target.closest?.(`[data-map-stop]`);if(!n)return;let r=n.dataset.mapStop;if(!r)return;let i=document.getElementById(`stop-${r}`);i?(i.scrollIntoView({behavior:`smooth`,block:`center`}),i.classList.add(`is-flash`),window.setTimeout(()=>i.classList.remove(`is-flash`),1500)):Y(`That stop is not in the current phase. Follow the next instruction on the left.`)}),document.addEventListener(`pointerdown`,e=>{e.target.closest?.(`[data-ptt]`)&&(e.preventDefault(),ur())}),document.addEventListener(`pointerup`,()=>dr()),document.addEventListener(`pointercancel`,()=>dr()),window.addEventListener(`blur`,()=>{Q?.abort(),Q=null,$(`idle`)}),document.addEventListener(`keyup`,e=>{(e.key===` `||e.key===`Enter`)&&document.activeElement?.matches?.(`[data-ptt]`)&&dr()}),document.addEventListener(`keydown`,e=>{(e.key===` `||e.key===`Enter`)&&document.activeElement?.matches?.(`[data-ptt]`)?(e.preventDefault(),e.repeat||ur()):((e.key===`Enter`||e.key===` `)&&document.activeElement?.matches?.(`.map-stop`)&&(e.preventDefault(),document.activeElement.dispatchEvent(new MouseEvent(`click`,{bubbles:!0}))),e.key===`Escape`&&(N(),I()))});function vr(){let e=document.createElement(`div`);e.id=`veil`,e.className=`veil`,e.hidden=!0,e.innerHTML=`
    <div class="veil-card">
      <span class="veil-mark">${i(`route`,26)}</span>
      <p class="kicker">Walking ${u(d().bundle.name)}</p>
      <h2>Finding the calmest<br>way round.</h2>
      <div class="veil-route" aria-hidden="true">
        <svg viewBox="0 0 260 74">
          <path d="M6 62h60a14 14 0 0 0 14-14V26a12 12 0 0 1 12-12h52a12 12 0 0 0 12-12" fill="none" stroke="#d9a441" stroke-width="1.4" stroke-dasharray="4 5"/>
          <path d="M156 2h36a12 12 0 0 1 12 12v24a14 14 0 0 0 14 14h36" fill="none" stroke="#c0603c" stroke-width="1.4" stroke-dasharray="4 5"/>
          <circle cx="6" cy="62" r="4" fill="#10382c"/>
          <circle cx="254" cy="52" r="4" fill="#10382c"/>
        </svg>
      </div>
      <p class="veil-note" id="veil-note">Weighing distance, turns and the cold chain…</p>
      <div class="veil-dots"><i></i><i></i><i></i></div>
    </div>`,document.body.appendChild(e)}function yr(){`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`/GroceryRun/sw.js`,{scope:`/GroceryRun/`}).catch(()=>{})}),window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),G=e,Qn()}),window.addEventListener(`appinstalled`,()=>{G=null,Qn(),Y(`Installed. The list travels with you.`)}),window.addEventListener(`offline`,()=>Y(`Offline. The last route and list still work.`)),window.addEventListener(`online`,()=>Y(`Back online. The aisles are up to date.`))}window.setInterval(()=>{if(!w.groupRun)return;let e=document.querySelector(`[data-group-clock]`);if(!e)return;let t=((w.groupRun.endedAt??Date.now())-w.groupRun.startedAt)/1e3;e.textContent=x(t)},1e3),window.addEventListener(`beforeunload`,()=>K?.close());function br(){yr(),Te(),w.rawList||=``,vr(),at();let e=new URLSearchParams(location.search).get(`room`);if(e)try{ut(e),qn(e),history.replaceState(null,``,location.pathname)}catch{}zn.innerHTML=rn(w.screen),X(),window.setTimeout(()=>{w.screen===`home`&&document.body.classList.add(`is-ready`)},40)}br(),window.__GR={state:w,plan:()=>w.plan,group:()=>w.group,replan:()=>j()};
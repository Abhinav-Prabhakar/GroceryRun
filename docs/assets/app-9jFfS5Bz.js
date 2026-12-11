import{C as e,D as t,E as n,I as r,M as i,N as a,S as o,T as s,_ as c,b as l,d as u,f as d,g as f,h as p,j as m,l as h,lt as g,m as _,p as v,r as ee,u as y,v as te,w as ne,x as b,y as re,z as x}from"./store-library-CZdDIn5a.js";import{C as ie,D as ae,E as oe,S as se,T as ce,_ as le,a as ue,b as de,c as fe,d as pe,f as me,g as he,h as ge,i as _e,l as ve,m as ye,o as be,p as xe,s as Se,u as Ce,v as we,w as Te,x as Ee,y as De}from"./map-CcUeyibL.js";var Oe=[`north`,`north-east`,`east`,`south-east`,`south`,`south-west`,`west`,`north-west`],ke=e=>`${Math.max(2,Math.round(e/2)*2)} m`;function Ae(e){let t=[];for(let n=1;n<e.length;n++){let r=e[n-1],a=e[n];if(i(r.level)!==i(a.level))continue;let o=a.x-r.x,s=a.z-r.z,c=Math.hypot(o,s);if(c<.01)continue;let l=Math.round(Math.atan2(o,-s)/(Math.PI/4))%8;l<0&&(l+=8);let u=t[t.length-1];u&&u.bucket===l?u.distance+=c:t.push({bucket:l,distance:c})}let n=[];for(let e of t){let t=n[n.length-1];t&&e.distance<1.4?t.distance+=e.distance:n.push({...e})}let r=[];for(let e of n){let t=r[r.length-1];t&&t.bucket===e.bucket?t.distance+=e.distance:r.push({...e})}return r.filter(e=>e.distance>=.9)}function je(e){if(e===0)return`keep going`;let t=e>0?`right`:`left`,n=Math.abs(e);return n>=6?`double back to the ${t}`:n>=3?`make a sharp ${t}`:n===2?`turn ${t}`:`bear ${t}`}function Me(e){let t=Ae(e);if(!t.length)return null;let n=t[0],r=`Head ${Oe[n.bucket]} for ${ke(n.distance)}`,i=n.bucket,a=0;for(let e=1;e<t.length&&a<2;e++){let n=t[e];if(n.distance<2.2)continue;let o=n.bucket-i;for(;o>4;)o-=8;for(;o<-4;)o+=8;r+=o===0?` and keep on for ${ke(n.distance)}`:`, then ${je(o)} and walk ${ke(n.distance)}`,i=n.bucket,a++}return`${r}.`}function Ne(e){let t=[],n=[],r=e[0]?i(e[0].level):0;for(let a of e){i(a.level)!==r&&(n.length&&t.push(n),n=[],r=i(a.level));let e=n[n.length-1];(!e||Math.hypot(e.x-a.x,e.z-a.z)>.02)&&n.push(a)}return n.length&&t.push(n),t}function Pe(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].z-e[n-1].z);return t}function Fe(e){if(!e.transfer)return Pe(e.path)<4?`It is only a few steps away.`:Me(e.path)??`It is only a few steps away.`;let t=Ne(e.path),n=[],r=null,a=null;for(let n of t){let t=i(n[0]?.level),o=Pe(n)>=1.4?Me(n):null;o&&(t===i(e.transfer.fromLevel)&&!r?r=o:t===i(e.transfer.toLevel)&&!a&&(a=o))}r&&n.push(r);let o=e.transfer.toLevel>e.transfer.fromLevel,s=e.transfer.kind===`lift`?`Take the lift`:`Take the stairs`,c=o?`up`:`down`,l=Math.round(e.transfer.seconds);return n.push(`${s} ${c} to the ${m(e.transfer.toLevel)} — about ${l} seconds.`),a&&n.push(a),n.join(` `)}var Ie=[{name:`The weekly shop`,note:`23 lines · fresh to frozen`,list:`milk, eggs, sourdough, 2 onions, garlic, 4 bananas,
avocados, cherry tomatoes, chicken breast, salmon,
frozen peas, ice cream, coffee, olive oil, pasta,
tomato sauce, cheddar, yoghurt, butter, dark chocolate,
sparkling water, laundry detergent, toilet paper`},{name:`Weeknight pasta`,note:`8 lines · one pot`,list:`spaghetti, tomato sauce, parmesan, garlic, basil, olive oil, salad, sparkling water`},{name:`Breakfast restock`,note:`7 lines · slow morning`,list:`sourdough, butter, eggs, milk, coffee, bananas, yoghurt`},{name:`A small top-up`,note:`5 lines · in and out`,list:`milk, bananas, toilet paper, dark chocolate, frozen peas`}],Le=`groceryrun:v1`,Re=ze(),S={screen:`home`,rawList:Re.rawList??``,overrides:{},ignored:[],items:[],unresolved:[],profile:Re.profile??`quickest`,plans:{},plan:null,initialItems:[],initialPlan:null,startedAt:null,entryDone:!1,current:null,doneItems:new Set,doneStops:[],skipped:[],trail:[],anchor:null,voiceOn:Re.voiceOn??!0,pttOn:Re.pttOn??!0,shoppers:[],group:null,groupRun:null,joiningRoom:null,roomBriefKey:null,syncStatus:`local`,syncDetail:`This browser`,notice:null};function ze(){try{let e=localStorage.getItem(Le);return e?JSON.parse(e):{}}catch{return{}}}function C(){try{localStorage.setItem(Le,JSON.stringify({rawList:S.rawList,profile:S.profile,voiceOn:S.voiceOn,pttOn:S.pttOn}))}catch{}}var w=()=>S.items.filter(e=>!S.doneItems.has(e.key)),T=()=>!S.plan||!S.current?null:S.plan.stops.find(e=>e.id===S.current)??null,Be=()=>!S.plan||!S.current?-1:S.plan.stops.findIndex(e=>e.id===S.current),Ve=()=>S.initialPlan?.stops.length??S.plan?.stops.length??0,He=()=>{if(!S.items.length)return 0;let e=S.doneItems.size;return Math.max(0,Math.min(1,e/S.items.length))},E=()=>w().length===0;function Ue(e){return t(e,S.overrides)}function We(){let e=t(S.rawList,S.overrides);return S.items=e.items,S.unresolved=e.unresolved,S.ignored=S.ignored.filter(t=>e.unresolved.some(e=>e.raw===t)),e}function Ge(e,t=S.profile){S.rawList=e,S.profile=t;let n=We();if(!n.items.length)return null;let r=s(n.items,t);return Ke(),S.plan=r,S.initialPlan=r,S.initialItems=n.items.map(e=>({...e})),S.plans={[t]:r},S.screen=`plan`,C(),r}function Ke(){S.startedAt=null,S.entryDone=!1,S.current=null,S.doneItems=new Set,S.doneStops=[],S.skipped=[],S.trail=[],S.anchor=null,S.notice=null}function qe(e){S.profile=e;let t=S.plans[e];if(t&&!S.startedAt)return S.plan=t,t;if(!S.items.length)return null;if(S.startedAt){let t=D();return S.plans={...S.plans,[e]:t},C(),t}let n=s(S.items,e);return S.plan=n,S.plans={...S.plans,[e]:n},C(),n}function Je(){if(S.plan&&S.items.length){if(!S.startedAt){S.initialPlan=S.initialPlan??S.plan,S.initialItems=S.initialItems.length?S.initialItems:S.items.map(e=>({...e})),S.startedAt=Date.now(),S.entryDone=!S.plan.cartStop;let e=S.plan.cartStop??S.plan.start;S.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:i(e.level)},S.current=S.plan.stops[0]?.id??null,S.trail=[]}S.screen=`shop`,C()}}function Ye(){if(!S.plan)return;let e=S.plan.cartStop;S.entryDone=!0,e&&(S.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:i(e.level)}),S.current||=S.plan.stops[0]?.id??null}function Xe(){let e=T();e&&S.anchor&&S.anchor.id!==e.id&&(Ze(r(S.anchor.point,S.anchor.level,{x:e.x,z:e.z},i(e.level)).path),S.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:i(e.level)})}function Ze(e){for(let t of e){let e=S.trail[S.trail.length-1];(!e||e.level!==t.level||Math.hypot(e.x-t.x,e.z-t.z)>.05)&&S.trail.push(t)}}function Qe(){if(S.anchor)return S.anchor;let e=S.plan?.start??{id:`entrance`,x:0,z:12.85,short:`Entrance`,level:0};return{id:e.id,label:`The doors`,point:{x:e.x,z:e.z},level:i(e.level)}}function D(){if(!S.plan)return null;let e=w();if(!e.length)return S.current=null,null;let t=Qe(),n=S.initialPlan?.bagPlan,r=n?n.cart?`cart`:`basket`:void 0,i=s(e,S.profile,{start:{point:t.point,id:t.id,label:t.label,level:t.level},previous:S.plan,container:r});return S.plan=i,S.current=i.stops[0]?.id??null,i}function $e(){if(S.plan?.cartStop&&!S.entryDone){Ye();return}let e=T();if(e){Xe();for(let t of e.items)S.doneItems.add(t.key);S.doneStops.includes(e.id)||S.doneStops.push(e.id),S.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:i(e.level)},D(),S.current&&=S.plan?.stops[0]?.id??null}}function et(e){S.doneItems.has(e)?S.doneItems.delete(e):S.doneItems.add(e)}function tt(e,t=`skipped`){let n=S.items.find(t=>t.key===e);return n?(Xe(),S.doneItems.add(e),S.skipped.push({item:n,reason:t}),D(),n):null}function nt(e,t){let n=S.items.findIndex(t=>t.key===e);if(n<0)return null;Xe();let r=S.items[n];return S.skipped.push({item:r,reason:`swapped`}),S.items=S.items.map(n=>n.key===e?{...n,def:t,raw:t.name}:n),D(),S.items[n]}function rt(e,t){let n=S.items.findIndex(t=>t.key===e);return n<0||!x().stopById.get(t)?null:(Xe(),S.items=S.items.map(n=>n.key===e?{...n,def:{...n.def,stopId:t,category:n.def.category}}:n),D(),S.items[n])}function it(e){let t=x().stopById.get(e);t&&(S.anchor={id:t.id,label:t.short,point:{x:t.x,z:t.z},level:i(t.level)},S.entryDone=!0,D())}function at(){(S.current||E())&&(S.current=null,S.screen=`recap`)}function ot(e){S.voiceOn=e,C()}function st(e){S.pttOn=e,C()}function ct(){return S.shoppers.length||(S.shoppers=ae()),S.shoppers}function lt(){ct();let e=S.startedAt&&w().length?w():S.items;return S.group=oe(e,S.shoppers),S.group}function ut(){let e=S.startedAt&&w().length?w():S.items;return e.length?(ct(),S.group=oe(e,S.shoppers),S.screen=`group`,S.group):null}function dt(){if(S.group||lt(),!S.group)return null;let e=ft();return S.roomBriefKey=pt(e),S.groupRun=ve(S.group,Date.now(),e,de(S.group)),S.joiningRoom=null,S.screen=`group-live`,S.groupRun}function ft(){return ct(),{version:1,rawList:S.rawList,overrides:{...S.overrides},ignored:[...S.ignored],shoppers:S.shoppers.map(e=>({...e,favourites:[...e.favourites]}))}}function pt(e){return JSON.stringify([e.rawList,e.overrides,e.ignored,e.shoppers])}function mt(e){let t=e.trim().toUpperCase().slice(0,8);return S.joiningRoom=t,S.groupRun=null,S.group=null,S.roomBriefKey=null,S.screen=`group-live`,t}function ht(){S.joiningRoom=null,S.groupRun=null,S.screen=S.group?`group`:`home`}function gt(e){S.rawList=e.rawList,S.overrides={...e.overrides},S.ignored=[...e.ignored],S.shoppers=e.shoppers.map(e=>({...e,favourites:[...e.favourites]})),S.roomBriefKey=pt(e);let t=We();if(!t.items.length)return null;let n=s(t.items,S.profile);return Ke(),S.items=t.items,S.plan=n,S.initialPlan=n,S.initialItems=t.items.map(e=>({...e})),S.plans={[S.profile]:n},S.group=oe(t.items,S.shoppers),C(),S.group}function _t(e){return!S.group||!S.groupRun?null:(S.groupRun=Se(S.groupRun,S.group,e),S.groupRun)}function vt(e){return S.groupRun?(S.groupRun={...S.groupRun,auto:e,endedAt:e?null:S.groupRun.endedAt},S.groupRun):null}function yt(e,t){if(!S.groupRun)return null;let n=S.groupRun.live[e];return!n||n.status!==`shopping`?null:(S.groupRun={...S.groupRun,live:{...S.groupRun.live,[e]:{...n,delay:Math.max(0,Math.round(t)),updatedAt:Date.now()}}},S.groupRun)}function bt(){if(!S.groupRun)return null;if(S.groupRun.routes){let e=S.group??lt();e&&(S.group=Te(e,S.groupRun.routes,{speedFor:ce}))}return S.screen=`group-live`,S.groupRun}function xt(e=Date.now()){return S.groupRun?(S.groupRun={...S.groupRun,endedAt:e,auto:!1},S.groupRun):null}function St(e,t){if(!S.group||!S.groupRun)return null;let n=pe(S.group,S.groupRun,e,t);if(!n)return null;S.group=n.group,S.groupRun=we(S.groupRun,n.routes,n.stop.id,e,t);let r=S.group.shoppers.find(t=>t.profile.id===e),i=S.groupRun.live[e];return r&&i&&!r.plan.stops.length&&i.status===`shopping`&&(S.groupRun={...S.groupRun,live:{...S.groupRun.live,[e]:{...i,index:0,status:`checkout`,updatedAt:Date.now()}}}),n}function Ct(e){if(e.brief){let t=pt(e.brief);if(S.roomBriefKey!==t&&!gt(e.brief))return null}else if(!S.group)return null;if(!S.group)return null;let t=new Set(S.group.shoppers.map(e=>e.profile.id));if(!Object.keys(e.live).every(e=>t.has(e)))return null;let n=S.groupRun,r=n&&n.code===e.code?ye(n,e):e,i=JSON.stringify(n?.claims??[]),a=JSON.stringify(r.claims??[]),o=!n||(r.seq??0)>(n.seq??0);if(r.routes){if(i!==a){let e=S.items.length?oe(S.items,S.shoppers):S.group;S.group=ie(e,r.routes,r.claims??[],{speedFor:ce}).group}else o&&(S.group=Te(S.group,r.routes,{speedFor:ce}))}return S.groupRun=r,S.joiningRoom=null,S.screen=`group-live`,r}function wt(e,t,n){if(!S.group||!S.groupRun)return null;let r=fe(S.group,S.groupRun,e,t,n);return r?(S.group=r.group,S.groupRun=le(S.groupRun,r.routes,r.claim),r):null}function Tt(e=Date.now()){if(!S.group||!S.groupRun)return null;let t=he(S.group,S.groupRun,e);return t?(S.group=t.group,S.groupRun={...S.groupRun,routes:t.routes,live:t.live,seq:t.rebalance.seq,rebalances:[...S.groupRun.rebalances??[],t.rebalance]},t):null}function Et(e,t=Date.now()){if(!S.group||!S.groupRun)return null;let n=xe(S.group,S.groupRun,e,t);return n?(S.group=n.group,S.groupRun={...S.groupRun,routes:n.routes,live:n.live,seq:(S.groupRun.seq??0)+1},n):null}function Dt(e,t){S.syncStatus=e,S.syncDetail=t}function Ot(e){return S.shoppers=S.shoppers.map(t=>t.id===e?{...t,hasCart:!t.hasCart}:t),lt()}function kt(e){let t=[`gentle`,`steady`,`brisk`];return S.shoppers=S.shoppers.map(n=>{if(n.id!==e)return n;let r=t.indexOf(n.pace);return{...n,pace:t[(r+1)%t.length]}}),lt()}var O=()=>S.plan?.checkout??S.initialPlan?.checkout??x().checkouts[0],At=()=>document.getElementById(`overlay-root`);function k(){document.querySelectorAll(`dialog.gr-dialog`).forEach(e=>{e.open&&e.close(),e.remove()})}function A(e,t={}){k();let n=document.createElement(`dialog`);return n.className=`gr-dialog ${t.wide?`is-wide`:``}`,n.innerHTML=`<button class="dialog-x" data-close aria-label="Close dialog">${v(`close`,18)}</button>${e}`,At().appendChild(n),n.showModal(),requestAnimationFrame(()=>n.classList.add(`is-open`)),n.addEventListener(`click`,e=>{e.target===n&&n.close()}),n.addEventListener(`close`,()=>n.remove()),n}var jt=e=>_({def:e});function Mt(e,t,n){let r=x().stopById.get(e.stopId),i=jt(e).map(e=>`<span class="tag tag-${e.kind}">${d(e.label)}</span>`).join(``);return`<button class="swap-option" data-action="${t}" data-key="${d(n)}" data-item="${d(e.id)}">
    <span class="swap-option-name">${d(e.name)}</span>
    <span class="swap-option-meta">${d(r?.short??e.category)} · ${e.weight.toFixed(2)} kg</span>
    <span class="swap-option-tags">${i}</span>
  </button>`}function Nt(e){let t=S.items.find(t=>t.key===e);if(!t)return;let n=new Set(S.items.map(e=>e.def.id)),r=g.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.category===t.def.category),i=g.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.stopId===t.def.stopId),a=g.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.temp===t.def.temp&&e.temp!==`ambient`),o=[];for(let e of[...r,...i,...a])o.some(t=>t.id===e.id)||o.push(e);let s=o.slice(0,5);A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Swap it</p>
      <h2>Something else for <br><em>${d(t.def.name)}</em>?</h2>
      <p class="dialog-lede">A close match, a different size, or the same thing from another shelf. The route updates from where you stand.</p>
    </div>
    <div class="swap-grid">
      ${s.map(t=>Mt(t,`choose-swap`,e)).join(``)||`<p class="empty-note">No close matches in the catalogue. Try “Moved” if it's elsewhere in the store.</p>`}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep looking</button>
      <button class="btn ghost" data-action="move-prompt" data-key="${d(e)}">${v(`move`,14)} It's moved</button>
      <button class="btn link" data-action="skip-prompt" data-key="${d(e)}">Skip this item</button>
    </div>
  `,{wide:!0})}function Pt(t){let n=S.items.find(e=>e.key===t);if(!n)return;let r=e().filter(e=>e.kind!==`service`||e.zone!==`checkout`),i=new Map;for(let e of r){let t=i.get(e.zoneLabel)??[];t.push(e),i.set(e.zoneLabel,t)}A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> It moved</p>
      <h2>Where did you find <br><em>${d(n.def.name)}</em>?</h2>
      <p class="dialog-lede">Tap the shelf or department you're standing at. We'll pin the item there and re-solve the rest of the run.</p>
    </div>
    <div class="move-groups">
      ${[...i.entries()].map(([e,r])=>`
        <div class="move-group">
          <p class="eyebrow">${d(e)}</p>
          <div class="move-grid">
            ${r.map(e=>`<button class="move-option ${e.id===n.def.stopId?`is-current`:``}" data-action="choose-move" data-key="${d(t)}" data-stop="${d(e.id)}">
              <strong>${d(e.short)}</strong><small>${d(e.shelf??``)}</small>
            </button>`).join(``)}
          </div>
        </div>`).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Never mind</button>
      <button class="btn link" data-action="skip-prompt" data-key="${d(t)}">It's not here at all</button>
    </div>
  `,{wide:!0})}function Ft(e){let t=S.items.find(t=>t.key===e);if(!t)return;let n=T(),r=n?n.short:S.anchor?.label??`where you are`;A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Change of plan</p>
      <h2>Leave the ${d(t.def.name)} <br><em>behind?</em></h2>
      <p class="dialog-lede">We'll take it off the list and re-solve the rest of the run from ${d(r)}. You can always come back to this list later.</p>
    </div>
    <div class="skip-summary">
      <span>${d(t.def.name)}</span>
      <span>${t.qty} × ${t.def.weight.toFixed(2)} kg</span>
      <span class="tag-row">${l(t)}</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it on the list</button>
      <button class="btn ghost" data-action="swap-prompt" data-key="${d(e)}">${v(`swap`,14)} Find a substitute</button>
      <button class="btn primary" data-action="skip-item" data-key="${d(e)}" data-reason="unavailable">Skip & re-route ${v(`arrow`,15)}</button>
    </div>
  `)}function It(){let e=x(),t=e.stops.filter(e=>e.kind!==`cart`).map(e=>({id:e.id,label:e.kind===`entrance`?`The doors`:e.zoneLabel,detail:e.shelf??e.short}));for(let n of e.checkouts)t.push({id:n.id,label:`Checkout`,detail:n.service??n.short});let n=new Set;return t.filter(e=>{let t=`${e.label}|${e.detail}`;return!n.has(t)&&(n.add(t),!0)})}function Lt(){A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Where am I?</p>
      <h2>Find the nearest <br><em>sign or shelf tag.</em></h2>
      <p class="dialog-lede">Tap what you can see. We'll move the “you are here” pin, then re-solve the rest of the run from that point.</p>
    </div>
    <div class="sign-grid">
      ${It().map(e=>`<button class="sign-option" data-action="reanchor" data-stop="${d(e.id)}">
        <span>${d(e.label)}</span><small>${d(e.detail)}</small>
      </button>`).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay on the route</button>
      <span class="dialog-fine">${v(`compass`,13)} The pin is a local simulation; no device location is used.</span>
    </div>
  `,{wide:!0})}function Rt(){A(`
    <div class="voice-dialog">
      <span class="voice-dialog-mark">${v(`sound`,30)}</span>
      <p class="kicker">Hands-free</p>
      <h2>Read each stop <br><em>out loud?</em></h2>
      <p class="dialog-lede">Voice guidance and push to talk are on by default. GroceryRun reads the next shelf, the direction and the item count as you move, and listens only while you hold the mic. You can switch either off at any time. Nothing is sent anywhere — it uses the voice built into your browser.</p>
      <div class="voice-points">
        <span>${v(`pin`,14)} One instruction per stop</span>
        <span>${v(`refresh`,14)} Updated when the route changes</span>
        <span>${v(`lock`,14)} Mic only while held</span>
      </div>
      <div class="dialog-actions centered">
        <button class="btn ghost" data-close>Not now</button>
        <button class="btn primary" data-action="voice-enable">${v(`sound`,16)} Turn on voice</button>
      </div>
    </div>
  `)}function zt(e){let t=S.group,n=S.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),i=n.live[e];if(!r||!i)return;let a=ge(r,i);if(!a||i.status!==`shopping`||a.id===r.plan.checkout.id){A(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>Nothing left<br><em>to hand over.</em></h2>
        <p class="dialog-lede">${d(r.profile.name)} is already at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);return}let o=t.shoppers.filter(t=>{let r=n.live[t.profile.id];return t.profile.id!==e&&r?.status===`shopping`});o.length?A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Hand off a stop</p>
      <h2>Who takes<br><em>${d(a.short)}?</em></h2>
      <p class="dialog-lede">${c(a.items.length,`item`)} moves to the front of their remaining route. Both routes are rebuilt from the door, so the map and the timings stay honest.</p>
    </div>
    <div class="handoff-list">
      ${o.map(t=>{let r=n.live[t.profile.id],i=ge(t,r);return`<button class="handoff-option" data-action="handoff-stop" data-from="${d(e)}" data-to="${d(t.profile.id)}" style="--shopper:${t.profile.colour}">
          <span class="avatar">${d(t.profile.initials)}</span>
          <span class="handoff-copy"><strong>${d(t.profile.name)}</strong><small>Next: ${d(i?.short??`the till`)} · ${h(De(t,r))} left</small></span>
          <span class="handoff-go">${v(`arrow`,14)}</span>
        </button>`}).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it here</button>
    </div>
  `):A(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished. Keep this stop, or hand it over when someone steps back in.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `)}function Bt(e){let t=S.group,n=S.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),i=n.live[e];if(!r||!i)return;let a=ge(r,i),o=a&&i.status===`shopping`&&a.id!==r.plan.checkout.id?a.items:[];if(!a||!o.length){A(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>Nothing left<br><em>on this stop.</em></h2>
        <p class="dialog-lede">${d(r.profile.name)} is at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);return}let s=t.shoppers.filter(t=>{let r=n.live[t.profile.id];return t.profile.id!==e&&r?.status===`shopping`});s.length?A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Claim an item · ${d(a.short)}</p>
      <h2>Who picks up<br><em>what?</em></h2>
      <p class="dialog-lede">Tap a name to move one line into their route. They take the item, ${d(r.profile.name)} keeps the rest of the stop, and both routes are re-solved.</p>
    </div>
    <div class="claim-list">
      ${o.map(t=>`<div class="claim-row">
        <div class="claim-copy">
          <strong>${d(t.def.name)}</strong>
          <small>${re(t.qty)}×${t.def.brand?` · ${d(t.def.brand)}`:``}${_(t).length?` · ${_(t).map(e=>d(e.label)).join(` · `)}`:``}</small>
        </div>
        <div class="claim-targets">
          ${s.map(n=>`<button class="claim-target" data-action="claim-item" data-from="${d(e)}" data-to="${d(n.profile.id)}" data-key="${d(t.key)}" style="--shopper:${n.profile.colour}" title="Give ${d(t.def.name)} to ${d(n.profile.name)}" aria-label="Give ${d(t.def.name)} to ${d(n.profile.name)}">
            <span class="avatar">${d(n.profile.initials)}</span>
          </button>`).join(``)}
        </div>
      </div>`).join(``)}
    </div>
    <p class="claim-note">${v(`refresh`,13)} A claimed line joins their route at the cheapest point; a cleared stop drops off ${d(r.profile.name)}'s walk.</p>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Leave it as it is</button>
    </div>
  `):A(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished, so ${d(r.profile.name)} keeps the stop.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `)}function Vt(){let e=S.group,t=S.groupRun;if(!e||!t)return;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`),r=n.reduce((e,n)=>{let r=t.live[n.profile.id];return e+Math.max(0,n.plan.stops.length-r.index)},0);A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Live re-split</p>
      <h2>Re-solve<br><em>the rest?</em></h2>
      <p class="dialog-lede">Finished stops stay finished. Every unvisited stop is fair game: ${c(r,`stop`)} across ${c(n.length,`shopper`)} will be re-ordered from where each person stands, with heavy lines kept with a cart.</p>
    </div>
    <div class="group-intro-points">
      <span>${v(`route`,16)} Nearest order from here</span>
      <span>${v(`weight`,16)} Heavy keeps a cart</span>
      <span>${v(`flag`,16)} Same lane, re-timed</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep the routes</button>
      <button class="btn primary" data-action="rebalance-run">${v(`refresh`,15)} Re-split ${c(r,`stop`)}</button>
    </div>
  `)}function Ht(){let e=S.group,t=S.groupRun;if(!e||!t)return;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`);n.length?A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Running late</p>
      <h2>Who is behind<br><em>the clock?</em></h2>
      <p class="dialog-lede">Add a delay to a shopper and their ETA moves. Re-split the rest afterwards and the group carries the minutes together.</p>
    </div>
    <div class="claim-list">
      ${n.map(e=>{let n=t.live[e.profile.id],r=n.delay??0;return`<div class="claim-row" style="--shopper:${e.profile.colour}">
          <span class="avatar">${d(e.profile.initials)}</span>
          <div class="claim-copy">
            <strong>${d(e.profile.name)}</strong>
            <small>${r?`${h(r)} behind · ~${h(De(e,n))} left`:`On time · ~${h(De(e,n))} left`}</small>
          </div>
          <div class="claim-targets">
            <button class="delay-chip" data-action="set-delay" data-shopper="${d(e.profile.id)}" data-seconds="${r+120}" aria-label="Add 2 minutes to ${d(e.profile.name)}">+2</button>
            <button class="delay-chip" data-action="set-delay" data-shopper="${d(e.profile.id)}" data-seconds="${r+300}" aria-label="Add 5 minutes to ${d(e.profile.name)}">+5</button>
            ${r?`<button class="delay-chip is-clear" data-action="set-delay" data-shopper="${d(e.profile.id)}" data-seconds="0" aria-label="Clear ${d(e.profile.name)}'s delay">Clear</button>`:``}
          </div>
        </div>`}).join(``)}
    </div>
    <p class="claim-note">${v(`route`,13)} Re-split the rest to move work away from the late shopper.</p>
    <div class="dialog-actions"><button class="btn ghost" data-close>Done</button></div>
  `):A(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Running late</p>
        <h2>Everyone is<br><em>already at the till.</em></h2>
        <p class="dialog-lede">There is no one left on the floor to delay.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `)}function Ut(e){let t=S.group,n=S.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),i=n.live[e];if(!r||!i)return;let a=Math.max(0,r.plan.stops.length-i.index),o=t.shoppers.filter(t=>t.profile.id!==e&&n.live[t.profile.id]?.status===`shopping`);A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Leave the run</p>
      <h2>Take ${d(r.profile.name)}<br><em>out?</em></h2>
      <p class="dialog-lede">${c(a,`unvisited stop`)} would move to ${o.length?o.map(e=>d(e.profile.name)).join(` and `):`nobody — there is no one else on the floor`}. Finished stops stay with ${d(r.profile.name)}.</p>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay in the run</button>
      <button class="btn primary" data-action="leave-run" data-shopper="${d(e)}" ${o.length?``:`disabled`}>${v(`door`,15)} Leave and hand over</button>
    </div>
  `)}var j=null,M=null,Wt=null,N=`list`,P=null,Gt=``,F=!0,Kt=``,I={};function L(e,t=`The route, in three dimensions`,n={}){let r=x().bundle,i=r.id===`meridian-market`;j&&R(),I={onRefresh:n.onRefresh,onAnnounce:n.onAnnounce,onToast:n.onToast},F=n.mode!==`preview`,Gt=t,P=e,N=n.mode??(S.startedAt?`shop`:S.plan?`plan`:`list`),N!==`preview`&&N!==`list`&&(N=S.startedAt?`shop`:S.plan?`plan`:`list`),N===`shop`&&!S.plan&&(N=S.plan?`shop`:`list`),F||(N=`preview`);let a=N!==`preview`,o=`/GroceryRun/`,s=document.createElement(`div`);s.className=`twin-overlay`,s.dataset.mode=N,s.setAttribute(`role`,`dialog`),s.setAttribute(`aria-modal`,`true`),s.setAttribute(`aria-label`,`The 3D ${i?`twin`:`preview`} of ${r.name} with your run`);let c=i?`The 3D twin`:`The 3D preview`,l=N===`list`?`Plan a run in 3D`:N===`shop`?`The rest of your route`:t;s.innerHTML=`
    <div class="twin-bar">
      <div class="twin-title">
        <span class="twin-mark">${v(`cube`,18)}</span>
        <div>
          <p class="kicker">${c} · ${d(r.name)}</p>
          <h2 id="twin-heading">${d(l)}</h2>
        </div>
      </div>
      <div class="twin-meta">
        <div class="twin-metrics" id="twin-metrics">${tn()}</div>
        <button class="twin-close" data-twin-close aria-label="Close the 3D view">${v(`close`,18)} <span>Close</span></button>
      </div>
    </div>
    <div class="twin-frame-wrap">
      <div class="twin-loading"><span class="load-ring"></span><p>${i?`Opening the doors. Building the light.`:`Raising the floor plan. Placing the shelves.`}</p></div>
      <iframe
        title="${d(r.name)} 3D walkthrough"
        src="${o}twin.html?embed=1&quality=performance&store=${encodeURIComponent(r.id)}${a?`&deck=1`:``}"
        allow="fullscreen"
        loading="eager"
      ></iframe>
      ${a?`<aside class="twin-deck" id="twin-deck" aria-label="Run controls"></aside>`:``}
    </div>
    <div class="twin-foot">
      <span>${v(`info`,13)} ${i?`A guided walk from the entrance, with the route and floor plan following you.`:`The authored floor, modelled from the same bundle the solver uses — route and plan follow you.`}</span>
      <a href="${o}twin.html?store=${encodeURIComponent(r.id)}" target="_blank" rel="noopener">${v(`cube`,13)} Open the full ${i?`walkthrough`:`preview`}</a>
    </div>
  `,document.body.appendChild(s),document.body.classList.add(`twin-open`),requestAnimationFrame(()=>s.classList.add(`is-open`)),j=s,Wt=s.querySelector(`iframe`),M=s.querySelector(`#twin-deck`),M&&(M.innerHTML=Jt(),M.addEventListener(`click`,rn),M.addEventListener(`submit`,an)),nn();let u=Wt,f=()=>s.querySelector(`.twin-loading`)?.classList.add(`is-hidden`),p=(e,t)=>un(e,t),m=()=>{Kt=``,p(N===`plan`,N===`shop`)};u.addEventListener(`load`,()=>{m(),window.setTimeout(m,900),window.setTimeout(m,2600),window.setTimeout(f,12e3)});let h=e=>{e.data?.type===`groceryrun:twin-ready`&&(f(),m())};window.addEventListener(`message`,h);let g=e=>{e.key===`Escape`&&(document.querySelector(`dialog.gr-dialog[open]`)||R())};document.addEventListener(`keydown`,g,!0),s.querySelector(`[data-twin-close]`)?.addEventListener(`click`,R),s.addEventListener(`click`,e=>{e.target===s&&R()});function _(){window.removeEventListener(`message`,h),document.removeEventListener(`keydown`,g,!0),M&&(M.removeEventListener(`click`,rn),M.removeEventListener(`submit`,an)),s.remove(),document.body.classList.remove(`twin-open`),j=null,M=null,Wt=null,P=null,I={},Kt=``}s.addEventListener(`groceryrun:close`,_)}function R(){j&&j.dispatchEvent(new Event(`groceryrun:close`))}function qt(){j&&M&&F&&(N!==`list`&&(N=S.startedAt?`shop`:`plan`),P=S.plan,M.innerHTML=Jt(),j.dataset.mode=N,nn(),un(N===`plan`,N===`shop`))}function Jt(){return N===`preview`?Qt():N===`list`||!S.plan?Yt():N===`shop`?Zt():Xt(S.plan)}function Yt(){let e=S.plan,t=Ie.map((e,t)=>`<button type="button" class="tw-sample" data-twin-action="sample" data-sample="${t}">${d(e.name)}</button>`).join(``);return`
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> The run · in 3D</p>
      <h3>What's for the week?</h3>
      <p class="tw-lede">Paste a list. GroceryRun solves the route and draws it across the floor behind this card.</p>
    </div>
    <form class="tw-form" data-twin-form="list" autocomplete="off">
      <label class="sr-only" for="tw-list">Grocery list</label>
      <textarea id="tw-list" class="tw-list-input" name="list" rows="5" placeholder="milk&#10;sourdough&#10;2 onions, garlic&#10;chicken for Sunday…">${d(S.rawList)}</textarea>
      <div class="tw-samples"><span>Try</span>${t}</div>
      <div class="tw-profiles" role="group" aria-label="Route profile">
        ${en()}
      </div>
      <button class="tw-btn is-primary tw-wide" type="submit">Plan my run ${v(`arrow`,15)}</button>
      <p class="tw-error" id="tw-error" role="alert"></p>
      <p class="tw-fine">${v(`store`,12)} ${d(x().bundle.name)} · ${e?`${c(e.stops.length,`stop`)} planned`:`No route yet`} · the full planner is one tap away.</p>
    </form>`}function Xt(e){let t=S.startedAt!==null,n=b[e.profile]??b.quickest;return`
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> Your run · ${d(n.label)}</p>
      <h3>${d(u(e.duration))}, ${d(y(e.distance))}.</h3>
      <p class="tw-lede">${c(e.items.length,`item`)} across ${c(e.stops.length,`stop`)}. ${d(e.why[0]??``)}</p>
    </div>
    <div class="tw-stats">
      <div><span>Stops</span><b>${e.stops.length}</b></div>
      <div><span>Walk</span><b>${y(e.distance)}</b></div>
      <div><span>${e.bagPlan.cart?`Cart`:`Basket`}</span><b>${e.bagPlan.cart?`1`:e.bagPlan.baskets}</b></div>
    </div>
    <p class="tw-bag">${v(`bag`,14)} ${d(e.bagPlan.summary)}</p>
    <button class="tw-btn is-primary tw-wide" data-twin-action="start">${t?`Resume shopping`:`Start shopping`} ${v(`arrow`,15)}</button>
    <div class="tw-row">
      <button class="tw-btn" data-twin-action="full">${v(`list`,13)} Full plan</button>
      <button class="tw-btn" data-twin-action="group">${v(`users`,13)} Split with friends</button>
    </div>
    <p class="tw-fine">${v(`cube`,12)} The camera walks the route behind you. Use the stop rail or the floor map to stand anywhere.</p>`}function Zt(){let e=S.plan;if(!e)return Yt();let t=T(),n=Be(),r=!S.entryDone&&!!e.cartStop,i=!t&&E(),a=`
    <div class="tw-progress">
      <span>${S.doneItems.size} of ${S.items.length} picked</span>
      <i><b style="width:${f(He())}"></b></i>
    </div>`;if(r){let t=e.stops[0];return`${a}
      <div class="tw-deck-head">
        <p class="tw-kicker"><i></i> Before the first aisle</p>
        <h3>Take a ${e.cartStop?.id===`baskets`?`basket`:`cart`}.</h3>
        <p class="tw-lede">${d(e.cartStop?.shelf??`By the doors`)} · ${e.cartStop?.id===`baskets`?`A basket is enough for this list.`:`The list is heavy enough to earn wheels.`}</p>
      </div>
      ${t?`<p class="tw-shelf">${v(`pin`,12)} First stop: <strong>${d(t.short)}</strong> — ${d(t.shelf??``)}</p>`:``}
      <button class="tw-btn is-primary tw-wide" data-twin-action="take-cart">Got it — start the run ${v(`arrow`,15)}</button>
      <div class="tw-row">
        <button class="tw-btn" data-twin-action="lost">${v(`compass`,13)} Where am I?</button>
        <button class="tw-btn" data-twin-action="full">${v(`list`,13)} Full planner</button>
      </div>`}if(i){let t=O(),n=S.initialPlan?.bagPlan??e.bagPlan;return`${a}
      <div class="tw-deck-head">
        <p class="tw-kicker"><i></i> Last stop</p>
        <h3>${d(t.short)}.</h3>
        <p class="tw-lede">${d(t.name)} · about ${Math.max(1,Math.round((t.serviceWait??60)/60))} min in the queue.</p>
      </div>
      <div class="tw-stats">
        <div><span>Lane</span><b>${d(t.short.replace(/^Checkout · /,``))}</b></div>
        <div><span>Queue</span><b>${Math.max(1,Math.round((t.serviceWait??60)/60))} min</b></div>
        <div><span>Wheels</span><b>${n.cart?`1 cart`:c(n.baskets,`basket`)}</b></div>
      </div>
      <p class="tw-bag">${v(`check`,14)} ${c(S.items.length,`item`)} handled · ${d(n.summary)}</p>
      <button class="tw-btn is-primary tw-wide" data-twin-action="finish">Check out — finish the run ${v(`flag`,15)}</button>
      <div class="tw-row">
        <button class="tw-btn" data-twin-action="full">${v(`list`,13)} Full planner</button>
        <button class="tw-btn" data-twin-action="lost">${v(`compass`,13)} Where am I?</button>
      </div>`}if(!t)return`${a}
      <div class="tw-deck-head">
        <p class="tw-kicker"><i></i> Route complete</p>
        <h3>Head to the till.</h3>
        <p class="tw-lede">Everything on the list is handled. The checkout is the last line.</p>
      </div>
      <button class="tw-btn is-primary tw-wide" data-twin-action="finish">Finish the run ${v(`flag`,15)}</button>`;let o=+!!e.cartStop,s=e.legs[o+n]??null,l=s?Fe(s):`It is only a few steps away.`,u=Math.min(Ve(),S.doneStops.length+1),p=e.stops[n+1];return`${a}
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> Stop ${u} of ${Ve()} · ${d(t.zoneLabel)}</p>
      <h3>${d(t.short)}.</h3>
      <p class="tw-direction">${v(`compass`,12)} ${d(l)}</p>
      <p class="tw-shelf">${v(`pin`,12)} ${d(t.shelf??`Ask a colleague — the shelf may have moved.`)}</p>
    </div>
    <ul class="tw-items">
      ${t.items.map($t).join(``)}
    </ul>
    <button class="tw-btn is-primary tw-wide" data-twin-action="done">Done here — next stop ${v(`arrow`,15)}</button>
    <div class="tw-row">
      <button class="tw-btn" data-twin-action="lost">${v(`compass`,13)} Where am I?</button>
      <button class="tw-btn" data-twin-action="full">${v(`list`,13)} Full planner</button>
    </div>
    ${p?`<p class="tw-next">${v(`route`,12)} Next: <strong>${d(p.short)}</strong> · ${c(p.items.length,`item`)}</p>`:``}`}function Qt(){let e=P;if(!e)return``;let t=b[e.profile]??b.quickest;return`
    <div class="tw-deck-head">
      <p class="tw-kicker"><i></i> ${d(Gt)}</p>
      <h3>${d(u(e.duration))}, ${d(y(e.distance))}.</h3>
      <p class="tw-lede">${c(e.items.length,`item`)} across ${c(e.stops.length,`stop`)} · ${d(t.label)}.</p>
    </div>
    <div class="tw-stats">
      <div><span>Stops</span><b>${e.stops.length}</b></div>
      <div><span>Walk</span><b>${y(e.distance)}</b></div>
      <div><span>Levels</span><b>${e.levels?.length??1}</b></div>
    </div>
    <button class="tw-btn tw-wide" data-twin-action="full">${v(`list`,13)} Open the full plan</button>`}function $t(e){let t=S.doneItems.has(e.key);return`<li class="tw-item ${t?`is-done`:``}">
    <button class="tw-check" data-twin-action="toggle" data-key="${d(e.key)}" aria-pressed="${t}" aria-label="${t?`Unmark`:`Mark`} ${d(e.def.name)} as found">${t?v(`check`,12):``}</button>
    <span class="tw-item-name">${e.qty>1?`<b>${e.qty}×</b> `:``}${d(e.def.name)}</span>
    ${t?``:`<span class="tw-item-tools">
      <button data-twin-action="swap" data-key="${d(e.key)}">Swap</button>
      <button data-twin-action="skip" data-key="${d(e.key)}">Skip</button>
    </span>`}
  </li>`}function en(){return[`quickest`,`gentlest`,`bagging`].map(e=>`<button type="button" class="tw-profile ${S.profile===e?`is-active`:``}" data-twin-action="profile" data-profile="${e}" aria-pressed="${S.profile===e}">${d(b[e].label)}</button>`).join(``)}function tn(){if(F&&!S.plan)return`<span>Live floor</span><span>No route yet</span>`;let e=F?S.plan:P;if(!e)return`<span>Live floor</span>`;if(F&&N===`shop`&&!S.current&&E()){let e=O();return`<span>At the till</span><span>${d(e.short.replace(/^Checkout · /,``))}</span><span>${S.doneItems.size} of ${S.items.length} picked</span>`}let t=e.levels?.length??1;return`<span>${c(e.stops.length,`stop`)}</span><span>${y(e.distance)}</span><span>${h(e.duration)}</span>${t>1?`<span>${t} levels</span>`:``}`}function nn(){if(!j)return;let e=j.querySelector(`#twin-heading`),t=j.querySelector(`#twin-metrics`);e&&F&&(e.textContent=N===`list`?`Plan a run in 3D`:N===`shop`?!S.current&&E()?`At the till`:`The rest of your route`:`The route, in 3D`),t&&(t.innerHTML=tn())}function rn(e){let t=e.target.closest(`[data-twin-action]`);if(!t)return;let n=t.dataset.twinAction??``,r=t.dataset.key??``;switch(n){case`sample`:{let e=Ie[Number(t.dataset.sample??-1)];if(!e)return;let n=M?.querySelector(`#tw-list`);n&&(n.value=e.list),S.rawList=e.list,C(),sn();return}case`profile`:{let e=t.dataset.profile;if(!e||!(e in b))return;S.profile=e,C(),M?.querySelectorAll(`.tw-profile`).forEach(t=>{let n=t.dataset.profile===e;t.classList.toggle(`is-active`,n),t.setAttribute(`aria-pressed`,String(n))});return}case`start`:if(!S.plan)return;Je(),S.screen=`shop`,I.onRefresh?.(),I.onAnnounce?.();return;case`take-cart`:Ye(),I.onRefresh?.(),I.onAnnounce?.();return;case`toggle`:r&&et(r),I.onRefresh?.();return;case`done`:{let e=T();$e(),I.onRefresh?.(),I.onAnnounce?.(),e&&E()&&I.onToast?.(`That is the whole list — head to the checkout.`);return}case`skip`:r&&Ft(r);return;case`swap`:r&&Nt(r);return;case`move`:r&&Pt(r);return;case`lost`:Lt();return;case`finish`:{let e=I;at(),R(),e.onRefresh?.(),e.onAnnounce?.();return}case`full`:{let e=I;S.screen=`plan`,R(),e.onRefresh?.();return}case`group`:{if(!ut()){I.onToast?.(`A list first — then we can split it.`);return}let e=I;R(),e.onRefresh?.();return}case`close`:R();return;default:return}}function an(e){let t=e.target;if(t.dataset.twinForm!==`list`)return;e.preventDefault();let n=t.querySelector(`#tw-list`),r=n?.value.trim()??``;if(!r){on(`Write a few items first.`),n?.focus();return}let i=Ge(r,S.profile);i?(N=`plan`,P=i,S.screen=`plan`,I.onRefresh?.(),S.unresolved.length&&I.onToast?.(`${c(S.unresolved.length,`line`)} left off — add a match from the full planner.`,4200)):on(`We could not place any of those lines yet. Try a simpler line or a sample.`)}function on(e){let t=M?.querySelector(`#tw-error`);t&&(t.textContent=e)}function sn(){on(``)}function cn(e,t,n,r){return{title:t,stops:e.stops.map((e,t)=>({id:e.id,short:e.short,name:e.name,x:e.x,z:e.z,level:e.level??0,items:e.items.length,number:t+1})),checkout:{short:e.checkout.short,name:e.checkout.name,x:e.checkout.x,z:e.checkout.z,level:e.checkout.level??0},entry:{short:e.start.short,name:e.start.name,x:e.start.x,z:e.start.z,level:e.start.level??0},path:e.path.map(e=>({x:e.x,z:e.z,level:e.level??0})),distance:e.distance,duration:e.duration,profile:e.profile,levels:e.levels,focus:S.anchor?{x:S.anchor.point.x,z:S.anchor.point.z,level:S.anchor.level}:{x:e.start.x,z:e.start.z,level:e.start.level??0},live:n,auto:r}}function ln(e){let t=S.anchor?{x:S.anchor.point.x,z:S.anchor.point.z,level:S.anchor.level}:{x:e.start.x,z:e.start.z,level:e.start.level??0},n={x:e.checkout.x,z:e.checkout.z,level:e.checkout.level??0},r=t.x===n.x&&t.z===n.z&&t.level===n.level?[t]:[t,n],i=r.length>1?Math.hypot(n.x-t.x,n.z-t.z)*1.12:0;return{title:`At the till`,stops:[],checkout:{short:e.checkout.short,name:e.checkout.name,...n},entry:{short:e.start.short,name:e.start.name,x:e.start.x,z:e.start.z,level:e.start.level??0},path:r,distance:i,duration:e.checkout.serviceWait??60,profile:e.profile,levels:[...new Set(r.map(e=>e.level))],focus:n,live:!0,auto:!1}}function un(e,t){if(!Wt)return;let n=F?S.plan:P;if(!n||N===`list`||N===`shop`&&!S.plan)return;let r=N===`shop`?S.startedAt?`The rest of your route`:`Your run, in 3D`:N===`plan`?`The route, in 3D`:Gt,i=F&&N===`shop`&&!S.current&&E()?ln(n):cn(n,r,t,e),a=JSON.stringify(i);a!==Kt&&(Kt=a,Wt.contentWindow?.postMessage({type:`groceryrun:plan`,plan:i},`*`))}var dn=`groceryrun:sync-url`,fn=`groceryrun:sync-client`;function pn(){try{let e=sessionStorage.getItem(fn);if(e)return e;let t=Math.random().toString(36).slice(2,10);return sessionStorage.setItem(fn,t),t}catch{return Math.random().toString(36).slice(2,10)}}function mn(){return``}function hn(){try{return localStorage.getItem(dn)??mn()}catch{return mn()}}function gn(e){try{e?localStorage.setItem(dn,e):localStorage.removeItem(dn)}catch{}}function _n(e){let t=e.trim().replace(/\/+$/,``);return t?t.startsWith(`ws://`)||t.startsWith(`wss://`)?t:t.startsWith(`http://`)?`ws://${t.slice(7)}`:t.startsWith(`https://`)?`wss://${t.slice(8)}`:`wss://${t}`:``}var vn=class{room;client=pn();handlers;channel=null;socket=null;closed=!1;retry=0;retryTimer=0;url;constructor(e,t,n){this.room=e.toUpperCase(),this.url=_n(t),this.handlers=n,this.connect()}connect(){this.closed||(this.url?this.connectRemote():this.connectLocal())}connectLocal(){try{this.channel=new BroadcastChannel(`groceryrun-room-${this.room}`),this.channel.onmessage=e=>this.receive(e.data),this.handlers.onStatus(`local`,`This browser`),this.post({type:`hello`,client:this.client})}catch{this.handlers.onStatus(`error`,`No room transport`)}}connectRemote(){this.handlers.onStatus(`connecting`,`Cloud room`);let e=`${this.url}/room/${this.room}?client=${encodeURIComponent(this.client)}`,t;try{t=new WebSocket(e)}catch{this.handlers.onStatus(`error`,`Bad sync URL`);return}this.socket=t,t.onopen=()=>{this.retry=0,this.handlers.onStatus(`live`,`Cloud room`),this.post({type:`hello`,client:this.client})},t.onmessage=e=>{try{this.receive(JSON.parse(String(e.data)))}catch{}},t.onclose=()=>{this.socket=null,!this.closed&&this.url&&(this.handlers.onStatus(`error`,`Reconnecting`),this.retry=Math.min(this.retry+1,5),this.retryTimer=window.setTimeout(()=>this.connectRemote(),1200*this.retry))},t.onerror=()=>{}}receive(e){e&&typeof e==`object`&&e.client!==this.client&&(e.type===`hello`?this.handlers.onHello?.():(e.type===`snapshot`||e.type===`start`)&&e.run?.code===this.room&&this.handlers.onRun(e.run,e.type))}post(e){this.closed||(this.channel?this.channel.postMessage(e):this.socket?.readyState===WebSocket.OPEN&&this.socket.send(JSON.stringify(e)))}publish(e,t=`snapshot`){this.post({type:t,run:e,client:this.client})}close(){this.closed=!0,window.clearTimeout(this.retryTimer),this.socket&&=(this.socket.close(),null),this.channel&&=(this.post({type:`bye`,client:this.client}),this.channel.close(),null)}},yn=()=>{let e=window;return e.SpeechRecognition??e.webkitSpeechRecognition??null},bn=()=>!!yn();function xn(e){let t=yn();if(!t)return e.onError?.(`unsupported`),null;let n=new t;n.lang=`en-IN`,n.continuous=!1,n.interimResults=!0,n.maxAlternatives=1;let r=!0,i=!1;n.onstart=()=>e.onStart?.(),n.onresult=t=>{let n=``;for(let a=t.resultIndex;a<t.results.length;a++){let o=t.results[a],s=o[0]?.transcript??``;o.isFinal?(i=!0,r=!1,e.onResult(s.trim())):n+=s}n&&e.onInterim?.(n.trim())},n.onerror=t=>{r=!1,e.onError?.(t.error)},n.onend=()=>{let t=r;r=!1,e.onEnd?.(),t&&!i&&e.onError?.(`no-speech`)};try{n.start()}catch{return e.onError?.(`start-failed`),null}return{stop:()=>{if(r)try{n.stop()}catch{}},abort:()=>{r=!1;try{n.abort()}catch{}},active:()=>r}}var z=(e,...t)=>t.some(t=>e.includes(t));function Sn(e){let t=` ${e.toLowerCase().replace(/[.,!?;:'"“”]/g,` `).replace(/\s+/g,` `)} `;return t.trim()?z(t,` where am i `,` lost `,` find me `,` re anchor `,` reanchor `)?`lost`:z(t,` what can i say `,` help `,` commands `,` how does this work `)?`help`:z(t,` voice off `,` mute `,` quiet `,` stop talking `)?`mute`:z(t,` voice on `,` unmute `,` speak up `)?`unmute`:z(t,` next stop `,` next `,` done here `,` move on `,` finished `,` continue `,` carry on `)?`next`:z(t,` repeat `,` again `,` say that `,` what did you say `)?`repeat`:z(t,` checkout `,` check out `,` till `,` pay `)?`checkout`:z(t,` bag `,` packing `,` pack `)?`bag`:z(t,` skip `,` out of stock `,` not here `,` missing `,` unavailable `)?`skip`:z(t,` substitute `,` swap `,` alternative `,` replace `)?`swap`:z(t,` found `,` got it `,` i have it `,` mark it `,` checked `)?`found`:z(t,` pause `,` take a break `,` hold on `,` stop `)?`pause`:z(t,` yes `,` confirm `,` do it `,` go ahead `)?`yes`:z(t,` no `,` cancel `,` never mind `,` nope `)?`no`:z(t,` start `,` begin `,` let s go `,` lets go `,` go `)?`start`:z(t,` where `)?`lost`:`unknown`:`unknown`}var Cn=`Try: next stop, repeat, found it, skip, substitute, where am I, bag plan, pause, or help.`,wn=`
<svg viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="19" fill="#10382c"/>
  <path d="M12.5 20a7.5 7.5 0 1 0 7.5-7.5" fill="none" stroke="#f3eee3" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M27.5 12.5v15" stroke="#d9a441" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M10 26.5h20" stroke="#f3eee3" stroke-opacity=".28" stroke-width="1"/>
</svg>`,B=()=>x().bundle,V=()=>B().id===`meridian-market`,H=()=>B().name,Tn=()=>B().size;function En(e){let t=(t,n,r,i=!1)=>{let a=e===t||t===`group`&&e===`group-live`;return`
    <button class="topnav-link ${a?`is-active`:``}" data-action="${r}" ${i?`disabled`:``} ${a?`aria-current="page"`:``}>
      <span class="nav-dot"></span>${n}
    </button>`};return`
    <div class="topbar-inner">
      <button class="brand" data-action="home" aria-label="GroceryRun — go to the list">
        <span class="brand-mark">${wn}</span>
        <span class="brand-word">GroceryRun</span>
        <span class="brand-sub">${d(H())}</span>
      </button>
      <nav class="topnav" aria-label="Main">
        ${t(`home`,`The list`,`home`)}
        ${t(`plan`,`Plan`,`nav-plan`,!S.plan)}
        ${t(`shop`,`Shop`,`resume-or-start`,!S.plan)}
        ${t(`group`,`Group`,`open-group`,!S.items.length)}
      </nav>
      <div class="topbar-right">
        <span class="store-pill"><i></i> <b>${d(H())}</b> <span>${d(Tn())}</span></span>
        <button class="icon-btn install-btn" data-action="install" title="Install GroceryRun" aria-label="Install GroceryRun" hidden>
          ${v(`download`,17)}
        </button>
        <button class="icon-btn" data-action="open-twin" title="Open the 3D ${V()?`twin`:`preview`}" aria-label="Open the 3D ${V()?`twin`:`preview`}">
          ${v(`cube`,18)}
        </button>
        <button class="icon-btn" data-action="open-studio" title="Author a store in Store Studio" aria-label="Author a store in Store Studio">
          ${v(`store`,18)}
        </button>
      </div>
    </div>`}function Dn(){let e=kn(S.rawList),t=Ie.map((e,t)=>`
      <button class="sample-chip ${t===0&&!S.rawList?`is-suggested`:``}" data-action="sample" data-sample="${t}">
        <span>${d(e.name)}</span><small>${d(e.note)}</small>
      </button>`).join(``);return`
  <section class="home-page">
    <div class="home-hero">
      <div class="home-copy">
        <p class="kicker reveal"><span class="rule"></span> The shopping optimizer · ${d(H())}</p>
        <h1 class="reveal d1">The grocery run,<br><em>solved.</em></h1>
        <p class="lede reveal d2">
          Paste a list. GroceryRun walks the store before you do — heavy things
          where they belong, the cold run kept in one window, and one calm
          instruction at a time.
        </p>
        <div class="hero-points reveal d3">
          <span>${v(`route`,15)} One route, not forty decisions</span>
          <span>${v(`weight`,15)} Heavy base · soft on top</span>
          <span>${v(`mic`,15)} Hands-free in the aisles</span>
        </div>
        <p class="hero-fine reveal d4">${v(`lock`,13)} Local-first. No account, no tracking. Your list stays on this device unless you join a room.</p>
      </div>

      <div class="list-card reveal d2" id="list-card">
        <div class="list-head">
          <div>
            <p class="eyebrow">Your list</p>
            <h2>What's for the week?</h2>
          </div>
          <span class="list-count" id="list-count">${On(S.rawList)}</span>
        </div>
        <form data-form="list" autocomplete="off">
          <label class="sr-only" for="list-input">Grocery list</label>
          <textarea id="list-input" name="list" rows="7" placeholder="milk&#10;sourdough&#10;2 onions, garlic&#10;chicken for Sunday…">${d(S.rawList)}</textarea>
          <div class="list-preview" id="list-preview">${e}</div>
          <div class="samples">
            <span class="samples-label">Or try</span>
            ${t}
          </div>
          <button class="btn primary wide" type="submit">
            <span>Plan my run</span><span class="btn-arrow">${v(`arrow`,18)}</span>
          </button>
        </form>
        <p class="fine">${v(`store`,13)} ${d(H())}, tonight · ${B().stops.length+B().checkouts.length} stops · ${B().levels.length} ${B().levels.length===1?`level`:`levels`}</p>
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
        <div class="map-frame">${ue()}</div>
        <span class="map-tag">${d(H())} · ${V()?`the demo floor`:`authored in Studio`}</span>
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
          <div class="feature"><span>${v(`compass`,18)}</span><h4>One-way friendly</h4><p>Reversals carry their own cost, so the route stops doubling back.</p></div>
          <div class="feature"><span>${v(`bag`,18)}</span><h4>Bag plan included</h4><p>Cart or basket, cold bags, heavy base, and the soft things on top.</p></div>
          <div class="feature"><span>${v(`users`,18)}</span><h4>Split with friends</h4><p>Three routes, balanced finish times, one checkout rendezvous.</p></div>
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

    ${An()}
  </section>`}function On(e){let t=Ue(e);return t.items.length?`${t.items.length}`:`—`}function kn(e){let t=Ue(e),r=o(t.items),i=ne(t.items),a=t.items.reduce((e,t)=>e+n(t),0),s=t.unresolved.filter(e=>!S.ignored.includes(e.raw));if(!t.items.length&&!s.length)return`<p class="preview-empty">Start with a few lines — or borrow one of ours below.</p>`;let l=t.items.slice(0,5).map(e=>`<span class="preview-item">${d(e.def.name)}</span>`).join(``),u=t.items.length>5?`<span class="preview-more">+${t.items.length-5}</span>`:``,f=s.length?`<div class="unresolved">
        <p class="unresolved-head">${v(`info`,14)} We couldn't place ${c(s.length,`line`)}.</p>
        ${s.slice(0,3).map(e=>`
          <div class="unresolved-row">
            <span class="unresolved-raw">${d(e.raw)}</span>
            <div class="unresolved-picks">
              ${e.suggestions.slice(0,2).map(t=>`<button type="button" class="tiny-choice" data-action="resolve" data-raw="${d(e.raw)}" data-item="${d(t.id)}">${d(t.name)}</button>`).join(``)}
              <button type="button" class="tiny-choice is-skip" data-action="ignore-unresolved" data-raw="${d(e.raw)}">Leave out</button>
            </div>
          </div>`).join(``)}
      </div>`:``;return`
    <div class="preview-summary">
      <span><strong>${c(t.items.length,`item`)}</strong> across ${c(r.length,`stop`)}</span>
      <span class="preview-dot">·</span>
      <span>${i?`1 cart`:`1 basket`}</span>
      <span class="preview-dot">·</span>
      <span>${a.toFixed(1)} kg</span>
    </div>
    <div class="preview-names">${l}${u}</div>
    ${f}`}function An(){return`
  <footer class="site-foot">
    <div class="foot-brand">
      <span class="foot-mark">${wn}</span>
      <div><strong>GroceryRun</strong><span>A calmer way round the supermarket.</span></div>
    </div>
    <div class="foot-meta">
      <span>${V()?`Meridian Market is fictional. The solver is not.`:`${d(H())} was authored in Store Studio. The solver is not fictional.`}</span>
      <span>Built with TypeScript · works offline · local-first</span>
    </div>
    <div class="foot-links">
      <button data-action="open-twin">${v(`cube`,14)} The 3D ${V()?`twin`:`preview`}</button>
      <button data-action="open-studio">${v(`store`,14)} Store Studio</button>
      <span>v1.0 · 2026</span>
    </div>
  </footer>`}function jn(e,t,n){return`<div class="metric"><span class="metric-label">${d(e)}</span><span class="metric-value">${d(t)}</span><span class="metric-note">${d(n)}</span></div>`}function Mn(){return`<div class="seg profile-tabs" role="group" aria-label="Route profile">
    ${Object.keys(b).map(e=>{let t=b[e],n=S.plans[e];return`<button data-action="profile" data-profile="${e}" class="${S.profile===e?`on`:``}" aria-pressed="${S.profile===e}">
        <span>${d(t.label)}</span>
        <small>${n?te(n.duration):`—`}</small>
      </button>`}).join(``)}
  </div>`}function Nn(e){let t=e.def,n=t.temp===`frozen`?`#6b93a8`:t.temp===`chilled`?`#7f96a0`:t.chemical?`#7a4a57`:t.heavy?`#10382c`:t.fragile>=.6?`#c0603c`:`#b6a98e`;return`<span class="chip" title="${d(t.name)}${e.qty>1?` × ${e.qty}`:``}">
    <i style="background:${n}"></i>${e.qty>1?`<b>${e.qty}×</b> `:``}${d(t.name)}
  </span>`}function Pn(e,t){return`<div class="stop-row" data-stop-id="${d(e.id)}" id="stop-${d(e.id)}">
    <span class="stop-index">${t+1}</span>
    <div class="stop-copy">
      <div class="stop-title">
        <strong>${d(e.short)}</strong>
        ${i(e.level)>0?`<span class="stop-level">↑ ${d(a(e.level))}</span>`:`<span class="stop-zone">${d(e.zoneLabel)}${e.aisle?` · Aisle ${e.aisle}`:``}</span>`}
        <span class="stop-eta">${e.eta>20?`in ${p(e.eta)}`:`start here`}</span>
      </div>
      <p class="stop-shelf">${v(`pin`,12)} ${d(e.shelf??`Ask a colleague — it moves.`)}</p>
      <div class="chips">${e.items.map(Nn).join(``)}</div>
    </div>
  </div>`}function Fn(e){let t=t=>{let n=e.layers.find(e=>e.position===t)?.items??[];return n.length?`<div class="bag-layer"><span>${t}</span><p>${n.slice(0,3).map(e=>d(e.def.name)).join(`, `)}${n.length>3?` +${n.length-3}`:``}</p></div>`:``};return`<div class="bag-card bag-${e.kind}">
    <div class="bag-card-head">
      <span class="bag-symbol">${v(e.kind===`cold`?`snow`:e.kind===`chemical`?`chemical`:`bag`,16)}</span>
      <div><strong>${d(e.label)}</strong><span>${e.kind} · ${e.weight.toFixed(1)} kg · ${e.volume.toFixed(1)} L</span></div>
    </div>
    <div class="bag-layers">${t(`bottom`)}${t(`middle`)}${t(`top`)}</div>
  </div>`}function In(e){let t=e.bagPlan;return`<section class="panel bag-panel">
    <div class="panel-head">
      <div><p class="kicker"><span class="rule"></span> At the till</p><h2>Pack it once, properly.</h2></div>
      <span class="bag-summary">${d(t.summary)}</span>
    </div>
    <p class="panel-deck">${d(t.entry)}</p>
    <div class="bag-grid">${t.bags.map(Fn).join(``)||`<p class="empty-note">No bags needed for this run.</p>`}</div>
    ${t.tips.length?`<ul class="tip-list">${t.tips.map(e=>`<li>${v(`spark`,13)} ${d(e)}</li>`).join(``)}</ul>`:``}
  </section>`}function Ln(e){let t=e.checkout,n=t.serviceWait??60;return`<section class="checkout-panel">
    <div class="checkout-mark">${v(`flag`,20)}</div>
    <div class="checkout-copy">
      <p class="kicker">Checkout</p>
      <h3>${d(t.name)}</h3>
      <p>${t.id.startsWith(`self`)?`Self-checkout is usually quicker for a small run.`:`Aim for this lane — roughly ${p(n)} in the queue at this hour.`}</p>
    </div>
    <div class="checkout-meta">
      <span>${v(`clock`,14)} arrive ~${p(t.eta)}</span>
      <span>${v(`bag`,14)} ${d(e.bagPlan.summary)}</span>
    </div>
  </section>`}function Rn(e){let t=e.why.map((e,t)=>`<li><span>${String(t+1).padStart(2,`0`)}</span><p>${d(e)}</p></li>`).join(``);return`<section class="why-panel">
    <div class="why-head">
      <span class="why-icon">${v(`spark`,18)}</span>
      <div><p class="kicker light">The reasoning</p><h2>Why this order</h2></div>
      <span class="why-profile">${d(b[e.profile].label)}</span>
    </div>
    <p class="why-deck">${d(b[e.profile].blurb)}</p>
    <ol class="why-list">${t}</ol>
  </section>`}function zn(){let e=[`quickest`,`gentlest`,`bagging`],t=e.map(e=>S.plans[e]?.duration??0),n=Math.max(...t,1);return`<div class="compare-card">
    <p class="eyebrow">Three ways round</p>
    <div class="compare-rows">
      ${e.map(e=>{let t=S.plans[e];return`<button class="compare-row ${S.profile===e?`is-active`:``}" data-action="profile" data-profile="${e}">
          <span class="compare-name">${d(b[e].label)}</span>
          <span class="compare-bar"><i style="width:${t?Math.max(8,Math.round(t.duration/n*100)):0}%"></i></span>
          <span class="compare-value">${t?te(t.duration):`—`}</span>
        </button>`}).join(``)}
    </div>
    <p class="compare-note">Same list, different priorities. Pick the run that fits the day.</p>
  </div>`}function Bn(){let e=S.plan;if(!e)return Vn();let t=S.startedAt!==null,n=t?S.items.filter(e=>!S.doneItems.has(e.key)):e.items,r=t?`The rest of your run.`:e.stops.length?`${u(e.duration)}, ${y(e.distance)}.`:`A very short run.`,i=t?`${c(n.length,`item`)} left across ${c(e.stops.length,`stop`)}. Replanned from where you stopped.`:`${c(e.items.length,`item`)} across ${c(e.stops.length,`stop`)} and ${c(e.phases.length,`phase`)}. ${e.why[0]??``}`,a=e.metrics.savedSeconds,o=e.metrics.coldMinutes,s=e.stops.length;return`
  <div class="plan-page">
    ${t?`<div class="run-banner">
      <span class="live-dot"></span>
      <span><strong>Mid-run</strong> · ${c(S.doneItems.size,`item`)} handled · ${c(s,`stop`)} left</span>
      <button class="btn small primary" data-action="resume-shop">Resume the run ${v(`arrow`,14)}</button>
    </div>`:``}
    <header class="plan-head">
      <div class="plan-intro">
        <p class="kicker"><span class="rule"></span> ${t?`Live route · ${d(H())}`:`Your run · ${d(H())}`}</p>
        <h1>${d(r)}</h1>
        <p class="lede">${d(i)}</p>
      </div>
      <div class="plan-actions">
        ${Mn()}
        <div class="action-row">
          <button class="btn primary" data-action="${t?`resume-shop`:`start-shop`}">
            ${t?`Resume shopping`:`Start shopping`} ${v(`arrow`,17)}
          </button>
          <button class="btn ghost" data-action="open-group">${v(`users`,16)} Split with friends</button>
          <button class="btn ghost icon-only" data-action="open-twin" title="Open the 3D route" aria-label="Open the 3D route">${v(`cube`,17)}</button>
          <button class="btn link" data-action="home">Edit list</button>
        </div>
      </div>
    </header>

    <div class="metric-row">
      ${jn(`Door to door`,u(e.duration),`including counters & till`)}
      ${jn(`Walked`,y(e.distance),`${s} stops · ${e.breakdown.reversalsCount} reversals`)}
      ${jn(`Saved`,a>20?`${Math.round(a/60)} min`:`—`,`against list order`)}
      ${jn(`Cold window`,o>0?`${Math.round(o)} min`:`—`,`frozen → checkout`)}
    </div>

    <div class="plan-layout">
      <div class="plan-col">
        ${Rn(e)}

        <section class="phases">
          <div class="section-head">
            <div><p class="kicker"><span class="rule"></span> The route</p><h2>${c(e.phases.length,`readable phase`)}</h2></div>
            <span class="section-meta">${c(e.stops.length,`stop`)} · ${y(e.distance)}</span>
          </div>
          ${e.phases.map(t=>`
            <article class="phase">
              <div class="phase-rail"><span class="phase-num">${String(t.index).padStart(2,`0`)}</span><span class="phase-line"></span></div>
              <div class="phase-body">
                <header class="phase-head">
                  <div><p class="phase-kicker">${d(t.kicker)}</p><h3>${d(t.title)}</h3></div>
                  <span class="phase-meta">${p(t.end-t.start)} · ${Math.round(t.distance)} m</span>
                </header>
                ${t.stops.map(t=>Pn(t,e.stops.indexOf(t))).join(``)}
              </div>
            </article>`).join(``)}
        </section>

        ${In(e)}
        ${Ln(e)}
      </div>

      <aside class="map-col">
        <figure class="map-card">
          <div class="map-head">
            <div><p class="kicker light">The floor</p><h2>One look, whole run</h2></div>
            <button class="map-tool" data-action="open-twin">${v(`cube`,15)} 3D route</button>
          </div>
          <div class="map-stage">${_e({plan:e,current:t?S.current:null,doneStops:S.doneStops,trail:S.trail,anchor:t&&S.anchor?{x:S.anchor.point.x,z:S.anchor.point.z,level:S.anchor.level,label:S.anchor.label}:null,ariaLabel:`${H()} floor plan with the optimised shopping route`})}</div>
          <figcaption class="map-foot">
            <span><i class="legend-line"></i> Route</span>
            <span><i class="legend-dot"></i> Stop</span>
            <span><i class="legend-flag">${v(`flag`,12)}</i> Checkout</span>
            <span class="map-hint">${v(`info`,12)} Tap a number to jump to the stop.</span>
          </figcaption>
        </figure>

        ${t?`
          <div class="compare-card">
            <p class="eyebrow">Mid-run</p>
            <p class="midrun-line">${c(S.doneStops.length,`stop`)} done · ${c(S.items.filter(e=>!S.doneItems.has(e.key)).length,`item`)} left</p>
            <div class="mini-progress"><i style="width:${f(He())}"></i></div>
            <p class="compare-note">The route was re-solved from your last stop. Skip something and it bends again.</p>
          </div>`:zn()}

        <div class="map-notes">
          <h3>Good to know</h3>
          <ul>
            <li>${v(`clock`,14)} The clock includes service counters and the queue, not just walking.</li>
            <li>${v(`weight`,15)} Heavy items are a soft cost, not a hard “last” rule — sometimes early is smarter.</li>
            <li>${v(`refresh`,14)} Every change re-solves the remainder from where you stand.</li>
          </ul>
        </div>

        <div class="twin-teaser" data-action="open-twin">
          <div class="twin-teaser-art">${ue()}</div>
          <div><p class="eyebrow">See it for real</p><h3>${V()?`Walk the route in the 3D twin.`:`Walk the authored floor in 3D.`}</h3><span>${v(`cube`,13)} Open the store preview</span></div>
        </div>
      </aside>
    </div>
  </div>`}function Vn(){return`<div class="empty-page">
    <p class="kicker">Nothing to route yet</p>
    <h1>Start with a list.</h1>
    <p>Add a few lines and we'll walk the store before you do.</p>
    <button class="btn primary" data-action="home">Back to the list ${v(`arrow`,16)}</button>
  </div>`}function Hn(e){let t=Be();if(t<0)return null;let n=+!!e.cartStop;return e.legs[n+t]??null}function Un(e){let t=S.doneItems.has(e.key);return`<li class="shop-item ${t?`is-done`:``}" data-shop-item="${d(e.key)}">
    <button class="check-btn" data-action="toggle-item" data-key="${d(e.key)}" aria-pressed="${t}" aria-label="${t?`Unmark`:`Mark`} ${d(e.def.name)} as found">
      ${v(`check`,15)}
    </button>
    <div class="shop-item-body">
      <div class="shop-item-name">${e.qty>1?`<b>${e.qty}×</b>`:``} ${d(e.def.name)}</div>
      <div class="shop-item-tags">${l(e)}${e.def.unit?`<span class="tag tag-plain">${d(e.def.unit)}</span>`:``}</div>
    </div>
    <div class="shop-item-tools">
      <button data-action="swap-prompt" data-key="${d(e.key)}" ${t?`disabled`:``}>${v(`swap`,12)} Swap</button>
      <button data-action="move-prompt" data-key="${d(e.key)}" ${t?`disabled`:``}>${v(`move`,12)} Moved</button>
      <button data-action="skip-prompt" data-key="${d(e.key)}" ${t?`disabled`:``}>${v(`skip`,12)} Skip</button>
    </div>
  </li>`}function Wn(e,t){let n=e.stops.slice(t+1,t+4);return n.length?`<div class="up-next">
    <p class="eyebrow">Then</p>
    <ol>
      ${n.map(e=>`<li><span>${d(e.short)}</span><small>${c(e.items.length,`item`)}</small></li>`).join(``)}
    </ol>
  </div>`:``}function Gn(){let e=S.plan;if(!e)return Vn();let t=T(),n=Be(),r=!S.entryDone&&e.cartStop,i=!t&&E(),a=S.doneStops.length,o=Math.min(Ve(),a+1),s=f(He()),l=``;if(r){let t=e.stops[0];l=`<div class="shop-kicker"><span class="stop-pip">0</span> Before the first aisle</div>
      <h1>Take a ${e.cartStop?.id===`baskets`?`basket`:`cart`}.</h1>
      <p class="shop-direction">${d(e.cartStop?.shelf??`By the doors`)} · ${e.cartStop?.id===`baskets`?`A basket is enough for this list.`:`The list is heavy enough to earn wheels.`}</p>
      ${t?`<p class="shop-note">${v(`pin`,13)} First stop after this: <strong>${d(t.short)}</strong> — ${d(t.shelf??``)}</p>`:``}`}else if(i){let t=O(),n=S.initialPlan?.bagPlan??e.bagPlan;l=`<div class="shop-kicker"><span class="stop-pip">${v(`flag`,10)}</span> Last stop</div>
      <h1>${d(t.short)}.</h1>
      <p class="shop-direction">${d(t.name)} · ${p(t.serviceWait??60)} queue · ${d(n.summary)}</p>
      <p class="shop-note">${v(`bag`,13)} ${d(n.entry)}</p>`}else if(t){let n=Hn(e);l=`<div class="shop-kicker"><span class="stop-pip">${o}</span> Stop ${o} of ${Ve()} · ${d(t.zoneLabel)}</div>
      <h1>${d(t.short)}.</h1>
      <p class="shop-direction">${d(n?Fe(n):`It is only a few steps away.`)}</p>
      <p class="shop-note">${v(`pin`,13)} ${d(t.shelf??`Ask a colleague — the shelf may have moved.`)} ${t.aisle&&!(t.shelf??``).toLowerCase().includes(`aisle ${t.aisle}`)?`<span>· Aisle ${t.aisle}</span>`:``}</p>`}return`
  <div class="shop-page">
    <div class="shop-progress">
      <div class="shop-progress-left">
        <span class="live-dot"></span>
        <span class="shop-progress-label">${r?`Collecting the wheels`:i?`At the till`:`Live run`}</span>
        <span class="shop-progress-meta">${S.doneItems.size} of ${S.items.length} picked · ${c(S.skipped.length,`change`)}</span>
      </div>
      <div class="progress-track"><i style="width:${s}"></i></div>
      <button class="btn small ghost shop-pause" data-action="pause-run">${v(`pause`,13)} Pause</button>
    </div>

    <div class="shop-layout">
      <section class="shop-main">
        <div class="shop-focus">
          ${l}
        </div>

        ${r?`
          <div class="shop-entry-preview">
            ${e.stops.slice(0,3).map((e,t)=>`<div class="entry-stop"><span>${t+1}</span><div><strong>${d(e.short)}</strong><small>${c(e.items.length,`item`)}</small></div></div>`).join(``)}
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="take-cart">Got it — start the run ${v(`arrow`,18)}</button>
            <button class="btn ghost" data-action="lost">${v(`compass`,15)} Where am I?</button>
          </div>
        `:i?`
          <div class="checkout-big">
            <div class="checkout-figure">${v(`flag`,30)}</div>
            <div class="checkout-facts">
              <div><span>Lane</span><strong>${d(O().short)}</strong></div>
              <div><span>Queue</span><strong>${p(O().serviceWait??60)}</strong></div>
              <div><span>Bags</span><strong>${d(e.bagPlan.summary)}</strong></div>
            </div>
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="finish-run">Check out — finish the run ${v(`flag`,17)}</button>
            <button class="btn ghost" data-action="open-group">${v(`users`,15)} Split the next one</button>
          </div>
          <p class="shop-fine">${v(`spark`,12)} Nothing left on the list. Take your time at the till.</p>
        `:t?`
          <ul class="shop-items">
            ${t.items.map(Un).join(``)}
          </ul>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="done-stop">Done here — next stop ${v(`arrow`,18)}</button>
            <button class="btn ghost" data-action="lost">${v(`compass`,15)} Where am I?</button>
          </div>
          <p class="shop-fine">${v(`refresh`,12)} Skipped or substituted something? The route re-solves from this stop.</p>
          ${Wn(e,n)}
        `:`
          <p class="empty-note">The route is complete. Head to the checkout.</p>
          <button class="btn primary" data-action="finish-run">Finish run</button>
        `}

        <div class="shop-voice-row">
          ${Kn()}
          <button class="btn ghost small" data-action="speak-stop">${v(`sound`,14)} Read this stop</button>
        </div>

        <div class="shop-tools-mobile">
          ${qn()}
          <button class="tool-row" data-action="toggle-ptt">${v(`mic`,16)}<span><strong>Push to talk</strong><small>${S.pttOn?`On · hold to speak`:`Off · tap to enable`}</small></span></button>
        </div>
      </section>

      <aside class="shop-side">
        <figure class="map-card shop-map-card">
          <div class="map-head">
            <div><p class="kicker light">Remaining route</p><h2>${r?`The shape of the shop`:`${c(e.stops.length,`stop`)} to go`}</h2></div>
            <button class="map-tool" data-action="open-twin">${v(`cube`,15)} 3D</button>
          </div>
          <div class="map-stage">${_e({plan:e,current:t?.id??null,doneStops:S.doneStops,trail:S.trail,anchor:S.anchor?{x:S.anchor.point.x,z:S.anchor.point.z,level:S.anchor.level,label:S.anchor.label}:null,numberOffset:a,compact:!1,ariaLabel:`The remaining route through ${H()}`})}</div>
          <figcaption class="map-foot">
            <span><i class="legend-you"></i> You</span>
            <span><i class="legend-dot"></i> Next</span>
            <span><i class="legend-line"></i> Remaining</span>
          </figcaption>
        </figure>

        <div class="shop-tool-card">
          <p class="eyebrow">Hands-free</p>
          ${qn()}
          <button class="tool-row" data-action="toggle-ptt">${v(`mic`,16)}<span><strong>Push to talk</strong><small>${S.pttOn?`On · hold the mic`:`Off · tap to enable`}</small></span></button>
          <button class="tool-row" data-action="speak-stop">${v(`sound`,16)}<span><strong>Read this stop</strong><small>One instruction, out loud</small></span></button>
          <button class="tool-row" data-action="lost">${v(`compass`,16)}<span><strong>Where am I?</strong><small>Re-anchor from the nearest sign</small></span></button>
          <button class="tool-row is-quiet" data-action="pause-run">${v(`back`,16)}<span><strong>Pause the run</strong><small>Keep everything as it is</small></span></button>
        </div>
      </aside>
    </div>
  </div>`}function Kn(){return bn()?S.pttOn?`<button class="ptt-block" data-ptt type="button" aria-label="Hold to talk. Try next stop, repeat, skip, or where am I.">
    <span class="ptt-mic">${v(`mic`,18)}</span>
    <span class="ptt-copy"><strong>Hold to talk</strong><small>“Next stop” · “Repeat” · “Skip” · “Where am I?”</small></span>
    <span class="ptt-key">Hold</span>
  </button>`:`<button class="ptt-block is-off" data-action="toggle-ptt" type="button">
      <span class="ptt-mic">${v(`mic`,18)}</span>
      <span class="ptt-copy"><strong>Push to talk is off</strong><small>Tap to turn the microphone back on</small></span>
      <span class="ptt-key">Off</span>
    </button>`:`<div class="ptt-block is-unsupported">
      <span class="ptt-mic">${v(`mute`,18)}</span>
      <span class="ptt-copy"><strong>Push to talk isn't available here</strong><small>Chrome, Edge and Safari support it. The buttons below still work.</small></span>
    </div>`}function qn(){return`<button class="tool-toggle ${S.voiceOn?`is-on`:``}" data-action="voice" aria-pressed="${S.voiceOn}">
    <span class="tool-toggle-icon">${v(S.voiceOn?`sound`:`mute`,17)}</span>
    <span><strong>Voice guidance</strong><small>${S.voiceOn?`Reading each stop aloud`:`Tap to read stops aloud`}</small></span>
    <span class="switch"><i></i></span>
  </button>`}function Jn(e){let t=e.plan,n=t.stops.slice(0,4),r=t.stops.length-n.length;return`<article class="shopper-card" style="--shopper:${e.profile.colour}">
    <header class="shopper-head">
      <span class="avatar">${d(e.profile.initials)}</span>
      <div class="shopper-id">
        <h3>${d(e.profile.name)}</h3>
        <button class="pace-chip" data-action="cycle-pace" data-shopper="${d(e.profile.id)}" title="Change pace">${d(e.profile.pace)} pace ${v(`refresh`,10)}</button>
      </div>
      <button class="cart-chip ${e.profile.hasCart?`is-on`:``}" data-action="toggle-cart" data-shopper="${d(e.profile.id)}" aria-pressed="${e.profile.hasCart}">
        ${v(e.profile.hasCart?`cart`:`basket`,14)} ${e.profile.hasCart?`Cart`:`Basket`}
      </button>
    </header>
    ${e.profile.needsLift?`<p class="shopper-tag">${v(`users`,12)} Lift-friendly · quieter aisles</p>`:``}
    <div class="shopper-metrics">
      <div><span>Items</span><strong>${t.items.length}</strong></div>
      <div><span>Finish</span><strong>${h(e.finish)}</strong></div>
      <div><span>Fits in</span><strong>${d(t.bagPlan.summary)}</strong></div>
    </div>
    <ol class="shopper-stops">
      ${n.map((e,t)=>`<li><span class="shop-dot">${t+1}</span><strong>${d(e.short)}</strong><small>${c(e.items.length,`item`)}${i(e.level)>0?` · ↑`:``}</small></li>`).join(``)}
      ${r>0?`<li class="more-stops">+ ${c(r,`stop`)} more</li>`:``}
    </ol>
    <div class="shopper-foot">
      <span>${v(`pin`,12)} ${d(t.checkout.short)} rendezvous</span>
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${d(e.profile.id)}">${v(`cube`,13)} 3D route</button>
    </div>
  </article>`}function Yn(){let e=S.group;if(!e)return`<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>Add a list first.</h1>
      <p>We'll split it fairly, then bring everyone back to one till.</p>
      <button class="btn primary" data-action="home">Back to the list ${v(`arrow`,16)}</button>
    </div>`;let t=Math.max(...e.shoppers.map(e=>e.finish),1),n=e.shoppers.reduce((e,t)=>e+t.plan.items.length,0);return`
  <div class="group-page">
    <header class="group-head">
      <div class="group-intro">
        <p class="kicker"><span class="rule"></span> Group run · ${c(e.shoppers.length,`shopper`)}</p>
        <h1>Many hands.<br><em>One finish line.</em></h1>
        <p class="lede">
          ${c(n,`item`)} split by weight, pace and what each person actually
          wants to fetch. Service counters are claimed once. Everyone meets at
          ${d(e.lane)} when the last shopper is done.
        </p>
        <div class="group-actions">
          ${S.groupRun?`<button class="btn primary" data-action="${S.groupRun.endedAt?`start-group-run`:`resume-group-run`}">${v(`play`,15)} ${S.groupRun.endedAt?`Start a new room`:`Resume room ${d(S.groupRun.code)}`}</button>`:`<button class="btn primary" data-action="start-group-run">${v(`play`,15)} Start the group run</button>`}
          <button class="btn ghost" data-action="open-twin-plan" data-shopper="${d(e.shoppers[0]?.profile.id??``)}">${v(`cube`,15)} Walk ${d(e.shoppers[0]?.profile.name??`the first route`)}'s route</button>
          <button class="btn ghost" data-action="join-room-dialog">${v(`users`,15)} Join a room</button>
          <button class="btn ghost" data-action="plan">${v(`list`,15)} Back to the plan</button>
        </div>
      </div>
      <div class="group-stats">
        <div class="gs"><span>Rendezvous</span><strong>${h(e.rendezvous)}</strong><small>from the doors</small></div>
        <div class="gs"><span>Finish spread</span><strong>${Math.round(e.finishSpread*100)}%</strong><small>fastest to slowest</small></div>
        <div class="gs"><span>Shared</span><strong>${d(e.lane)}</strong><small>everyone checks out here</small></div>
      </div>
    </header>

    <section class="balance-card">
      <div class="balance-head"><div><p class="eyebrow">Fair share</p><h2>Everyone lands together.</h2></div><span>${c(n,`item`)} · ${Math.round(e.finishSpread*100)}% spread</span></div>
      <div class="balance-rows">
        ${e.shoppers.map(e=>`<div class="balance-row" style="--shopper:${e.profile.colour}">
          <span class="balance-name">${d(e.profile.name)}</span>
          <div class="balance-track"><i style="width:${Math.max(8,Math.round(e.finish/t*100))}%"></i><b style="left:${Math.max(8,Math.round(e.finish/t*100))}%"></b></div>
          <span class="balance-time">${h(e.finish)}</span>
        </div>`).join(``)}
      </div>
      <div class="balance-scale"><span>Doors</span><span>Rendezvous · ${h(e.rendezvous)}</span></div>
    </section>

    <div class="shopper-grid">
      ${e.shoppers.map(Jn).join(``)}
    </div>

    <figure class="group-map-card">
      <div class="map-head">
        <div><p class="kicker light">All three routes</p><h2>Two floors, three threads</h2></div>
        <div class="shopper-legend">
          ${e.shoppers.map(e=>`<span><i style="background:${e.profile.colour}"></i>${d(e.profile.name)}</span>`).join(``)}
        </div>
      </div>
      <div class="group-map-stage">${_e({group:e,ariaLabel:`Three shopper routes across the ${H()} floor plan`})}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Each shopper's stops</span>
        <span><i class="legend-flag">${v(`flag`,12)}</i> Shared checkout · ${d(e.lane)}</span>
        <span class="map-hint">Balance first, then the shortest way round.</span>
      </figcaption>
    </figure>

    ${e.shared.length?`<div class="shared-notes">
      ${e.shared.map(e=>`<span>${v(`spark`,13)} ${d(e)}</span>`).join(``)}
    </div>`:``}

    <div class="group-footnote">
      <p>${v(`info`,13)} Start the room to see live status. A phone that joins with the code gets this list and split automatically. With no server configured it syncs across tabs on this device; connect the included Cloudflare Worker for separate phones.</p>
      <button class="btn link" data-action="open-group" title="Re-plan with current settings">${v(`refresh`,13)} Rebalance</button>
    </div>
  </div>`}function Xn(e){return e.status===`left`?`Left the room`:e.status===`done`?`Finished`:e.status===`checkout`?`At the till`:e.index===0?`First stop`:`On the floor`}function Zn(e,t){if(t.status===`left`)return`Stops handed to the floor`;if(t.status===`done`)return`Checked out · waiting at the rendezvous`;let n=ge(e,t);return n?t.status===`checkout`?`Queue at ${n.short}`:`${n.short} · ${c(n.items.length,`item`)}${i(n.level)>0?` · ${a(n.level)}`:``}`:`Route complete`}function Qn(e){if(!e||!e.items.length)return``;let t=e.items.slice(0,2).map(e=>e.def.name),n=e.items.length-t.length;return`${t.join(`, `)}${n>0?` +${n}`:``}`}function $n(e,t,n){let r=e.plan,i=r.stops.length,a=se(e,t),o=me(e,t),s=De(e,t),c=i?Math.max(t.status===`shopping`&&a===0?3:0,Math.round(a/i*100)):0,l=ge(e,t),u=t.status===`left`?`Left the run`:t.status===`done`?`Finished`:t.status===`checkout`?`Mark checked out`:`Got it`,f=!!(l&&t.status===`shopping`&&l.items.length&&S.group?.shoppers.some(t=>t.profile.id!==e.profile.id&&n.live[t.profile.id]?.status===`shopping`));return`<article class="gl-card ${t.status===`done`?`is-done`:``} ${t.status===`left`?`is-left`:``}" style="--shopper:${e.profile.colour}">
    <header class="gl-card-head">
      <span class="avatar">${d(e.profile.initials)}</span>
      <div class="gl-card-id"><h3>${d(e.profile.name)}</h3><span>${Xn(t)}</span></div>
      <span class="gl-carry">${v(e.profile.hasCart?`cart`:`basket`,13)} ${e.profile.hasCart?`Cart`:`Basket`}</span>
    </header>
    <div class="gl-next">
      <span class="gl-next-label">${t.status===`done`?`At the rendezvous`:t.status===`left`?`Off the floor`:t.status===`checkout`?`Next`:`Next stop`}</span>
      <strong>${d(Zn(e,t))}</strong>
      ${l&&t.status===`shopping`?`<small>${d(l.zoneLabel)}${l.shelf?` · ${d(l.shelf)}`:``}</small>`:`<small>${t.status===`left`?`Their remaining stops were handed over.`:`${d(r.checkout.short)} · the group meets here`}</small>`}
      ${l&&t.status===`shopping`&&l.items.length?`<span class="gl-next-items">${d(Qn(l))}</span>`:``}
    </div>
    <div class="gl-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${i}" aria-valuenow="${a}" aria-label="${d(e.profile.name)}'s stops">
      <i style="width:${c}%"></i>
    </div>
    <div class="gl-meta">
      <span><strong>${a}</strong> / ${i} stops</span>
      <span><strong>${o}</strong> / ${r.items.length} items</span>
      <span class="${t.delay?`is-late`:``}">${t.status===`done`?`Done`:t.status===`left`?`Out`:`~${h(s)} left${t.delay?` · +${h(t.delay)}`:``}`}</span>
    </div>
    <div class="gl-card-foot">
      <button class="btn ${t.status===`done`||t.status===`left`?`ghost`:`primary`} small" data-action="group-advance" data-shopper="${d(e.profile.id)}" ${t.status===`done`||t.status===`left`?`disabled`:``}>
        ${v(t.status===`done`||t.status===`left`?`check`:`arrow`,14)} ${u}
      </button>
      ${f?`<button class="mini-action" data-action="claim-prompt" data-shopper="${d(e.profile.id)}">${v(`tag`,13)} Claim item</button>`:``}
      ${t.status===`shopping`&&l?`<button class="mini-action" data-action="handoff-prompt" data-shopper="${d(e.profile.id)}">${v(`users`,13)} Hand off</button>`:``}
      ${t.status===`shopping`?`<button class="mini-action" data-action="leave-prompt" data-shopper="${d(e.profile.id)}">${v(`door`,13)} Leave</button>`:``}
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${d(e.profile.id)}">${v(`cube`,13)} 3D route</button>
    </div>
  </article>`}function er(){let e=S.group,t=S.groupRun;if(S.joiningRoom&&(!e||!t))return`<div class="group-live-page join-page">
      <div class="join-card">
        <span class="join-mark">${v(`users`,28)}</span>
        <p class="kicker"><span class="rule"></span> Group run · room ${d(S.joiningRoom)}</p>
        <h1>Waiting for<br><em>the room.</em></h1>
        <p class="lede">The host is sending the list, the shopper split and the routes. Keep this tab open — the room will fill itself in.</p>
        <div class="join-dots" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="join-actions">
          <button class="btn ghost" data-action="cancel-join">${v(`arrow`,15)} Leave the room</button>
          <button class="btn ghost" data-action="connect-sync">${v(`cloud`,15)} Room server</button>
        </div>
        <p class="join-note">${v(`lock`,13)} The room shares the list, names and stop progress — not prices, receipts or audio.</p>
      </div>
    </div>`;if(!e||!t)return`<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>No live room yet.</h1>
      <p>Split the list first, then start the run to see everyone on the floor.</p>
      <button class="btn primary" data-action="open-group">${v(`users`,16)} Plan the group run</button>
    </div>`;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`done`).length,r=Ee(t,e),i=((t.endedAt??Date.now())-t.startedAt)/1e3,a=e.shoppers.reduce((e,n)=>e+me(n,t.live[n.profile.id]??{profileId:n.profile.id,index:0,status:`shopping`,updatedAt:0}),0),o=e.shoppers.reduce((e,t)=>e+t.plan.items.length,0),s=[...t.handoffs??[]].sort((e,t)=>t.seq-e.seq)[0],l=[...t.claims??[]].sort((e,t)=>t.seq-e.seq)[0],u=[...t.rebalances??[]].sort((e,t)=>t.seq-e.seq)[0],f=s?e.shoppers.flatMap(e=>e.plan.stops).find(e=>e.id===s.stopId):null,p=s?e.shoppers.find(e=>e.profile.id===s.from):null,m=s?e.shoppers.find(e=>e.profile.id===s.to):null,g=l?e.shoppers.flatMap(e=>e.plan.stops).flatMap(e=>e.items).find(e=>e.key===l.itemKey):null,_=l?e.shoppers.find(e=>e.profile.id===l.from):null,ee=l?e.shoppers.find(e=>e.profile.id===l.to):null,y=[s&&f&&p&&m?{kind:`handoff`,seq:s.seq}:null,l&&g&&_&&ee?{kind:`claim`,seq:l.seq}:null,u?{kind:`rebalance`,seq:u.seq}:null].filter(e=>!!e).sort((e,t)=>t.seq-e.seq)[0],ne=S.syncStatus===`live`?`Cloud room live`:S.syncStatus===`connecting`?`Joining the cloud room`:S.syncStatus===`error`?`Cloud room reconnecting`:`Same-browser demo`;return`
  <div class="group-live-page">
    <header class="gl-head">
      <div class="gl-head-copy">
        <p class="kicker"><span class="rule"></span> Group run · room ${d(t.code)}</p>
        <h1>${r?`Everyone is in.`:`The run is live.`}<br><em>${r?`One trolley each, one till.`:`Three aisles, one finish line.`}</em></h1>
        <p class="lede">
          ${r?`${c(o,`item`)} picked across ${c(e.shoppers.length,`shopper`)} in ${h(i)}. The receipt is ready when you are.`:`Each phone follows its own route. Confirm a stop here and the rest of the group sees it. Everyone meets at the same lane.`}
        </p>
        <div class="gl-actions">
          ${r?`<button class="btn primary" data-action="start-over">${v(`refresh`,15)} Shop it again</button>
               <button class="btn ghost" data-action="home">${v(`list`,15)} A new list</button>`:`<button class="btn ghost" data-action="copy-code">${v(`link`,15)} Copy room ${d(t.code)}</button>
               <button class="btn ghost" data-action="toggle-group-auto">${v(t.auto?`pause`:`play`,15)} ${t.auto?`Pause demo`:`Auto demo`}</button>
               <button class="btn ghost" data-action="finish-group-run">${v(`flag`,15)} End run</button>
               <button class="btn link" data-action="rebalance-prompt">${v(`route`,14)} Re-split the rest</button>
               <button class="btn link" data-action="delay-prompt">${v(`clock`,14)} Running late?</button>`}
          <button class="btn link" data-action="open-group">${v(`settings`,14)} Rebalance the plan</button>
        </div>
      </div>
      <div class="gl-stats">
        <div class="gl-stat"><span>Elapsed</span><strong data-group-clock>${te(i)}</strong><small>since the doors</small></div>
        <div class="gl-stat"><span>Picked</span><strong>${a}<i> / ${o}</i></strong><small>across the group</small></div>
        <div class="gl-stat"><span>Checked out</span><strong>${n}<i> / ${e.shoppers.length}</i></strong><small>at ${d(e.lane)}</small></div>
      </div>
    </header>

    ${r?`<div class="gl-finish-banner">
      <span class="gl-finish-mark">${v(`check`,24)}</span>
      <div><strong>${c(o,`item`)} in ${c(e.shoppers.length,`bag`)}.</strong><small>Planned rendezvous ${h(e.rendezvous)} · actual ${h(i)} · ${Math.round(e.finishSpread*100)}% planned spread.</small></div>
      <button class="btn ghost small" data-action="open-twin">${v(`cube`,14)} See the store</button>
    </div>`:``}

    ${y?.kind===`handoff`&&f&&p&&m?`<div class="gl-handoff">
      <span class="gl-handoff-mark">${v(`users`,16)}</span>
      <div><strong>${d(f.short)} handed to ${d(m.profile.name)}.</strong><small>${d(p.profile.name)}'s route and ${d(m.profile.name)}'s route were rebuilt in their new order.</small></div>
      <span class="gl-handoff-seq">#${s.seq}</span>
    </div>`:``}

    ${y?.kind===`claim`&&g&&_&&ee?`<div class="gl-handoff is-claim">
      <span class="gl-handoff-mark">${v(`tag`,16)}</span>
      <div><strong>${d(g.def.name)} claimed by ${d(ee.profile.name)}.</strong><small>One line moved from ${d(_.profile.name)}'s next stop; both routes were re-solved.</small></div>
      <span class="gl-handoff-seq">#${l.seq}</span>
    </div>`:``}

    ${y?.kind===`rebalance`&&u?`<div class="gl-handoff is-rebalance">
      <span class="gl-handoff-mark">${v(`route`,16)}</span>
      <div><strong>The remaining stops were re-split.</strong><small>${c(u.stops,`unvisited stop`)} reordered across ${c(e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`).length,`shopper`)}; longest finish ${h(e.rendezvous)}.</small></div>
      <span class="gl-handoff-seq">#${u.seq}</span>
    </div>`:``}

    <div class="gl-grid">
      ${e.shoppers.map(e=>$n(e,t.live[e.profile.id]??{profileId:e.profile.id,index:0,status:`shopping`,updatedAt:t.startedAt},t)).join(``)}
    </div>

    <figure class="group-map-card live-map-card">
      <div class="map-head">
        <div><p class="kicker light">${r?`The run, complete`:`Live on the floor`}</p><h2>${r?`Three threads, one till`:`Where everyone is now`}</h2></div>
        <div class="shopper-legend">
          ${e.shoppers.map(e=>`<span><i style="background:${e.profile.colour}"></i>${d(e.profile.name)}</span>`).join(``)}
        </div>
      </div>
      <div class="group-map-stage">${_e({group:e,groupRun:t,ariaLabel:`Live positions of every shopper in ${H()}`})}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Next stop</span>
        <span>${v(`flag`,12)} Everyone checks out at ${d(e.lane)}</span>
        <span class="map-hint">${t.auto?`Auto demo is moving the group.`:`Tap a shopper's next stop to move them on.`}</span>
      </figcaption>
    </figure>

    <div class="sync-card is-${S.syncStatus}">
      <span class="sync-dot"></span>
      <div class="sync-copy">
        <strong>${ne}</strong>
        <small>${S.syncStatus===`live`?`Every tap travels through the Cloudflare room. Close a tab and the run keeps going.`:S.syncStatus===`local`?`Open this page in a second tab to see the same room move. For phones, connect the included Cloudflare Worker and join with the room code — the list comes with it.`:S.syncDetail}</small>
      </div>
      <button class="btn ghost small" data-action="connect-sync">${v(`cloud`,14)} ${S.syncStatus===`live`?`Change room server`:`Connect sync`}</button>
    </div>
  </div>`}function tr(e){return(e.def.price??0)*e.qty}function nr(){let e=S.initialPlan??S.plan;if(!e)return`<div class="empty-page"><p class="kicker">Nothing shopped yet</p><h1>Let's plan a run.</h1><button class="btn primary" data-action="home">Back to the list</button></div>`;let t=S.skipped.filter(e=>e.reason!==`swapped`),n=new Set(t.map(e=>e.item.key)),r=S.items.filter(e=>!n.has(e.key)),i=r.reduce((e,t)=>e+tr(t),0),a=r.some(e=>(e.def.price??0)>0),o=new Date,s=r.map(e=>`<li>
    <span class="receipt-qty">${e.qty}×</span>
    <span class="receipt-name">${d(e.def.name)}<small>${d(e.def.brand??H())}</small></span>
    <span class="receipt-price">${e.def.price?`£${tr(e).toFixed(2)}`:`—`}</span>
  </li>`).join(``);return`
  <div class="recap-page">
    <header class="recap-head">
      <div>
        <p class="kicker"><span class="rule"></span> Run complete · ${o.toLocaleDateString([],{weekday:`long`,day:`numeric`,month:`long`})}</p>
        <h1>That's the shop.<br><em>Go home lighter.</em></h1>
        <p class="lede">${c(r.length,`line`)} picked${t.length?`, ${c(t.length,`line`)} left behind`:``}, ${c(e.phases.length,`phase`)} walked, and one smooth exit through ${d(e.checkout.short)}.</p>
        <div class="recap-actions">
          <button class="btn primary" data-action="start-over">${v(`refresh`,16)} Shop it again</button>
          <button class="btn ghost" data-action="home">${v(`list`,15)} A new list</button>
          <button class="btn ghost" data-action="open-group">${v(`users`,15)} Split it next time</button>
        </div>
      </div>
      <div class="recap-stats">
        <div><span>Planned time</span><strong>${h(e.duration)}</strong></div>
        <div><span>Walked</span><strong>${y(e.distance)}</strong></div>
        <div><span>Cold window</span><strong>${e.metrics.coldMinutes?`${Math.round(e.metrics.coldMinutes)} min`:`—`}</strong></div>
        <div><span>Against list order</span><strong>${e.metrics.savedSeconds>20?`saved ${Math.round(e.metrics.savedSeconds/60)} min`:`even`}</strong></div>
        <div><span>Stops</span><strong>${e.stops.length}</strong></div>
        <div><span>Checkout</span><strong>${d(e.checkout.short)}</strong></div>
      </div>
    </header>

    <div class="recap-grid">
      <figure class="recap-map">
        <div class="map-head"><div><p class="kicker light">The shape of the day</p><h2>${S.trail.length>1?`The path you walked`:`Your route`}</h2></div><span class="map-tool static">${c(e.stops.length,`stop`)}</span></div>
        <div class="map-stage">${S.trail.length>1?be(S.trail,S.doneStops):_e({plan:e})}</div>
        <figcaption class="map-foot"><span><i class="legend-line"></i> Your run</span>${S.doneStops.length?`<span><i class="legend-dot"></i> ${c(S.doneStops.length,`stop`)} visited</span>`:``}</figcaption>
      </figure>

      <div class="receipt-wrap">
        <div class="receipt">
          <header>
            <span class="receipt-mark">${wn}</span>
            <h2>GroceryRun</h2>
            <p>${d(H())} · ${d(Tn())}</p>
            <p>${o.toLocaleDateString([],{day:`2-digit`,month:`short`,year:`numeric`})} · ${o.toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}</p>
          </header>
          <div class="receipt-rule"></div>
          <ul class="receipt-list">${s}</ul>
          <div class="receipt-rule"></div>
          <div class="receipt-total"><span>${c(r.length,`item`)}</span><strong>${a?`£${i.toFixed(2)}`:`—`}</strong></div>
          <div class="receipt-rule dashed"></div>
          <p class="receipt-note">${e.why[0]??`A calmer way round.`}</p>
          <p class="receipt-barcode" aria-hidden="true"></p>
          <p class="receipt-thanks">Thank you — come back soon.</p>
        </div>
        ${t.length?`<div class="skipped-card">
          <p class="eyebrow">Left behind</p>
          <ul>${t.map(e=>`<li><span>${d(e.item.def.name)}</span><small>${d(e.reason===`unavailable`?`out of stock`:e.reason)}</small></li>`).join(``)}</ul>
          <p>Nothing wasted — it wasn't in the basket.</p>
        </div>`:``}
      </div>
    </div>

    <div class="recap-foot">
      <span>${v(`leaf`,14)} Heavy base · cold clustered · soft on top</span>
      <span>${v(`cube`,14)} The route lives on in the 3D ${V()?`twin`:`preview`}</span>
      <button class="btn link" data-action="open-twin">${v(`arrow`,13)} Walk it</button>
    </div>
  </div>`}var rr={home:Dn,plan:Bn,shop:Gn,group:Yn,"group-live":er,recap:nr},U=null,ir=!1;function ar(){if(!(`speechSynthesis`in window))return null;let e=window.speechSynthesis.getVoices();return e.length?e.find(e=>/en-IN/i.test(e.lang)&&/veena|ravi|heera|india/i.test(e.name))??e.find(e=>/en-IN/i.test(e.lang))??e.find(e=>/en-GB/i.test(e.lang)&&/serena|kate|daniel|sonia|libby/i.test(e.name))??e.find(e=>/en-GB/i.test(e.lang))??e.find(e=>/en-US/i.test(e.lang)&&/samantha|ava|allison/i.test(e.name))??e.find(e=>/^en/i.test(e.lang))??e[0]??null:null}var or=()=>`speechSynthesis`in window&&typeof SpeechSynthesisUtterance<`u`;function W(){if(or()&&!ir){ir=!0;try{let e=new SpeechSynthesisUtterance(` `);e.volume=0,e.rate=2,window.speechSynthesis.speak(e),window.speechSynthesis.cancel(),U=ar(),window.speechSynthesis.addEventListener?.(`voiceschanged`,()=>{U=ar()})}catch{}}}function G(e){if(or())try{W(),window.speechSynthesis.cancel();let t=new SpeechSynthesisUtterance(e);U??=ar(),U&&(t.voice=U),t.lang=U?.lang??`en-IN`,t.rate=.98,t.pitch=1.02,t.volume=1,window.speechSynthesis.speak(t)}catch{}}function K(){if(or())try{window.speechSynthesis.cancel()}catch{}}var sr=document.getElementById(`view`),cr=document.getElementById(`topbar`),lr=document.getElementById(`toast`);document.getElementById(`overlay-root`);var ur=0,dr=null,fr=0,pr=null,q=null,mr=``,hr=0;function gr(e=S.groupRun,t=`snapshot`,n=!0){if(!e)return;let r=yr(e.code);n&&r?.publish(Ce(e),t)}function _r(e){yr(e)}var vr=!1;function yr(e){let t=hn();return q&&q.room===e&&mr===t?q:(q?.close(),mr=t,Dt(t?`connecting`:`local`,t?`Cloud room`:`This browser`),q=new vn(e,t,{onRun:e=>{let t=!!S.joiningRoom,n=!!e.brief&&S.roomBriefKey!==pt(e.brief),r=()=>{let n=Ct(e);n?(S.screen===`group-live`&&Z(),t&&X(`Room ${n.code} loaded. The list and the split came with it.`,4200)):X(`That room snapshot did not match this store. Ask the host for a fresh code.`)};n&&!vr?(vr=!0,Tr(`The room is handing over the list`,r).finally(()=>{vr=!1})):r()},onStatus:(e,t)=>{Dt(e,t),e===`live`&&S.groupRun&&q?.publish(Ce(S.groupRun),`snapshot`),S.screen===`group-live`&&Z()},onHello:()=>{S.groupRun&&q&&q.publish(Ce(S.groupRun),`snapshot`)}}))}function J(e=`snapshot`){S.groupRun&&q&&q.publish(Ce(S.groupRun),e)}function br(e){return S.group?.shoppers.find(t=>t.profile.id===e)?.profile.name??`That shopper`}function Y(){window.clearInterval(hr),hr=0}function xr(){Y(),hr=window.setInterval(()=>{if(!S.groupRun?.auto||S.screen!==`group-live`||!S.group){Y();return}let e=S.group,t=e.shoppers.filter(e=>{let t=S.groupRun?.live[e.profile.id]?.status;return t===`shopping`||t===`checkout`});if(!t.length)Y();else{for(let e of t)_t(e.profile.id);J(),Z(),S.groupRun&&Ee(S.groupRun,e)&&(Y(),X(`Everyone is in. The group run is complete.`))}},1800)}function Sr(){document.querySelectorAll(`.install-btn`).forEach(e=>{e.hidden=!pr})}function X(e,t=3400){lr&&(lr.innerHTML=`<span class="toast-mark">${v(`spark`,15)}</span><span>${d(e)}</span>`,lr.classList.add(`is-on`),window.clearTimeout(ur),ur=window.setTimeout(()=>lr.classList.remove(`is-on`),t))}function Z(){cr.innerHTML=En(S.screen),Sr();let e=dr!==S.screen;sr.innerHTML=rr[S.screen](),document.body.dataset.screen=S.screen,e&&(window.scrollTo({top:0,behavior:`instant`}),dr=S.screen),qt()}function Cr(){let e=Ue(S.rawList),t=document.getElementById(`list-count`);t&&(t.textContent=e.items.length?String(e.items.length):`—`);let n=document.getElementById(`list-preview`);n&&(n.innerHTML=kn(S.rawList))}var wr=e=>new Promise(t=>window.setTimeout(t,e));async function Tr(e,t){let n=document.getElementById(`veil`),r=document.getElementById(`veil-note`);if(!n||!r)return t();r.textContent=e,n.hidden=!1,requestAnimationFrame(()=>n.classList.add(`is-on`)),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(()=>e())));let i=performance.now(),a;try{a=t()}finally{let e=Math.max(0,460-(performance.now()-i));e&&await wr(e),n.classList.remove(`is-on`),window.setTimeout(()=>{n.hidden=!0},240)}return a}function Er(){if(S.screen!==`plan`)return;let e=[`quickest`,`gentlest`,`bagging`].map(e=>S.plans[e]?.duration??0),t=Math.max(...e,1);document.querySelectorAll(`.profile-tabs [data-profile]`).forEach(e=>{let t=e.dataset.profile,n=S.plans[t],r=e.querySelector(`small`);r&&(r.textContent=n?te(n.duration):`—`)}),document.querySelectorAll(`.compare-row[data-profile]`).forEach(e=>{let n=e.dataset.profile,r=S.plans[n],i=e.querySelector(`.compare-value`);i&&(i.textContent=r?te(r.duration):`—`);let a=e.querySelector(`.compare-bar i`);a&&(a.style.width=r?`${Math.max(8,Math.round(r.duration/t*100))}%`:`0%`)})}function Dr(){let e=[`quickest`,`gentlest`,`bagging`].filter(e=>!S.plans[e]);if(!e.length)return;let t=()=>{if(S.screen!==`plan`||!S.items.length||S.startedAt)return;let n=e.shift();if(n){try{S.plans={...S.plans,[n]:Or(n)},Er()}catch{return}e.length&&window.setTimeout(t,90)}};window.setTimeout(t,160)}function Or(e){return s(S.items,e)}function kr(){let e=S.plan;if(!e)return null;if(!S.entryDone&&e.cartStop)return`First, take a ${e.cartStop.id===`baskets`?`basket`:`cart`}. ${e.cartStop.shelf??``}. Then we'll start the run.`;let t=T();if(t){let n=Be(),r=+!!e.cartStop,i=e.legs[r+n]??null,a=i?Fe(i):``,o=c(t.items.filter(e=>!S.doneItems.has(e.key)).length,`item`);return`Stop ${S.doneStops.length+1}. ${t.short}. ${a} ${o} to find.`}if(E()){let e=O();return`That's everything. Head to ${e.name} and check out. The queue is about ${Math.round((e.serviceWait??60)/60)} minutes.`}return null}function Q(){if(!S.voiceOn)return;W();let e=kr();e&&G(e)}var $=null,Ar=0,jr=`“Next stop” · “Repeat” · “Skip” · “Where am I?”`;function Mr(e){document.querySelectorAll(`[data-ptt]`).forEach(t=>{t.classList.toggle(`is-listening`,e===`listening`);let n=t.querySelector(`.ptt-copy strong`),r=t.querySelector(`.ptt-copy small`);n&&(n.textContent=e===`listening`?`Listening…`:`Hold to talk`),r&&(r.textContent=e===`listening`?`Speak now, then let go`:jr),t.setAttribute(`aria-pressed`,String(e===`listening`))})}function Nr(){return T()?.items.find(e=>!S.doneItems.has(e.key))??S.items.find(e=>!S.doneItems.has(e.key))??null}function Pr(e,t){let n=S.plan;if(!n)X(`There is no route open yet.`);else switch(e){case`next`:if(!S.entryDone&&n.cartStop){Ye(),Z(),X(`Cart in hand.`),G(`Cart in hand. First stop is up.`);return}if(E()){at(),K(),Z(),G(`That's the shop. Nicely done.`);return}if(T()){let e=T();$e(),Z(),X(`${e?.short??`Stop`} done. Route re-solved.`),Q()}else X(`The route is complete. Head to the checkout.`);return;case`repeat`:{let e=kr();e?G(e):X(`Nothing to read yet. Add a list or start the run.`);return}case`lost`:Lt(),G(`Find the nearest sign or shelf tag on screen, then tap it.`);return;case`skip`:{let e=Nr();if(!e){X(`Nothing left to skip.`);return}Ft(e.key),G(`Leave the ${e.def.name} behind? Say yes to confirm.`);return}case`swap`:{let e=Nr();if(!e){X(`Nothing left to substitute.`);return}Nt(e.key),G(`Here are substitutes for ${e.def.name}. Tap one, or say no.`);return}case`found`:{let e=Nr();if(!e){X(`Everything on this route is already checked off.`);return}et(e.key),Z(),X(`Marked ${e.def.name}.`),G(`${e.def.name} marked as found.`);return}case`pause`:S.screen=`plan`,K(),Z(),X(`Run paused. Everything is where you left it.`);return;case`checkout`:if(E()){let e=O();G(`Head to ${e.name}. The queue is about ${Math.round((e.serviceWait??60)/60)} minutes.`)}else{let e=S.items.filter(e=>!S.doneItems.has(e.key)).length;G(`${e} ${e===1?`item`:`items`} left before checkout.`)}return;case`bag`:{let e=S.initialPlan?.bagPlan??n.bagPlan;G(`${e.summary}. ${e.tips[0]??``}`);return}case`start`:if(!S.plan){X(`Add a list first.`);return}Je(),Z(),Q();return;case`mute`:ot(!1),K(),Z(),X(`Voice guidance off. Push to talk still listens when held.`);return;case`unmute`:ot(!0),W(),Z(),G(`Voice on.`);return;case`help`:G(Cn),X(Cn,5200);return;case`yes`:{let e=document.querySelector(`dialog.gr-dialog[open]`);if(!e){X(`Nothing to confirm.`);return}let t=e.querySelector(`[data-action="skip-item"], [data-action="voice-enable"], [data-action="confirm-group"], [data-action="open-group"]`);t?t.click():X(`Tap the option you want. A substitute needs one tap.`);return}case`no`:document.querySelector(`dialog.gr-dialog[open]`)?k():X(`Nothing open to cancel.`);return;default:X(`I didn't catch that. ${Cn}`,5200);return}}function Fr(){S.screen===`shop`?S.pttOn?bn()?$||(W(),Ar=performance.now(),$=xn({onStart:()=>Mr(`listening`),onInterim:e=>{let t=document.querySelector(`[data-ptt] .ptt-copy small`);t&&(t.textContent=`“${e}”`)},onResult:e=>{$=null,Mr(`idle`),X(`Heard “${e}”`),Pr(Sn(e),e)},onError:e=>{$=null,Mr(`idle`),e===`not-allowed`||e===`service-not-allowed`?X(`Microphone permission was declined. Allow it in the browser, or use the buttons.`):e===`no-speech`?X(`I did not hear anything. Hold the mic and speak.`):e!==`aborted`&&X(`Voice input needs a moment. Try again, or use the buttons.`)},onEnd:()=>{$=null,Mr(`idle`)}}),$||X(`The microphone could not start. Use the buttons instead.`)):X(`Push to talk is not available in this browser. Use the buttons instead.`):X(`Push to talk is off. Turn it on in the hands-free card.`):X(`Open a run first, then hold to talk.`)}function Ir(){if(!$)return;let e=Math.max(0,420-(performance.now()-Ar)),t=$;e?window.setTimeout(()=>t.stop(),e):t.stop()}function Lr(){let e=hn();A(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Group sync</p>
      <h2>One room.<br><em>Every phone.</em></h2>
      <p class="dialog-lede">GroceryRun ships with a tiny Cloudflare Worker for live group rooms. Deploy it on the free plan, paste the workers.dev URL here, and each phone keeps its own route while the room stays in step.</p>
    </div>
    <label class="field"><span>Room server URL</span><input id="sync-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://groceryrun-sync.you.workers.dev" value="${d(e)}" /></label>
    <div class="sync-steps">
      <span>${v(`cloud`,15)} <code>cd services/sync && npx wrangler deploy</code></span>
      <span>${v(`lock`,15)} The room shares the list, names and stop progress — never prices, receipts or audio.</span>
      <span>${v(`users`,15)} Without a server, open a second tab to try the same room.</span>
      <span>${v(`list`,15)} Joining by code brings the host's list and split; nothing to retype.</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep local</button>
      ${e?`<button class="btn ghost" data-action="clear-sync">Disconnect</button>`:``}
      <button class="btn primary" data-action="save-sync">${v(`cloud`,15)} Connect</button>
    </div>
  `)}function Rr(){return S.plan?!0:(X(`Add a list first — then we can plan the run.`),!1)}async function zr(){let e=S.rawList.trim();if(!e){X(`Write a few items first.`),document.getElementById(`list-input`)?.focus();return}let t=Ue(e);if(!t.items.length){X(`We could not place any of those lines yet. Pick a suggestion or add a simpler line.`);return}let n=S.profile;await Tr(`Placing ${c(t.items.length,`item`)} across the store`,()=>{Ge(e,n)}),S.unresolved.length&&X(`${c(S.unresolved.length,`line`)} left off — add a match from the list screen.`,4200),Z(),Dr(),S.plan&&L(S.plan,`The route, in 3D`,{mode:`plan`,onRefresh:Z,onAnnounce:Q,onToast:X})}async function Br(e){e!==S.profile&&(!S.startedAt&&S.plans[e]?(S.profile=e,S.plan=S.plans[e],Z()):Rr()&&(await Tr(`Weighing the ${b[e].label.toLowerCase()} profile`,()=>qe(e)),Z(),Er()))}async function Vr(){S.items.length?(await Tr(`Balancing three shoppers`,()=>ut()),Z()):X(`A list first — then we can split it.`)}function Hr(e,t){let n=t.dataset.key??``,r=t.dataset.profile;switch(e){case`home`:S.screen=`home`,K(),Z(),Cr();return;case`nav-plan`:if(!S.plan){X(`No route yet.`);return}S.screen=`plan`,K(),Z();return;case`plan`:if(!S.plan)return;S.screen=`plan`,Z();return;case`sample`:{let e=Ie[Number(t.dataset.sample??-1)];if(!e)return;S.rawList=e.list,C(),Z();return}case`resolve`:{let e=t.dataset.raw??``,n=t.dataset.item??``;if(!e||!n)return;S.overrides[e]=n,S.ignored=S.ignored.filter(t=>t!==e),We(),Cr();return}case`ignore-unresolved`:{let e=t.dataset.raw??``;e&&!S.ignored.includes(e)&&S.ignored.push(e),Cr();return}case`start-shop`:case`resume-shop`:case`resume-or-start`:if(!Rr())return;Je(),Z(),Q(),L(S.plan,`The rest of your route`,{mode:`shop`,onRefresh:Z,onAnnounce:Q,onToast:X});return;case`pause-run`:S.screen=`plan`,K(),Z(),X(`Run paused. Everything is where you left it.`);return;case`profile`:r&&Br(r);return;case`join-room-dialog`:A(`
        <div class="dialog-head">
          <p class="kicker"><span class="rule"></span> Join the group</p>
          <h2>Someone else<br><em>started the run.</em></h2>
          <p class="dialog-lede">Enter the room code. The room brings its list, the shopper split and the live routes — nothing to retype. No account, no phone number.</p>
        </div>
        <label class="field"><span>Room code</span><input id="room-code" type="text" inputmode="latin" autocomplete="off" spellcheck="false" maxlength="8" placeholder="7K2M" style="text-transform:uppercase;letter-spacing:.18em;font-size:18px" /></label>
        <div class="sync-steps">
          ${v(`list`,15)} <span>The host's list replaces the one on this phone.</span>
          ${v(`lock`,15)} <span>The room shares the list, names and stop progress — not prices, receipts or audio.</span>
        </div>
        <div class="dialog-actions">
          <button class="btn ghost" data-close>Not now</button>
          <button class="btn primary" data-action="join-room">${v(`users`,15)} Join room</button>
        </div>
      `);return;case`join-room`:{let e=(document.getElementById(`room-code`)?.value??``).trim().toUpperCase();if(!/^[A-Z0-9]{3,8}$/.test(e)){X(`That room code looks short. It is four letters or digits.`);return}mt(e),k(),_r(e),Z(),X(`Joining room ${e}. Asking the host for the list and the routes…`,4200),window.setTimeout(()=>{S.joiningRoom===e&&X(`Room ${e} is quiet. Keep the host tab open, or check the room server.`,5e3)},9e3);return}case`handoff-prompt`:{let e=t.dataset.shopper??``;e&&zt(e);return}case`claim-prompt`:{let e=t.dataset.shopper??``;e&&Bt(e);return}case`claim-item`:{let e=wt(t.dataset.from??``,t.dataset.to??``,t.dataset.key??``);if(!e){X(`That line already moved. Check the room and try again.`);return}k(),J(),Z(),X(`${e.item.def.name} claimed by ${e.to.name}.${e.emptied?` ${e.from.name}'s stop is cleared.`:``} Both routes re-solved.`,4200);return}case`rebalance-prompt`:Vt();return;case`rebalance-run`:{let e=Tt();if(!e){k(),X(`There is nothing left to re-split. Everyone is at the till or finished.`);return}k(),J(),Z(),X(`${c(e.rebalance.stops,`stop`)} re-split${e.moved?`, ${e.moved} moved across shoppers`:``}. Longest finish ${e.longest<90?`${Math.round(e.longest)} sec`:`${Math.round(e.longest/60)} min`}.`,4800);return}case`delay-prompt`:Ht();return;case`set-delay`:{let e=t.dataset.shopper??``,n=yt(e,Number(t.dataset.seconds??0));if(!n){X(`That shopper is no longer on the floor.`);return}let r=n.live[e];J(),Z(),Ht(),X(r?.delay?`${br(e)} is marked ${Math.round((r.delay??0)/60)} min late. Re-split the rest to rebalance.`:`${br(e)} is back on time.`);return}case`leave-prompt`:{let e=t.dataset.shopper??``;e&&Ut(e);return}case`leave-run`:{let e=Et(t.dataset.shopper??``);if(!e){k(),X(`That shopper cannot leave now. Check the room.`);return}k(),J(),Z(),X(`${e.left.name} left the run. ${c(e.moved,`stop`)} moved to the floor; both routes rebuilt.`,4600);return}case`handoff-stop`:{let e=St(t.dataset.from??``,t.dataset.to??``);if(!e){X(`That stop has already moved. Check the room and try again.`);return}k(),J(),Z(),X(`${e.stop.short} handed to ${e.to.name}. Both routes re-solved.`,4200);return}case`cancel-join`:q?.close(),q=null,mr=``,ht(),Dt(`local`,`This browser`),Z(),X(`Left the room. The host keeps their run.`);return;case`start-group-run`:{let e=dt();if(!e){X(`Add a list first.`);return}gr(e,`start`),Z(),X(`Room ${e.code} is open. Everyone meets at ${S.group?.lane??`the checkout`}.`);return}case`resume-group-run`:if(!S.groupRun)return;bt(),gr(S.groupRun,`snapshot`),Z(),S.groupRun.auto&&xr(),X(`Room ${S.groupRun.code} is back. Everyone keeps their place.`);return;case`group-advance`:{let e=t.dataset.shopper??``;if(!e||!S.groupRun)return;let n=_t(e);if(!n)return;J(),Z(),S.group&&Ee(n,S.group)&&(Y(),X(`Everyone is in. Nicely run.`));return}case`toggle-group-auto`:{if(!S.groupRun)return;let e=!S.groupRun.auto;vt(e),J(),Z(),e?(xr(),X(`Auto demo on. The group will move every couple of seconds.`)):(Y(),X(`Auto demo paused. Step anyone on with their next-stop button.`));return}case`finish-group-run`:if(!S.groupRun)return;Y(),xt(),J(),Z(),X(`Group run closed. The plan is still here.`);return;case`copy-code`:{let e=S.groupRun?.code??``;if(!e)return;navigator.clipboard?.writeText(e).then(()=>X(`Room ${e} copied. Share it with the group.`),()=>X(`Room code: ${e}`));return}case`connect-sync`:Lr();return;case`save-sync`:{let e=_n(document.getElementById(`sync-url`)?.value??``);gn(e),k(),S.groupRun&&gr(S.groupRun,`snapshot`),Z(),X(e?`Cloud room connected. The code now works across phones.`:`Local mode. Two tabs on this device still sync.`);return}case`clear-sync`:gn(``),k(),S.groupRun&&gr(S.groupRun,`snapshot`),Z(),X(`Back to the same-browser room.`);return;case`open-group`:Vr();return;case`confirm-group`:k(),Vr();return;case`toggle-cart`:{let e=t.dataset.shopper??``;if(!e)return;Ot(e),Z();return}case`cycle-pace`:{let e=t.dataset.shopper??``;if(!e)return;kt(e),Z();return}case`install`:{if(!pr){X(`On iPhone: Share → Add to Home Screen. On desktop: use the install icon in the address bar.`);return}let e=pr;pr=null,Sr(),e.prompt(),e.userChoice?.then(e=>{e.outcome===`accepted`&&X(`GroceryRun is on your home screen.`)});return}case`open-twin`:{if(S.screen===`group`&&S.group?.shoppers.length){L(S.group.shoppers[0].plan,`${S.group.shoppers[0].profile.name}'s route`,{mode:`preview`,onRefresh:Z,onAnnounce:Q,onToast:X});return}let e=S.startedAt?`shop`:S.plan?`plan`:`list`;L(S.plan,S.startedAt?`The rest of your route`:`The route, in three dimensions`,{mode:e,onRefresh:Z,onAnnounce:Q,onToast:X});return}case`open-studio`:window.location.href=`./studio.html`;return;case`open-twin-plan`:{let e=t.dataset.shopper??``,n=S.group?.shoppers.find(t=>t.profile.id===e);n?L(n.plan,`${n.profile.name}'s route`,{mode:`preview`,onRefresh:Z,onAnnounce:Q,onToast:X}):L(S.plan,`The route in three dimensions`,{mode:S.plan?`plan`:`list`,onRefresh:Z,onAnnounce:Q,onToast:X});return}case`take-cart`:Ye(),Z(),X(`Cart in hand. First stop is up.`),Q();return;case`toggle-item`:if(!n)return;et(n),Z();return;case`done-stop`:$e(),Z(),E()&&X(`That is the whole list — head to the checkout.`),Q();return;case`finish-run`:at(),K(),Z(),S.voiceOn&&G(`That's the shop. Nicely done.`);return;case`lost`:Lt();return;case`reanchor`:{let e=t.dataset.stop??``;if(!e)return;it(e);let n=x().stopById.get(e)?.short??`there`;k(),Z(),X(`Re-anchored at ${n}. Route updated.`),Q();return}case`swap-prompt`:n&&Nt(n);return;case`choose-swap`:{let e=t.dataset.item??``,r=g.find(t=>t.id===e);if(!r)return;nt(n,r),k(),Z(),X(`Swapped for ${r.name}. Route updated.`),Q();return}case`move-prompt`:n&&Pt(n);return;case`choose-move`:{let e=t.dataset.stop??``;if(!e)return;let r=rt(n,e);if(!r)return;let i=x().stopById.get(e)?.short??`its new shelf`;k(),Z(),X(`${r.def.name} pinned to ${i}. Route updated.`),Q();return}case`skip-prompt`:n&&Ft(n);return;case`skip-item`:{let e=tt(n,t.dataset.reason===`unavailable`?`unavailable`:`skipped`);if(!e)return;k(),Z(),X(`${e.def.name} skipped. Route re-solved.`),Q();return}case`voice`:if(!or()){X(`No voice is available in this browser. The text instructions still work.`);return}S.voiceOn?(ot(!1),K(),Z(),X(`Voice guidance off.`)):Rt();return;case`toggle-ptt`:{let e=!S.pttOn;st(e),e||($?.abort(),$=null),Z(),X(e?`Push to talk on. Hold the mic in the aisles.`:`Push to talk off.`);return}case`voice-enable`:W(),ot(!0),k(),Z(),Q(),X(`Voice guidance on. Tap the mic to turn it off.`);return;case`speak-stop`:{if(!or()){X(`No voice is available in this browser.`);return}W();let e=kr();e&&G(e);return}case`start-over`:Ge(S.rawList,S.profile),Z(),X(`A fresh route is ready.`);return;case`open-group-intro`:A(`<div class="dialog-head"><p class="kicker"><span class="rule"></span> Split the run</p><h2>Three shoppers.<br><em>One finish line.</em></h2><p class="dialog-lede">The list is divided by weight, pace and favourites. Everyone gets a fair share.</p></div><div class="dialog-actions"><button class="btn ghost" data-close>Keep it solo</button><button class="btn primary" data-action="open-group">Plan the group run ${v(`arrow`,15)}</button></div>`);return;default:return}}document.addEventListener(`click`,e=>{if(e.target.closest(`[data-close]`)){e.preventDefault(),k();return}let t=e.target.closest(`[data-action]`);t&&(e.preventDefault(),Hr(t.dataset.action??``,t))}),document.addEventListener(`submit`,e=>{e.target.dataset.form===`list`&&(e.preventDefault(),zr())}),document.addEventListener(`input`,e=>{let t=e.target;if(t.id!==`list-input`)return;S.rawList=t.value,C();let n=Ue(S.rawList),r=document.getElementById(`list-count`);r&&(r.textContent=n.items.length?String(n.items.length):`—`),window.clearTimeout(fr),fr=window.setTimeout(()=>{let e=document.getElementById(`list-preview`);e&&(e.innerHTML=kn(S.rawList))},130)}),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`[data-map-level]`);if(t){let e=t.closest(`.map-canvas`),n=t.dataset.mapLevel,r=e?.querySelector(`.map-svg`);if(!e||!r||n===void 0)return;r.dataset.level=n;let i=e.getAttribute(`data-ground-view`),a=e.getAttribute(`data-mezz-view`),o=n===`1`?a:i;o&&r.setAttribute(`viewBox`,o);for(let t of e.querySelectorAll(`[data-map-level]`)){let e=t.dataset.mapLevel===n;t.classList.toggle(`is-active`,e),t.setAttribute(`aria-pressed`,String(e))}return}let n=e.target.closest?.(`[data-map-stop]`);if(!n)return;let r=n.dataset.mapStop;if(!r)return;let i=document.getElementById(`stop-${r}`);i?(i.scrollIntoView({behavior:`smooth`,block:`center`}),i.classList.add(`is-flash`),window.setTimeout(()=>i.classList.remove(`is-flash`),1500)):X(`That stop is not in the current phase. Follow the next instruction on the left.`)}),document.addEventListener(`pointerdown`,e=>{e.target.closest?.(`[data-ptt]`)&&(e.preventDefault(),Fr())}),document.addEventListener(`pointerup`,()=>Ir()),document.addEventListener(`pointercancel`,()=>Ir()),window.addEventListener(`blur`,()=>{$?.abort(),$=null,Mr(`idle`)}),document.addEventListener(`keyup`,e=>{(e.key===` `||e.key===`Enter`)&&document.activeElement?.matches?.(`[data-ptt]`)&&Ir()}),document.addEventListener(`keydown`,e=>{(e.key===` `||e.key===`Enter`)&&document.activeElement?.matches?.(`[data-ptt]`)?(e.preventDefault(),e.repeat||Fr()):((e.key===`Enter`||e.key===` `)&&document.activeElement?.matches?.(`.map-stop`)&&(e.preventDefault(),document.activeElement.dispatchEvent(new MouseEvent(`click`,{bubbles:!0}))),e.key===`Escape`&&k())});function Ur(){let e=document.createElement(`div`);e.id=`veil`,e.className=`veil`,e.hidden=!0,e.innerHTML=`
    <div class="veil-card">
      <span class="veil-mark">${v(`route`,26)}</span>
      <p class="kicker">Walking ${d(x().bundle.name)}</p>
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
    </div>`,document.body.appendChild(e)}function Wr(){`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`/GroceryRun/sw.js`,{scope:`/GroceryRun/`}).catch(()=>{})}),window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),pr=e,Sr()}),window.addEventListener(`appinstalled`,()=>{pr=null,Sr(),X(`Installed. The list travels with you.`)}),window.addEventListener(`offline`,()=>X(`Offline. The last route and list still work.`)),window.addEventListener(`online`,()=>X(`Back online. The aisles are up to date.`))}window.setInterval(()=>{if(!S.groupRun)return;let e=document.querySelector(`[data-group-clock]`);if(!e)return;let t=((S.groupRun.endedAt??Date.now())-S.groupRun.startedAt)/1e3;e.textContent=te(t)},1e3),window.addEventListener(`beforeunload`,()=>q?.close());function Gr(){Wr(),ee(),S.rawList||=``,Ur(),ct();let e=new URLSearchParams(location.search).get(`room`);if(e)try{mt(e),_r(e),history.replaceState(null,``,location.pathname)}catch{}cr.innerHTML=En(S.screen),Z(),window.setTimeout(()=>{S.screen===`home`&&document.body.classList.add(`is-ready`)},40)}Gr(),window.__GR={state:S,plan:()=>S.plan,group:()=>S.group,replan:()=>lt()};
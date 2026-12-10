import{$ as e,A as t,B as n,C as r,D as i,E as a,F as o,G as s,H as c,I as l,K as u,L as d,M as f,N as ee,O as p,P as m,Q as h,R as te,S as ne,T as re,U as g,V as ie,W as ae,X as oe,Z as _,_ as se,_t as ce,a as le,b as ue,c as de,d as fe,f as v,g as pe,h as y,i as me,j as he,k as ge,l as b,m as x,o as S,p as _e,q as ve,r as C,s as w,u as T,v as ye,w as be,x as xe,y as Se,z as Ce}from"./map-Bu9UQip3.js";var we=[`north`,`north-east`,`east`,`south-east`,`south`,`south-west`,`west`,`north-west`],Te=e=>`${Math.max(2,Math.round(e/2)*2)} m`;function Ee(e){let t=[];for(let n=1;n<e.length;n++){let r=e[n-1],i=e[n];if(_(r.level)!==_(i.level))continue;let a=i.x-r.x,o=i.z-r.z,s=Math.hypot(a,o);if(s<.01)continue;let c=Math.round(Math.atan2(a,-o)/(Math.PI/4))%8;c<0&&(c+=8);let l=t[t.length-1];l&&l.bucket===c?l.distance+=s:t.push({bucket:c,distance:s})}let n=[];for(let e of t){let t=n[n.length-1];t&&e.distance<1.4?t.distance+=e.distance:n.push({...e})}let r=[];for(let e of n){let t=r[r.length-1];t&&t.bucket===e.bucket?t.distance+=e.distance:r.push({...e})}return r.filter(e=>e.distance>=.9)}function De(e){if(e===0)return`keep going`;let t=e>0?`right`:`left`,n=Math.abs(e);return n>=6?`double back to the ${t}`:n>=3?`make a sharp ${t}`:n===2?`turn ${t}`:`bear ${t}`}function Oe(e){let t=Ee(e);if(!t.length)return null;let n=t[0],r=`Head ${we[n.bucket]} for ${Te(n.distance)}`,i=n.bucket,a=0;for(let e=1;e<t.length&&a<2;e++){let n=t[e];if(n.distance<2.2)continue;let o=n.bucket-i;for(;o>4;)o-=8;for(;o<-4;)o+=8;r+=o===0?` and keep on for ${Te(n.distance)}`:`, then ${De(o)} and walk ${Te(n.distance)}`,i=n.bucket,a++}return`${r}.`}function ke(e){let t=[],n=[],r=e[0]?_(e[0].level):0;for(let i of e){_(i.level)!==r&&(n.length&&t.push(n),n=[],r=_(i.level));let e=n[n.length-1];(!e||Math.hypot(e.x-i.x,e.z-i.z)>.02)&&n.push(i)}return n.length&&t.push(n),t}function Ae(e){let t=0;for(let n=1;n<e.length;n++)t+=Math.hypot(e[n].x-e[n-1].x,e[n].z-e[n-1].z);return t}function je(e){if(!e.transfer)return Ae(e.path)<4?`It is only a few steps away.`:Oe(e.path)??`It is only a few steps away.`;let t=ke(e.path),n=[],r=null,i=null;for(let n of t){let t=_(n[0]?.level),a=Ae(n)>=1.4?Oe(n):null;a&&(t===_(e.transfer.fromLevel)&&!r?r=a:t===_(e.transfer.toLevel)&&!i&&(i=a))}r&&n.push(r);let a=e.transfer.toLevel>e.transfer.fromLevel,o=e.transfer.kind===`lift`?`Take the lift`:`Take the stairs`,s=a?`up`:`down`,c=Math.round(e.transfer.seconds);return n.push(`${o} ${s} to the ${oe(e.transfer.toLevel)} — about ${c} seconds.`),i&&n.push(i),n.join(` `)}var Me=[{name:`The weekly shop`,note:`23 lines · fresh to frozen`,list:`milk, eggs, sourdough, 2 onions, garlic, 4 bananas,
avocados, cherry tomatoes, chicken breast, salmon,
frozen peas, ice cream, coffee, olive oil, pasta,
tomato sauce, cheddar, yoghurt, butter, dark chocolate,
sparkling water, laundry detergent, toilet paper`},{name:`Weeknight pasta`,note:`8 lines · one pot`,list:`spaghetti, tomato sauce, parmesan, garlic, basil, olive oil, salad, sparkling water`},{name:`Breakfast restock`,note:`7 lines · slow morning`,list:`sourdough, butter, eggs, milk, coffee, bananas, yoghurt`},{name:`A small top-up`,note:`5 lines · in and out`,list:`milk, bananas, toilet paper, dark chocolate, frozen peas`}],Ne=`groceryrun:v1`,Pe=Fe(),E={screen:`home`,rawList:Pe.rawList??``,overrides:{},ignored:[],items:[],unresolved:[],profile:Pe.profile??`quickest`,plans:{},plan:null,initialItems:[],initialPlan:null,startedAt:null,entryDone:!1,current:null,doneItems:new Set,doneStops:[],skipped:[],trail:[],anchor:null,voiceOn:Pe.voiceOn??!0,pttOn:Pe.pttOn??!0,shoppers:[],group:null,groupRun:null,joiningRoom:null,roomBriefKey:null,syncStatus:`local`,syncDetail:`This browser`,notice:null};function Fe(){try{let e=localStorage.getItem(Ne);return e?JSON.parse(e):{}}catch{return{}}}function D(){try{localStorage.setItem(Ne,JSON.stringify({rawList:E.rawList,profile:E.profile,voiceOn:E.voiceOn,pttOn:E.pttOn}))}catch{}}var O=()=>E.items.filter(e=>!E.doneItems.has(e.key)),k=()=>!E.plan||!E.current?null:E.plan.stops.find(e=>e.id===E.current)??null,Ie=()=>!E.plan||!E.current?-1:E.plan.stops.findIndex(e=>e.id===E.current),Le=()=>E.initialPlan?.stops.length??E.plan?.stops.length??0,Re=()=>{if(!E.items.length)return 0;let e=E.doneItems.size;return Math.max(0,Math.min(1,e/E.items.length))},A=()=>O().length===0;function j(e){return ve(e,E.overrides)}function ze(){let e=ve(E.rawList,E.overrides);return E.items=e.items,E.unresolved=e.unresolved,E.ignored=E.ignored.filter(t=>e.unresolved.some(e=>e.raw===t)),e}function Be(e,t=E.profile){E.rawList=e,E.profile=t;let n=ze();if(!n.items.length)return null;let r=g(n.items,t);return Ve(),E.plan=r,E.initialPlan=r,E.initialItems=n.items.map(e=>({...e})),E.plans={[t]:r},E.screen=`plan`,D(),r}function Ve(){E.startedAt=null,E.entryDone=!1,E.current=null,E.doneItems=new Set,E.doneStops=[],E.skipped=[],E.trail=[],E.anchor=null,E.notice=null}function He(e){E.profile=e;let t=E.plans[e];if(t&&!E.startedAt)return E.plan=t,t;if(!E.items.length)return null;if(E.startedAt){let t=M();return E.plans={...E.plans,[e]:t},D(),t}let n=g(E.items,e);return E.plan=n,E.plans={...E.plans,[e]:n},D(),n}function Ue(){if(E.plan&&E.items.length){if(!E.startedAt){E.initialPlan=E.initialPlan??E.plan,E.initialItems=E.initialItems.length?E.initialItems:E.items.map(e=>({...e})),E.startedAt=Date.now(),E.entryDone=!E.plan.cartStop;let e=E.plan.cartStop??E.plan.start;E.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:_(e.level)},E.current=E.plan.stops[0]?.id??null,E.trail=[]}E.screen=`shop`,D()}}function We(){if(!E.plan)return;let e=E.plan.cartStop;E.entryDone=!0,e&&(E.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:_(e.level)}),E.current||=E.plan.stops[0]?.id??null}function Ge(){let t=k();t&&E.anchor&&E.anchor.id!==t.id&&(Ke(e(E.anchor.point,E.anchor.level,{x:t.x,z:t.z},_(t.level)).path),E.anchor={id:t.id,label:t.short,point:{x:t.x,z:t.z},level:_(t.level)})}function Ke(e){for(let t of e){let e=E.trail[E.trail.length-1];(!e||e.level!==t.level||Math.hypot(e.x-t.x,e.z-t.z)>.05)&&E.trail.push(t)}}function qe(){if(E.anchor)return E.anchor;let e=E.plan?.start??{id:`entrance`,x:0,z:12.85,short:`Entrance`,level:0};return{id:e.id,label:`The doors`,point:{x:e.x,z:e.z},level:_(e.level)}}function M(){if(!E.plan)return null;let e=O();if(!e.length)return E.current=null,null;let t=qe(),n=E.initialPlan?.bagPlan,r=n?n.cart?`cart`:`basket`:void 0,i=g(e,E.profile,{start:{point:t.point,id:t.id,label:t.label,level:t.level},previous:E.plan,container:r});return E.plan=i,E.current=i.stops[0]?.id??null,i}function Je(){if(E.plan?.cartStop&&!E.entryDone){We();return}let e=k();if(e){Ge();for(let t of e.items)E.doneItems.add(t.key);E.doneStops.includes(e.id)||E.doneStops.push(e.id),E.anchor={id:e.id,label:e.short,point:{x:e.x,z:e.z},level:_(e.level)},M(),E.current&&=E.plan?.stops[0]?.id??null}}function Ye(e){E.doneItems.has(e)?E.doneItems.delete(e):E.doneItems.add(e)}function Xe(e,t=`skipped`){let n=E.items.find(t=>t.key===e);return n?(Ge(),E.doneItems.add(e),E.skipped.push({item:n,reason:t}),M(),n):null}function Ze(e,t){let n=E.items.findIndex(t=>t.key===e);if(n<0)return null;Ge();let r=E.items[n];return E.skipped.push({item:r,reason:`swapped`}),E.items=E.items.map(n=>n.key===e?{...n,def:t,raw:t.name}:n),M(),E.items[n]}function Qe(e,t){let n=E.items.findIndex(t=>t.key===e);return n<0||!s.get(t)?null:(Ge(),E.items=E.items.map(n=>n.key===e?{...n,def:{...n.def,stopId:t,category:n.def.category}}:n),M(),E.items[n])}function $e(e){let t=s.get(e);t&&(E.anchor={id:t.id,label:t.short,point:{x:t.x,z:t.z},level:_(t.level)},E.entryDone=!0,M())}function et(){(E.current||A())&&(E.current=null,E.screen=`recap`)}function tt(e){E.voiceOn=e,D()}function nt(e){E.pttOn=e,D()}function rt(){return E.shoppers.length||(E.shoppers=te()),E.shoppers}function N(){rt();let e=E.startedAt&&O().length?O():E.items;return E.group=d(e,E.shoppers),E.group}function it(){let e=E.startedAt&&O().length?O():E.items;return e.length?(rt(),E.group=d(e,E.shoppers),E.screen=`group`,E.group):null}function at(){if(E.group||N(),!E.group)return null;let e=ot();return E.roomBriefKey=st(e),E.groupRun=ue(E.group,Date.now(),e,he(E.group)),E.joiningRoom=null,E.screen=`group-live`,E.groupRun}function ot(){return rt(),{version:1,rawList:E.rawList,overrides:{...E.overrides},ignored:[...E.ignored],shoppers:E.shoppers.map(e=>({...e,favourites:[...e.favourites]}))}}function st(e){return JSON.stringify([e.rawList,e.overrides,e.ignored,e.shoppers])}function ct(e){let t=e.trim().toUpperCase().slice(0,8);return E.joiningRoom=t,E.groupRun=null,E.group=null,E.roomBriefKey=null,E.screen=`group-live`,t}function lt(){E.joiningRoom=null,E.groupRun=null,E.screen=E.group?`group`:`home`}function ut(e){E.rawList=e.rawList,E.overrides={...e.overrides},E.ignored=[...e.ignored],E.shoppers=e.shoppers.map(e=>({...e,favourites:[...e.favourites]})),E.roomBriefKey=st(e);let t=ze();if(!t.items.length)return null;let n=g(t.items,E.profile);return Ve(),E.items=t.items,E.plan=n,E.initialPlan=n,E.initialItems=t.items.map(e=>({...e})),E.plans={[E.profile]:n},E.group=d(t.items,E.shoppers),D(),E.group}function dt(e){return!E.group||!E.groupRun?null:(E.groupRun=ye(E.groupRun,E.group,e),E.groupRun)}function ft(e){return E.groupRun?(E.groupRun={...E.groupRun,auto:e,endedAt:e?null:E.groupRun.endedAt},E.groupRun):null}function pt(e,t){if(!E.groupRun)return null;let n=E.groupRun.live[e];return!n||n.status!==`shopping`?null:(E.groupRun={...E.groupRun,live:{...E.groupRun.live,[e]:{...n,delay:Math.max(0,Math.round(t)),updatedAt:Date.now()}}},E.groupRun)}function mt(){if(!E.groupRun)return null;if(E.groupRun.routes){let e=E.group??N();e&&(E.group=o(e,E.groupRun.routes,{speedFor:l}))}return E.screen=`group-live`,E.groupRun}function ht(e=Date.now()){return E.groupRun?(E.groupRun={...E.groupRun,endedAt:e,auto:!1},E.groupRun):null}function gt(e,t){if(!E.group||!E.groupRun)return null;let n=ne(E.group,E.groupRun,e,t);if(!n)return null;E.group=n.group,E.groupRun=ge(E.groupRun,n.routes,n.stop.id,e,t);let r=E.group.shoppers.find(t=>t.profile.id===e),i=E.groupRun.live[e];return r&&i&&!r.plan.stops.length&&i.status===`shopping`&&(E.groupRun={...E.groupRun,live:{...E.groupRun.live,[e]:{...i,index:0,status:`checkout`,updatedAt:Date.now()}}}),n}function _t(e){if(e.brief){let t=st(e.brief);if(E.roomBriefKey!==t&&!ut(e.brief))return null}else if(!E.group)return null;if(!E.group)return null;let t=new Set(E.group.shoppers.map(e=>e.profile.id));if(!Object.keys(e.live).every(e=>t.has(e)))return null;let n=E.groupRun,r=n&&n.code===e.code?re(n,e):e,i=JSON.stringify(n?.claims??[]),a=JSON.stringify(r.claims??[]),s=!n||(r.seq??0)>(n.seq??0);if(r.routes){if(i!==a){let e=E.items.length?d(E.items,E.shoppers):E.group;E.group=m(e,r.routes,r.claims??[],{speedFor:l}).group}else s&&(E.group=o(E.group,r.routes,{speedFor:l}))}return E.groupRun=r,E.joiningRoom=null,E.screen=`group-live`,r}function vt(e,t,n){if(!E.group||!E.groupRun)return null;let r=Se(E.group,E.groupRun,e,t,n);return r?(E.group=r.group,E.groupRun=p(E.groupRun,r.routes,r.claim),r):null}function yt(e=Date.now()){if(!E.group||!E.groupRun)return null;let t=i(E.group,E.groupRun,e);return t?(E.group=t.group,E.groupRun={...E.groupRun,routes:t.routes,live:t.live,seq:t.rebalance.seq,rebalances:[...E.groupRun.rebalances??[],t.rebalance]},t):null}function bt(e,t=Date.now()){if(!E.group||!E.groupRun)return null;let n=be(E.group,E.groupRun,e,t);return n?(E.group=n.group,E.groupRun={...E.groupRun,routes:n.routes,live:n.live,seq:(E.groupRun.seq??0)+1},n):null}function xt(e,t){E.syncStatus=e,E.syncDetail=t}function St(e){return E.shoppers=E.shoppers.map(t=>t.id===e?{...t,hasCart:!t.hasCart}:t),N()}function Ct(e){let t=[`gentle`,`steady`,`brisk`];return E.shoppers=E.shoppers.map(n=>{if(n.id!==e)return n;let r=t.indexOf(n.pace);return{...n,pace:t[(r+1)%t.length]}}),N()}var P=()=>E.plan?.checkout??E.initialPlan?.checkout??ae[0],wt=()=>document.getElementById(`overlay-root`);function F(){document.querySelectorAll(`dialog.gr-dialog`).forEach(e=>{e.open&&e.close(),e.remove()})}function I(e,t={}){F();let n=document.createElement(`dialog`);return n.className=`gr-dialog ${t.wide?`is-wide`:``}`,n.innerHTML=`<button class="dialog-x" data-close aria-label="Close dialog">${T(`close`,18)}</button>${e}`,wt().appendChild(n),n.showModal(),requestAnimationFrame(()=>n.classList.add(`is-open`)),n.addEventListener(`click`,e=>{e.target===n&&n.close()}),n.addEventListener(`close`,()=>n.remove()),n}var Tt=e=>fe({def:e});function Et(e,t,n){let r=s.get(e.stopId),i=Tt(e).map(e=>`<span class="tag tag-${e.kind}">${b(e.label)}</span>`).join(``);return`<button class="swap-option" data-action="${t}" data-key="${b(n)}" data-item="${b(e.id)}">
    <span class="swap-option-name">${b(e.name)}</span>
    <span class="swap-option-meta">${b(r?.short??e.category)} · ${e.weight.toFixed(2)} kg</span>
    <span class="swap-option-tags">${i}</span>
  </button>`}function Dt(e){let t=E.items.find(t=>t.key===e);if(!t)return;let n=new Set(E.items.map(e=>e.def.id)),r=ce.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.category===t.def.category),i=ce.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.stopId===t.def.stopId),a=ce.filter(e=>e.id!==t.def.id&&!n.has(e.id)&&e.temp===t.def.temp&&e.temp!==`ambient`),o=[];for(let e of[...r,...i,...a])o.some(t=>t.id===e.id)||o.push(e);let s=o.slice(0,5);I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Swap it</p>
      <h2>Something else for <br><em>${b(t.def.name)}</em>?</h2>
      <p class="dialog-lede">A close match, a different size, or the same thing from another shelf. The route updates from where you stand.</p>
    </div>
    <div class="swap-grid">
      ${s.map(t=>Et(t,`choose-swap`,e)).join(``)||`<p class="empty-note">No close matches in the catalogue. Try “Moved” if it's elsewhere in the store.</p>`}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep looking</button>
      <button class="btn ghost" data-action="move-prompt" data-key="${b(e)}">${T(`move`,14)} It's moved</button>
      <button class="btn link" data-action="skip-prompt" data-key="${b(e)}">Skip this item</button>
    </div>
  `,{wide:!0})}function Ot(e){let t=E.items.find(t=>t.key===e);if(!t)return;let n=Ce.filter(e=>e.kind!==`service`||e.zone!==`checkout`),r=new Map;for(let e of n){let t=r.get(e.zoneLabel)??[];t.push(e),r.set(e.zoneLabel,t)}I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> It moved</p>
      <h2>Where did you find <br><em>${b(t.def.name)}</em>?</h2>
      <p class="dialog-lede">Tap the shelf or department you're standing at. We'll pin the item there and re-solve the rest of the run.</p>
    </div>
    <div class="move-groups">
      ${[...r.entries()].map(([n,r])=>`
        <div class="move-group">
          <p class="eyebrow">${b(n)}</p>
          <div class="move-grid">
            ${r.map(n=>`<button class="move-option ${n.id===t.def.stopId?`is-current`:``}" data-action="choose-move" data-key="${b(e)}" data-stop="${b(n.id)}">
              <strong>${b(n.short)}</strong><small>${b(n.shelf??``)}</small>
            </button>`).join(``)}
          </div>
        </div>`).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Never mind</button>
      <button class="btn link" data-action="skip-prompt" data-key="${b(e)}">It's not here at all</button>
    </div>
  `,{wide:!0})}function kt(e){let t=E.items.find(t=>t.key===e);if(!t)return;let n=k(),r=n?n.short:E.anchor?.label??`where you are`;I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Change of plan</p>
      <h2>Leave the ${b(t.def.name)} <br><em>behind?</em></h2>
      <p class="dialog-lede">We'll take it off the list and re-solve the rest of the run from ${b(r)}. You can always come back to this list later.</p>
    </div>
    <div class="skip-summary">
      <span>${b(t.def.name)}</span>
      <span>${t.qty} × ${t.def.weight.toFixed(2)} kg</span>
      <span class="tag-row">${se(t)}</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it on the list</button>
      <button class="btn ghost" data-action="swap-prompt" data-key="${b(e)}">${T(`swap`,14)} Find a substitute</button>
      <button class="btn primary" data-action="skip-item" data-key="${b(e)}" data-reason="unavailable">Skip & re-route ${T(`arrow`,15)}</button>
    </div>
  `)}var At=[{id:`entrance`,label:`The doors`,detail:`Entrance · promos`},{id:`produce-fruit`,label:`Produce`,detail:`Fruit tables · west front`},{id:`produce-veg`,label:`Produce`,detail:`West veg tables`},{id:`bakery`,label:`Bakery`,detail:`Bread wall · east front`},{id:`checkout-2`,label:`Checkout`,detail:`Tills · lane 3`},{id:`aisle-coffee`,label:`Aisle 2`,detail:`Cereal · coffee`},{id:`aisle-snacks`,label:`Aisle 3`,detail:`Snacks · candy`},{id:`aisle-sauces`,label:`Aisle 4`,detail:`Pasta · sauces`},{id:`aisle-condiments`,label:`Aisle 5`,detail:`Baking · international`},{id:`aisle-paper`,label:`Aisle 6`,detail:`Home · paper`},{id:`aisle-personal`,label:`Aisle 7`,detail:`Health · baby`},{id:`aisle-pet`,label:`Aisle 8`,detail:`Pet food`},{id:`beer-wine`,label:`Beer & Wine`,detail:`West wall`},{id:`dairy`,label:`Dairy`,detail:`North wall`},{id:`frozen`,label:`Frozen`,detail:`North wall · west`},{id:`meat`,label:`Meat & Fish`,detail:`North counter`},{id:`deli`,label:`Deli & Cheese`,detail:`East counter`},{id:`pharmacy`,label:`Pharmacy`,detail:`East desk`}];function jt(){I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Where am I?</p>
      <h2>Find the nearest <br><em>sign or shelf tag.</em></h2>
      <p class="dialog-lede">Tap what you can see. We'll move the “you are here” pin, then re-solve the rest of the run from that point.</p>
    </div>
    <div class="sign-grid">
      ${At.map(e=>`<button class="sign-option" data-action="reanchor" data-stop="${b(e.id)}">
        <span>${b(e.label)}</span><small>${b(e.detail)}</small>
      </button>`).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay on the route</button>
      <span class="dialog-fine">${T(`compass`,13)} The pin is a local simulation; no device location is used.</span>
    </div>
  `,{wide:!0})}function Mt(){I(`
    <div class="voice-dialog">
      <span class="voice-dialog-mark">${T(`sound`,30)}</span>
      <p class="kicker">Hands-free</p>
      <h2>Read each stop <br><em>out loud?</em></h2>
      <p class="dialog-lede">Voice guidance and push to talk are on by default. GroceryRun reads the next shelf, the direction and the item count as you move, and listens only while you hold the mic. You can switch either off at any time. Nothing is sent anywhere — it uses the voice built into your browser.</p>
      <div class="voice-points">
        <span>${T(`pin`,14)} One instruction per stop</span>
        <span>${T(`refresh`,14)} Updated when the route changes</span>
        <span>${T(`lock`,14)} Mic only while held</span>
      </div>
      <div class="dialog-actions centered">
        <button class="btn ghost" data-close>Not now</button>
        <button class="btn primary" data-action="voice-enable">${T(`sound`,16)} Turn on voice</button>
      </div>
    </div>
  `)}function Nt(e){let n=E.group,r=E.groupRun;if(!n||!r)return;let i=n.shoppers.find(t=>t.profile.id===e),o=r.live[e];if(!i||!o)return;let s=a(i,o);if(!s||o.status!==`shopping`||s.id===i.plan.checkout.id){I(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>Nothing left<br><em>to hand over.</em></h2>
        <p class="dialog-lede">${b(i.profile.name)} is already at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);return}let c=n.shoppers.filter(t=>{let n=r.live[t.profile.id];return t.profile.id!==e&&n?.status===`shopping`});c.length?I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Hand off a stop</p>
      <h2>Who takes<br><em>${b(s.short)}?</em></h2>
      <p class="dialog-lede">${x(s.items.length,`item`)} moves to the front of their remaining route. Both routes are rebuilt from the door, so the map and the timings stay honest.</p>
    </div>
    <div class="handoff-list">
      ${c.map(n=>{let i=r.live[n.profile.id],o=a(n,i);return`<button class="handoff-option" data-action="handoff-stop" data-from="${b(e)}" data-to="${b(n.profile.id)}" style="--shopper:${n.profile.colour}">
          <span class="avatar">${b(n.profile.initials)}</span>
          <span class="handoff-copy"><strong>${b(n.profile.name)}</strong><small>Next: ${b(o?.short??`the till`)} · ${S(t(n,i))} left</small></span>
          <span class="handoff-go">${T(`arrow`,14)}</span>
        </button>`}).join(``)}
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep it here</button>
    </div>
  `):I(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Hand off a stop</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished. Keep this stop, or hand it over when someone steps back in.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `)}function Pt(e){let t=E.group,n=E.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),i=n.live[e];if(!r||!i)return;let o=a(r,i),s=o&&i.status===`shopping`&&o.id!==r.plan.checkout.id?o.items:[];if(!o||!s.length){I(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>Nothing left<br><em>on this stop.</em></h2>
        <p class="dialog-lede">${b(r.profile.name)} is at the till or finished. The room is up to date.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `);return}let c=t.shoppers.filter(t=>{let r=n.live[t.profile.id];return t.profile.id!==e&&r?.status===`shopping`});c.length?I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Claim an item · ${b(o.short)}</p>
      <h2>Who picks up<br><em>what?</em></h2>
      <p class="dialog-lede">Tap a name to move one line into their route. They take the item, ${b(r.profile.name)} keeps the rest of the stop, and both routes are re-solved.</p>
    </div>
    <div class="claim-list">
      ${s.map(t=>`<div class="claim-row">
        <div class="claim-copy">
          <strong>${b(t.def.name)}</strong>
          <small>${pe(t.qty)}×${t.def.brand?` · ${b(t.def.brand)}`:``}${fe(t).length?` · ${fe(t).map(e=>b(e.label)).join(` · `)}`:``}</small>
        </div>
        <div class="claim-targets">
          ${c.map(n=>`<button class="claim-target" data-action="claim-item" data-from="${b(e)}" data-to="${b(n.profile.id)}" data-key="${b(t.key)}" style="--shopper:${n.profile.colour}" title="Give ${b(t.def.name)} to ${b(n.profile.name)}" aria-label="Give ${b(t.def.name)} to ${b(n.profile.name)}">
            <span class="avatar">${b(n.profile.initials)}</span>
          </button>`).join(``)}
        </div>
      </div>`).join(``)}
    </div>
    <p class="claim-note">${T(`refresh`,13)} A claimed line joins their route at the cheapest point; a cleared stop drops off ${b(r.profile.name)}'s walk.</p>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Leave it as it is</button>
    </div>
  `):I(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Claim an item</p>
        <h2>No one else<br><em>is on the floor.</em></h2>
        <p class="dialog-lede">Everyone else is at the till or finished, so ${b(r.profile.name)} keeps the stop.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Keep it</button></div>
    `)}function Ft(){let e=E.group,t=E.groupRun;if(!e||!t)return;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`),r=n.reduce((e,n)=>{let r=t.live[n.profile.id];return e+Math.max(0,n.plan.stops.length-r.index)},0);I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Live re-split</p>
      <h2>Re-solve<br><em>the rest?</em></h2>
      <p class="dialog-lede">Finished stops stay finished. Every unvisited stop is fair game: ${x(r,`stop`)} across ${x(n.length,`shopper`)} will be re-ordered from where each person stands, with heavy lines kept with a cart.</p>
    </div>
    <div class="group-intro-points">
      <span>${T(`route`,16)} Nearest order from here</span>
      <span>${T(`weight`,16)} Heavy keeps a cart</span>
      <span>${T(`flag`,16)} Same lane, re-timed</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep the routes</button>
      <button class="btn primary" data-action="rebalance-run">${T(`refresh`,15)} Re-split ${x(r,`stop`)}</button>
    </div>
  `)}function It(){let e=E.group,n=E.groupRun;if(!e||!n)return;let r=e.shoppers.filter(e=>n.live[e.profile.id]?.status===`shopping`);r.length?I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Running late</p>
      <h2>Who is behind<br><em>the clock?</em></h2>
      <p class="dialog-lede">Add a delay to a shopper and their ETA moves. Re-split the rest afterwards and the group carries the minutes together.</p>
    </div>
    <div class="claim-list">
      ${r.map(e=>{let r=n.live[e.profile.id],i=r.delay??0;return`<div class="claim-row" style="--shopper:${e.profile.colour}">
          <span class="avatar">${b(e.profile.initials)}</span>
          <div class="claim-copy">
            <strong>${b(e.profile.name)}</strong>
            <small>${i?`${S(i)} behind · ~${S(t(e,r))} left`:`On time · ~${S(t(e,r))} left`}</small>
          </div>
          <div class="claim-targets">
            <button class="delay-chip" data-action="set-delay" data-shopper="${b(e.profile.id)}" data-seconds="${i+120}" aria-label="Add 2 minutes to ${b(e.profile.name)}">+2</button>
            <button class="delay-chip" data-action="set-delay" data-shopper="${b(e.profile.id)}" data-seconds="${i+300}" aria-label="Add 5 minutes to ${b(e.profile.name)}">+5</button>
            ${i?`<button class="delay-chip is-clear" data-action="set-delay" data-shopper="${b(e.profile.id)}" data-seconds="0" aria-label="Clear ${b(e.profile.name)}'s delay">Clear</button>`:``}
          </div>
        </div>`}).join(``)}
    </div>
    <p class="claim-note">${T(`route`,13)} Re-split the rest to move work away from the late shopper.</p>
    <div class="dialog-actions"><button class="btn ghost" data-close>Done</button></div>
  `):I(`
      <div class="dialog-head">
        <p class="kicker"><span class="rule"></span> Running late</p>
        <h2>Everyone is<br><em>already at the till.</em></h2>
        <p class="dialog-lede">There is no one left on the floor to delay.</p>
      </div>
      <div class="dialog-actions"><button class="btn primary" data-close>Back to the room</button></div>
    `)}function Lt(e){let t=E.group,n=E.groupRun;if(!t||!n)return;let r=t.shoppers.find(t=>t.profile.id===e),i=n.live[e];if(!r||!i)return;let a=Math.max(0,r.plan.stops.length-i.index),o=t.shoppers.filter(t=>t.profile.id!==e&&n.live[t.profile.id]?.status===`shopping`);I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Leave the run</p>
      <h2>Take ${b(r.profile.name)}<br><em>out?</em></h2>
      <p class="dialog-lede">${x(a,`unvisited stop`)} would move to ${o.length?o.map(e=>b(e.profile.name)).join(` and `):`nobody — there is no one else on the floor`}. Finished stops stay with ${b(r.profile.name)}.</p>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Stay in the run</button>
      <button class="btn primary" data-action="leave-run" data-shopper="${b(e)}" ${o.length?``:`disabled`}>${T(`door`,15)} Leave and hand over</button>
    </div>
  `)}var L=null;function Rt(e,t=`The route, in three dimensions`){L&&R();let n=e?{title:t,stops:e.stops.map((e,t)=>({id:e.id,short:e.short,name:e.name,x:e.x,z:e.z,level:e.level??0,items:e.items.length,number:t+1})),checkout:{short:e.checkout.short,name:e.checkout.name,x:e.checkout.x,z:e.checkout.z,level:e.checkout.level??0},entry:{short:e.start.short,name:e.start.name,x:e.start.x,z:e.start.z,level:e.start.level??0},path:e.path.map(e=>({x:e.x,z:e.z,level:e.level??0})),distance:e.distance,duration:e.duration,profile:e.profile,levels:e.levels}:null,r=`/GroceryRun/`,i=document.createElement(`div`);i.className=`twin-overlay`,i.setAttribute(`role`,`dialog`),i.setAttribute(`aria-modal`,`true`),i.setAttribute(`aria-label`,`The 3D twin of Meridian Market with your route`),i.innerHTML=`
    <div class="twin-bar">
      <div class="twin-title">
        <span class="twin-mark">${T(`cube`,18)}</span>
        <div>
          <p class="kicker">The 3D twin · Meridian Market</p>
          <h2>${b(e?t:`Walk the store`)}</h2>
        </div>
      </div>
      <div class="twin-meta">
        ${e?`<span>${e.stops.length} stops</span><span>${w(e.distance)}</span><span>${S(e.duration)}</span>${e.levels.length>1?`<span>2 levels</span>`:``}`:`<span>No route loaded yet</span>`}
        <button class="twin-close" data-twin-close aria-label="Close the 3D twin">${T(`close`,18)} <span>Close</span></button>
      </div>
    </div>
    <div class="twin-frame-wrap">
      <div class="twin-loading"><span class="load-ring"></span><p>Opening the doors. Building the light.</p></div>
      <iframe
        title="Meridian Market 3D walkthrough"
        src="${r}twin.html?embed=1&quality=performance"
        allow="fullscreen"
        loading="eager"
      ></iframe>
    </div>
    <div class="twin-foot">
      <span>${T(`info`,13)} A guided walk from the entrance, with the route and floor plan following you.</span>
      <a href="${r}twin.html" target="_blank" rel="noopener">${T(`cube`,13)} Open the full walkthrough</a>
    </div>
  `,document.body.appendChild(i),document.body.classList.add(`twin-open`),requestAnimationFrame(()=>i.classList.add(`is-open`)),L=i;let a=i.querySelector(`iframe`),o=()=>i.querySelector(`.twin-loading`)?.classList.add(`is-hidden`),s=()=>{n&&a.contentWindow?.postMessage({type:`groceryrun:plan`,plan:n},`*`)};a.addEventListener(`load`,()=>{s(),window.setTimeout(s,900),window.setTimeout(s,2600),window.setTimeout(o,12e3)});let c=e=>{e.data?.type===`groceryrun:twin-ready`&&(o(),s())};window.addEventListener(`message`,c);let l=e=>{e.key===`Escape`&&R()};document.addEventListener(`keydown`,l),i.querySelector(`[data-twin-close]`)?.addEventListener(`click`,R),i.addEventListener(`click`,e=>{e.target===i&&R()});function u(){window.removeEventListener(`message`,c),document.removeEventListener(`keydown`,l),i.remove(),document.body.classList.remove(`twin-open`),L=null}i.addEventListener(`groceryrun:close`,u)}function R(){L&&L.dispatchEvent(new Event(`groceryrun:close`))}var zt=`groceryrun:sync-url`,Bt=`groceryrun:sync-client`;function Vt(){try{let e=sessionStorage.getItem(Bt);if(e)return e;let t=Math.random().toString(36).slice(2,10);return sessionStorage.setItem(Bt,t),t}catch{return Math.random().toString(36).slice(2,10)}}function Ht(){return``}function Ut(){try{return localStorage.getItem(zt)??Ht()}catch{return Ht()}}function Wt(e){try{e?localStorage.setItem(zt,e):localStorage.removeItem(zt)}catch{}}function Gt(e){let t=e.trim().replace(/\/+$/,``);return t?t.startsWith(`ws://`)||t.startsWith(`wss://`)?t:t.startsWith(`http://`)?`ws://${t.slice(7)}`:t.startsWith(`https://`)?`wss://${t.slice(8)}`:`wss://${t}`:``}var Kt=class{room;client=Vt();handlers;channel=null;socket=null;closed=!1;retry=0;retryTimer=0;url;constructor(e,t,n){this.room=e.toUpperCase(),this.url=Gt(t),this.handlers=n,this.connect()}connect(){this.closed||(this.url?this.connectRemote():this.connectLocal())}connectLocal(){try{this.channel=new BroadcastChannel(`groceryrun-room-${this.room}`),this.channel.onmessage=e=>this.receive(e.data),this.handlers.onStatus(`local`,`This browser`),this.post({type:`hello`,client:this.client})}catch{this.handlers.onStatus(`error`,`No room transport`)}}connectRemote(){this.handlers.onStatus(`connecting`,`Cloud room`);let e=`${this.url}/room/${this.room}?client=${encodeURIComponent(this.client)}`,t;try{t=new WebSocket(e)}catch{this.handlers.onStatus(`error`,`Bad sync URL`);return}this.socket=t,t.onopen=()=>{this.retry=0,this.handlers.onStatus(`live`,`Cloud room`),this.post({type:`hello`,client:this.client})},t.onmessage=e=>{try{this.receive(JSON.parse(String(e.data)))}catch{}},t.onclose=()=>{this.socket=null,!this.closed&&this.url&&(this.handlers.onStatus(`error`,`Reconnecting`),this.retry=Math.min(this.retry+1,5),this.retryTimer=window.setTimeout(()=>this.connectRemote(),1200*this.retry))},t.onerror=()=>{}}receive(e){e&&typeof e==`object`&&e.client!==this.client&&(e.type===`hello`?this.handlers.onHello?.():(e.type===`snapshot`||e.type===`start`)&&e.run?.code===this.room&&this.handlers.onRun(e.run,e.type))}post(e){this.closed||(this.channel?this.channel.postMessage(e):this.socket?.readyState===WebSocket.OPEN&&this.socket.send(JSON.stringify(e)))}publish(e,t=`snapshot`){this.post({type:t,run:e,client:this.client})}close(){this.closed=!0,window.clearTimeout(this.retryTimer),this.socket&&=(this.socket.close(),null),this.channel&&=(this.post({type:`bye`,client:this.client}),this.channel.close(),null)}},qt=()=>{let e=window;return e.SpeechRecognition??e.webkitSpeechRecognition??null},Jt=()=>!!qt();function Yt(e){let t=qt();if(!t)return e.onError?.(`unsupported`),null;let n=new t;n.lang=`en-IN`,n.continuous=!1,n.interimResults=!0,n.maxAlternatives=1;let r=!0,i=!1;n.onstart=()=>e.onStart?.(),n.onresult=t=>{let n=``;for(let a=t.resultIndex;a<t.results.length;a++){let o=t.results[a],s=o[0]?.transcript??``;o.isFinal?(i=!0,r=!1,e.onResult(s.trim())):n+=s}n&&e.onInterim?.(n.trim())},n.onerror=t=>{r=!1,e.onError?.(t.error)},n.onend=()=>{let t=r;r=!1,e.onEnd?.(),t&&!i&&e.onError?.(`no-speech`)};try{n.start()}catch{return e.onError?.(`start-failed`),null}return{stop:()=>{if(r)try{n.stop()}catch{}},abort:()=>{r=!1;try{n.abort()}catch{}},active:()=>r}}var z=(e,...t)=>t.some(t=>e.includes(t));function Xt(e){let t=` ${e.toLowerCase().replace(/[.,!?;:'"“”]/g,` `).replace(/\s+/g,` `)} `;return t.trim()?z(t,` where am i `,` lost `,` find me `,` re anchor `,` reanchor `)?`lost`:z(t,` what can i say `,` help `,` commands `,` how does this work `)?`help`:z(t,` voice off `,` mute `,` quiet `,` stop talking `)?`mute`:z(t,` voice on `,` unmute `,` speak up `)?`unmute`:z(t,` next stop `,` next `,` done here `,` move on `,` finished `,` continue `,` carry on `)?`next`:z(t,` repeat `,` again `,` say that `,` what did you say `)?`repeat`:z(t,` checkout `,` check out `,` till `,` pay `)?`checkout`:z(t,` bag `,` packing `,` pack `)?`bag`:z(t,` skip `,` out of stock `,` not here `,` missing `,` unavailable `)?`skip`:z(t,` substitute `,` swap `,` alternative `,` replace `)?`swap`:z(t,` found `,` got it `,` i have it `,` mark it `,` checked `)?`found`:z(t,` pause `,` take a break `,` hold on `,` stop `)?`pause`:z(t,` yes `,` confirm `,` do it `,` go ahead `)?`yes`:z(t,` no `,` cancel `,` never mind `,` nope `)?`no`:z(t,` start `,` begin `,` let s go `,` lets go `,` go `)?`start`:z(t,` where `)?`lost`:`unknown`:`unknown`}var Zt=`Try: next stop, repeat, found it, skip, substitute, where am I, bag plan, pause, or help.`,Qt=`
<svg viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="19" fill="#10382c"/>
  <path d="M12.5 20a7.5 7.5 0 1 0 7.5-7.5" fill="none" stroke="#f3eee3" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M27.5 12.5v15" stroke="#d9a441" stroke-width="2.1" stroke-linecap="round"/>
  <path d="M10 26.5h20" stroke="#f3eee3" stroke-opacity=".28" stroke-width="1"/>
</svg>`;function $t(e){let t=(t,n,r,i=!1)=>{let a=e===t||t===`group`&&e===`group-live`;return`
    <button class="topnav-link ${a?`is-active`:``}" data-action="${r}" ${i?`disabled`:``} ${a?`aria-current="page"`:``}>
      <span class="nav-dot"></span>${n}
    </button>`};return`
    <div class="topbar-inner">
      <button class="brand" data-action="home" aria-label="GroceryRun — go to the list">
        <span class="brand-mark">${Qt}</span>
        <span class="brand-word">GroceryRun</span>
        <span class="brand-sub">Meridian Market</span>
      </button>
      <nav class="topnav" aria-label="Main">
        ${t(`home`,`The list`,`home`)}
        ${t(`plan`,`Plan`,`nav-plan`,!E.plan)}
        ${t(`shop`,`Shop`,`resume-or-start`,!E.plan)}
        ${t(`group`,`Group`,`open-group`,!E.items.length)}
      </nav>
      <div class="topbar-right">
        <span class="store-pill"><i></i> Meridian Market <span>40 × 28 m</span></span>
        <button class="icon-btn install-btn" data-action="install" title="Install GroceryRun" aria-label="Install GroceryRun" hidden>
          ${T(`download`,17)}
        </button>
        <button class="icon-btn" data-action="open-twin" title="Open the 3D twin" aria-label="Open the 3D twin">
          ${T(`cube`,18)}
        </button>
      </div>
    </div>`}function en(){let e=nn(E.rawList),t=Me.map((e,t)=>`
      <button class="sample-chip ${t===0&&!E.rawList?`is-suggested`:``}" data-action="sample" data-sample="${t}">
        <span>${b(e.name)}</span><small>${b(e.note)}</small>
      </button>`).join(``);return`
  <section class="home-page">
    <div class="home-hero">
      <div class="home-copy">
        <p class="kicker reveal"><span class="rule"></span> The shopping optimizer · Meridian Market</p>
        <h1 class="reveal d1">The grocery run,<br><em>solved.</em></h1>
        <p class="lede reveal d2">
          Paste a list. GroceryRun walks the store before you do — heavy things
          where they belong, the cold run kept in one window, and one calm
          instruction at a time.
        </p>
        <div class="hero-points reveal d3">
          <span>${T(`route`,15)} One route, not forty decisions</span>
          <span>${T(`weight`,15)} Heavy base · soft on top</span>
          <span>${T(`mic`,15)} Hands-free in the aisles</span>
        </div>
        <p class="hero-fine reveal d4">${T(`lock`,13)} Local-first. No account, no tracking. Your list stays on this device unless you join a room.</p>
      </div>

      <div class="list-card reveal d2" id="list-card">
        <div class="list-head">
          <div>
            <p class="eyebrow">Your list</p>
            <h2>What's for the week?</h2>
          </div>
          <span class="list-count" id="list-count">${tn(E.rawList)}</span>
        </div>
        <form data-form="list" autocomplete="off">
          <label class="sr-only" for="list-input">Grocery list</label>
          <textarea id="list-input" name="list" rows="7" placeholder="milk&#10;sourdough&#10;2 onions, garlic&#10;chicken for Sunday…">${b(E.rawList)}</textarea>
          <div class="list-preview" id="list-preview">${e}</div>
          <div class="samples">
            <span class="samples-label">Or try</span>
            ${t}
          </div>
          <button class="btn primary wide" type="submit">
            <span>Plan my run</span><span class="btn-arrow">${T(`arrow`,18)}</span>
          </button>
        </form>
        <p class="fine">${T(`store`,13)} Meridian Market, tonight · 12 departments · 9 aisles</p>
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
        <span class="map-tag">Meridian Market · the demo floor</span>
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
          <div class="feature"><span>${T(`compass`,18)}</span><h4>One-way friendly</h4><p>Reversals carry their own cost, so the route stops doubling back.</p></div>
          <div class="feature"><span>${T(`bag`,18)}</span><h4>Bag plan included</h4><p>Cart or basket, cold bags, heavy base, and the soft things on top.</p></div>
          <div class="feature"><span>${T(`users`,18)}</span><h4>Split with friends</h4><p>Three routes, balanced finish times, one checkout rendezvous.</p></div>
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

    ${rn()}
  </section>`}function tn(e){let t=j(e);return t.items.length?`${t.items.length}`:`—`}function nn(e){let t=j(e),n=ie(t.items),r=c(t.items),i=t.items.reduce((e,t)=>e+u(t),0),a=t.unresolved.filter(e=>!E.ignored.includes(e.raw));if(!t.items.length&&!a.length)return`<p class="preview-empty">Start with a few lines — or borrow one of ours below.</p>`;let o=t.items.slice(0,5).map(e=>`<span class="preview-item">${b(e.def.name)}</span>`).join(``),s=t.items.length>5?`<span class="preview-more">+${t.items.length-5}</span>`:``,l=a.length?`<div class="unresolved">
        <p class="unresolved-head">${T(`info`,14)} We couldn't place ${x(a.length,`line`)}.</p>
        ${a.slice(0,3).map(e=>`
          <div class="unresolved-row">
            <span class="unresolved-raw">${b(e.raw)}</span>
            <div class="unresolved-picks">
              ${e.suggestions.slice(0,2).map(t=>`<button type="button" class="tiny-choice" data-action="resolve" data-raw="${b(e.raw)}" data-item="${b(t.id)}">${b(t.name)}</button>`).join(``)}
              <button type="button" class="tiny-choice is-skip" data-action="ignore-unresolved" data-raw="${b(e.raw)}">Leave out</button>
            </div>
          </div>`).join(``)}
      </div>`:``;return`
    <div class="preview-summary">
      <span><strong>${x(t.items.length,`item`)}</strong> across ${x(n.length,`stop`)}</span>
      <span class="preview-dot">·</span>
      <span>${r?`1 cart`:`1 basket`}</span>
      <span class="preview-dot">·</span>
      <span>${i.toFixed(1)} kg</span>
    </div>
    <div class="preview-names">${o}${s}</div>
    ${l}`}function rn(){return`
  <footer class="site-foot">
    <div class="foot-brand">
      <span class="foot-mark">${Qt}</span>
      <div><strong>GroceryRun</strong><span>A calmer way round the supermarket.</span></div>
    </div>
    <div class="foot-meta">
      <span>Meridian Market is fictional. The solver is not.</span>
      <span>Built with TypeScript · works offline · local-first</span>
    </div>
    <div class="foot-links">
      <button data-action="open-twin">${T(`cube`,14)} The 3D twin</button>
      <span>v1.0 · 2026</span>
    </div>
  </footer>`}function an(e,t,n){return`<div class="metric"><span class="metric-label">${b(e)}</span><span class="metric-value">${b(t)}</span><span class="metric-note">${b(n)}</span></div>`}function on(){return`<div class="seg profile-tabs" role="group" aria-label="Route profile">
    ${Object.keys(n).map(e=>{let t=n[e],r=E.plans[e];return`<button data-action="profile" data-profile="${e}" class="${E.profile===e?`on`:``}" aria-pressed="${E.profile===e}">
        <span>${b(t.label)}</span>
        <small>${r?y(r.duration):`—`}</small>
      </button>`}).join(``)}
  </div>`}function sn(e){let t=e.def,n=t.temp===`frozen`?`#6b93a8`:t.temp===`chilled`?`#7f96a0`:t.chemical?`#7a4a57`:t.heavy?`#10382c`:t.fragile>=.6?`#c0603c`:`#b6a98e`;return`<span class="chip" title="${b(t.name)}${e.qty>1?` × ${e.qty}`:``}">
    <i style="background:${n}"></i>${e.qty>1?`<b>${e.qty}×</b> `:``}${b(t.name)}
  </span>`}function cn(e,t){return`<div class="stop-row" data-stop-id="${b(e.id)}" id="stop-${b(e.id)}">
    <span class="stop-index">${t+1}</span>
    <div class="stop-copy">
      <div class="stop-title">
        <strong>${b(e.short)}</strong>
        ${_(e.level)>0?`<span class="stop-level">↑ ${b(h(e.level))}</span>`:`<span class="stop-zone">${b(e.zoneLabel)}${e.aisle?` · Aisle ${e.aisle}`:``}</span>`}
        <span class="stop-eta">${e.eta>20?`in ${v(e.eta)}`:`start here`}</span>
      </div>
      <p class="stop-shelf">${T(`pin`,12)} ${b(e.shelf??`Ask a colleague — it moves.`)}</p>
      <div class="chips">${e.items.map(sn).join(``)}</div>
    </div>
  </div>`}function ln(e){let t=t=>{let n=e.layers.find(e=>e.position===t)?.items??[];return n.length?`<div class="bag-layer"><span>${t}</span><p>${n.slice(0,3).map(e=>b(e.def.name)).join(`, `)}${n.length>3?` +${n.length-3}`:``}</p></div>`:``};return`<div class="bag-card bag-${e.kind}">
    <div class="bag-card-head">
      <span class="bag-symbol">${T(e.kind===`cold`?`snow`:e.kind===`chemical`?`chemical`:`bag`,16)}</span>
      <div><strong>${b(e.label)}</strong><span>${e.kind} · ${e.weight.toFixed(1)} kg · ${e.volume.toFixed(1)} L</span></div>
    </div>
    <div class="bag-layers">${t(`bottom`)}${t(`middle`)}${t(`top`)}</div>
  </div>`}function un(e){let t=e.bagPlan;return`<section class="panel bag-panel">
    <div class="panel-head">
      <div><p class="kicker"><span class="rule"></span> At the till</p><h2>Pack it once, properly.</h2></div>
      <span class="bag-summary">${b(t.summary)}</span>
    </div>
    <p class="panel-deck">${b(t.entry)}</p>
    <div class="bag-grid">${t.bags.map(ln).join(``)||`<p class="empty-note">No bags needed for this run.</p>`}</div>
    ${t.tips.length?`<ul class="tip-list">${t.tips.map(e=>`<li>${T(`spark`,13)} ${b(e)}</li>`).join(``)}</ul>`:``}
  </section>`}function dn(e){let t=e.checkout,n=t.serviceWait??60;return`<section class="checkout-panel">
    <div class="checkout-mark">${T(`flag`,20)}</div>
    <div class="checkout-copy">
      <p class="kicker">Checkout</p>
      <h3>${b(t.name)}</h3>
      <p>${t.id.startsWith(`self`)?`Self-checkout is usually quicker for a small run.`:`Aim for this lane — roughly ${v(n)} in the queue at this hour.`}</p>
    </div>
    <div class="checkout-meta">
      <span>${T(`clock`,14)} arrive ~${v(t.eta)}</span>
      <span>${T(`bag`,14)} ${b(e.bagPlan.summary)}</span>
    </div>
  </section>`}function fn(e){let t=e.why.map((e,t)=>`<li><span>${String(t+1).padStart(2,`0`)}</span><p>${b(e)}</p></li>`).join(``);return`<section class="why-panel">
    <div class="why-head">
      <span class="why-icon">${T(`spark`,18)}</span>
      <div><p class="kicker light">The reasoning</p><h2>Why this order</h2></div>
      <span class="why-profile">${b(n[e.profile].label)}</span>
    </div>
    <p class="why-deck">${b(n[e.profile].blurb)}</p>
    <ol class="why-list">${t}</ol>
  </section>`}function pn(){let e=[`quickest`,`gentlest`,`bagging`],t=e.map(e=>E.plans[e]?.duration??0),r=Math.max(...t,1);return`<div class="compare-card">
    <p class="eyebrow">Three ways round</p>
    <div class="compare-rows">
      ${e.map(e=>{let t=E.plans[e];return`<button class="compare-row ${E.profile===e?`is-active`:``}" data-action="profile" data-profile="${e}">
          <span class="compare-name">${b(n[e].label)}</span>
          <span class="compare-bar"><i style="width:${t?Math.max(8,Math.round(t.duration/r*100)):0}%"></i></span>
          <span class="compare-value">${t?y(t.duration):`—`}</span>
        </button>`}).join(``)}
    </div>
    <p class="compare-note">Same list, different priorities. Pick the run that fits the day.</p>
  </div>`}function mn(){let e=E.plan;if(!e)return hn();let t=E.startedAt!==null,n=t?E.items.filter(e=>!E.doneItems.has(e.key)):e.items,r=t?`The rest of your run.`:e.stops.length?`${de(e.duration)}, ${w(e.distance)}.`:`A very short run.`,i=t?`${x(n.length,`item`)} left across ${x(e.stops.length,`stop`)}. Replanned from where you stopped.`:`${x(e.items.length,`item`)} across ${x(e.stops.length,`stop`)} and ${x(e.phases.length,`phase`)}. ${e.why[0]??``}`,a=e.metrics.savedSeconds,o=e.metrics.coldMinutes,s=e.stops.length;return`
  <div class="plan-page">
    ${t?`<div class="run-banner">
      <span class="live-dot"></span>
      <span><strong>Mid-run</strong> · ${x(E.doneItems.size,`item`)} handled · ${x(s,`stop`)} left</span>
      <button class="btn small primary" data-action="resume-shop">Resume the run ${T(`arrow`,14)}</button>
    </div>`:``}
    <header class="plan-head">
      <div class="plan-intro">
        <p class="kicker"><span class="rule"></span> ${t?`Live route · Meridian Market`:`Your run · Meridian Market`}</p>
        <h1>${b(r)}</h1>
        <p class="lede">${b(i)}</p>
      </div>
      <div class="plan-actions">
        ${on()}
        <div class="action-row">
          <button class="btn primary" data-action="${t?`resume-shop`:`start-shop`}">
            ${t?`Resume shopping`:`Start shopping`} ${T(`arrow`,17)}
          </button>
          <button class="btn ghost" data-action="open-group">${T(`users`,16)} Split with friends</button>
          <button class="btn ghost icon-only" data-action="open-twin" title="Open the 3D route" aria-label="Open the 3D route">${T(`cube`,17)}</button>
          <button class="btn link" data-action="home">Edit list</button>
        </div>
      </div>
    </header>

    <div class="metric-row">
      ${an(`Door to door`,de(e.duration),`including counters & till`)}
      ${an(`Walked`,w(e.distance),`${s} stops · ${e.breakdown.reversalsCount} reversals`)}
      ${an(`Saved`,a>20?`${Math.round(a/60)} min`:`—`,`against list order`)}
      ${an(`Cold window`,o>0?`${Math.round(o)} min`:`—`,`frozen → checkout`)}
    </div>

    <div class="plan-layout">
      <div class="plan-col">
        ${fn(e)}

        <section class="phases">
          <div class="section-head">
            <div><p class="kicker"><span class="rule"></span> The route</p><h2>${x(e.phases.length,`readable phase`)}</h2></div>
            <span class="section-meta">${x(e.stops.length,`stop`)} · ${w(e.distance)}</span>
          </div>
          ${e.phases.map(t=>`
            <article class="phase">
              <div class="phase-rail"><span class="phase-num">${String(t.index).padStart(2,`0`)}</span><span class="phase-line"></span></div>
              <div class="phase-body">
                <header class="phase-head">
                  <div><p class="phase-kicker">${b(t.kicker)}</p><h3>${b(t.title)}</h3></div>
                  <span class="phase-meta">${v(t.end-t.start)} · ${Math.round(t.distance)} m</span>
                </header>
                ${t.stops.map(t=>cn(t,e.stops.indexOf(t))).join(``)}
              </div>
            </article>`).join(``)}
        </section>

        ${un(e)}
        ${dn(e)}
      </div>

      <aside class="map-col">
        <figure class="map-card">
          <div class="map-head">
            <div><p class="kicker light">The floor</p><h2>One look, whole run</h2></div>
            <button class="map-tool" data-action="open-twin">${T(`cube`,15)} 3D route</button>
          </div>
          <div class="map-stage">${C({plan:e,current:t?E.current:null,doneStops:E.doneStops,trail:E.trail,anchor:t&&E.anchor?{x:E.anchor.point.x,z:E.anchor.point.z,level:E.anchor.level,label:E.anchor.label}:null,ariaLabel:`Meridian Market floor plan with the optimised shopping route`})}</div>
          <figcaption class="map-foot">
            <span><i class="legend-line"></i> Route</span>
            <span><i class="legend-dot"></i> Stop</span>
            <span><i class="legend-flag">${T(`flag`,12)}</i> Checkout</span>
            <span class="map-hint">${T(`info`,12)} Tap a number to jump to the stop.</span>
          </figcaption>
        </figure>

        ${t?`
          <div class="compare-card">
            <p class="eyebrow">Mid-run</p>
            <p class="midrun-line">${x(E.doneStops.length,`stop`)} done · ${x(E.items.filter(e=>!E.doneItems.has(e.key)).length,`item`)} left</p>
            <div class="mini-progress"><i style="width:${_e(Re())}"></i></div>
            <p class="compare-note">The route was re-solved from your last stop. Skip something and it bends again.</p>
          </div>`:pn()}

        <div class="map-notes">
          <h3>Good to know</h3>
          <ul>
            <li>${T(`clock`,14)} The clock includes service counters and the queue, not just walking.</li>
            <li>${T(`weight`,15)} Heavy items are a soft cost, not a hard “last” rule — sometimes early is smarter.</li>
            <li>${T(`refresh`,14)} Every change re-solves the remainder from where you stand.</li>
          </ul>
        </div>

        <div class="twin-teaser" data-action="open-twin">
          <div class="twin-teaser-art">${me()}</div>
          <div><p class="eyebrow">See it for real</p><h3>Walk the route in the 3D twin.</h3><span>${T(`cube`,13)} Open the store preview</span></div>
        </div>
      </aside>
    </div>
  </div>`}function hn(){return`<div class="empty-page">
    <p class="kicker">Nothing to route yet</p>
    <h1>Start with a list.</h1>
    <p>Add a few lines and we'll walk the store before you do.</p>
    <button class="btn primary" data-action="home">Back to the list ${T(`arrow`,16)}</button>
  </div>`}function gn(e){let t=Ie();if(t<0)return null;let n=+!!e.cartStop;return e.legs[n+t]??null}function _n(e){let t=E.doneItems.has(e.key);return`<li class="shop-item ${t?`is-done`:``}" data-shop-item="${b(e.key)}">
    <button class="check-btn" data-action="toggle-item" data-key="${b(e.key)}" aria-pressed="${t}" aria-label="${t?`Unmark`:`Mark`} ${b(e.def.name)} as found">
      ${T(`check`,15)}
    </button>
    <div class="shop-item-body">
      <div class="shop-item-name">${e.qty>1?`<b>${e.qty}×</b>`:``} ${b(e.def.name)}</div>
      <div class="shop-item-tags">${se(e)}${e.def.unit?`<span class="tag tag-plain">${b(e.def.unit)}</span>`:``}</div>
    </div>
    <div class="shop-item-tools">
      <button data-action="swap-prompt" data-key="${b(e.key)}" ${t?`disabled`:``}>${T(`swap`,12)} Swap</button>
      <button data-action="move-prompt" data-key="${b(e.key)}" ${t?`disabled`:``}>${T(`move`,12)} Moved</button>
      <button data-action="skip-prompt" data-key="${b(e.key)}" ${t?`disabled`:``}>${T(`skip`,12)} Skip</button>
    </div>
  </li>`}function vn(e,t){let n=e.stops.slice(t+1,t+4);return n.length?`<div class="up-next">
    <p class="eyebrow">Then</p>
    <ol>
      ${n.map(e=>`<li><span>${b(e.short)}</span><small>${x(e.items.length,`item`)}</small></li>`).join(``)}
    </ol>
  </div>`:``}function yn(){let e=E.plan;if(!e)return hn();let t=k(),n=Ie(),r=!E.entryDone&&e.cartStop,i=!t&&A(),a=E.doneStops.length,o=Math.min(Le(),a+1),s=_e(Re()),c=``;if(r){let t=e.stops[0];c=`<div class="shop-kicker"><span class="stop-pip">0</span> Before the first aisle</div>
      <h1>Take a ${e.cartStop?.id===`baskets`?`basket`:`cart`}.</h1>
      <p class="shop-direction">${b(e.cartStop?.shelf??`By the doors`)} · ${e.cartStop?.id===`baskets`?`A basket is enough for this list.`:`The list is heavy enough to earn wheels.`}</p>
      ${t?`<p class="shop-note">${T(`pin`,13)} First stop after this: <strong>${b(t.short)}</strong> — ${b(t.shelf??``)}</p>`:``}`}else if(i){let t=P(),n=E.initialPlan?.bagPlan??e.bagPlan;c=`<div class="shop-kicker"><span class="stop-pip">${T(`flag`,10)}</span> Last stop</div>
      <h1>${b(t.short)}.</h1>
      <p class="shop-direction">${b(t.name)} · ${v(t.serviceWait??60)} queue · ${b(n.summary)}</p>
      <p class="shop-note">${T(`bag`,13)} ${b(n.entry)}</p>`}else if(t){let n=gn(e);c=`<div class="shop-kicker"><span class="stop-pip">${o}</span> Stop ${o} of ${Le()} · ${b(t.zoneLabel)}</div>
      <h1>${b(t.short)}.</h1>
      <p class="shop-direction">${b(n?je(n):`It is only a few steps away.`)}</p>
      <p class="shop-note">${T(`pin`,13)} ${b(t.shelf??`Ask a colleague — the shelf may have moved.`)} ${t.aisle?`<span>· Aisle ${t.aisle}</span>`:``}</p>`}return`
  <div class="shop-page">
    <div class="shop-progress">
      <div class="shop-progress-left">
        <span class="live-dot"></span>
        <span class="shop-progress-label">${r?`Collecting the wheels`:i?`At the till`:`Live run`}</span>
        <span class="shop-progress-meta">${E.doneItems.size} of ${E.items.length} picked · ${x(E.skipped.length,`change`)}</span>
      </div>
      <div class="progress-track"><i style="width:${s}"></i></div>
      <button class="btn small ghost shop-pause" data-action="pause-run">${T(`pause`,13)} Pause</button>
    </div>

    <div class="shop-layout">
      <section class="shop-main">
        <div class="shop-focus">
          ${c}
        </div>

        ${r?`
          <div class="shop-entry-preview">
            ${e.stops.slice(0,3).map((e,t)=>`<div class="entry-stop"><span>${t+1}</span><div><strong>${b(e.short)}</strong><small>${x(e.items.length,`item`)}</small></div></div>`).join(``)}
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="take-cart">Got it — start the run ${T(`arrow`,18)}</button>
            <button class="btn ghost" data-action="lost">${T(`compass`,15)} Where am I?</button>
          </div>
        `:i?`
          <div class="checkout-big">
            <div class="checkout-figure">${T(`flag`,30)}</div>
            <div class="checkout-facts">
              <div><span>Lane</span><strong>${b(P().short)}</strong></div>
              <div><span>Queue</span><strong>${v(P().serviceWait??60)}</strong></div>
              <div><span>Bags</span><strong>${b(e.bagPlan.summary)}</strong></div>
            </div>
          </div>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="finish-run">Check out — finish the run ${T(`flag`,17)}</button>
            <button class="btn ghost" data-action="open-group">${T(`users`,15)} Split the next one</button>
          </div>
          <p class="shop-fine">${T(`spark`,12)} Nothing left on the list. Take your time at the till.</p>
        `:t?`
          <ul class="shop-items">
            ${t.items.map(_n).join(``)}
          </ul>
          <div class="shop-primary-row">
            <button class="btn primary large" data-action="done-stop">Done here — next stop ${T(`arrow`,18)}</button>
            <button class="btn ghost" data-action="lost">${T(`compass`,15)} Where am I?</button>
          </div>
          <p class="shop-fine">${T(`refresh`,12)} Skipped or substituted something? The route re-solves from this stop.</p>
          ${vn(e,n)}
        `:`
          <p class="empty-note">The route is complete. Head to the checkout.</p>
          <button class="btn primary" data-action="finish-run">Finish run</button>
        `}

        <div class="shop-voice-row">
          ${bn()}
          <button class="btn ghost small" data-action="speak-stop">${T(`sound`,14)} Read this stop</button>
        </div>

        <div class="shop-tools-mobile">
          ${xn()}
          <button class="tool-row" data-action="toggle-ptt">${T(`mic`,16)}<span><strong>Push to talk</strong><small>${E.pttOn?`On · hold to speak`:`Off · tap to enable`}</small></span></button>
        </div>
      </section>

      <aside class="shop-side">
        <figure class="map-card shop-map-card">
          <div class="map-head">
            <div><p class="kicker light">Remaining route</p><h2>${r?`The shape of the shop`:`${x(e.stops.length,`stop`)} to go`}</h2></div>
            <button class="map-tool" data-action="open-twin">${T(`cube`,15)} 3D</button>
          </div>
          <div class="map-stage">${C({plan:e,current:t?.id??null,doneStops:E.doneStops,trail:E.trail,anchor:E.anchor?{x:E.anchor.point.x,z:E.anchor.point.z,level:E.anchor.level,label:E.anchor.label}:null,numberOffset:a,compact:!1,ariaLabel:`The remaining route through Meridian Market`})}</div>
          <figcaption class="map-foot">
            <span><i class="legend-you"></i> You</span>
            <span><i class="legend-dot"></i> Next</span>
            <span><i class="legend-line"></i> Remaining</span>
          </figcaption>
        </figure>

        <div class="shop-tool-card">
          <p class="eyebrow">Hands-free</p>
          ${xn()}
          <button class="tool-row" data-action="toggle-ptt">${T(`mic`,16)}<span><strong>Push to talk</strong><small>${E.pttOn?`On · hold the mic`:`Off · tap to enable`}</small></span></button>
          <button class="tool-row" data-action="speak-stop">${T(`sound`,16)}<span><strong>Read this stop</strong><small>One instruction, out loud</small></span></button>
          <button class="tool-row" data-action="lost">${T(`compass`,16)}<span><strong>Where am I?</strong><small>Re-anchor from the nearest sign</small></span></button>
          <button class="tool-row is-quiet" data-action="pause-run">${T(`back`,16)}<span><strong>Pause the run</strong><small>Keep everything as it is</small></span></button>
        </div>
      </aside>
    </div>
  </div>`}function bn(){return Jt()?E.pttOn?`<button class="ptt-block" data-ptt type="button" aria-label="Hold to talk. Try next stop, repeat, skip, or where am I.">
    <span class="ptt-mic">${T(`mic`,18)}</span>
    <span class="ptt-copy"><strong>Hold to talk</strong><small>“Next stop” · “Repeat” · “Skip” · “Where am I?”</small></span>
    <span class="ptt-key">Hold</span>
  </button>`:`<button class="ptt-block is-off" data-action="toggle-ptt" type="button">
      <span class="ptt-mic">${T(`mic`,18)}</span>
      <span class="ptt-copy"><strong>Push to talk is off</strong><small>Tap to turn the microphone back on</small></span>
      <span class="ptt-key">Off</span>
    </button>`:`<div class="ptt-block is-unsupported">
      <span class="ptt-mic">${T(`mute`,18)}</span>
      <span class="ptt-copy"><strong>Push to talk isn't available here</strong><small>Chrome, Edge and Safari support it. The buttons below still work.</small></span>
    </div>`}function xn(){return`<button class="tool-toggle ${E.voiceOn?`is-on`:``}" data-action="voice" aria-pressed="${E.voiceOn}">
    <span class="tool-toggle-icon">${T(E.voiceOn?`sound`:`mute`,17)}</span>
    <span><strong>Voice guidance</strong><small>${E.voiceOn?`Reading each stop aloud`:`Tap to read stops aloud`}</small></span>
    <span class="switch"><i></i></span>
  </button>`}function Sn(e){let t=e.plan,n=t.stops.slice(0,4),r=t.stops.length-n.length;return`<article class="shopper-card" style="--shopper:${e.profile.colour}">
    <header class="shopper-head">
      <span class="avatar">${b(e.profile.initials)}</span>
      <div class="shopper-id">
        <h3>${b(e.profile.name)}</h3>
        <button class="pace-chip" data-action="cycle-pace" data-shopper="${b(e.profile.id)}" title="Change pace">${b(e.profile.pace)} pace ${T(`refresh`,10)}</button>
      </div>
      <button class="cart-chip ${e.profile.hasCart?`is-on`:``}" data-action="toggle-cart" data-shopper="${b(e.profile.id)}" aria-pressed="${e.profile.hasCart}">
        ${T(e.profile.hasCart?`cart`:`basket`,14)} ${e.profile.hasCart?`Cart`:`Basket`}
      </button>
    </header>
    ${e.profile.needsLift?`<p class="shopper-tag">${T(`users`,12)} Lift-friendly · quieter aisles</p>`:``}
    <div class="shopper-metrics">
      <div><span>Items</span><strong>${t.items.length}</strong></div>
      <div><span>Finish</span><strong>${S(e.finish)}</strong></div>
      <div><span>Fits in</span><strong>${b(t.bagPlan.summary)}</strong></div>
    </div>
    <ol class="shopper-stops">
      ${n.map((e,t)=>`<li><span class="shop-dot">${t+1}</span><strong>${b(e.short)}</strong><small>${x(e.items.length,`item`)}${_(e.level)>0?` · ↑`:``}</small></li>`).join(``)}
      ${r>0?`<li class="more-stops">+ ${x(r,`stop`)} more</li>`:``}
    </ol>
    <div class="shopper-foot">
      <span>${T(`pin`,12)} ${b(t.checkout.short)} rendezvous</span>
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${b(e.profile.id)}">${T(`cube`,13)} 3D route</button>
    </div>
  </article>`}function Cn(){let e=E.group;if(!e)return`<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>Add a list first.</h1>
      <p>We'll split it fairly, then bring everyone back to one till.</p>
      <button class="btn primary" data-action="home">Back to the list ${T(`arrow`,16)}</button>
    </div>`;let t=Math.max(...e.shoppers.map(e=>e.finish),1),n=e.shoppers.reduce((e,t)=>e+t.plan.items.length,0);return`
  <div class="group-page">
    <header class="group-head">
      <div class="group-intro">
        <p class="kicker"><span class="rule"></span> Group run · ${x(e.shoppers.length,`shopper`)}</p>
        <h1>Many hands.<br><em>One finish line.</em></h1>
        <p class="lede">
          ${x(n,`item`)} split by weight, pace and what each person actually
          wants to fetch. Service counters are claimed once. Everyone meets at
          ${b(e.lane)} when the last shopper is done.
        </p>
        <div class="group-actions">
          ${E.groupRun?`<button class="btn primary" data-action="${E.groupRun.endedAt?`start-group-run`:`resume-group-run`}">${T(`play`,15)} ${E.groupRun.endedAt?`Start a new room`:`Resume room ${b(E.groupRun.code)}`}</button>`:`<button class="btn primary" data-action="start-group-run">${T(`play`,15)} Start the group run</button>`}
          <button class="btn ghost" data-action="open-twin-plan" data-shopper="${b(e.shoppers[0]?.profile.id??``)}">${T(`cube`,15)} Walk ${b(e.shoppers[0]?.profile.name??`the first route`)}'s route</button>
          <button class="btn ghost" data-action="join-room-dialog">${T(`users`,15)} Join a room</button>
          <button class="btn ghost" data-action="plan">${T(`list`,15)} Back to the plan</button>
        </div>
      </div>
      <div class="group-stats">
        <div class="gs"><span>Rendezvous</span><strong>${S(e.rendezvous)}</strong><small>from the doors</small></div>
        <div class="gs"><span>Finish spread</span><strong>${Math.round(e.finishSpread*100)}%</strong><small>fastest to slowest</small></div>
        <div class="gs"><span>Shared</span><strong>${b(e.lane)}</strong><small>everyone checks out here</small></div>
      </div>
    </header>

    <section class="balance-card">
      <div class="balance-head"><div><p class="eyebrow">Fair share</p><h2>Everyone lands together.</h2></div><span>${x(n,`item`)} · ${Math.round(e.finishSpread*100)}% spread</span></div>
      <div class="balance-rows">
        ${e.shoppers.map(e=>`<div class="balance-row" style="--shopper:${e.profile.colour}">
          <span class="balance-name">${b(e.profile.name)}</span>
          <div class="balance-track"><i style="width:${Math.max(8,Math.round(e.finish/t*100))}%"></i><b style="left:${Math.max(8,Math.round(e.finish/t*100))}%"></b></div>
          <span class="balance-time">${S(e.finish)}</span>
        </div>`).join(``)}
      </div>
      <div class="balance-scale"><span>Doors</span><span>Rendezvous · ${S(e.rendezvous)}</span></div>
    </section>

    <div class="shopper-grid">
      ${e.shoppers.map(Sn).join(``)}
    </div>

    <figure class="group-map-card">
      <div class="map-head">
        <div><p class="kicker light">All three routes</p><h2>Two floors, three threads</h2></div>
        <div class="shopper-legend">
          ${e.shoppers.map(e=>`<span><i style="background:${e.profile.colour}"></i>${b(e.profile.name)}</span>`).join(``)}
        </div>
      </div>
      <div class="group-map-stage">${C({group:e,ariaLabel:`Three shopper routes across the Meridian Market floor plan`})}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Each shopper's stops</span>
        <span><i class="legend-flag">${T(`flag`,12)}</i> Shared checkout · ${b(e.lane)}</span>
        <span class="map-hint">Balance first, then the shortest way round.</span>
      </figcaption>
    </figure>

    ${e.shared.length?`<div class="shared-notes">
      ${e.shared.map(e=>`<span>${T(`spark`,13)} ${b(e)}</span>`).join(``)}
    </div>`:``}

    <div class="group-footnote">
      <p>${T(`info`,13)} Start the room to see live status. A phone that joins with the code gets this list and split automatically. With no server configured it syncs across tabs on this device; connect the included Cloudflare Worker for separate phones.</p>
      <button class="btn link" data-action="open-group" title="Re-plan with current settings">${T(`refresh`,13)} Rebalance</button>
    </div>
  </div>`}function wn(e){return e.status===`left`?`Left the room`:e.status===`done`?`Finished`:e.status===`checkout`?`At the till`:e.index===0?`First stop`:`On the floor`}function Tn(e,t){if(t.status===`left`)return`Stops handed to the floor`;if(t.status===`done`)return`Checked out · waiting at the rendezvous`;let n=a(e,t);return n?t.status===`checkout`?`Queue at ${n.short}`:`${n.short} · ${x(n.items.length,`item`)}${_(n.level)>0?` · ${h(n.level)}`:``}`:`Route complete`}function En(e){if(!e||!e.items.length)return``;let t=e.items.slice(0,2).map(e=>e.def.name),n=e.items.length-t.length;return`${t.join(`, `)}${n>0?` +${n}`:``}`}function Dn(e,n,i){let o=e.plan,s=o.stops.length,c=ee(e,n),l=r(e,n),u=t(e,n),d=s?Math.max(n.status===`shopping`&&c===0?3:0,Math.round(c/s*100)):0,f=a(e,n),p=n.status===`left`?`Left the run`:n.status===`done`?`Finished`:n.status===`checkout`?`Mark checked out`:`Got it`,m=!!(f&&n.status===`shopping`&&f.items.length&&E.group?.shoppers.some(t=>t.profile.id!==e.profile.id&&i.live[t.profile.id]?.status===`shopping`));return`<article class="gl-card ${n.status===`done`?`is-done`:``} ${n.status===`left`?`is-left`:``}" style="--shopper:${e.profile.colour}">
    <header class="gl-card-head">
      <span class="avatar">${b(e.profile.initials)}</span>
      <div class="gl-card-id"><h3>${b(e.profile.name)}</h3><span>${wn(n)}</span></div>
      <span class="gl-carry">${T(e.profile.hasCart?`cart`:`basket`,13)} ${e.profile.hasCart?`Cart`:`Basket`}</span>
    </header>
    <div class="gl-next">
      <span class="gl-next-label">${n.status===`done`?`At the rendezvous`:n.status===`left`?`Off the floor`:n.status===`checkout`?`Next`:`Next stop`}</span>
      <strong>${b(Tn(e,n))}</strong>
      ${f&&n.status===`shopping`?`<small>${b(f.zoneLabel)}${f.shelf?` · ${b(f.shelf)}`:``}</small>`:`<small>${n.status===`left`?`Their remaining stops were handed over.`:`${b(o.checkout.short)} · the group meets here`}</small>`}
      ${f&&n.status===`shopping`&&f.items.length?`<span class="gl-next-items">${b(En(f))}</span>`:``}
    </div>
    <div class="gl-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${s}" aria-valuenow="${c}" aria-label="${b(e.profile.name)}'s stops">
      <i style="width:${d}%"></i>
    </div>
    <div class="gl-meta">
      <span><strong>${c}</strong> / ${s} stops</span>
      <span><strong>${l}</strong> / ${o.items.length} items</span>
      <span class="${n.delay?`is-late`:``}">${n.status===`done`?`Done`:n.status===`left`?`Out`:`~${S(u)} left${n.delay?` · +${S(n.delay)}`:``}`}</span>
    </div>
    <div class="gl-card-foot">
      <button class="btn ${n.status===`done`||n.status===`left`?`ghost`:`primary`} small" data-action="group-advance" data-shopper="${b(e.profile.id)}" ${n.status===`done`||n.status===`left`?`disabled`:``}>
        ${T(n.status===`done`||n.status===`left`?`check`:`arrow`,14)} ${p}
      </button>
      ${m?`<button class="mini-action" data-action="claim-prompt" data-shopper="${b(e.profile.id)}">${T(`tag`,13)} Claim item</button>`:``}
      ${n.status===`shopping`&&f?`<button class="mini-action" data-action="handoff-prompt" data-shopper="${b(e.profile.id)}">${T(`users`,13)} Hand off</button>`:``}
      ${n.status===`shopping`?`<button class="mini-action" data-action="leave-prompt" data-shopper="${b(e.profile.id)}">${T(`door`,13)} Leave</button>`:``}
      <button class="mini-action" data-action="open-twin-plan" data-shopper="${b(e.profile.id)}">${T(`cube`,13)} 3D route</button>
    </div>
  </article>`}function On(){let e=E.group,t=E.groupRun;if(E.joiningRoom&&(!e||!t))return`<div class="group-live-page join-page">
      <div class="join-card">
        <span class="join-mark">${T(`users`,28)}</span>
        <p class="kicker"><span class="rule"></span> Group run · room ${b(E.joiningRoom)}</p>
        <h1>Waiting for<br><em>the room.</em></h1>
        <p class="lede">The host is sending the list, the shopper split and the routes. Keep this tab open — the room will fill itself in.</p>
        <div class="join-dots" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="join-actions">
          <button class="btn ghost" data-action="cancel-join">${T(`arrow`,15)} Leave the room</button>
          <button class="btn ghost" data-action="connect-sync">${T(`cloud`,15)} Room server</button>
        </div>
        <p class="join-note">${T(`lock`,13)} The room shares the list, names and stop progress — not prices, receipts or audio.</p>
      </div>
    </div>`;if(!e||!t)return`<div class="empty-page">
      <p class="kicker">Group run</p>
      <h1>No live room yet.</h1>
      <p>Split the list first, then start the run to see everyone on the floor.</p>
      <button class="btn primary" data-action="open-group">${T(`users`,16)} Plan the group run</button>
    </div>`;let n=e.shoppers.filter(e=>t.live[e.profile.id]?.status===`done`).length,i=f(t,e),a=((t.endedAt??Date.now())-t.startedAt)/1e3,o=e.shoppers.reduce((e,n)=>e+r(n,t.live[n.profile.id]??{profileId:n.profile.id,index:0,status:`shopping`,updatedAt:0}),0),s=e.shoppers.reduce((e,t)=>e+t.plan.items.length,0),c=[...t.handoffs??[]].sort((e,t)=>t.seq-e.seq)[0],l=[...t.claims??[]].sort((e,t)=>t.seq-e.seq)[0],u=[...t.rebalances??[]].sort((e,t)=>t.seq-e.seq)[0],d=c?e.shoppers.flatMap(e=>e.plan.stops).find(e=>e.id===c.stopId):null,ee=c?e.shoppers.find(e=>e.profile.id===c.from):null,p=c?e.shoppers.find(e=>e.profile.id===c.to):null,m=l?e.shoppers.flatMap(e=>e.plan.stops).flatMap(e=>e.items).find(e=>e.key===l.itemKey):null,h=l?e.shoppers.find(e=>e.profile.id===l.from):null,te=l?e.shoppers.find(e=>e.profile.id===l.to):null,ne=[c&&d&&ee&&p?{kind:`handoff`,seq:c.seq}:null,l&&m&&h&&te?{kind:`claim`,seq:l.seq}:null,u?{kind:`rebalance`,seq:u.seq}:null].filter(e=>!!e).sort((e,t)=>t.seq-e.seq)[0],re=E.syncStatus===`live`?`Cloud room live`:E.syncStatus===`connecting`?`Joining the cloud room`:E.syncStatus===`error`?`Cloud room reconnecting`:`Same-browser demo`;return`
  <div class="group-live-page">
    <header class="gl-head">
      <div class="gl-head-copy">
        <p class="kicker"><span class="rule"></span> Group run · room ${b(t.code)}</p>
        <h1>${i?`Everyone is in.`:`The run is live.`}<br><em>${i?`One trolley each, one till.`:`Three aisles, one finish line.`}</em></h1>
        <p class="lede">
          ${i?`${x(s,`item`)} picked across ${x(e.shoppers.length,`shopper`)} in ${S(a)}. The receipt is ready when you are.`:`Each phone follows its own route. Confirm a stop here and the rest of the group sees it. Everyone meets at the same lane.`}
        </p>
        <div class="gl-actions">
          ${i?`<button class="btn primary" data-action="start-over">${T(`refresh`,15)} Shop it again</button>
               <button class="btn ghost" data-action="home">${T(`list`,15)} A new list</button>`:`<button class="btn ghost" data-action="copy-code">${T(`link`,15)} Copy room ${b(t.code)}</button>
               <button class="btn ghost" data-action="toggle-group-auto">${T(t.auto?`pause`:`play`,15)} ${t.auto?`Pause demo`:`Auto demo`}</button>
               <button class="btn ghost" data-action="finish-group-run">${T(`flag`,15)} End run</button>
               <button class="btn link" data-action="rebalance-prompt">${T(`route`,14)} Re-split the rest</button>
               <button class="btn link" data-action="delay-prompt">${T(`clock`,14)} Running late?</button>`}
          <button class="btn link" data-action="open-group">${T(`settings`,14)} Rebalance the plan</button>
        </div>
      </div>
      <div class="gl-stats">
        <div class="gl-stat"><span>Elapsed</span><strong data-group-clock>${y(a)}</strong><small>since the doors</small></div>
        <div class="gl-stat"><span>Picked</span><strong>${o}<i> / ${s}</i></strong><small>across the group</small></div>
        <div class="gl-stat"><span>Checked out</span><strong>${n}<i> / ${e.shoppers.length}</i></strong><small>at ${b(e.lane)}</small></div>
      </div>
    </header>

    ${i?`<div class="gl-finish-banner">
      <span class="gl-finish-mark">${T(`check`,24)}</span>
      <div><strong>${x(s,`item`)} in ${x(e.shoppers.length,`bag`)}.</strong><small>Planned rendezvous ${S(e.rendezvous)} · actual ${S(a)} · ${Math.round(e.finishSpread*100)}% planned spread.</small></div>
      <button class="btn ghost small" data-action="open-twin">${T(`cube`,14)} See the store</button>
    </div>`:``}

    ${ne?.kind===`handoff`&&d&&ee&&p?`<div class="gl-handoff">
      <span class="gl-handoff-mark">${T(`users`,16)}</span>
      <div><strong>${b(d.short)} handed to ${b(p.profile.name)}.</strong><small>${b(ee.profile.name)}'s route and ${b(p.profile.name)}'s route were rebuilt in their new order.</small></div>
      <span class="gl-handoff-seq">#${c.seq}</span>
    </div>`:``}

    ${ne?.kind===`claim`&&m&&h&&te?`<div class="gl-handoff is-claim">
      <span class="gl-handoff-mark">${T(`tag`,16)}</span>
      <div><strong>${b(m.def.name)} claimed by ${b(te.profile.name)}.</strong><small>One line moved from ${b(h.profile.name)}'s next stop; both routes were re-solved.</small></div>
      <span class="gl-handoff-seq">#${l.seq}</span>
    </div>`:``}

    ${ne?.kind===`rebalance`&&u?`<div class="gl-handoff is-rebalance">
      <span class="gl-handoff-mark">${T(`route`,16)}</span>
      <div><strong>The remaining stops were re-split.</strong><small>${x(u.stops,`unvisited stop`)} reordered across ${x(e.shoppers.filter(e=>t.live[e.profile.id]?.status===`shopping`).length,`shopper`)}; longest finish ${S(e.rendezvous)}.</small></div>
      <span class="gl-handoff-seq">#${u.seq}</span>
    </div>`:``}

    <div class="gl-grid">
      ${e.shoppers.map(e=>Dn(e,t.live[e.profile.id]??{profileId:e.profile.id,index:0,status:`shopping`,updatedAt:t.startedAt},t)).join(``)}
    </div>

    <figure class="group-map-card live-map-card">
      <div class="map-head">
        <div><p class="kicker light">${i?`The run, complete`:`Live on the floor`}</p><h2>${i?`Three threads, one till`:`Where everyone is now`}</h2></div>
        <div class="shopper-legend">
          ${e.shoppers.map(e=>`<span><i style="background:${e.profile.colour}"></i>${b(e.profile.name)}</span>`).join(``)}
        </div>
      </div>
      <div class="group-map-stage">${C({group:e,groupRun:t,ariaLabel:`Live positions of every shopper in Meridian Market`})}</div>
      <figcaption class="map-foot">
        <span><i class="legend-dot"></i> Next stop</span>
        <span>${T(`flag`,12)} Everyone checks out at ${b(e.lane)}</span>
        <span class="map-hint">${t.auto?`Auto demo is moving the group.`:`Tap a shopper's next stop to move them on.`}</span>
      </figcaption>
    </figure>

    <div class="sync-card is-${E.syncStatus}">
      <span class="sync-dot"></span>
      <div class="sync-copy">
        <strong>${re}</strong>
        <small>${E.syncStatus===`live`?`Every tap travels through the Cloudflare room. Close a tab and the run keeps going.`:E.syncStatus===`local`?`Open this page in a second tab to see the same room move. For phones, connect the included Cloudflare Worker and join with the room code — the list comes with it.`:E.syncDetail}</small>
      </div>
      <button class="btn ghost small" data-action="connect-sync">${T(`cloud`,14)} ${E.syncStatus===`live`?`Change room server`:`Connect sync`}</button>
    </div>
  </div>`}function kn(e){return(e.def.price??0)*e.qty}function An(){let e=E.initialPlan??E.plan;if(!e)return`<div class="empty-page"><p class="kicker">Nothing shopped yet</p><h1>Let's plan a run.</h1><button class="btn primary" data-action="home">Back to the list</button></div>`;let t=E.skipped.filter(e=>e.reason!==`swapped`),n=new Set(t.map(e=>e.item.key)),r=E.items.filter(e=>!n.has(e.key)),i=r.reduce((e,t)=>e+kn(t),0),a=r.some(e=>(e.def.price??0)>0),o=new Date,s=r.map(e=>`<li>
    <span class="receipt-qty">${e.qty}×</span>
    <span class="receipt-name">${b(e.def.name)}<small>${b(e.def.brand??`Meridian`)}</small></span>
    <span class="receipt-price">${e.def.price?`£${kn(e).toFixed(2)}`:`—`}</span>
  </li>`).join(``);return`
  <div class="recap-page">
    <header class="recap-head">
      <div>
        <p class="kicker"><span class="rule"></span> Run complete · ${o.toLocaleDateString([],{weekday:`long`,day:`numeric`,month:`long`})}</p>
        <h1>That's the shop.<br><em>Go home lighter.</em></h1>
        <p class="lede">${x(r.length,`line`)} picked${t.length?`, ${x(t.length,`line`)} left behind`:``}, ${x(e.phases.length,`phase`)} walked, and one smooth exit through ${b(e.checkout.short)}.</p>
        <div class="recap-actions">
          <button class="btn primary" data-action="start-over">${T(`refresh`,16)} Shop it again</button>
          <button class="btn ghost" data-action="home">${T(`list`,15)} A new list</button>
          <button class="btn ghost" data-action="open-group">${T(`users`,15)} Split it next time</button>
        </div>
      </div>
      <div class="recap-stats">
        <div><span>Planned time</span><strong>${S(e.duration)}</strong></div>
        <div><span>Walked</span><strong>${w(e.distance)}</strong></div>
        <div><span>Cold window</span><strong>${e.metrics.coldMinutes?`${Math.round(e.metrics.coldMinutes)} min`:`—`}</strong></div>
        <div><span>Against list order</span><strong>${e.metrics.savedSeconds>20?`saved ${Math.round(e.metrics.savedSeconds/60)} min`:`even`}</strong></div>
        <div><span>Stops</span><strong>${e.stops.length}</strong></div>
        <div><span>Checkout</span><strong>${b(e.checkout.short)}</strong></div>
      </div>
    </header>

    <div class="recap-grid">
      <figure class="recap-map">
        <div class="map-head"><div><p class="kicker light">The shape of the day</p><h2>${E.trail.length>1?`The path you walked`:`Your route`}</h2></div><span class="map-tool static">${x(e.stops.length,`stop`)}</span></div>
        <div class="map-stage">${E.trail.length>1?le(E.trail,E.doneStops):C({plan:e})}</div>
        <figcaption class="map-foot"><span><i class="legend-line"></i> Your run</span>${E.doneStops.length?`<span><i class="legend-dot"></i> ${x(E.doneStops.length,`stop`)} visited</span>`:``}</figcaption>
      </figure>

      <div class="receipt-wrap">
        <div class="receipt">
          <header>
            <span class="receipt-mark">${Qt}</span>
            <h2>GroceryRun</h2>
            <p>Meridian Market · 40 × 28 m</p>
            <p>${o.toLocaleDateString([],{day:`2-digit`,month:`short`,year:`numeric`})} · ${o.toLocaleTimeString([],{hour:`2-digit`,minute:`2-digit`})}</p>
          </header>
          <div class="receipt-rule"></div>
          <ul class="receipt-list">${s}</ul>
          <div class="receipt-rule"></div>
          <div class="receipt-total"><span>${x(r.length,`item`)}</span><strong>${a?`£${i.toFixed(2)}`:`—`}</strong></div>
          <div class="receipt-rule dashed"></div>
          <p class="receipt-note">${e.why[0]??`A calmer way round.`}</p>
          <p class="receipt-barcode" aria-hidden="true"></p>
          <p class="receipt-thanks">Thank you — come back soon.</p>
        </div>
        ${t.length?`<div class="skipped-card">
          <p class="eyebrow">Left behind</p>
          <ul>${t.map(e=>`<li><span>${b(e.item.def.name)}</span><small>${b(e.reason===`unavailable`?`out of stock`:e.reason)}</small></li>`).join(``)}</ul>
          <p>Nothing wasted — it wasn't in the basket.</p>
        </div>`:``}
      </div>
    </div>

    <div class="recap-foot">
      <span>${T(`leaf`,14)} Heavy base · cold clustered · soft on top</span>
      <span>${T(`cube`,14)} The route lives on in the 3D twin</span>
      <button class="btn link" data-action="open-twin">${T(`arrow`,13)} Walk it</button>
    </div>
  </div>`}var jn={home:en,plan:mn,shop:yn,group:Cn,"group-live":On,recap:An},B=null,Mn=!1;function Nn(){if(!(`speechSynthesis`in window))return null;let e=window.speechSynthesis.getVoices();return e.length?e.find(e=>/en-IN/i.test(e.lang)&&/veena|ravi|heera|india/i.test(e.name))??e.find(e=>/en-IN/i.test(e.lang))??e.find(e=>/en-GB/i.test(e.lang)&&/serena|kate|daniel|sonia|libby/i.test(e.name))??e.find(e=>/en-GB/i.test(e.lang))??e.find(e=>/en-US/i.test(e.lang)&&/samantha|ava|allison/i.test(e.name))??e.find(e=>/^en/i.test(e.lang))??e[0]??null:null}var V=()=>`speechSynthesis`in window&&typeof SpeechSynthesisUtterance<`u`;function H(){if(V()&&!Mn){Mn=!0;try{let e=new SpeechSynthesisUtterance(` `);e.volume=0,e.rate=2,window.speechSynthesis.speak(e),window.speechSynthesis.cancel(),B=Nn(),window.speechSynthesis.addEventListener?.(`voiceschanged`,()=>{B=Nn()})}catch{}}}function U(e){if(V())try{H(),window.speechSynthesis.cancel();let t=new SpeechSynthesisUtterance(e);B??=Nn(),B&&(t.voice=B),t.lang=B?.lang??`en-IN`,t.rate=.98,t.pitch=1.02,t.volume=1,window.speechSynthesis.speak(t)}catch{}}function W(){if(V())try{window.speechSynthesis.cancel()}catch{}}var Pn=document.getElementById(`view`),Fn=document.getElementById(`topbar`),In=document.getElementById(`toast`);document.getElementById(`overlay-root`);var Ln=0,Rn=null,zn=0,G=null,K=null,Bn=``,Vn=0;function Hn(e=E.groupRun,t=`snapshot`,n=!0){if(!e)return;let r=Gn(e.code);n&&r?.publish(xe(e),t)}function Un(e){Gn(e)}var Wn=!1;function Gn(e){let t=Ut();return K&&K.room===e&&Bn===t?K:(K?.close(),Bn=t,xt(t?`connecting`:`local`,t?`Cloud room`:`This browser`),K=new Kt(e,t,{onRun:e=>{let t=!!E.joiningRoom,n=!!e.brief&&E.roomBriefKey!==st(e.brief),r=()=>{let n=_t(e);n?(E.screen===`group-live`&&X(),t&&Y(`Room ${n.code} loaded. The list and the split came with it.`,4200)):Y(`That room snapshot did not match this store. Ask the host for a fresh code.`)};n&&!Wn?(Wn=!0,Zn(`The room is handing over the list`,r).finally(()=>{Wn=!1})):r()},onStatus:(e,t)=>{xt(e,t),e===`live`&&E.groupRun&&K?.publish(xe(E.groupRun),`snapshot`),E.screen===`group-live`&&X()},onHello:()=>{E.groupRun&&K&&K.publish(xe(E.groupRun),`snapshot`)}}))}function q(e=`snapshot`){E.groupRun&&K&&K.publish(xe(E.groupRun),e)}function Kn(e){return E.group?.shoppers.find(t=>t.profile.id===e)?.profile.name??`That shopper`}function J(){window.clearInterval(Vn),Vn=0}function qn(){J(),Vn=window.setInterval(()=>{if(!E.groupRun?.auto||E.screen!==`group-live`||!E.group){J();return}let e=E.group,t=e.shoppers.filter(e=>{let t=E.groupRun?.live[e.profile.id]?.status;return t===`shopping`||t===`checkout`});if(!t.length)J();else{for(let e of t)dt(e.profile.id);q(),X(),E.groupRun&&f(E.groupRun,e)&&(J(),Y(`Everyone is in. The group run is complete.`))}},1800)}function Jn(){document.querySelectorAll(`.install-btn`).forEach(e=>{e.hidden=!G})}function Y(e,t=3400){In&&(In.innerHTML=`<span class="toast-mark">${T(`spark`,15)}</span><span>${b(e)}</span>`,In.classList.add(`is-on`),window.clearTimeout(Ln),Ln=window.setTimeout(()=>In.classList.remove(`is-on`),t))}function X(){Fn.innerHTML=$t(E.screen),Jn();let e=Rn!==E.screen;Pn.innerHTML=jn[E.screen](),document.body.dataset.screen=E.screen,e&&(window.scrollTo({top:0,behavior:`instant`}),Rn=E.screen)}function Yn(){let e=j(E.rawList),t=document.getElementById(`list-count`);t&&(t.textContent=e.items.length?String(e.items.length):`—`);let n=document.getElementById(`list-preview`);n&&(n.innerHTML=nn(E.rawList))}var Xn=e=>new Promise(t=>window.setTimeout(t,e));async function Zn(e,t){let n=document.getElementById(`veil`),r=document.getElementById(`veil-note`);if(!n||!r)return t();r.textContent=e,n.hidden=!1,requestAnimationFrame(()=>n.classList.add(`is-on`)),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(()=>e())));let i=performance.now(),a;try{a=t()}finally{let e=Math.max(0,460-(performance.now()-i));e&&await Xn(e),n.classList.remove(`is-on`),window.setTimeout(()=>{n.hidden=!0},240)}return a}function Qn(){if(E.screen!==`plan`)return;let e=[`quickest`,`gentlest`,`bagging`].map(e=>E.plans[e]?.duration??0),t=Math.max(...e,1);document.querySelectorAll(`.profile-tabs [data-profile]`).forEach(e=>{let t=e.dataset.profile,n=E.plans[t],r=e.querySelector(`small`);r&&(r.textContent=n?y(n.duration):`—`)}),document.querySelectorAll(`.compare-row[data-profile]`).forEach(e=>{let n=e.dataset.profile,r=E.plans[n],i=e.querySelector(`.compare-value`);i&&(i.textContent=r?y(r.duration):`—`);let a=e.querySelector(`.compare-bar i`);a&&(a.style.width=r?`${Math.max(8,Math.round(r.duration/t*100))}%`:`0%`)})}function $n(){let e=[`quickest`,`gentlest`,`bagging`].filter(e=>!E.plans[e]);if(!e.length)return;let t=()=>{if(E.screen!==`plan`||!E.items.length||E.startedAt)return;let n=e.shift();if(n){try{E.plans={...E.plans,[n]:er(n)},Qn()}catch{return}e.length&&window.setTimeout(t,90)}};window.setTimeout(t,160)}function er(e){return g(E.items,e)}function tr(){let e=E.plan;if(!e)return null;if(!E.entryDone&&e.cartStop)return`First, take a ${e.cartStop.id===`baskets`?`basket`:`cart`}. ${e.cartStop.shelf??``}. Then we'll start the run.`;let t=k();if(t){let n=Ie(),r=+!!e.cartStop,i=e.legs[r+n]??null,a=i?je(i):``,o=x(t.items.filter(e=>!E.doneItems.has(e.key)).length,`item`);return`Stop ${E.doneStops.length+1}. ${t.short}. ${a} ${o} to find.`}if(A()){let e=P();return`That's everything. Head to ${e.name} and check out. The queue is about ${Math.round((e.serviceWait??60)/60)} minutes.`}return null}function Z(){if(!E.voiceOn)return;H();let e=tr();e&&U(e)}var Q=null,nr=0,rr=`“Next stop” · “Repeat” · “Skip” · “Where am I?”`;function $(e){document.querySelectorAll(`[data-ptt]`).forEach(t=>{t.classList.toggle(`is-listening`,e===`listening`);let n=t.querySelector(`.ptt-copy strong`),r=t.querySelector(`.ptt-copy small`);n&&(n.textContent=e===`listening`?`Listening…`:`Hold to talk`),r&&(r.textContent=e===`listening`?`Speak now, then let go`:rr),t.setAttribute(`aria-pressed`,String(e===`listening`))})}function ir(){return k()?.items.find(e=>!E.doneItems.has(e.key))??E.items.find(e=>!E.doneItems.has(e.key))??null}function ar(e,t){let n=E.plan;if(!n)Y(`There is no route open yet.`);else switch(e){case`next`:if(!E.entryDone&&n.cartStop){We(),X(),Y(`Cart in hand.`),U(`Cart in hand. First stop is up.`);return}if(A()){et(),W(),X(),U(`That's the shop. Nicely done.`);return}if(k()){let e=k();Je(),X(),Y(`${e?.short??`Stop`} done. Route re-solved.`),Z()}else Y(`The route is complete. Head to the checkout.`);return;case`repeat`:{let e=tr();e?U(e):Y(`Nothing to read yet. Add a list or start the run.`);return}case`lost`:jt(),U(`Find the nearest sign or shelf tag on screen, then tap it.`);return;case`skip`:{let e=ir();if(!e){Y(`Nothing left to skip.`);return}kt(e.key),U(`Leave the ${e.def.name} behind? Say yes to confirm.`);return}case`swap`:{let e=ir();if(!e){Y(`Nothing left to substitute.`);return}Dt(e.key),U(`Here are substitutes for ${e.def.name}. Tap one, or say no.`);return}case`found`:{let e=ir();if(!e){Y(`Everything on this route is already checked off.`);return}Ye(e.key),X(),Y(`Marked ${e.def.name}.`),U(`${e.def.name} marked as found.`);return}case`pause`:E.screen=`plan`,W(),X(),Y(`Run paused. Everything is where you left it.`);return;case`checkout`:if(A()){let e=P();U(`Head to ${e.name}. The queue is about ${Math.round((e.serviceWait??60)/60)} minutes.`)}else{let e=E.items.filter(e=>!E.doneItems.has(e.key)).length;U(`${e} ${e===1?`item`:`items`} left before checkout.`)}return;case`bag`:{let e=E.initialPlan?.bagPlan??n.bagPlan;U(`${e.summary}. ${e.tips[0]??``}`);return}case`start`:if(!E.plan){Y(`Add a list first.`);return}Ue(),X(),Z();return;case`mute`:tt(!1),W(),X(),Y(`Voice guidance off. Push to talk still listens when held.`);return;case`unmute`:tt(!0),H(),X(),U(`Voice on.`);return;case`help`:U(Zt),Y(Zt,5200);return;case`yes`:{let e=document.querySelector(`dialog.gr-dialog[open]`);if(!e){Y(`Nothing to confirm.`);return}let t=e.querySelector(`[data-action="skip-item"], [data-action="voice-enable"], [data-action="confirm-group"], [data-action="open-group"]`);t?t.click():Y(`Tap the option you want. A substitute needs one tap.`);return}case`no`:document.querySelector(`dialog.gr-dialog[open]`)?F():Y(`Nothing open to cancel.`);return;default:Y(`I didn't catch that. ${Zt}`,5200);return}}function or(){E.screen===`shop`?E.pttOn?Jt()?Q||(H(),nr=performance.now(),Q=Yt({onStart:()=>$(`listening`),onInterim:e=>{let t=document.querySelector(`[data-ptt] .ptt-copy small`);t&&(t.textContent=`“${e}”`)},onResult:e=>{Q=null,$(`idle`),Y(`Heard “${e}”`),ar(Xt(e),e)},onError:e=>{Q=null,$(`idle`),e===`not-allowed`||e===`service-not-allowed`?Y(`Microphone permission was declined. Allow it in the browser, or use the buttons.`):e===`no-speech`?Y(`I did not hear anything. Hold the mic and speak.`):e!==`aborted`&&Y(`Voice input needs a moment. Try again, or use the buttons.`)},onEnd:()=>{Q=null,$(`idle`)}}),Q||Y(`The microphone could not start. Use the buttons instead.`)):Y(`Push to talk is not available in this browser. Use the buttons instead.`):Y(`Push to talk is off. Turn it on in the hands-free card.`):Y(`Open a run first, then hold to talk.`)}function sr(){if(!Q)return;let e=Math.max(0,420-(performance.now()-nr)),t=Q;e?window.setTimeout(()=>t.stop(),e):t.stop()}function cr(){let e=Ut();I(`
    <div class="dialog-head">
      <p class="kicker"><span class="rule"></span> Group sync</p>
      <h2>One room.<br><em>Every phone.</em></h2>
      <p class="dialog-lede">GroceryRun ships with a tiny Cloudflare Worker for live group rooms. Deploy it on the free plan, paste the workers.dev URL here, and each phone keeps its own route while the room stays in step.</p>
    </div>
    <label class="field"><span>Room server URL</span><input id="sync-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://groceryrun-sync.you.workers.dev" value="${b(e)}" /></label>
    <div class="sync-steps">
      <span>${T(`cloud`,15)} <code>cd services/sync && npx wrangler deploy</code></span>
      <span>${T(`lock`,15)} The room shares the list, names and stop progress — never prices, receipts or audio.</span>
      <span>${T(`users`,15)} Without a server, open a second tab to try the same room.</span>
      <span>${T(`list`,15)} Joining by code brings the host's list and split; nothing to retype.</span>
    </div>
    <div class="dialog-actions">
      <button class="btn ghost" data-close>Keep local</button>
      ${e?`<button class="btn ghost" data-action="clear-sync">Disconnect</button>`:``}
      <button class="btn primary" data-action="save-sync">${T(`cloud`,15)} Connect</button>
    </div>
  `)}function lr(){return E.plan?!0:(Y(`Add a list first — then we can plan the run.`),!1)}async function ur(){let e=E.rawList.trim();if(!e){Y(`Write a few items first.`),document.getElementById(`list-input`)?.focus();return}let t=j(e);if(!t.items.length){Y(`We could not place any of those lines yet. Pick a suggestion or add a simpler line.`);return}let n=E.profile;await Zn(`Placing ${x(t.items.length,`item`)} across the store`,()=>{Be(e,n)}),E.unresolved.length&&Y(`${x(E.unresolved.length,`line`)} left off — add a match from the list screen.`,4200),X(),$n()}async function dr(e){e!==E.profile&&(!E.startedAt&&E.plans[e]?(E.profile=e,E.plan=E.plans[e],X()):lr()&&(await Zn(`Weighing the ${n[e].label.toLowerCase()} profile`,()=>He(e)),X(),Qn()))}async function fr(){E.items.length?(await Zn(`Balancing three shoppers`,()=>it()),X()):Y(`A list first — then we can split it.`)}function pr(e,t){let n=t.dataset.key??``,r=t.dataset.profile;switch(e){case`home`:E.screen=`home`,W(),X(),Yn();return;case`nav-plan`:if(!E.plan){Y(`No route yet.`);return}E.screen=`plan`,W(),X();return;case`plan`:if(!E.plan)return;E.screen=`plan`,X();return;case`sample`:{let e=Me[Number(t.dataset.sample??-1)];if(!e)return;E.rawList=e.list,D(),X();return}case`resolve`:{let e=t.dataset.raw??``,n=t.dataset.item??``;if(!e||!n)return;E.overrides[e]=n,E.ignored=E.ignored.filter(t=>t!==e),ze(),Yn();return}case`ignore-unresolved`:{let e=t.dataset.raw??``;e&&!E.ignored.includes(e)&&E.ignored.push(e),Yn();return}case`start-shop`:case`resume-shop`:case`resume-or-start`:if(!lr())return;Ue(),X(),Z();return;case`pause-run`:E.screen=`plan`,W(),X(),Y(`Run paused. Everything is where you left it.`);return;case`profile`:r&&dr(r);return;case`join-room-dialog`:I(`
        <div class="dialog-head">
          <p class="kicker"><span class="rule"></span> Join the group</p>
          <h2>Someone else<br><em>started the run.</em></h2>
          <p class="dialog-lede">Enter the room code. The room brings its list, the shopper split and the live routes — nothing to retype. No account, no phone number.</p>
        </div>
        <label class="field"><span>Room code</span><input id="room-code" type="text" inputmode="latin" autocomplete="off" spellcheck="false" maxlength="8" placeholder="7K2M" style="text-transform:uppercase;letter-spacing:.18em;font-size:18px" /></label>
        <div class="sync-steps">
          ${T(`list`,15)} <span>The host's list replaces the one on this phone.</span>
          ${T(`lock`,15)} <span>The room shares the list, names and stop progress — not prices, receipts or audio.</span>
        </div>
        <div class="dialog-actions">
          <button class="btn ghost" data-close>Not now</button>
          <button class="btn primary" data-action="join-room">${T(`users`,15)} Join room</button>
        </div>
      `);return;case`join-room`:{let e=(document.getElementById(`room-code`)?.value??``).trim().toUpperCase();if(!/^[A-Z0-9]{3,8}$/.test(e)){Y(`That room code looks short. It is four letters or digits.`);return}ct(e),F(),Un(e),X(),Y(`Joining room ${e}. Asking the host for the list and the routes…`,4200),window.setTimeout(()=>{E.joiningRoom===e&&Y(`Room ${e} is quiet. Keep the host tab open, or check the room server.`,5e3)},9e3);return}case`handoff-prompt`:{let e=t.dataset.shopper??``;e&&Nt(e);return}case`claim-prompt`:{let e=t.dataset.shopper??``;e&&Pt(e);return}case`claim-item`:{let e=vt(t.dataset.from??``,t.dataset.to??``,t.dataset.key??``);if(!e){Y(`That line already moved. Check the room and try again.`);return}F(),q(),X(),Y(`${e.item.def.name} claimed by ${e.to.name}.${e.emptied?` ${e.from.name}'s stop is cleared.`:``} Both routes re-solved.`,4200);return}case`rebalance-prompt`:Ft();return;case`rebalance-run`:{let e=yt();if(!e){F(),Y(`There is nothing left to re-split. Everyone is at the till or finished.`);return}F(),q(),X(),Y(`${x(e.rebalance.stops,`stop`)} re-split${e.moved?`, ${e.moved} moved across shoppers`:``}. Longest finish ${e.longest<90?`${Math.round(e.longest)} sec`:`${Math.round(e.longest/60)} min`}.`,4800);return}case`delay-prompt`:It();return;case`set-delay`:{let e=t.dataset.shopper??``,n=pt(e,Number(t.dataset.seconds??0));if(!n){Y(`That shopper is no longer on the floor.`);return}let r=n.live[e];q(),X(),It(),Y(r?.delay?`${Kn(e)} is marked ${Math.round((r.delay??0)/60)} min late. Re-split the rest to rebalance.`:`${Kn(e)} is back on time.`);return}case`leave-prompt`:{let e=t.dataset.shopper??``;e&&Lt(e);return}case`leave-run`:{let e=bt(t.dataset.shopper??``);if(!e){F(),Y(`That shopper cannot leave now. Check the room.`);return}F(),q(),X(),Y(`${e.left.name} left the run. ${x(e.moved,`stop`)} moved to the floor; both routes rebuilt.`,4600);return}case`handoff-stop`:{let e=gt(t.dataset.from??``,t.dataset.to??``);if(!e){Y(`That stop has already moved. Check the room and try again.`);return}F(),q(),X(),Y(`${e.stop.short} handed to ${e.to.name}. Both routes re-solved.`,4200);return}case`cancel-join`:K?.close(),K=null,Bn=``,lt(),xt(`local`,`This browser`),X(),Y(`Left the room. The host keeps their run.`);return;case`start-group-run`:{let e=at();if(!e){Y(`Add a list first.`);return}Hn(e,`start`),X(),Y(`Room ${e.code} is open. Everyone meets at ${E.group?.lane??`the checkout`}.`);return}case`resume-group-run`:if(!E.groupRun)return;mt(),Hn(E.groupRun,`snapshot`),X(),E.groupRun.auto&&qn(),Y(`Room ${E.groupRun.code} is back. Everyone keeps their place.`);return;case`group-advance`:{let e=t.dataset.shopper??``;if(!e||!E.groupRun)return;let n=dt(e);if(!n)return;q(),X(),E.group&&f(n,E.group)&&(J(),Y(`Everyone is in. Nicely run.`));return}case`toggle-group-auto`:{if(!E.groupRun)return;let e=!E.groupRun.auto;ft(e),q(),X(),e?(qn(),Y(`Auto demo on. The group will move every couple of seconds.`)):(J(),Y(`Auto demo paused. Step anyone on with their next-stop button.`));return}case`finish-group-run`:if(!E.groupRun)return;J(),ht(),q(),X(),Y(`Group run closed. The plan is still here.`);return;case`copy-code`:{let e=E.groupRun?.code??``;if(!e)return;navigator.clipboard?.writeText(e).then(()=>Y(`Room ${e} copied. Share it with the group.`),()=>Y(`Room code: ${e}`));return}case`connect-sync`:cr();return;case`save-sync`:{let e=Gt(document.getElementById(`sync-url`)?.value??``);Wt(e),F(),E.groupRun&&Hn(E.groupRun,`snapshot`),X(),Y(e?`Cloud room connected. The code now works across phones.`:`Local mode. Two tabs on this device still sync.`);return}case`clear-sync`:Wt(``),F(),E.groupRun&&Hn(E.groupRun,`snapshot`),X(),Y(`Back to the same-browser room.`);return;case`open-group`:fr();return;case`confirm-group`:F(),fr();return;case`toggle-cart`:{let e=t.dataset.shopper??``;if(!e)return;St(e),X();return}case`cycle-pace`:{let e=t.dataset.shopper??``;if(!e)return;Ct(e),X();return}case`install`:{if(!G){Y(`On iPhone: Share → Add to Home Screen. On desktop: use the install icon in the address bar.`);return}let e=G;G=null,Jn(),e.prompt(),e.userChoice?.then(e=>{e.outcome===`accepted`&&Y(`GroceryRun is on your home screen.`)});return}case`open-twin`:if(E.screen===`group`&&E.group?.shoppers.length){Rt(E.group.shoppers[0].plan,`${E.group.shoppers[0].profile.name}'s route`);return}Rt(E.plan,E.startedAt?`The rest of your route`:`The route, in three dimensions`);return;case`open-twin-plan`:{let e=t.dataset.shopper??``,n=E.group?.shoppers.find(t=>t.profile.id===e);n?Rt(n.plan,`${n.profile.name}'s route`):Rt(E.plan,`The route in three dimensions`);return}case`take-cart`:We(),X(),Y(`Cart in hand. First stop is up.`),Z();return;case`toggle-item`:if(!n)return;Ye(n),X();return;case`done-stop`:Je(),X(),A()&&Y(`That is the whole list — head to the checkout.`),Z();return;case`finish-run`:et(),W(),X(),E.voiceOn&&U(`That's the shop. Nicely done.`);return;case`lost`:jt();return;case`reanchor`:{let e=t.dataset.stop??``;if(!e)return;$e(e);let n=s.get(e)?.short??`there`;F(),X(),Y(`Re-anchored at ${n}. Route updated.`),Z();return}case`swap-prompt`:n&&Dt(n);return;case`choose-swap`:{let e=t.dataset.item??``,r=ce.find(t=>t.id===e);if(!r)return;Ze(n,r),F(),X(),Y(`Swapped for ${r.name}. Route updated.`),Z();return}case`move-prompt`:n&&Ot(n);return;case`choose-move`:{let e=t.dataset.stop??``;if(!e)return;let r=Qe(n,e);if(!r)return;let i=s.get(e)?.short??`its new shelf`;F(),X(),Y(`${r.def.name} pinned to ${i}. Route updated.`),Z();return}case`skip-prompt`:n&&kt(n);return;case`skip-item`:{let e=Xe(n,t.dataset.reason===`unavailable`?`unavailable`:`skipped`);if(!e)return;F(),X(),Y(`${e.def.name} skipped. Route re-solved.`),Z();return}case`voice`:if(!V()){Y(`No voice is available in this browser. The text instructions still work.`);return}E.voiceOn?(tt(!1),W(),X(),Y(`Voice guidance off.`)):Mt();return;case`toggle-ptt`:{let e=!E.pttOn;nt(e),e||(Q?.abort(),Q=null),X(),Y(e?`Push to talk on. Hold the mic in the aisles.`:`Push to talk off.`);return}case`voice-enable`:H(),tt(!0),F(),X(),Z(),Y(`Voice guidance on. Tap the mic to turn it off.`);return;case`speak-stop`:{if(!V()){Y(`No voice is available in this browser.`);return}H();let e=tr();e&&U(e);return}case`start-over`:Be(E.rawList,E.profile),X(),Y(`A fresh route is ready.`);return;case`open-group-intro`:I(`<div class="dialog-head"><p class="kicker"><span class="rule"></span> Split the run</p><h2>Three shoppers.<br><em>One finish line.</em></h2><p class="dialog-lede">The list is divided by weight, pace and favourites. Everyone gets a fair share.</p></div><div class="dialog-actions"><button class="btn ghost" data-close>Keep it solo</button><button class="btn primary" data-action="open-group">Plan the group run ${T(`arrow`,15)}</button></div>`);return;default:return}}document.addEventListener(`click`,e=>{if(e.target.closest(`[data-close]`)){e.preventDefault(),F();return}let t=e.target.closest(`[data-action]`);t&&(e.preventDefault(),pr(t.dataset.action??``,t))}),document.addEventListener(`submit`,e=>{e.target.dataset.form===`list`&&(e.preventDefault(),ur())}),document.addEventListener(`input`,e=>{let t=e.target;if(t.id!==`list-input`)return;E.rawList=t.value,D();let n=j(E.rawList),r=document.getElementById(`list-count`);r&&(r.textContent=n.items.length?String(n.items.length):`—`),window.clearTimeout(zn),zn=window.setTimeout(()=>{let e=document.getElementById(`list-preview`);e&&(e.innerHTML=nn(E.rawList))},130)}),document.addEventListener(`click`,e=>{let t=e.target.closest?.(`[data-map-level]`);if(t){let e=t.closest(`.map-canvas`),n=t.dataset.mapLevel,r=e?.querySelector(`.map-svg`);if(!e||!r||n===void 0)return;r.dataset.level=n;let i=e.getAttribute(`data-ground-view`),a=e.getAttribute(`data-mezz-view`),o=n===`1`?a:i;o&&r.setAttribute(`viewBox`,o);for(let t of e.querySelectorAll(`[data-map-level]`)){let e=t.dataset.mapLevel===n;t.classList.toggle(`is-active`,e),t.setAttribute(`aria-pressed`,String(e))}return}let n=e.target.closest?.(`[data-map-stop]`);if(!n)return;let r=n.dataset.mapStop;if(!r)return;let i=document.getElementById(`stop-${r}`);i?(i.scrollIntoView({behavior:`smooth`,block:`center`}),i.classList.add(`is-flash`),window.setTimeout(()=>i.classList.remove(`is-flash`),1500)):Y(`That stop is not in the current phase. Follow the next instruction on the left.`)}),document.addEventListener(`pointerdown`,e=>{e.target.closest?.(`[data-ptt]`)&&(e.preventDefault(),or())}),document.addEventListener(`pointerup`,()=>sr()),document.addEventListener(`pointercancel`,()=>sr()),window.addEventListener(`blur`,()=>{Q?.abort(),Q=null,$(`idle`)}),document.addEventListener(`keyup`,e=>{(e.key===` `||e.key===`Enter`)&&document.activeElement?.matches?.(`[data-ptt]`)&&sr()}),document.addEventListener(`keydown`,e=>{(e.key===` `||e.key===`Enter`)&&document.activeElement?.matches?.(`[data-ptt]`)?(e.preventDefault(),e.repeat||or()):((e.key===`Enter`||e.key===` `)&&document.activeElement?.matches?.(`.map-stop`)&&(e.preventDefault(),document.activeElement.dispatchEvent(new MouseEvent(`click`,{bubbles:!0}))),e.key===`Escape`&&(F(),R()))});function mr(){let e=document.createElement(`div`);e.id=`veil`,e.className=`veil`,e.hidden=!0,e.innerHTML=`
    <div class="veil-card">
      <span class="veil-mark">${T(`route`,26)}</span>
      <p class="kicker">Walking Meridian Market</p>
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
    </div>`,document.body.appendChild(e)}function hr(){`serviceWorker`in navigator&&window.addEventListener(`load`,()=>{navigator.serviceWorker.register(`/GroceryRun/sw.js`,{scope:`/GroceryRun/`}).catch(()=>{})}),window.addEventListener(`beforeinstallprompt`,e=>{e.preventDefault(),G=e,Jn()}),window.addEventListener(`appinstalled`,()=>{G=null,Jn(),Y(`Installed. The list travels with you.`)}),window.addEventListener(`offline`,()=>Y(`Offline. The last route and list still work.`)),window.addEventListener(`online`,()=>Y(`Back online. The aisles are up to date.`))}window.setInterval(()=>{if(!E.groupRun)return;let e=document.querySelector(`[data-group-clock]`);if(!e)return;let t=((E.groupRun.endedAt??Date.now())-E.groupRun.startedAt)/1e3;e.textContent=y(t)},1e3),window.addEventListener(`beforeunload`,()=>K?.close());function gr(){hr(),E.rawList||=``,mr(),rt();let e=new URLSearchParams(location.search).get(`room`);if(e)try{ct(e),Un(e),history.replaceState(null,``,location.pathname)}catch{}Fn.innerHTML=$t(E.screen),X(),window.setTimeout(()=>{E.screen===`home`&&document.body.classList.add(`is-ready`)},40)}gr(),window.__GR={state:E,plan:()=>E.plan,group:()=>E.group,replan:()=>N()};
import{B as e,D as t,H as n,L as r,R as i,T as a,U as o,V as s,W as c,c as l,f as u,i as d,n as ee,o as f,p,s as te,t as ne}from"./store-library-CZdDIn5a.js";var re={gondola:`shelf run`,"wall-case":`wall case`,table:`table`,counter:`counter`,checkout:`checkout`,block:`block`,portal:`vertical core`},ie=[`gondola`,`wall-case`,`table`,`counter`,`checkout`,`block`,`portal`],ae=Object.keys(r),oe={leaf:`#6f8b3c`,wheat:`#c58b3f`,frost:`#6b93a8`,milk:`#7f96a0`,meat:`#a54f46`,deli:`#c0603c`,aisle:`#d9a441`,checkout:`#10382c`},se=Object.keys(oe),ce=document.getElementById(`studio`),m=te().bundles,h=m.find(e=>e.id===`lakeview-grocers`)?.id??m[0]?.id??``,g=pe(h),_=g.levels[0]?.id??0,v=`select`,y=null,b=.25,x=[],S=null,C=i,le=`quickest`,w=null,T=!1,E={x:0,z:0,w:20,h:14},D=null,ue=0,de=0,fe=0,O=[];function pe(e){return e===`meridian-market`?n():JSON.parse(JSON.stringify(ee(e)??s()))}var k=e=>JSON.parse(JSON.stringify(e)),A=()=>g.source===`demo`||g.id===`meridian-market`,j=()=>g.levels.find(e=>e.id===_)??g.levels[0],M=(e,t)=>e.find(e=>e.id===t),N=()=>y?.kind===`stop`?M(g.stops,y.id):y?.kind===`checkout`?M(g.checkouts,y.id):void 0,P=()=>y?.kind===`fixture`?M(j().fixtures,y.id):void 0,me=()=>y?.kind===`zone`?M(g.zones,y.id):void 0,he=()=>y?.kind===`portal`?M(g.portals,y.id):void 0;function ge(e){if(!e)return null;if(e.kind===`stop`)return M(g.stops,e.id)?.level??0;if(e.kind===`checkout`)return M(g.checkouts,e.id)?.level??0;if(e.kind===`fixture`||e.kind===`zone`)return g.levels.find(t=>t.fixtures.some(t=>t.id===e.id)||g.zones.some(n=>n.id===e.id&&n.level===t.id))?.id??_;if(e.kind===`portal`){let t=M(g.portals,e.id);if(t)return e.side===`upper`?t.toLevel:t.fromLevel}return null}function F(){A()||(window.clearTimeout(de),de=window.setTimeout(_e,450))}function _e(){A()||(m=m.findIndex(e=>e.id===g.id)>=0?m.map(e=>e.id===g.id?k(g):e):[...m,k(g)],f({version:1,bundles:m,updatedAt:Date.now()}))}function I(){F(),L()}function L(){window.clearTimeout(fe),fe=window.setTimeout(R,240)}function R(){x=c(g),Te(),Ee()}ce.innerHTML=`
  <div class="st-app">
    <header class="st-top">
      <a class="st-brand" href="./" title="Back to the planner">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="19" fill="#0b251d" stroke="#d9a441" stroke-opacity=".55"/>
          <path d="M12.5 20a7.5 7.5 0 1 0 7.5-7.5" fill="none" stroke="#f3eee3" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M27.5 12.5v15" stroke="#d9a441" stroke-width="2.1" stroke-linecap="round"/>
          <path d="M10 26.5h20" stroke="#f3eee3" stroke-opacity=".28" stroke-width="1"/>
        </svg>
        <b>GroceryRun</b>
        <span>Store Studio</span>
      </a>
      <div class="st-pick">
        <label for="st-store-select">Store</label>
        <select id="st-store-select"></select>
      </div>
      <div class="st-actions">
        <span class="st-chip" id="st-status"><i></i><span>Checking…</span></span>
        <button class="st-btn ghost" data-act="import-bundle" title="Open a bundle JSON">${p(`download`,13)} Import</button>
        <button class="st-btn ghost" data-act="export-bundle" title="Download this bundle as JSON">${p(`cloud`,13)} Export</button>
        <a class="st-btn ghost st-planner-link" href="./" target="_blank" rel="noopener">Open planner</a>
        <button class="st-btn primary" data-act="publish">${p(`flag`,13)} Use in planner</button>
      </div>
    </header>
    <div class="st-body">
      <aside class="st-left" id="st-left"></aside>
      <main class="st-canvas-wrap">
        <div class="st-tools" id="st-tools"></div>
        <div class="st-canvas" id="st-canvas"></div>
        <div class="st-cursorbar">
          <span>Plan <b id="st-cursor">0.0, 0.0 m</b></span>
          <span>Floor <b id="st-floor-label">Ground</b></span>
          <span>Zoom <b id="st-zoom-label">100%</b></span>
        </div>
        <div class="st-zoom">
          <button data-act="zoom-out" aria-label="Zoom out">−</button>
          <button data-act="zoom-in" aria-label="Zoom in">+</button>
          <button data-act="zoom-fit" aria-label="Fit the plan">⤢</button>
        </div>
      </main>
      <aside class="st-right" id="st-right"></aside>
    </div>
  </div>
  <dialog class="st-dialog" id="st-dialog"></dialog>
  <input id="st-underlay-file" type="file" accept="image/*" hidden />
  <input id="st-import-file" type="file" accept="application/json,.json" hidden />
`;var ve=document.getElementById(`st-left`),ye=document.getElementById(`st-right`),be=document.getElementById(`st-canvas`),xe=document.getElementById(`st-tools`),z=document.getElementById(`st-dialog`),Se=document.getElementById(`st-toast`),Ce=0;function B(e,t=3200){Se.textContent=e,Se.classList.add(`is-on`),window.clearTimeout(Ce),Ce=window.setTimeout(()=>Se.classList.remove(`is-on`),t)}function V(){H(),U(),Y(),W(),Te(),we()}function we(){let e=document.getElementById(`st-store-select`);e&&(e.innerHTML=[`<option value="meridian-market">Meridian Market · demo</option>`,...m.filter(e=>e.id!==`meridian-market`).map(e=>`<option value="${u(e.id)}">${u(e.name)}${e.source===`studio`?` · studio`:``}</option>`)].join(``),e.value=g.id)}function H(){let t=g.levels,n=e(g),r=n.filter(e=>e.stopId).length,i=[...g.stops].filter(e=>e.kind!==`entrance`&&e.kind!==`cart`).sort((e,t)=>e.zoneLabel.localeCompare(t.zoneLabel)||e.short.localeCompare(t.short)),a=j().outline,o=g.underlay;ve.innerHTML=`
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> The store</p>
        <span class="st-count">${A()?`demo preset`:`studio`}</span>
      </div>
      <input class="st-store-name" id="st-name" value="${u(g.name)}" ${A()?`disabled`:``} aria-label="Store name" />
      <p class="st-store-meta">
        <span>${u(g.size)}</span>
        <span>v${u(g.version)}</span>
        <span>${t.length} ${t.length===1?`floor`:`floors`}</span>
        <span><b>${g.stops.length+g.checkouts.length}</b> stops</span>
      </p>
      ${g.notes?`<p class="st-store-note">${u(g.notes)}</p>`:``}
      ${A()?`<div class="st-readonly">${p(`info`,13)}<span>This is the bundled demo, generated from the 3D layout. Duplicate it to make an editable studio store.</span></div>
           <div class="st-insp-actions"><button class="st-btn" data-act="duplicate">Duplicate to edit</button></div>`:``}
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Sales floors</p>
        <span class="st-count">${t.length}</span>
      </div>
      <div class="st-floors">
        ${t.map(e=>`
          <button class="st-floor ${e.id===_?`is-active`:``}" data-act="level" data-level="${e.id}">
            <span>${e.id+1}</span>
            <span><b>${u(e.short)}</b><small>${$(e.outline.x1-e.outline.x0)} × ${$(e.outline.z1-e.outline.z0)} m</small></span>
          </button>`).join(``)}
      </div>
      <p class="st-hint">Floor plate ${$(a.x0)}…${$(a.x1)} × ${$(a.z0)}…${$(a.z1)} m · walk inset ${$(j().walk.inset)} m</p>
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> List coverage</p>
        <span class="st-count"><b>${r}</b> / ${n.length}</span>
      </div>
      <div class="st-cover">
        ${n.map(e=>(e.stopId&&g.stops.find(t=>t.id===e.stopId),`<div class="st-cover-row ${e.stopId?``:`is-missing`}">
            <span title="${u(e.category)}">${u(Ct(e.category))}</span>
            <em>${e.count}</em>
            <select data-assign="${u(e.category)}" ${A()?`disabled`:``} aria-label="Shelf for ${u(e.category)}">
              <option value="">Unmapped</option>
              ${i.map(t=>`<option value="${u(t.id)}" ${t.id===e.stopId?`selected`:``}>${u(t.short)}</option>`).join(``)}
            </select>
          </div>`)).join(``)}
      </div>
      <p class="st-hint">Every catalogue category needs a shelf. Unmapped lines fall back to the first shelf, never disappear.</p>
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Floor plan underlay</p>
        <span class="st-count">${o?`traced`:`empty`}</span>
      </div>
      <div class="st-underlay-row">
        <button class="st-btn" data-act="underlay-import" ${A()?`disabled`:``}>${p(`download`,13)} ${o?`Replace image`:`Import image`}</button>
        ${o?`<button class="st-btn danger" data-act="underlay-clear" ${A()?`disabled`:``}>Clear</button>`:``}
      </div>
      ${o?`
        <div class="st-underlay-name" title="${u(o.name)}">${u(o.name)}</div>
        <div class="st-opacity">
          <span>Opacity</span>
          <input type="range" min="0" max="1" step="0.05" value="${o.opacity}" data-underlay-opacity ${A()?`disabled`:``} />
          <span>${Math.round(o.opacity*100)}%</span>
        </div>
        <div class="st-underlay-row"><button class="st-btn" data-act="calibrate" ${A()?`disabled`:``}>${p(`compass`,13)} Calibrate scale</button></div>
        <p class="st-hint">Click two points on a known dimension, then type the real distance. Only the image scales; traced geometry stays put.</p>
      `:`<p class="st-hint">Drop in a photo, scan or exported plan. Trace walls and shelves on top, then hide the image for a clean store.</p>`}
    </section>

    <section class="st-panel">
      <div class="st-panel-head"><p class="st-kicker"><i></i> Bundles</p><span class="st-count">local</span></div>
      <div class="st-preset-list">
        <button class="st-preset" data-act="new-store"><span>${p(`plus`,14)}</span><span><b>New store</b><small>Blank floor, doors and tills</small></span><span>→</span></button>
        ${m.filter(e=>e.id!==`meridian-market`).map(e=>`
          <button class="st-preset" data-act="load" data-id="${u(e.id)}">
            <span>${p(`store`,14)}</span>
            <span><b>${u(e.name)}</b><small>${u(e.size)}</small></span>
            <span>${e.id===g.id?`editing`:`open`}</span>
          </button>`).join(``)}
        <button class="st-preset" data-act="load" data-id="meridian-market"><span>${p(`cube`,14)}</span><span><b>Meridian Market</b><small>40 × 28 m · the demo preset</small></span><span>${g.id===`meridian-market`?`viewing`:`view`}</span></button>
      </div>
      ${A()?``:`<div class="st-insp-actions"><button class="st-btn danger" data-act="delete-store">${p(`close`,12)} Delete this store</button></div>`}
    </section>
  `}function U(){xe.innerHTML=`
    ${[{id:`select`,label:`Select`,key:`V`,svg:`<path d="m5 3 14 8-6 1.4L10 19 5 3Z"/>`},{id:`fixture`,label:`Fixture`,key:`F`,svg:`<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9h16"/>`},{id:`zone`,label:`Zone`,key:`Z`,svg:`<rect x="3" y="5" width="18" height="14" rx="2" stroke-dasharray="3 3"/>`},{id:`stop`,label:`Stop`,key:`S`,svg:`<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>`},{id:`calibrate`,label:`Calibrate`,key:`C`,svg:`<path d="M4 20 20 4M14 4h6v6M10 20H4v-6"/>`}].map(e=>`
      <button class="st-tool ${v===e.id?`is-active`:``}" data-act="tool" data-tool="${e.id}" title="${e.label} · ${e.key}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${e.svg}</svg>
        <span>${e.label}</span>
      </button>`).join(``)}
    <span class="st-tools-sep"></span>
    <label class="st-snap"><input type="checkbox" ${b>0?`checked`:``} data-act="snap-toggle" /> Snap ${b>0?`${b*100} cm`:`off`}</label>
    <span class="st-tools-sep"></span>
    <button class="st-tool" data-act="validate" title="Validate now"><span>Check</span></button>
  `}function Te(){let e=document.getElementById(`st-status`);if(!e)return;let t=x.filter(e=>e.severity===`error`).length,n=x.length-t;e.className=`st-chip ${t?`is-error`:`is-ok`}`,e.innerHTML=`<i></i><span>${t?`${t} ${t===1?`blocker`:`blockers`}`:n?`${n} ${n===1?`note`:`notes`}`:`Route ready`}</span>`}function Ee(){let e=document.getElementById(`st-issues`);e&&(e.innerHTML=x.length?[...x].sort((e,t)=>e.severity===t.severity?0:e.severity===`error`?-1:1).slice(0,40).map((e,t)=>`
    <button class="st-issue ${e.severity===`warning`?`is-warning`:``}" data-issue="${x.indexOf(e)}" title="Show on the plan">
      <i></i><span>${u(e.message)}<code>${u(e.code)}</code></span>
    </button>`).join(``):`<div class="st-valid">${p(`check`,14)}<span>Every stop is reachable from the entrance, every category has a shelf, and the walkable floor is connected.</span></div>`)}function W(){ye.innerHTML=`
    <section class="st-panel" id="st-inspector">${J()}</section>
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Validation</p>
        <span class="st-count" id="st-valcount">${x.filter(e=>e.severity===`error`).length} / ${x.length}</span>
      </div>
      <div class="st-issues" id="st-issues"></div>
    </section>
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Route preview</p>
        <span class="st-count">same solver</span>
      </div>
      <div class="st-preview-form">
        <textarea id="st-list" spellcheck="false" aria-label="Preview list">${u(C)}</textarea>
        <div class="st-profile-row">
          ${[`quickest`,`gentlest`,`bagging`].map(e=>`
            <button class="st-profile ${le===e?`is-active`:``}" data-act="profile" data-profile="${e}">${e}</button>`).join(``)}
        </div>
        <button class="st-btn primary" data-act="preview">${p(`route`,13)} Preview this route</button>
      </div>
      ${De()}
    </section>
  `,Ee()}function De(){if(!S)return`<p class="st-preview-note">The full solver runs on the compiled bundle: same cost model, stops and vertical transfers as the planner.</p>`;let e=S.plan;return`
    <div class="st-metrics">
      <div class="st-metric"><b>${Math.max(1,Math.round(e.duration/60))} min</b><span>walk + shops</span></div>
      <div class="st-metric"><b>${Math.round(e.distance)} m</b><span>on the floor</span></div>
      <div class="st-metric"><b>${e.stops.length}</b><span>stops</span></div>
      <div class="st-metric"><b>${e.distance<e.listOrderDistance?Math.round((1-e.distance/e.listOrderDistance)*100):0}%</b><span>shorter than list order</span></div>
    </div>
    <p class="st-preview-note">${u(e.bagPlan.summary)} ${e.levels.length>1?`· ${e.levels.length} floors`:``}</p>
    <ol class="st-preview-stops">
      ${e.stops.slice(0,14).map((e,t)=>`<li><b>${t+1}</b><span>${u(e.short)}</span><em>${e.items.length} ${e.items.length===1?`item`:`items`}</em></li>`).join(``)}
    </ol>
    <div class="st-insp-actions"><button class="st-btn ghost" data-act="preview-clear">Clear overlay</button></div>`}function G(e,t,n,r={}){return`<label class="st-field ${r.wide?`wide`:``}"><span>${e}</span><input data-field="${t}" type="${r.type??`text`}" value="${u(n)}" ${r.step?`step="${r.step}"`:``} ${r.disabled||A()?`disabled`:``} /></label>`}function K(e,t,n,r=.1){return G(e,t,n.toFixed(2),{type:`number`,step:r})}function q(e,t,n,r,i=!1){return`<label class="st-field ${i?`wide`:``}"><span>${e}</span><select data-field="${t}" ${A()?`disabled`:``}>
    ${r.map(e=>`<option value="${u(e.value)}" ${e.value===n?`selected`:``}>${u(e.label)}</option>`).join(``)}
  </select></label>`}function J(){return y?.kind===`fixture`?ke(P()):y?.kind===`stop`?Ae(N(),!1):y?.kind===`checkout`?Ae(N(),!0):y?.kind===`zone`?je(me()):y?.kind===`portal`?Me(he()):y?.kind===`underlay`?Ne():A()?Oe():`<div class="st-panel-head"><p class="st-kicker"><i></i> Inspector</p><span class="st-count">nothing selected</span></div>
    <p class="st-insp-empty">Click a shelf, stop, checkout or zone to edit it. Drag a fixture to move it, or drag a corner to resize.</p>
    <p class="st-hint">Tool shortcuts · V select · F fixture · Z zone · S stop · C calibrate. Scroll to zoom, drag the floor to pan.</p>`}function Oe(){return`<div class="st-panel-head"><p class="st-kicker"><i></i> Demo preset</p><span class="st-count">read only</span></div>
    <p class="st-insp-empty">Meridian is generated from the 3D layout, so edits here would be overwritten on the next build. Duplicate it to trace a new store on top of the same geometry.</p>
    <div class="st-insp-actions"><button class="st-btn" data-act="duplicate">Duplicate to edit</button></div>`}function ke(e){return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Fixture</p><span class="st-count">${u(re[e.kind])}</span></div>
    <h2 class="st-insp-title">${u(e.label??e.id)}</h2>
    <p class="st-insp-sub">${u(e.id)} · ${$(e.x1-e.x0)} × ${$(e.z1-e.z0)} m</p>
    <div class="st-fields">
      ${G(`Label`,`label`,e.label??``,{wide:!0})}
      ${q(`Kind`,`kind`,e.kind,ie.map(e=>({value:e,label:re[e]})))}
      ${K(`Height`,`height`,e.height??1.5)}
      ${K(`West x0`,`x0`,e.x0)}
      ${K(`East x1`,`x1`,e.x1)}
      ${K(`South z0`,`z0`,e.z0)}
      ${K(`North z1`,`z1`,e.z1)}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="duplicate-fixture">Duplicate</button>
      <button class="st-btn danger" data-act="delete-fixture">Delete</button>
    </div>`:J()}function Ae(e,t=!1){if(!e)return J();let n=ae.map(e=>({value:e,label:r[e]??e}));return`
    <div class="st-panel-head"><p class="st-kicker"><i></i> ${t?`Checkout`:`Stop`}</p><span class="st-count">level ${(e.level??0)+1}</span></div>
    <h2 class="st-insp-title">${u(e.short)} <span>${u(e.kind)}</span></h2>
    <p class="st-insp-sub">${u(e.id)} · ${$(e.x)}, ${$(e.z)}</p>
    <div class="st-fields">
      ${G(`Name`,`name`,e.name,{wide:!0})}
      ${G(`Short label`,`short`,e.short)}
      ${q(`Kind`,`kind`,e.kind,[`shelf`,`service`,`produce`,`checkout`,`entrance`,`cart`].map(e=>({value:e,label:e})))}
      ${q(`Department`,`zone`,e.zone,n)}
      ${q(`Level`,`level`,String(e.level??0),g.levels.map(e=>({value:String(e.id),label:e.short})))}
      ${K(`X`,`x`,e.x)}
      ${K(`Z`,`z`,e.z)}
      ${K(`Dwell s`,`dwell`,e.dwell,1)}
      ${K(`Queue s`,`serviceWait`,e.serviceWait??0,5)}
      ${G(`Categories`,`categories`,(e.categories??[]).join(`, `),{wide:!0})}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="focus-selection">Centre</button>
      <button class="st-btn danger" data-act="delete-stop">Delete</button>
    </div>`}function je(e){return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Department zone</p><span class="st-count">level ${e.level+1}</span></div>
    <h2 class="st-insp-title">${u(e.label)}</h2>
    <p class="st-insp-sub">${u(e.id)} · ${u(e.departments.join(`, `))}</p>
    <div class="st-fields">
      ${G(`Label`,`label`,e.label,{wide:!0})}
      ${G(`Departments`,`departments`,e.departments.join(`, `),{wide:!0})}
      ${q(`Tone`,`tone`,e.tone??`aisle`,se.map(e=>({value:e,label:e})))}
      ${K(`West x0`,`x0`,e.x0)}
      ${K(`East x1`,`x1`,e.x1)}
      ${K(`South z0`,`z0`,e.z0)}
      ${K(`North z1`,`z1`,e.z1)}
    </div>
    <div class="st-insp-actions"><button class="st-btn danger" data-act="delete-zone">Delete</button></div>`:J()}function Me(e){return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Vertical circulation</p><span class="st-count">${u(e.kind)}</span></div>
    <h2 class="st-insp-title">${u(e.short)}</h2>
    <p class="st-insp-sub">${u(e.id)} · level ${e.fromLevel+1} ↔ ${e.toLevel+1}</p>
    <div class="st-fields">
      ${G(`Label`,`label`,e.label,{wide:!0})}
      ${q(`Kind`,`kind`,e.kind,[{value:`stairs`,label:`Stairs`},{value:`lift`,label:`Lift`}])}
      ${K(`Seconds`,`seconds`,e.seconds,1)}
      ${K(`Lower x`,`lower.x`,e.lower.x)}
      ${K(`Lower z`,`lower.z`,e.lower.z)}
      ${K(`Upper x`,`upper.x`,e.upper.x)}
      ${K(`Upper z`,`upper.z`,e.upper.z)}
      ${q(`Accessible`,`accessible`,String(e.accessible),[{value:`true`,label:`Step-free`},{value:`false`,label:`Stairs`}],!0)}
    </div>
    <div class="st-insp-actions"><button class="st-btn danger" data-act="delete-portal">Delete</button></div>`:J()}function Ne(){let e=g.underlay;return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Underlay</p><span class="st-count">image</span></div>
    <h2 class="st-insp-title">${u(e.name)}</h2>
    <p class="st-insp-sub">${$(e.width)} × ${$(e.height)} m on the floor</p>
    <div class="st-fields">
      ${K(`West x`,`underlay.x`,e.x)}
      ${K(`South z`,`underlay.z`,e.z)}
      ${K(`Width`,`underlay.width`,e.width)}
      ${K(`Depth`,`underlay.height`,e.height)}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="calibrate">Calibrate</button>
      <button class="st-btn danger" data-act="underlay-clear">Remove</button>
    </div>`:J()}function Pe(){let e=j().outline,t=Math.max(1.2,(e.x1-e.x0)*.05);E={x:e.x0-t,z:e.z0-t,w:e.x1-e.x0+t*2,h:e.z1-e.z0+t*2},T=!0}function Fe(){T||Pe()}function Y(){Fe();let e=j(),t=g.levels,n=e.outline,r={x:Math.min(E.x,n.x0-1),z:Math.min(E.z,n.z0-1),w:0,h:0};r.w=Math.max(E.x+E.w,n.x1+1)-r.x,r.h=Math.max(E.z+E.h,n.z1+1)-r.z;let i=Math.max(1,g.levels[0].outline.x1-g.levels[0].outline.x0),a=Math.max(.45,Math.min(1,(n.x1-n.x0)/i));be.innerHTML=`<svg id="st-svg" class="tool-${v}" style="--st-label-scale:${a.toFixed(2)}" viewBox="${E.x} ${E.z} ${E.w} ${E.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${u(g.name)} floor plan editor">
    <defs>
      <pattern id="st-grid" width="1" height="1" patternUnits="userSpaceOnUse">
        <path d="M1 0H0V1" fill="none" stroke="rgba(16,56,44,.07)" stroke-width=".018"/>
      </pattern>
      <pattern id="st-grid-5" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M5 0H0V5" fill="none" stroke="rgba(16,56,44,.12)" stroke-width=".03"/>
      </pattern>
      <clipPath id="st-clip"><rect x="${n.x0-1.5}" y="${n.z0-1.5}" width="${n.x1-n.x0+3}" height="${n.z1-n.z0+3}" rx=".3"/></clipPath>
    </defs>

    ${t.filter(e=>e.id!==_).map(e=>`
      <g class="st-ghost" aria-hidden="true">
        <rect class="st-mezz-outline" x="${e.outline.x0}" y="${e.outline.z0}" width="${e.outline.x1-e.outline.x0}" height="${e.outline.z1-e.outline.z0}" rx=".4"/>
        ${e.fixtures.map(e=>`<rect class="st-fixture kind-${e.kind}" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}"/>`).join(``)}
        <text class="st-mezz-label" x="${e.outline.x0+.25}" y="${e.outline.z0+.45}">${u(e.short.toUpperCase())} · ${u(e.label)}</text>
      </g>`).join(``)}

    <rect class="st-floorplate" x="${r.x}" y="${r.z}" width="${r.w}" height="${r.h}" rx=".5"/>
    <rect x="${r.x}" y="${r.z}" width="${r.w}" height="${r.h}" fill="url(#st-grid)"/>
    <rect x="${r.x}" y="${r.z}" width="${r.w}" height="${r.h}" fill="url(#st-grid-5)"/>

    <g clip-path="url(#st-clip)">
      <rect class="st-outline" x="${n.x0}" y="${n.z0}" width="${n.x1-n.x0}" height="${n.z1-n.z0}" rx=".35"/>
      ${g.underlay?`<image class="st-underlay" href="${g.underlay.src}" x="${g.underlay.x}" y="${g.underlay.z}" width="${g.underlay.width}" height="${g.underlay.height}" preserveAspectRatio="none" opacity="${g.underlay.opacity}"/>`:``}
      ${g.zones.filter(e=>e.level===_).map(e=>Le(e)).join(``)}
      ${e.walls.map((e,t)=>`<rect class="st-wall" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}" data-kind="wall" data-wall="${t}"/>`).join(``)}
      ${e.fixtures.map(e=>Ie(e)).join(``)}
      ${Ve()}
      ${Re(g.stops.filter(e=>(e.level??0)===_),!1)}
      ${Re(g.checkouts.filter(e=>(e.level??0)===_),!0)}
      ${ze()}
      ${We()}
      ${Ge()}
      ${Ke()}
    </g>
    <text class="st-compass" x="${r.x+r.w-.4}" y="${r.z+.7}" text-anchor="end">N ↑</text>
  </svg>`,St();let o=document.getElementById(`st-zoom-label`),s=j().outline;o&&(o.textContent=`${Math.round((s.x1-s.x0+3)/E.w*100)}%`);let c=document.getElementById(`st-floor-label`);c&&(c.textContent=e.short)}function Ie(e){let t=y?.kind===`fixture`&&y.id===e.id,n=e.x0,r=e.z0,i=e.x1-e.x0,a=e.z1-e.z0,o=e.label??e.id,s=i>1.6&&a>.55;return`<g data-kind="fixture" data-id="${u(e.id)}" class="st-hit">
    <rect class="st-fixture kind-${e.kind}" x="${n}" y="${r}" width="${i}" height="${a}" rx=".05"/>
    ${s?`<text class="st-fixture-label" x="${n+.12}" y="${r+Math.min(a-.14,.36)}">${u(o.slice(0,Math.max(3,Math.floor(i*2.2))))}</text>`:``}
    ${t?Be(n,r,i,a):``}
  </g>`}function Le(e){let t=y?.kind===`zone`&&y.id===e.id,n=oe[e.tone??`aisle`]??oe.aisle;return`<g data-kind="zone" data-id="${u(e.id)}" class="st-hit">
    <rect class="st-zone" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}" fill="${n}" stroke="${n}"/>
    <text class="st-zone-label" x="${e.x0+.18}" y="${e.z0+.42}">${u(e.label.toUpperCase())}</text>
    ${t?Be(e.x0,e.z0,e.x1-e.x0,e.z1-e.z0):``}
  </g>`}function Re(e,t){let n=[];return e.map(r=>{let i=y?.kind&&(y.kind===`stop`||y.kind===`checkout`)&&y.id===r.id;if(t)return`<g data-kind="checkout" data-id="${u(r.id)}" class="st-hit st-checkout">
        <rect x="${r.x-.21}" y="${r.z-.21}" width=".42" height=".42" rx=".06"/>
        <text x="${r.x}" y="${r.z-.32}" text-anchor="middle">${u(r.short)}</text>
        ${i?`<circle class="st-flash" cx="${r.x}" cy="${r.z}" r=".55"/>`:``}
      </g>`;let a=r.kind===`entrance`?`is-entrance`:r.kind===`cart`?`is-cart`:r.kind===`produce`?`is-produce`:r.kind===`service`?`is-service`:``,o=r.short.length*.185,s=r.z+.1,c=r.x+.34,l=`start`,d=!1;for(let t of[.1,-.32,.48,-.7,.86]){for(let i of[1,-1]){let a=i===1?{x0:r.x+.3,x1:r.x+.42+o,y0:r.z+t-.26,y1:r.z+t+.06}:{x0:r.x-.42-o,x1:r.x-.3,y0:r.z+t-.26,y1:r.z+t+.06},u=e.some(e=>e.id!==r.id&&e.x>a.x0-.28&&e.x<a.x1+.28&&e.z>a.y0-.28&&e.z<a.y1+.28),ee=n.some(e=>a.x0<e.x1+.05&&a.x1>e.x0-.05&&a.y0<e.y1&&a.y1>e.y0);if(!u&&!ee){s=r.z+t,c=i===1?r.x+.34:r.x-.34,l=i===1?`start`:`end`,n.push(a),d=!0;break}}if(d)break}return d||n.push({x0:r.x+.3,x1:r.x+.42+o,y0:r.z-.16,y1:r.z+.16}),`<g data-kind="stop" data-id="${u(r.id)}" class="st-hit st-stop ${a}">
      <circle class="core" cx="${r.x}" cy="${r.z}" r=".27"/>
      <circle class="pip" cx="${r.x}" cy="${r.z}" r=".1"/>
      <text x="${c}" y="${s}"${l===`end`?` text-anchor="end"`:``}>${u(r.short)}</text>
      ${i?`<circle class="st-flash" cx="${r.x}" cy="${r.z}" r=".55"/>`:``}
    </g>`}).join(``)}function ze(){let e=[];for(let t of g.portals)t.fromLevel===_&&e.push({portal:t,side:`lower`,point:t.lower}),t.toLevel===_&&e.push({portal:t,side:`upper`,point:t.upper});return e.map(({portal:e,side:t,point:n})=>{let r=y?.kind===`portal`&&y.id===e.id&&y.side===t;return`<g data-kind="portal" data-id="${u(e.id)}" data-side="${t}" class="st-hit">
      <circle class="st-portal-ring" cx="${n.x}" cy="${n.z}" r=".5"/>
      <rect class="st-portal" x="${n.x-.17}" y="${n.z-.17}" width=".34" height=".34" rx=".05" transform="rotate(45 ${n.x} ${n.z})"/>
      <text class="st-fixture-label" x="${n.x+.45}" y="${n.z+.1}">${u(e.short.toUpperCase())}</text>
      ${r?`<circle class="st-flash" cx="${n.x}" cy="${n.z}" r=".7"/>`:``}
    </g>`}).join(``)}function Be(e,t,n,r){return`<rect class="st-sel" x="${e-.03}" y="${t-.03}" width="${n+.06}" height="${r+.06}"/>
    ${[`nw`,`ne`,`sw`,`se`].map(i=>{let a=i.includes(`w`)?e:e+n,o=i.includes(`n`)?t:t+r;return`<rect class="st-handle ${i}" data-handle="${i}" x="${a-.17}" y="${o-.17}" width=".34" height=".34" rx=".05"/>`}).join(``)}`}function Ve(){return!S||S.plan.path.filter(e=>e.level===_).length<2?``:`<g aria-hidden="true">
    <path class="st-route-walked" d="${He(S.plan.path,_)}"/>
    <path class="st-route" d="${He(S.plan.path,_)}"/>
    ${Ue(S.plan.path,_)}
    ${S.plan.stops.filter(e=>(e.level??0)===_).map(e=>`<circle class="st-route-stop" cx="${e.x}" cy="${e.z}" r=".17"/>`).join(``)}
  </g>`}function He(e,t){let n=``,r=!1;for(let i of e)i.level===t?(n+=`${r?`L`:`M`}${i.x.toFixed(2)} ${i.z.toFixed(2)}`,r=!0):r=!1;return n}function Ue(e,t){let n=[],r=0;for(let i=1;i<e.length;i++){let a=e[i-1],o=e[i];if(a.level!==t||o.level!==t){r=0;continue}let s=Math.hypot(o.x-a.x,o.z-a.z);if(s<.2||(r+=s,r<4))continue;r=0;let c=Math.atan2(o.z-a.z,o.x-a.x)*(180/Math.PI),l=(a.x+o.x)/2,u=(a.z+o.z)/2;n.push(`<path class="st-route-arrow" d="M0 -0.16 L0.22 0 L0 0.16 Z" transform="translate(${l.toFixed(2)} ${u.toFixed(2)}) rotate(${c.toFixed(1)})"/>`)}return n.join(``)}function We(){return!D||D.mode!==`new`?``:`<rect class="st-newrect" x="${Math.min(D.start.x,D.current.x)}" y="${Math.min(D.start.z,D.current.z)}" width="${Math.abs(D.current.x-D.start.x)}" height="${Math.abs(D.current.z-D.start.z)}"/>`}function Ge(){return O.length?`<g>
    ${O.map(e=>`<circle class="st-calib-dot" cx="${e.x}" cy="${e.z}" r=".14"/>`).join(``)}
    ${O.length>1?`<line class="st-calib" x1="${O[0].x}" y1="${O[0].z}" x2="${O[1].x}" y2="${O[1].z}"/>`:``}
  </g>`:``}function Ke(){if(!w)return``;let e=j().fixtures.find(e=>e.id===w),t=g.zones.find(e=>e.id===w),n=[...g.stops,...g.checkouts].find(e=>e.id===w);return e?`<rect class="st-flash" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}"/>`:t?`<rect class="st-flash" x="${t.x0}" y="${t.z0}" width="${t.x1-t.x0}" height="${t.z1-t.z0}"/>`:n?`<circle class="st-flash" cx="${n.x}" cy="${n.z}" r=".65"/>`:``}function X(){ue||=window.requestAnimationFrame(()=>{ue=0,Y()})}function qe(e){let t=document.getElementById(`st-svg`);if(!t)return{x:0,z:0};let n=t.createSVGPoint();n.x=e.clientX,n.y=e.clientY;let r=t.getScreenCTM();if(!r)return{x:0,z:0};let i=n.matrixTransform(r.inverse());return{x:i.x,z:i.y}}function Je(e){return b?{x:Math.round(e.x/b)*b,z:Math.round(e.z/b)*b}:e}function Ye(e){let t=e.closest(`[data-handle]`)?.dataset.handle,n=e.closest(`[data-kind]`);if(!n)return null;let r=n.dataset.kind,i=n.dataset.id;return!r||!i?null:r===`fixture`||r===`zone`||r===`stop`||r===`checkout`?{selection:{kind:r,id:i},handle:t}:r===`portal`?{selection:{kind:`portal`,id:i,side:n.dataset.side??`lower`}}:r===`underlay`?{selection:{kind:`underlay`,id:`underlay`}}:null}be.addEventListener(`pointerdown`,e=>{if(e.target.closest(`.st-zoom`)||e.button!==0&&e.button!==1)return;let t=qe(e),n=Ye(e.target);if((e.button===1||v===`select`&&!n&&!e.target.closest(`.st-handle`))&&(v===`select`||e.button===1)){D={mode:`pan`,startClient:{x:e.clientX,z:e.clientY},startView:{x:E.x,z:E.z}},document.getElementById(`st-svg`)?.classList.add(`is-panning`),e.preventDefault();return}if(v===`fixture`||v===`zone`){if(n)return;let r=Je(t);D={mode:`new`,kind:v,start:r,current:r},e.preventDefault();return}if(v===`stop`){if(n)return;$e(Je(t)),e.preventDefault();return}if(v===`calibrate`){if(!g.underlay){B(`Import a floor-plan image first, then calibrate its scale.`);return}let e={x:Q(t.x),z:Q(t.z)};if(O=[...O.slice(-1),e],O.length===2){let t=Math.hypot(O[1].x-O[0].x,O[1].z-O[0].z);t<.2?(B(`Pick two points further apart.`),O=[e]):ct(t)}Y();return}if(!n){y=null,W(),Y();return}y=n.selection;let r=ge(y);if(r!==null&&r!==_&&(_=r,H()),W(),Y(),!A()){if(n.selection.kind===`stop`||n.selection.kind===`checkout`||n.selection.kind===`fixture`||n.selection.kind===`zone`){if(n.handle&&n.selection.kind!==`stop`&&n.selection.kind!==`checkout`){let e=n.selection.kind===`fixture`?M(j().fixtures,n.selection.id):M(g.zones,n.selection.id);e&&(D={mode:`resize`,sel:n.selection,handle:n.handle,start:t,original:{x0:e.x0,x1:e.x1,z0:e.z0,z1:e.z1}})}else D={mode:`move`,sel:n.selection,start:t,original:k(n.selection.kind===`fixture`?M(j().fixtures,n.selection.id):n.selection.kind===`zone`?M(g.zones,n.selection.id):N())}}else if(n.selection.kind===`portal`){let e=M(g.portals,n.selection.id);e&&(D={mode:`move`,sel:n.selection,start:t,original:k(e)})}e.preventDefault()}}),window.addEventListener(`pointermove`,e=>{let t=qe(e),n=document.getElementById(`st-cursor`);if(n&&(n.textContent=`${t.x.toFixed(1)}, ${t.z.toFixed(1)} m`),D){if(D.mode===`pan`){let t=document.getElementById(`st-svg`);if(!t)return;let n=t.getBoundingClientRect(),r=(e.clientX-D.startClient.x)/Math.max(1,n.width)*E.w,i=(e.clientY-D.startClient.z)/Math.max(1,n.height)*E.h;E={...E,x:D.startView.x-r,z:D.startView.z-i},X()}else if(D.mode===`new`)D.current=Je(t),X();else if(D.mode===`move`){let n=t.x-D.start.x,r=t.z-D.start.z;e.shiftKey&&(Math.abs(n)>Math.abs(r)?r=0:n=0);let i=D.original;if(D.sel.kind===`fixture`||D.sel.kind===`zone`){let e=M(j().fixtures,D.sel.id)??M(g.zones,D.sel.id);if(!e)return;let t=i.x1-i.x0,a=i.z1-i.z0,o=Z(i.x0+n),s=Z(i.z0+r);e.x0=o,e.x1=Q(o+t),e.z0=s,e.z1=Q(s+a)}else if(D.sel.kind===`stop`||D.sel.kind===`checkout`){let e=N();if(!e)return;e.x=Z(i.x+n),e.z=Z(i.z+r)}else if(D.sel.kind===`portal`){let e=he();if(!e)return;let t=D.sel.side,a=t===`lower`?i.lower:i.upper;e[t]={x:Q(a.x+n),z:Q(a.z+r)}}X()}else if(D.mode===`resize`){let e=D.sel.kind===`fixture`?M(j().fixtures,D.sel.id):M(g.zones,D.sel.id);if(!e)return;let n=Z(t.x),r=Z(t.z),i=D.handle;i.includes(`w`)&&(e.x0=Math.min(n,e.x1-.4)),i.includes(`e`)&&(e.x1=Math.max(n,e.x0+.4)),i.includes(`n`)&&(e.z0=Math.min(r,e.z1-.4)),i.includes(`s`)&&(e.z1=Math.max(r,e.z0+.4)),X()}}}),window.addEventListener(`pointerup`,()=>{if(!D)return;let e=D;if(D=null,document.getElementById(`st-svg`)?.classList.remove(`is-panning`),e.mode===`new`){let t=Z(Math.min(e.start.x,e.current.x)),n=Z(Math.max(e.start.x,e.current.x)),r=Z(Math.min(e.start.z,e.current.z)),i=Z(Math.max(e.start.z,e.current.z));if(n-t>.35&&i-r>.35){e.kind===`fixture`?Ze({x0:t,x1:n,z0:r,z1:i}):Qe({x0:t,x1:n,z0:r,z1:i});return}}(e.mode===`move`||e.mode===`resize`)&&(Xe(Object.assign({},e.sel)),I(),W()),Y()}),be.addEventListener(`wheel`,e=>{if(e.preventDefault(),!document.getElementById(`st-svg`))return;let t=qe(e),n=e.deltaY>0?1.12:1/1.12,r=Math.min(160,Math.max(5,E.w*n)),i=E.h*(r/E.w);E={x:t.x-(t.x-E.x)*(r/E.w),z:t.z-(t.z-E.z)*(i/E.h),w:r,h:i},X()},{passive:!1});function Z(e){return Q(b?Math.round(e/b)*b:e)}function Q(e){return Math.round(e*100)/100}function Xe(e){if(e.kind===`stop`||e.kind===`checkout`){let e=N();e&&(_=e.level??0)}}function Ze(e){let t={id:`fixture-${Date.now().toString(36)}`,kind:`gondola`,label:`New shelf run`,height:1.9,...e};j().fixtures.push(t),y={kind:`fixture`,id:t.id},F(),L(),V(),B(`Fixture added. Set its kind and label in the inspector.`)}function Qe(e){let t={id:`zone-${Date.now().toString(36)}`,label:`New department`,departments:[`aisles`],tone:`aisle`,level:_,...e};g.zones.push(t),y={kind:`zone`,id:t.id},F(),L(),V(),B(`Zone added. Name it and choose a tone.`)}function $e(e){let t={id:`stop-${Date.now().toString(36)}`,name:`New stop`,short:`New stop`,zone:`aisles`,zoneLabel:`Aisles`,level:_,x:e.x,z:e.z,kind:`shelf`,dwell:9,categories:[]};g.stops.push(t),y={kind:`stop`,id:t.id},F(),L(),V(),B(`Stop added. Give it a name and a department.`)}function et(){!A()&&y&&(tt(),F(),L(),V())}function tt(){if(y){if(y.kind===`fixture`){let e=P();return j().fixtures=j().fixtures.filter(e=>e.id!==y.id),y=null,!!e}if(y.kind===`zone`)return g.zones=g.zones.filter(e=>e.id!==y.id),y=null,!0;if(y.kind===`portal`)return g.portals=g.portals.filter(e=>e.id!==y.id),y=null,!0;if(y.kind===`stop`||y.kind===`checkout`){g.stops=g.stops.filter(e=>e.id!==y.id),g.checkouts=g.checkouts.filter(e=>e.id!==y.id);for(let[e,t]of Object.entries(g.categoryStops))t===y.id&&delete g.categoryStops[e];return g.entranceId===y.id&&(g.entranceId=g.stops.find(e=>e.kind===`entrance`)?.id??``),y=null,!0}return!1}}function nt(e,t){if(!A()){if(y?.kind===`fixture`){let n=P();if(!n)return;e===`label`?n.label=String(t):e===`kind`?n.kind=String(t):e===`height`?n.height=Number(t):e===`x0`?n.x0=Number(t):e===`x1`?n.x1=Number(t):e===`z0`?n.z0=Number(t):e===`z1`&&(n.z1=Number(t)),Y(),I()}else if(y?.kind===`stop`||y?.kind===`checkout`){let n=N();if(!n)return;if(e===`name`)n.name=String(t);else if(e===`short`)n.short=String(t);else if(e===`kind`)n.kind=String(t);else if(e===`zone`)n.zone=String(t),n.zoneLabel=r[n.zone]??n.zone;else if(e===`level`)n.level=Number(t),n.level!==_&&(_=n.level,H());else if(e===`x`)n.x=Number(t);else if(e===`z`)n.z=Number(t);else if(e===`dwell`)n.dwell=Number(t);else if(e===`serviceWait`)n.serviceWait=Number(t);else if(e===`categories`){let e=String(t).split(`,`).map(e=>e.trim()).filter(Boolean);rt(n.id,e)}Y(),I()}else if(y?.kind===`zone`){let n=me();if(!n)return;e===`label`?n.label=String(t):e===`tone`?n.tone=String(t):e===`departments`?n.departments=String(t).split(`,`).map(e=>e.trim()).filter(Boolean):e===`x0`?n.x0=Number(t):e===`x1`?n.x1=Number(t):e===`z0`?n.z0=Number(t):e===`z1`&&(n.z1=Number(t)),Y(),I()}else if(y?.kind===`portal`){let n=he();if(!n)return;e===`label`?n.label=String(t):e===`kind`?n.kind=String(t):e===`seconds`?n.seconds=Number(t):e===`accessible`?n.accessible=t===!0||t===`true`:e===`lower.x`?n.lower.x=Number(t):e===`lower.z`?n.lower.z=Number(t):e===`upper.x`?n.upper.x=Number(t):e===`upper.z`&&(n.upper.z=Number(t)),Y(),I()}else y?.kind===`underlay`&&g.underlay&&(e===`underlay.x`?g.underlay.x=Number(t):e===`underlay.z`?g.underlay.z=Number(t):e===`underlay.width`?g.underlay.width=Number(t):e===`underlay.height`&&(g.underlay.height=Number(t)),Y(),I())}}function rt(e,t){for(let e of g.stops)e.categories=(e.categories??[]).filter(e=>!t.includes(e));let n=g.stops.find(t=>t.id===e);n&&(n.categories=[...new Set([...n.categories??[],...t])]);for(let n of t)g.categoryStops[n]=e;L()}function it(e,t){if(!A()){if(t)rt(t,[e]);else{delete g.categoryStops[e];for(let t of g.stops)t.categories=(t.categories??[]).filter(t=>t!==e)}F(),L(),H(),Y()}}function at(e){(e!==h||e!==g.id)&&(_e(),h=e,g=pe(e),_=g.levels[0]?.id??0,y=null,S=null,O=[],T=!1,V())}function ot(){st(`new`)}function st(e,t=``){e===`new`?z.innerHTML=`<form method="dialog" data-dialog="new"><div class="st-dialog-inner">
      <h2>A new store</h2>
      <p>Start with a blank floor. Import a plan next, trace the departments, and run the sample list through the real solver.</p>
      <div class="st-fields">
        <label class="st-field wide"><span>Name</span><input name="name" required value="My neighbourhood market" /></label>
        <label class="st-field"><span>Width m</span><input name="width" type="number" min="8" max="80" step="1" value="24" /></label>
        <label class="st-field"><span>Depth m</span><input name="depth" type="number" min="8" max="80" step="1" value="18" /></label>
        <label class="st-field wide"><span>Floors</span><select name="levels"><option value="1">One level</option><option value="2" selected>Ground + mezzanine</option></select></label>
      </div>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Create store</button></div>
    </div></form>`:e===`calibrate`?z.innerHTML=`<form method="dialog" data-dialog="calibrate"><div class="st-dialog-inner">
      <h2>Calibrate the underlay</h2>
      <p>${t} metres between the two points. This scales only the imported image; your traced shelves keep their coordinates.</p>
      <div class="st-fields"><label class="st-field wide"><span>Real distance (m)</span><input name="metres" type="number" min="0.5" step="0.1" value="10" autofocus /></label></div>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Apply scale</button></div>
    </div></form>`:e===`delete`&&(z.innerHTML=`<form method="dialog" data-dialog="delete"><div class="st-dialog-inner">
      <h2>Delete ${u(g.name)}?</h2>
      <p>This removes the local bundle. If it is published, the planner falls back to Meridian Market.</p>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Keep it</button><button class="st-btn danger" type="submit">Delete store</button></div>
    </div></form>`),z.showModal()}z.addEventListener(`submit`,e=>{if(e.preventDefault(),e.submitter?.value===`cancel`){z.close();return}let t=e.target,n=t.dataset.dialog,r=new FormData(t);if(n===`new`){let e=String(r.get(`name`)??``).trim()||`Untitled market`,t=Math.max(8,Math.min(80,Number(r.get(`width`)??24))),n=Math.max(8,Math.min(80,Number(r.get(`depth`)??18))),i=Number(r.get(`levels`)??1),a=ne(e,t,n,i),o=a.id,s=2;for(;m.some(e=>e.id===o);)o=`${a.id}-${s++}`;a.id=o,m=[...m,a],f({version:1,bundles:m,updatedAt:Date.now()}),z.close(),h=o,g=k(a),_=0,y=null,S=null,T=!1,V(),R(),B(`Store created. Import a floor plan, then trace the shelves.`)}else if(n===`calibrate`){let e=Number(r.get(`metres`)??0),t=g.underlay;if(t&&O.length===2&&e>.2){let n=e/Math.hypot(O[1].x-O[0].x,O[1].z-O[0].z),r=O[0];t.x=r.x+(t.x-r.x)*n,t.z=r.z+(t.z-r.z)*n,t.width*=n,t.height*=n,O=[],F(),Y(),W(),B(`Underlay scaled ×${n.toFixed(2)}. Trace the walls on top.`)}z.close()}else if(n===`delete`){if(m=m.filter(e=>e.id!==g.id),f({version:1,bundles:m,updatedAt:Date.now()}),h===g.id)try{localStorage.getItem(`groceryrun:store:v1`)===g.id&&d(`meridian-market`)}catch{}z.close(),h=m[0]?.id??`meridian-market`,g=pe(h),_=0,y=null,S=null,T=!1,V(),B(`Store deleted.`)}});function ct(e){z.innerHTML=`<form method="dialog" data-dialog="calibrate"><div class="st-dialog-inner">
    <h2>Calibrate the underlay</h2>
    <p>You measured ${e.toFixed(2)} m between the two points on the plan. Type the real-world distance. This scales only the imported image; traced shelves keep their coordinates.</p>
    <div class="st-fields"><label class="st-field wide"><span>Real distance (m)</span><input name="metres" type="number" min="0.5" step="0.1" value="${Math.max(1,Math.round(e))}" autofocus /></label></div>
    <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Apply scale</button></div>
  </div></form>`,z.showModal()}function lt(e,t){switch(e){case`home`:window.location.href=`./`;return;case`level`:_=Number(t.dataset.level),y=null,T=!1,H(),Y(),W();return;case`tool`:v=t.dataset.tool,O=[],U(),Y();return;case`snap-toggle`:b=b>0?0:.25,U();return;case`zoom-in`:case`zoom-out`:case`zoom-fit`:if(e===`zoom-fit`)T=!1,Pe();else{let t=e===`zoom-in`?1/1.2:1.2,n=E.x+E.w/2,r=E.z+E.h/2;E={x:n-(n-E.x)*t,z:r-(r-E.z)*t,w:E.w*t,h:E.h*t}}Y();return;case`validate`:R(),B(x.some(e=>e.severity===`error`)?`Validation found blockers. See the list on the right.`:`Store validates. Route preview is ready.`);return;case`duplicate`:dt();return;case`new-store`:ot();return;case`load`:at(t.dataset.id??``);return;case`delete-store`:st(`delete`);return;case`underlay-import`:A()||document.getElementById(`st-underlay-file`).click();return;case`underlay-clear`:g.underlay=null,y=null,F(),H(),Y(),W();return;case`calibrate`:if(A())return;v=`calibrate`,O=[],U(),Y(),B(`Click two points on a known dimension.`);return;case`duplicate-fixture`:{let e=P();if(!e)return;let t=k(e);t.id=`${e.id}-copy-${Date.now().toString(36)}`,t.label&&=`${t.label} copy`,t.x0+=.6,t.x1+=.6,t.z0+=.6,t.z1+=.6,j().fixtures.push(t),y={kind:`fixture`,id:t.id},I(),V();return}case`delete-fixture`:case`delete-stop`:case`delete-zone`:case`delete-portal`:et();return;case`focus-selection`:{let e=ge(y);e!==null&&e!==_&&(_=e,H());let t=ut();if(t){let e=j().outline,n=Math.max(2,(e.x1-e.x0)*.12);E={x:t.x-n,z:t.z-n,w:n*2,h:n*2},T=!0}Y();return}case`export-bundle`:pt();return;case`import-bundle`:document.getElementById(`st-import-file`).click();return;case`publish`:ft();return;case`preview`:_t();return;case`preview-clear`:S=null,Y(),W();return;case`profile`:le=t.dataset.profile,W();return;default:return}}function ut(){if(y?.kind===`stop`||y?.kind===`checkout`){let e=N();return e?{x:e.x,z:e.z}:null}if(y?.kind===`fixture`){let e=P();return e?{x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2}:null}if(y?.kind===`zone`){let e=me();return e?{x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2}:null}if(y?.kind===`portal`){let e=he();if(!e)return null;let t=y?.kind===`portal`&&y.side===`upper`?e.upper:e.lower;return{x:t.x,z:t.z}}return null}function dt(){let e=k(g),t=`${g.id}-copy`,n=2;for(;m.some(e=>e.id===t);)t=`${g.id}-copy-${n++}`;e.id=t,e.name=`${g.name} (studio)`,e.source=`studio`,e.version=`0.1.0`,e.notes=`Duplicated from ${g.name}. Trace the real floor over the top.`,e.itemStops={},m=[...m,e],f({version:1,bundles:m,updatedAt:Date.now()}),h=t,g=k(e),_=0,y=null,S=null,T=!1,V(),R(),B(`Editable copy created.`)}function ft(){A()?(d(`meridian-market`),B(`Meridian Market is live in the planner.`)):(R(),x.some(e=>e.severity===`error`)?(B(`Fix the blockers before publishing. The validation list shows where.`),W()):(_e(),d(g.id),B(`${g.name} published. The planner now boots into this store.`,4200)))}function pt(){let e=new Blob([JSON.stringify(g,null,2)],{type:`application/json`}),t=URL.createObjectURL(e),n=document.createElement(`a`);n.href=t,n.download=`${l(g.name)||g.id}.groceryrun.json`,n.click(),URL.revokeObjectURL(t),B(`Bundle exported.`)}function mt(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result??``)),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}async function ht(e){if(e.size>7e6){B(`That image is over 7 MB. Use a smaller export so the bundle still fits in local storage.`);return}let t=await mt(e),n=300,r=200;if(!e.type.includes(`svg`)){let e=new Image;e.src=t;try{await e.decode(),n=e.naturalWidth,r=e.naturalHeight}catch{B(`That image could not be read.`);return}}let i=g.levels[0].outline,a=(i.x1-i.x0)*.92,o=r/n*a;o>(i.z1-i.z0)*.92&&(o=(i.z1-i.z0)*.92,a=n/r*o),g.underlay={name:e.name,src:t,x:(i.x0+i.x1)/2-a/2,z:(i.z0+i.z1)/2-o/2,width:a,height:o,opacity:.55},y={kind:`underlay`,id:`underlay`},F(),H(),Y(),W(),B(`Plan imported. Use Calibrate on a known dimension, then trace the walls.`)}async function gt(e){try{let t=await e.text(),n=JSON.parse(t);if(!n||typeof n!=`object`||!Array.isArray(n.levels)||!Array.isArray(n.stops)){B(`That file is not a GroceryRun store bundle.`);return}let r=c({...n,id:n.id||l(n.name||`imported-store`)}).filter(e=>e.severity===`error`),i=n.id||l(n.name||`imported-store`),a=2;for(;m.some(e=>e.id===i);)i=`${l(n.name||`imported-store`)}-${a++}`;let o={...n,id:i,source:n.source??`studio`};m=[...m,o],f({version:1,bundles:m,updatedAt:Date.now()}),h=i,g=k(o),_=0,y=null,S=null,T=!1,V(),R(),B(r.length?`Imported with ${r.length} blockers. Open Validation.`:`Bundle imported and validated.`)}catch(e){B(`Could not import: ${e.message}`)}}function _t(){R();let e=x.filter(e=>e.severity===`error`);if(e.length)B(`${e.length} blockers still stop a route. Check the validation list.`,4200),W();else{C=document.getElementById(`st-list`)?.value??C;try{o(g);let e=t(C);if(!e.items.length){B(`The preview list is empty.`);return}let n=a(e.items,le);S={plan:n,lines:e.items.length,at:Date.now()},n.levels.includes(_)||(_=n.levels[0],H(),U()),Y(),W(),B(`${n.stops.length} stops · ${Math.round(n.distance)} m · ${Math.max(1,Math.round(n.duration/60))} min · ${e.items.length} lines`)}catch(e){B(`The solver could not route this store: ${e.message}`,5e3)}}}document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-act]`);if(t){e.preventDefault(),lt(t.dataset.act??``,t);return}let n=e.target.closest(`[data-issue]`);if(n){let e=x[Number(n.dataset.issue)];e&&bt(e)}}),document.addEventListener(`change`,e=>{let t=e.target;if(t.id===`st-store-select`){at(t.value);return}let n=t.dataset.assign;n?it(n,t.value):t.dataset.act===`snap-toggle`?(b=t.checked?.25:0,U()):t.dataset.underlayOpacity!==void 0&&g.underlay&&(g.underlay.opacity=Number(t.value),F(),Y())}),document.addEventListener(`input`,e=>{let t=e.target;t.id===`st-name`?(g.name=t.value,F()):t.id===`st-list`?C=t.value:t.dataset.underlayOpacity===void 0?t.dataset.field&&nt(t.dataset.field,t.type===`checkbox`?t.checked:t.value):g.underlay&&(g.underlay.opacity=Number(t.value),Y())}),document.addEventListener(`change`,e=>{let t=e.target;t.dataset.field&&nt(t.dataset.field,t.type===`checkbox`?t.checked:t.value)});var vt=document.getElementById(`st-underlay-file`);vt.addEventListener(`change`,()=>{let e=vt.files?.[0];e&&ht(e),vt.value=``});var yt=document.getElementById(`st-import-file`);yt.addEventListener(`change`,()=>{let e=yt.files?.[0];e&&gt(e),yt.value=``}),document.addEventListener(`keydown`,e=>{if(e.target?.closest?.(`input, textarea, select, [contenteditable="true"]`))return;let t=e.key.toLowerCase();t===`v`||t===`f`||t===`z`||t===`s`||t===`c`?(v=t===`v`?`select`:t===`f`?`fixture`:t===`z`?`zone`:t===`s`?`stop`:`calibrate`,O=[],U(),Y()):t===`escape`?(y=null,O=[],W(),Y()):(t===`delete`||t===`backspace`)&&y&&!A()&&(e.preventDefault(),et())});function bt(e){if(R(),e.level!==void 0&&e.level!==_&&(_=e.level,H(),U()),e.ref){if(g.portals.some(t=>t.id===e.ref)){let t=g.portals.find(t=>t.id===e.ref);y={kind:`portal`,id:t.id,side:t.fromLevel===_?`lower`:`upper`}}else if(g.zones.some(t=>t.id===e.ref))y={kind:`zone`,id:e.ref};else if(g.levels.some(t=>t.fixtures.some(t=>t.id===e.ref)))_=g.levels.find(t=>t.fixtures.some(t=>t.id===e.ref)).id,y={kind:`fixture`,id:e.ref};else if(g.stops.some(t=>t.id===e.ref))y={kind:`stop`,id:e.ref};else if(g.checkouts.some(t=>t.id===e.ref))y={kind:`checkout`,id:e.ref};else if(e.ref in g.categoryStops){let t=g.categoryStops[e.ref];y=xt(t)?{kind:`stop`,id:t}:null}}w=e.ref??null,e.point&&(E={x:e.point.x-6,z:e.point.z-6,w:12,h:12},T=!0),H(),Y(),W(),window.setTimeout(()=>{w=null,Y()},2400)}function xt(e){return g.stops.some(t=>t.id===e)||g.checkouts.some(t=>t.id===e)}function St(){let e=document.getElementById(`st-cursor`);e&&(e.textContent=`—`)}window.addEventListener(`resize`,()=>X());for(let e of g.levels)Number.isFinite(e.walk.inset)||(e.walk.inset=.1);V(),R(),Pe(),Y(),window.__STUDIO={state:()=>({bundle:g,levelId:_,tool:v,selection:y,preview:S,issues:x}),load:e=>at(e),select:(e,t,n)=>{y=e===`portal`?{kind:`portal`,id:t,side:n===`upper`?`upper`:`lower`}:{kind:e,id:t},W(),Y()},level:e=>{_=e,H(),Y()},tool:e=>{v=e,U(),Y()},preview:(e=`quickest`)=>{le=e,_t()},fit:()=>{T=!1,Pe(),Y()}},window.addEventListener(`focus`,()=>{document.querySelector(`#st-dialog[open]`)||R()});function $(e){return Number.isInteger(e)?String(e):e.toFixed(1)}function Ct(e){return r[e]??e.replace(/-/g,` `).replace(/\b\w/g,e=>e.toUpperCase())}
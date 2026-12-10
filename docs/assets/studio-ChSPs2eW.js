import{A as e,I as t,L as n,M as r,N as i,P as a,_ as o,a as s,i as c,k as l,y as ee}from"./ui-CQfYAJJn.js";import{a as u,i as te,n as ne,o as re,s as ie,t as ae}from"./store-library-BQH3uzyz.js";var oe={gondola:`shelf run`,"wall-case":`wall case`,table:`table`,counter:`counter`,checkout:`checkout`,block:`block`,portal:`vertical core`},se=[`gondola`,`wall-case`,`table`,`counter`,`checkout`,`block`,`portal`],ce=Object.keys(l),le={leaf:`#6f8b3c`,wheat:`#c58b3f`,frost:`#6b93a8`,milk:`#7f96a0`,meat:`#a54f46`,deli:`#c0603c`,aisle:`#d9a441`,checkout:`#10382c`},ue=Object.keys(le),de=document.getElementById(`studio`),d=re().bundles,f=d.find(e=>e.id===`lakeview-grocers`)?.id??d[0]?.id??``,p=he(f),m=p.levels[0]?.id??0,h=`select`,g=null,_=.25,v=[],y=null,b=e,x=`quickest`,S=null,C=!1,w={x:0,z:0,w:20,h:14},T=null,fe=0,pe=0,me=0,E=[];function he(e){return e===`meridian-market`?a():JSON.parse(JSON.stringify(ne(e)??i()))}var D=e=>JSON.parse(JSON.stringify(e)),O=()=>p.source===`demo`||p.id===`meridian-market`,k=()=>p.levels.find(e=>e.id===m)??p.levels[0],A=(e,t)=>e.find(e=>e.id===t),j=()=>g?.kind===`stop`?A(p.stops,g.id):g?.kind===`checkout`?A(p.checkouts,g.id):void 0,M=()=>g?.kind===`fixture`?A(k().fixtures,g.id):void 0,ge=()=>g?.kind===`zone`?A(p.zones,g.id):void 0,N=()=>g?.kind===`portal`?A(p.portals,g.id):void 0;function _e(e){if(!e)return null;if(e.kind===`stop`)return A(p.stops,e.id)?.level??0;if(e.kind===`checkout`)return A(p.checkouts,e.id)?.level??0;if(e.kind===`fixture`||e.kind===`zone`)return p.levels.find(t=>t.fixtures.some(t=>t.id===e.id)||p.zones.some(n=>n.id===e.id&&n.level===t.id))?.id??m;if(e.kind===`portal`){let t=A(p.portals,e.id);if(t)return e.side===`upper`?t.toLevel:t.fromLevel}return null}function P(){O()||(window.clearTimeout(pe),pe=window.setTimeout(ve,450))}function ve(){O()||(d=d.findIndex(e=>e.id===p.id)>=0?d.map(e=>e.id===p.id?D(p):e):[...d,D(p)],u({version:1,bundles:d,updatedAt:Date.now()}))}function F(){P(),I()}function I(){window.clearTimeout(me),me=window.setTimeout(L,240)}function L(){v=n(p),Ee(),De()}de.innerHTML=`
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
        <button class="st-btn ghost" data-act="import-bundle" title="Open a bundle JSON">${s(`download`,13)} Import</button>
        <button class="st-btn ghost" data-act="export-bundle" title="Download this bundle as JSON">${s(`cloud`,13)} Export</button>
        <a class="st-btn ghost st-planner-link" href="./" target="_blank" rel="noopener">Open planner</a>
        <button class="st-btn primary" data-act="publish">${s(`flag`,13)} Use in planner</button>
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
`;var ye=document.getElementById(`st-left`),be=document.getElementById(`st-right`),xe=document.getElementById(`st-canvas`),Se=document.getElementById(`st-tools`),R=document.getElementById(`st-dialog`),Ce=document.getElementById(`st-toast`),we=0;function z(e,t=3200){Ce.textContent=e,Ce.classList.add(`is-on`),window.clearTimeout(we),we=window.setTimeout(()=>Ce.classList.remove(`is-on`),t)}function B(){V(),H(),Y(),U(),Ee(),Te()}function Te(){let e=document.getElementById(`st-store-select`);e&&(e.innerHTML=[`<option value="meridian-market">Meridian Market · demo</option>`,...d.filter(e=>e.id!==`meridian-market`).map(e=>`<option value="${c(e.id)}">${c(e.name)}${e.source===`studio`?` · studio`:``}</option>`)].join(``),e.value=p.id)}function V(){let e=p.levels,t=r(p),n=t.filter(e=>e.stopId).length,i=[...p.stops].filter(e=>e.kind!==`entrance`&&e.kind!==`cart`).sort((e,t)=>e.zoneLabel.localeCompare(t.zoneLabel)||e.short.localeCompare(t.short)),a=k().outline,o=p.underlay;ye.innerHTML=`
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> The store</p>
        <span class="st-count">${O()?`demo preset`:`studio`}</span>
      </div>
      <input class="st-store-name" id="st-name" value="${c(p.name)}" ${O()?`disabled`:``} aria-label="Store name" />
      <p class="st-store-meta">
        <span>${c(p.size)}</span>
        <span>v${c(p.version)}</span>
        <span>${e.length} ${e.length===1?`floor`:`floors`}</span>
        <span><b>${p.stops.length+p.checkouts.length}</b> stops</span>
      </p>
      ${p.notes?`<p class="st-store-note">${c(p.notes)}</p>`:``}
      ${O()?`<div class="st-readonly">${s(`info`,13)}<span>This is the bundled demo, generated from the 3D layout. Duplicate it to make an editable studio store.</span></div>
           <div class="st-insp-actions"><button class="st-btn" data-act="duplicate">Duplicate to edit</button></div>`:``}
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Sales floors</p>
        <span class="st-count">${e.length}</span>
      </div>
      <div class="st-floors">
        ${e.map(e=>`
          <button class="st-floor ${e.id===m?`is-active`:``}" data-act="level" data-level="${e.id}">
            <span>${e.id+1}</span>
            <span><b>${c(e.short)}</b><small>${$(e.outline.x1-e.outline.x0)} × ${$(e.outline.z1-e.outline.z0)} m</small></span>
          </button>`).join(``)}
      </div>
      <p class="st-hint">Floor plate ${$(a.x0)}…${$(a.x1)} × ${$(a.z0)}…${$(a.z1)} m · walk inset ${$(k().walk.inset)} m</p>
    </section>

    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> List coverage</p>
        <span class="st-count"><b>${n}</b> / ${t.length}</span>
      </div>
      <div class="st-cover">
        ${t.map(e=>(e.stopId&&p.stops.find(t=>t.id===e.stopId),`<div class="st-cover-row ${e.stopId?``:`is-missing`}">
            <span title="${c(e.category)}">${c(Ct(e.category))}</span>
            <em>${e.count}</em>
            <select data-assign="${c(e.category)}" ${O()?`disabled`:``} aria-label="Shelf for ${c(e.category)}">
              <option value="">Unmapped</option>
              ${i.map(t=>`<option value="${c(t.id)}" ${t.id===e.stopId?`selected`:``}>${c(t.short)}</option>`).join(``)}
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
        <button class="st-btn" data-act="underlay-import" ${O()?`disabled`:``}>${s(`download`,13)} ${o?`Replace image`:`Import image`}</button>
        ${o?`<button class="st-btn danger" data-act="underlay-clear" ${O()?`disabled`:``}>Clear</button>`:``}
      </div>
      ${o?`
        <div class="st-underlay-name" title="${c(o.name)}">${c(o.name)}</div>
        <div class="st-opacity">
          <span>Opacity</span>
          <input type="range" min="0" max="1" step="0.05" value="${o.opacity}" data-underlay-opacity ${O()?`disabled`:``} />
          <span>${Math.round(o.opacity*100)}%</span>
        </div>
        <div class="st-underlay-row"><button class="st-btn" data-act="calibrate" ${O()?`disabled`:``}>${s(`compass`,13)} Calibrate scale</button></div>
        <p class="st-hint">Click two points on a known dimension, then type the real distance. Only the image scales; traced geometry stays put.</p>
      `:`<p class="st-hint">Drop in a photo, scan or exported plan. Trace walls and shelves on top, then hide the image for a clean store.</p>`}
    </section>

    <section class="st-panel">
      <div class="st-panel-head"><p class="st-kicker"><i></i> Bundles</p><span class="st-count">local</span></div>
      <div class="st-preset-list">
        <button class="st-preset" data-act="new-store"><span>${s(`plus`,14)}</span><span><b>New store</b><small>Blank floor, doors and tills</small></span><span>→</span></button>
        ${d.filter(e=>e.id!==`meridian-market`).map(e=>`
          <button class="st-preset" data-act="load" data-id="${c(e.id)}">
            <span>${s(`store`,14)}</span>
            <span><b>${c(e.name)}</b><small>${c(e.size)}</small></span>
            <span>${e.id===p.id?`editing`:`open`}</span>
          </button>`).join(``)}
        <button class="st-preset" data-act="load" data-id="meridian-market"><span>${s(`cube`,14)}</span><span><b>Meridian Market</b><small>40 × 28 m · the demo preset</small></span><span>${p.id===`meridian-market`?`viewing`:`view`}</span></button>
      </div>
      ${O()?``:`<div class="st-insp-actions"><button class="st-btn danger" data-act="delete-store">${s(`close`,12)} Delete this store</button></div>`}
    </section>
  `}function H(){Se.innerHTML=`
    ${[{id:`select`,label:`Select`,key:`V`,svg:`<path d="m5 3 14 8-6 1.4L10 19 5 3Z"/>`},{id:`fixture`,label:`Fixture`,key:`F`,svg:`<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 9h16"/>`},{id:`zone`,label:`Zone`,key:`Z`,svg:`<rect x="3" y="5" width="18" height="14" rx="2" stroke-dasharray="3 3"/>`},{id:`stop`,label:`Stop`,key:`S`,svg:`<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>`},{id:`calibrate`,label:`Calibrate`,key:`C`,svg:`<path d="M4 20 20 4M14 4h6v6M10 20H4v-6"/>`}].map(e=>`
      <button class="st-tool ${h===e.id?`is-active`:``}" data-act="tool" data-tool="${e.id}" title="${e.label} · ${e.key}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${e.svg}</svg>
        <span>${e.label}</span>
      </button>`).join(``)}
    <span class="st-tools-sep"></span>
    <label class="st-snap"><input type="checkbox" ${_>0?`checked`:``} data-act="snap-toggle" /> Snap ${_>0?`${_*100} cm`:`off`}</label>
    <span class="st-tools-sep"></span>
    <button class="st-tool" data-act="validate" title="Validate now"><span>Check</span></button>
  `}function Ee(){let e=document.getElementById(`st-status`);if(!e)return;let t=v.filter(e=>e.severity===`error`).length,n=v.length-t;e.className=`st-chip ${t?`is-error`:`is-ok`}`,e.innerHTML=`<i></i><span>${t?`${t} ${t===1?`blocker`:`blockers`}`:n?`${n} ${n===1?`note`:`notes`}`:`Route ready`}</span>`}function De(){let e=document.getElementById(`st-issues`);e&&(e.innerHTML=v.length?[...v].sort((e,t)=>e.severity===t.severity?0:e.severity===`error`?-1:1).slice(0,40).map((e,t)=>`
    <button class="st-issue ${e.severity===`warning`?`is-warning`:``}" data-issue="${v.indexOf(e)}" title="Show on the plan">
      <i></i><span>${c(e.message)}<code>${c(e.code)}</code></span>
    </button>`).join(``):`<div class="st-valid">${s(`check`,14)}<span>Every stop is reachable from the entrance, every category has a shelf, and the walkable floor is connected.</span></div>`)}function U(){be.innerHTML=`
    <section class="st-panel" id="st-inspector">${q()}</section>
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Validation</p>
        <span class="st-count" id="st-valcount">${v.filter(e=>e.severity===`error`).length} / ${v.length}</span>
      </div>
      <div class="st-issues" id="st-issues"></div>
    </section>
    <section class="st-panel">
      <div class="st-panel-head">
        <p class="st-kicker"><i></i> Route preview</p>
        <span class="st-count">same solver</span>
      </div>
      <div class="st-preview-form">
        <textarea id="st-list" spellcheck="false" aria-label="Preview list">${c(b)}</textarea>
        <div class="st-profile-row">
          ${[`quickest`,`gentlest`,`bagging`].map(e=>`
            <button class="st-profile ${x===e?`is-active`:``}" data-act="profile" data-profile="${e}">${e}</button>`).join(``)}
        </div>
        <button class="st-btn primary" data-act="preview">${s(`route`,13)} Preview this route</button>
      </div>
      ${Oe()}
    </section>
  `,De()}function Oe(){if(!y)return`<p class="st-preview-note">The full solver runs on the compiled bundle: same cost model, stops and vertical transfers as the planner.</p>`;let e=y.plan;return`
    <div class="st-metrics">
      <div class="st-metric"><b>${Math.max(1,Math.round(e.duration/60))} min</b><span>walk + shops</span></div>
      <div class="st-metric"><b>${Math.round(e.distance)} m</b><span>on the floor</span></div>
      <div class="st-metric"><b>${e.stops.length}</b><span>stops</span></div>
      <div class="st-metric"><b>${e.distance<e.listOrderDistance?Math.round((1-e.distance/e.listOrderDistance)*100):0}%</b><span>shorter than list order</span></div>
    </div>
    <p class="st-preview-note">${c(e.bagPlan.summary)} ${e.levels.length>1?`· ${e.levels.length} floors`:``}</p>
    <ol class="st-preview-stops">
      ${e.stops.slice(0,14).map((e,t)=>`<li><b>${t+1}</b><span>${c(e.short)}</span><em>${e.items.length} ${e.items.length===1?`item`:`items`}</em></li>`).join(``)}
    </ol>
    <div class="st-insp-actions"><button class="st-btn ghost" data-act="preview-clear">Clear overlay</button></div>`}function W(e,t,n,r={}){return`<label class="st-field ${r.wide?`wide`:``}"><span>${e}</span><input data-field="${t}" type="${r.type??`text`}" value="${c(n)}" ${r.step?`step="${r.step}"`:``} ${r.disabled||O()?`disabled`:``} /></label>`}function G(e,t,n,r=.1){return W(e,t,n.toFixed(2),{type:`number`,step:r})}function K(e,t,n,r,i=!1){return`<label class="st-field ${i?`wide`:``}"><span>${e}</span><select data-field="${t}" ${O()?`disabled`:``}>
    ${r.map(e=>`<option value="${c(e.value)}" ${e.value===n?`selected`:``}>${c(e.label)}</option>`).join(``)}
  </select></label>`}function q(){return g?.kind===`fixture`?Ae(M()):g?.kind===`stop`?je(j(),!1):g?.kind===`checkout`?je(j(),!0):g?.kind===`zone`?Me(ge()):g?.kind===`portal`?Ne(N()):g?.kind===`underlay`?Pe():O()?ke():`<div class="st-panel-head"><p class="st-kicker"><i></i> Inspector</p><span class="st-count">nothing selected</span></div>
    <p class="st-insp-empty">Click a shelf, stop, checkout or zone to edit it. Drag a fixture to move it, or drag a corner to resize.</p>
    <p class="st-hint">Tool shortcuts · V select · F fixture · Z zone · S stop · C calibrate. Scroll to zoom, drag the floor to pan.</p>`}function ke(){return`<div class="st-panel-head"><p class="st-kicker"><i></i> Demo preset</p><span class="st-count">read only</span></div>
    <p class="st-insp-empty">Meridian is generated from the 3D layout, so edits here would be overwritten on the next build. Duplicate it to trace a new store on top of the same geometry.</p>
    <div class="st-insp-actions"><button class="st-btn" data-act="duplicate">Duplicate to edit</button></div>`}function Ae(e){return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Fixture</p><span class="st-count">${c(oe[e.kind])}</span></div>
    <h2 class="st-insp-title">${c(e.label??e.id)}</h2>
    <p class="st-insp-sub">${c(e.id)} · ${$(e.x1-e.x0)} × ${$(e.z1-e.z0)} m</p>
    <div class="st-fields">
      ${W(`Label`,`label`,e.label??``,{wide:!0})}
      ${K(`Kind`,`kind`,e.kind,se.map(e=>({value:e,label:oe[e]})))}
      ${G(`Height`,`height`,e.height??1.5)}
      ${G(`West x0`,`x0`,e.x0)}
      ${G(`East x1`,`x1`,e.x1)}
      ${G(`South z0`,`z0`,e.z0)}
      ${G(`North z1`,`z1`,e.z1)}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="duplicate-fixture">Duplicate</button>
      <button class="st-btn danger" data-act="delete-fixture">Delete</button>
    </div>`:q()}function je(e,t=!1){if(!e)return q();let n=ce.map(e=>({value:e,label:l[e]??e}));return`
    <div class="st-panel-head"><p class="st-kicker"><i></i> ${t?`Checkout`:`Stop`}</p><span class="st-count">level ${(e.level??0)+1}</span></div>
    <h2 class="st-insp-title">${c(e.short)} <span>${c(e.kind)}</span></h2>
    <p class="st-insp-sub">${c(e.id)} · ${$(e.x)}, ${$(e.z)}</p>
    <div class="st-fields">
      ${W(`Name`,`name`,e.name,{wide:!0})}
      ${W(`Short label`,`short`,e.short)}
      ${K(`Kind`,`kind`,e.kind,[`shelf`,`service`,`produce`,`checkout`,`entrance`,`cart`].map(e=>({value:e,label:e})))}
      ${K(`Department`,`zone`,e.zone,n)}
      ${K(`Level`,`level`,String(e.level??0),p.levels.map(e=>({value:String(e.id),label:e.short})))}
      ${G(`X`,`x`,e.x)}
      ${G(`Z`,`z`,e.z)}
      ${G(`Dwell s`,`dwell`,e.dwell,1)}
      ${G(`Queue s`,`serviceWait`,e.serviceWait??0,5)}
      ${W(`Categories`,`categories`,(e.categories??[]).join(`, `),{wide:!0})}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="focus-selection">Centre</button>
      <button class="st-btn danger" data-act="delete-stop">Delete</button>
    </div>`}function Me(e){return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Department zone</p><span class="st-count">level ${e.level+1}</span></div>
    <h2 class="st-insp-title">${c(e.label)}</h2>
    <p class="st-insp-sub">${c(e.id)} · ${c(e.departments.join(`, `))}</p>
    <div class="st-fields">
      ${W(`Label`,`label`,e.label,{wide:!0})}
      ${W(`Departments`,`departments`,e.departments.join(`, `),{wide:!0})}
      ${K(`Tone`,`tone`,e.tone??`aisle`,ue.map(e=>({value:e,label:e})))}
      ${G(`West x0`,`x0`,e.x0)}
      ${G(`East x1`,`x1`,e.x1)}
      ${G(`South z0`,`z0`,e.z0)}
      ${G(`North z1`,`z1`,e.z1)}
    </div>
    <div class="st-insp-actions"><button class="st-btn danger" data-act="delete-zone">Delete</button></div>`:q()}function Ne(e){return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Vertical circulation</p><span class="st-count">${c(e.kind)}</span></div>
    <h2 class="st-insp-title">${c(e.short)}</h2>
    <p class="st-insp-sub">${c(e.id)} · level ${e.fromLevel+1} ↔ ${e.toLevel+1}</p>
    <div class="st-fields">
      ${W(`Label`,`label`,e.label,{wide:!0})}
      ${K(`Kind`,`kind`,e.kind,[{value:`stairs`,label:`Stairs`},{value:`lift`,label:`Lift`}])}
      ${G(`Seconds`,`seconds`,e.seconds,1)}
      ${G(`Lower x`,`lower.x`,e.lower.x)}
      ${G(`Lower z`,`lower.z`,e.lower.z)}
      ${G(`Upper x`,`upper.x`,e.upper.x)}
      ${G(`Upper z`,`upper.z`,e.upper.z)}
      ${K(`Accessible`,`accessible`,String(e.accessible),[{value:`true`,label:`Step-free`},{value:`false`,label:`Stairs`}],!0)}
    </div>
    <div class="st-insp-actions"><button class="st-btn danger" data-act="delete-portal">Delete</button></div>`:q()}function Pe(){let e=p.underlay;return e?`
    <div class="st-panel-head"><p class="st-kicker"><i></i> Underlay</p><span class="st-count">image</span></div>
    <h2 class="st-insp-title">${c(e.name)}</h2>
    <p class="st-insp-sub">${$(e.width)} × ${$(e.height)} m on the floor</p>
    <div class="st-fields">
      ${G(`West x`,`underlay.x`,e.x)}
      ${G(`South z`,`underlay.z`,e.z)}
      ${G(`Width`,`underlay.width`,e.width)}
      ${G(`Depth`,`underlay.height`,e.height)}
    </div>
    <div class="st-insp-actions">
      <button class="st-btn" data-act="calibrate">Calibrate</button>
      <button class="st-btn danger" data-act="underlay-clear">Remove</button>
    </div>`:q()}function J(){let e=p.levels[0].outline,t=Math.max(1.4,(e.x1-e.x0)*.05);w={x:e.x0-t,z:e.z0-t,w:e.x1-e.x0+t*2,h:e.z1-e.z0+t*2},C=!0}function Fe(){C||J()}function Y(){Fe();let e=k(),t=p.levels,n=e.outline,r={x:Math.min(w.x,n.x0-1),z:Math.min(w.z,n.z0-1),w:0,h:0};r.w=Math.max(w.x+w.w,n.x1+1)-r.x,r.h=Math.max(w.z+w.h,n.z1+1)-r.z,xe.innerHTML=`<svg id="st-svg" class="tool-${h}" viewBox="${w.x} ${w.z} ${w.w} ${w.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${c(p.name)} floor plan editor">
    <defs>
      <pattern id="st-grid" width="1" height="1" patternUnits="userSpaceOnUse">
        <path d="M1 0H0V1" fill="none" stroke="rgba(16,56,44,.07)" stroke-width=".018"/>
      </pattern>
      <pattern id="st-grid-5" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M5 0H0V5" fill="none" stroke="rgba(16,56,44,.12)" stroke-width=".03"/>
      </pattern>
      <clipPath id="st-clip"><rect x="${n.x0-1.5}" y="${n.z0-1.5}" width="${n.x1-n.x0+3}" height="${n.z1-n.z0+3}" rx=".3"/></clipPath>
    </defs>

    ${t.filter(e=>e.id!==m).map(e=>`
      <g class="st-ghost" aria-hidden="true">
        <rect class="st-mezz-outline" x="${e.outline.x0}" y="${e.outline.z0}" width="${e.outline.x1-e.outline.x0}" height="${e.outline.z1-e.outline.z0}" rx=".4"/>
        ${e.fixtures.map(e=>`<rect class="st-fixture kind-${e.kind}" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}"/>`).join(``)}
        <text class="st-mezz-label" x="${e.outline.x0+.25}" y="${e.outline.z0+.45}">${c(e.short.toUpperCase())} · ${c(e.label)}</text>
      </g>`).join(``)}

    <rect class="st-floorplate" x="${r.x}" y="${r.z}" width="${r.w}" height="${r.h}" rx=".5"/>
    <rect x="${r.x}" y="${r.z}" width="${r.w}" height="${r.h}" fill="url(#st-grid)"/>
    <rect x="${r.x}" y="${r.z}" width="${r.w}" height="${r.h}" fill="url(#st-grid-5)"/>

    <g clip-path="url(#st-clip)">
      <rect class="st-outline" x="${n.x0}" y="${n.z0}" width="${n.x1-n.x0}" height="${n.z1-n.z0}" rx=".35"/>
      ${p.underlay?`<image class="st-underlay" href="${p.underlay.src}" x="${p.underlay.x}" y="${p.underlay.z}" width="${p.underlay.width}" height="${p.underlay.height}" preserveAspectRatio="none" opacity="${p.underlay.opacity}"/>`:``}
      ${p.zones.filter(e=>e.level===m).map(e=>Le(e)).join(``)}
      ${e.walls.map((e,t)=>`<rect class="st-wall" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}" data-kind="wall" data-wall="${t}"/>`).join(``)}
      ${e.fixtures.map(e=>Ie(e)).join(``)}
      ${Ve()}
      ${Re(p.stops.filter(e=>(e.level??0)===m),!1)}
      ${Re(p.checkouts.filter(e=>(e.level??0)===m),!0)}
      ${ze()}
      ${We()}
      ${Ge()}
      ${Ke()}
    </g>
    <text class="st-compass" x="${r.x+r.w-.4}" y="${r.z+.7}" text-anchor="end">N ↑</text>
  </svg>`,St();let i=document.getElementById(`st-zoom-label`),a=p.levels[0].outline;i&&(i.textContent=`${Math.round((a.x1-a.x0+3)/w.w*100)}%`);let o=document.getElementById(`st-floor-label`);o&&(o.textContent=e.short)}function Ie(e){let t=g?.kind===`fixture`&&g.id===e.id,n=e.x0,r=e.z0,i=e.x1-e.x0,a=e.z1-e.z0,o=e.label??e.id,s=i>1.6&&a>.55;return`<g data-kind="fixture" data-id="${c(e.id)}" class="st-hit">
    <rect class="st-fixture kind-${e.kind}" x="${n}" y="${r}" width="${i}" height="${a}" rx=".05"/>
    ${s?`<text class="st-fixture-label" x="${n+.12}" y="${r+Math.min(a-.14,.36)}">${c(o.slice(0,Math.max(3,Math.floor(i*2.2))))}</text>`:``}
    ${t?Be(n,r,i,a):``}
  </g>`}function Le(e){let t=g?.kind===`zone`&&g.id===e.id,n=le[e.tone??`aisle`]??le.aisle;return`<g data-kind="zone" data-id="${c(e.id)}" class="st-hit">
    <rect class="st-zone" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}" fill="${n}" stroke="${n}"/>
    <text class="st-zone-label" x="${e.x0+.18}" y="${e.z0+.42}">${c(e.label.toUpperCase())}</text>
    ${t?Be(e.x0,e.z0,e.x1-e.x0,e.z1-e.z0):``}
  </g>`}function Re(e,t){return e.map(e=>{let n=g?.kind&&(g.kind===`stop`||g.kind===`checkout`)&&g.id===e.id;if(t)return`<g data-kind="checkout" data-id="${c(e.id)}" class="st-hit st-checkout">
        <rect x="${e.x-.21}" y="${e.z-.21}" width=".42" height=".42" rx=".06"/>
        <text x="${e.x}" y="${e.z-.32}" text-anchor="middle">${c(e.short)}</text>
        ${n?`<circle class="st-flash" cx="${e.x}" cy="${e.z}" r=".55"/>`:``}
      </g>`;let r=e.kind===`entrance`?`is-entrance`:e.kind===`cart`?`is-cart`:e.kind===`produce`?`is-produce`:e.kind===`service`?`is-service`:``;return`<g data-kind="stop" data-id="${c(e.id)}" class="st-hit st-stop ${r}">
      <circle class="core" cx="${e.x}" cy="${e.z}" r=".27"/>
      <circle class="pip" cx="${e.x}" cy="${e.z}" r=".1"/>
      <text x="${e.x+.34}" y="${e.z+.1}">${c(e.short)}</text>
      ${n?`<circle class="st-flash" cx="${e.x}" cy="${e.z}" r=".55"/>`:``}
    </g>`}).join(``)}function ze(){let e=[];for(let t of p.portals)t.fromLevel===m&&e.push({portal:t,side:`lower`,point:t.lower}),t.toLevel===m&&e.push({portal:t,side:`upper`,point:t.upper});return e.map(({portal:e,side:t,point:n})=>{let r=g?.kind===`portal`&&g.id===e.id&&g.side===t;return`<g data-kind="portal" data-id="${c(e.id)}" data-side="${t}" class="st-hit">
      <circle class="st-portal-ring" cx="${n.x}" cy="${n.z}" r=".5"/>
      <rect class="st-portal" x="${n.x-.17}" y="${n.z-.17}" width=".34" height=".34" rx=".05" transform="rotate(45 ${n.x} ${n.z})"/>
      <text class="st-fixture-label" x="${n.x+.45}" y="${n.z+.1}">${c(e.short.toUpperCase())}</text>
      ${r?`<circle class="st-flash" cx="${n.x}" cy="${n.z}" r=".7"/>`:``}
    </g>`}).join(``)}function Be(e,t,n,r){return`<rect class="st-sel" x="${e-.03}" y="${t-.03}" width="${n+.06}" height="${r+.06}"/>
    ${[`nw`,`ne`,`sw`,`se`].map(i=>{let a=i.includes(`w`)?e:e+n,o=i.includes(`n`)?t:t+r;return`<rect class="st-handle ${i}" data-handle="${i}" x="${a-.17}" y="${o-.17}" width=".34" height=".34" rx=".05"/>`}).join(``)}`}function Ve(){return!y||y.plan.path.filter(e=>e.level===m).length<2?``:`<g aria-hidden="true">
    <path class="st-route-walked" d="${He(y.plan.path,m)}"/>
    <path class="st-route" d="${He(y.plan.path,m)}"/>
    ${Ue(y.plan.path,m)}
    ${y.plan.stops.filter(e=>(e.level??0)===m).map(e=>`<circle class="st-route-stop" cx="${e.x}" cy="${e.z}" r=".17"/>`).join(``)}
  </g>`}function He(e,t){let n=``,r=!1;for(let i of e)i.level===t?(n+=`${r?`L`:`M`}${i.x.toFixed(2)} ${i.z.toFixed(2)}`,r=!0):r=!1;return n}function Ue(e,t){let n=[],r=0;for(let i=1;i<e.length;i++){let a=e[i-1],o=e[i];if(a.level!==t||o.level!==t){r=0;continue}let s=Math.hypot(o.x-a.x,o.z-a.z);if(s<.2||(r+=s,r<4))continue;r=0;let c=Math.atan2(o.z-a.z,o.x-a.x)*(180/Math.PI),l=(a.x+o.x)/2,ee=(a.z+o.z)/2;n.push(`<path class="st-route-arrow" d="M0 -0.16 L0.22 0 L0 0.16 Z" transform="translate(${l.toFixed(2)} ${ee.toFixed(2)}) rotate(${c.toFixed(1)})"/>`)}return n.join(``)}function We(){return!T||T.mode!==`new`?``:`<rect class="st-newrect" x="${Math.min(T.start.x,T.current.x)}" y="${Math.min(T.start.z,T.current.z)}" width="${Math.abs(T.current.x-T.start.x)}" height="${Math.abs(T.current.z-T.start.z)}"/>`}function Ge(){return E.length?`<g>
    ${E.map(e=>`<circle class="st-calib-dot" cx="${e.x}" cy="${e.z}" r=".14"/>`).join(``)}
    ${E.length>1?`<line class="st-calib" x1="${E[0].x}" y1="${E[0].z}" x2="${E[1].x}" y2="${E[1].z}"/>`:``}
  </g>`:``}function Ke(){if(!S)return``;let e=k().fixtures.find(e=>e.id===S),t=p.zones.find(e=>e.id===S),n=[...p.stops,...p.checkouts].find(e=>e.id===S);return e?`<rect class="st-flash" x="${e.x0}" y="${e.z0}" width="${e.x1-e.x0}" height="${e.z1-e.z0}"/>`:t?`<rect class="st-flash" x="${t.x0}" y="${t.z0}" width="${t.x1-t.x0}" height="${t.z1-t.z0}"/>`:n?`<circle class="st-flash" cx="${n.x}" cy="${n.z}" r=".65"/>`:``}function X(){fe||=window.requestAnimationFrame(()=>{fe=0,Y()})}function qe(e){let t=document.getElementById(`st-svg`);if(!t)return{x:0,z:0};let n=t.createSVGPoint();n.x=e.clientX,n.y=e.clientY;let r=t.getScreenCTM();if(!r)return{x:0,z:0};let i=n.matrixTransform(r.inverse());return{x:i.x,z:i.y}}function Je(e){return _?{x:Math.round(e.x/_)*_,z:Math.round(e.z/_)*_}:e}function Ye(e){let t=e.closest(`[data-handle]`)?.dataset.handle,n=e.closest(`[data-kind]`);if(!n)return null;let r=n.dataset.kind,i=n.dataset.id;return!r||!i?null:r===`fixture`||r===`zone`||r===`stop`||r===`checkout`?{selection:{kind:r,id:i},handle:t}:r===`portal`?{selection:{kind:`portal`,id:i,side:n.dataset.side??`lower`}}:r===`underlay`?{selection:{kind:`underlay`,id:`underlay`}}:null}xe.addEventListener(`pointerdown`,e=>{if(e.target.closest(`.st-zoom`)||e.button!==0&&e.button!==1)return;let t=qe(e),n=Ye(e.target);if((e.button===1||h===`select`&&!n&&!e.target.closest(`.st-handle`))&&(h===`select`||e.button===1)){T={mode:`pan`,startClient:{x:e.clientX,z:e.clientY},startView:{x:w.x,z:w.z}},document.getElementById(`st-svg`)?.classList.add(`is-panning`),e.preventDefault();return}if(h===`fixture`||h===`zone`){if(n)return;let r=Je(t);T={mode:`new`,kind:h,start:r,current:r},e.preventDefault();return}if(h===`stop`){if(n)return;$e(Je(t)),e.preventDefault();return}if(h===`calibrate`){if(!p.underlay){z(`Import a floor-plan image first, then calibrate its scale.`);return}let e={x:Q(t.x),z:Q(t.z)};if(E=[...E.slice(-1),e],E.length===2){let t=Math.hypot(E[1].x-E[0].x,E[1].z-E[0].z);t<.2?(z(`Pick two points further apart.`),E=[e]):ct(t)}Y();return}if(!n){g=null,U(),Y();return}g=n.selection;let r=_e(g);if(r!==null&&r!==m&&(m=r,V()),U(),Y(),!O()){if(n.selection.kind===`stop`||n.selection.kind===`checkout`||n.selection.kind===`fixture`||n.selection.kind===`zone`){if(n.handle&&n.selection.kind!==`stop`&&n.selection.kind!==`checkout`){let e=n.selection.kind===`fixture`?A(k().fixtures,n.selection.id):A(p.zones,n.selection.id);e&&(T={mode:`resize`,sel:n.selection,handle:n.handle,start:t,original:{x0:e.x0,x1:e.x1,z0:e.z0,z1:e.z1}})}else T={mode:`move`,sel:n.selection,start:t,original:D(n.selection.kind===`fixture`?A(k().fixtures,n.selection.id):n.selection.kind===`zone`?A(p.zones,n.selection.id):j())}}else if(n.selection.kind===`portal`){let e=A(p.portals,n.selection.id);e&&(T={mode:`move`,sel:n.selection,start:t,original:D(e)})}e.preventDefault()}}),window.addEventListener(`pointermove`,e=>{let t=qe(e),n=document.getElementById(`st-cursor`);if(n&&(n.textContent=`${t.x.toFixed(1)}, ${t.z.toFixed(1)} m`),T){if(T.mode===`pan`){let t=document.getElementById(`st-svg`);if(!t)return;let n=t.getBoundingClientRect(),r=(e.clientX-T.startClient.x)/Math.max(1,n.width)*w.w,i=(e.clientY-T.startClient.z)/Math.max(1,n.height)*w.h;w={...w,x:T.startView.x-r,z:T.startView.z-i},X()}else if(T.mode===`new`)T.current=Je(t),X();else if(T.mode===`move`){let n=t.x-T.start.x,r=t.z-T.start.z;e.shiftKey&&(Math.abs(n)>Math.abs(r)?r=0:n=0);let i=T.original;if(T.sel.kind===`fixture`||T.sel.kind===`zone`){let e=A(k().fixtures,T.sel.id)??A(p.zones,T.sel.id);if(!e)return;let t=i.x1-i.x0,a=i.z1-i.z0,o=Z(i.x0+n),s=Z(i.z0+r);e.x0=o,e.x1=Q(o+t),e.z0=s,e.z1=Q(s+a)}else if(T.sel.kind===`stop`||T.sel.kind===`checkout`){let e=j();if(!e)return;e.x=Z(i.x+n),e.z=Z(i.z+r)}else if(T.sel.kind===`portal`){let e=N();if(!e)return;let t=T.sel.side,a=t===`lower`?i.lower:i.upper;e[t]={x:Q(a.x+n),z:Q(a.z+r)}}X()}else if(T.mode===`resize`){let e=T.sel.kind===`fixture`?A(k().fixtures,T.sel.id):A(p.zones,T.sel.id);if(!e)return;let n=Z(t.x),r=Z(t.z),i=T.handle;i.includes(`w`)&&(e.x0=Math.min(n,e.x1-.4)),i.includes(`e`)&&(e.x1=Math.max(n,e.x0+.4)),i.includes(`n`)&&(e.z0=Math.min(r,e.z1-.4)),i.includes(`s`)&&(e.z1=Math.max(r,e.z0+.4)),X()}}}),window.addEventListener(`pointerup`,()=>{if(!T)return;let e=T;if(T=null,document.getElementById(`st-svg`)?.classList.remove(`is-panning`),e.mode===`new`){let t=Z(Math.min(e.start.x,e.current.x)),n=Z(Math.max(e.start.x,e.current.x)),r=Z(Math.min(e.start.z,e.current.z)),i=Z(Math.max(e.start.z,e.current.z));if(n-t>.35&&i-r>.35){e.kind===`fixture`?Ze({x0:t,x1:n,z0:r,z1:i}):Qe({x0:t,x1:n,z0:r,z1:i});return}}(e.mode===`move`||e.mode===`resize`)&&(Xe(Object.assign({},e.sel)),F(),U()),Y()}),xe.addEventListener(`wheel`,e=>{if(e.preventDefault(),!document.getElementById(`st-svg`))return;let t=qe(e),n=e.deltaY>0?1.12:1/1.12,r=Math.min(160,Math.max(5,w.w*n)),i=w.h*(r/w.w);w={x:t.x-(t.x-w.x)*(r/w.w),z:t.z-(t.z-w.z)*(i/w.h),w:r,h:i},X()},{passive:!1});function Z(e){return Q(_?Math.round(e/_)*_:e)}function Q(e){return Math.round(e*100)/100}function Xe(e){if(e.kind===`stop`||e.kind===`checkout`){let e=j();e&&(m=e.level??0)}}function Ze(e){let t={id:`fixture-${Date.now().toString(36)}`,kind:`gondola`,label:`New shelf run`,height:1.9,...e};k().fixtures.push(t),g={kind:`fixture`,id:t.id},P(),I(),B(),z(`Fixture added. Set its kind and label in the inspector.`)}function Qe(e){let t={id:`zone-${Date.now().toString(36)}`,label:`New department`,departments:[`aisles`],tone:`aisle`,level:m,...e};p.zones.push(t),g={kind:`zone`,id:t.id},P(),I(),B(),z(`Zone added. Name it and choose a tone.`)}function $e(e){let t={id:`stop-${Date.now().toString(36)}`,name:`New stop`,short:`New stop`,zone:`aisles`,zoneLabel:`Aisles`,level:m,x:e.x,z:e.z,kind:`shelf`,dwell:9,categories:[]};p.stops.push(t),g={kind:`stop`,id:t.id},P(),I(),B(),z(`Stop added. Give it a name and a department.`)}function et(){!O()&&g&&(tt(),P(),I(),B())}function tt(){if(g){if(g.kind===`fixture`){let e=M();return k().fixtures=k().fixtures.filter(e=>e.id!==g.id),g=null,!!e}if(g.kind===`zone`)return p.zones=p.zones.filter(e=>e.id!==g.id),g=null,!0;if(g.kind===`portal`)return p.portals=p.portals.filter(e=>e.id!==g.id),g=null,!0;if(g.kind===`stop`||g.kind===`checkout`){p.stops=p.stops.filter(e=>e.id!==g.id),p.checkouts=p.checkouts.filter(e=>e.id!==g.id);for(let[e,t]of Object.entries(p.categoryStops))t===g.id&&delete p.categoryStops[e];return p.entranceId===g.id&&(p.entranceId=p.stops.find(e=>e.kind===`entrance`)?.id??``),g=null,!0}return!1}}function nt(e,t){if(!O()){if(g?.kind===`fixture`){let n=M();if(!n)return;e===`label`?n.label=String(t):e===`kind`?n.kind=String(t):e===`height`?n.height=Number(t):e===`x0`?n.x0=Number(t):e===`x1`?n.x1=Number(t):e===`z0`?n.z0=Number(t):e===`z1`&&(n.z1=Number(t)),Y(),F()}else if(g?.kind===`stop`||g?.kind===`checkout`){let n=j();if(!n)return;if(e===`name`)n.name=String(t);else if(e===`short`)n.short=String(t);else if(e===`kind`)n.kind=String(t);else if(e===`zone`)n.zone=String(t),n.zoneLabel=l[n.zone]??n.zone;else if(e===`level`)n.level=Number(t),n.level!==m&&(m=n.level,V());else if(e===`x`)n.x=Number(t);else if(e===`z`)n.z=Number(t);else if(e===`dwell`)n.dwell=Number(t);else if(e===`serviceWait`)n.serviceWait=Number(t);else if(e===`categories`){let e=String(t).split(`,`).map(e=>e.trim()).filter(Boolean);rt(n.id,e)}Y(),F()}else if(g?.kind===`zone`){let n=ge();if(!n)return;e===`label`?n.label=String(t):e===`tone`?n.tone=String(t):e===`departments`?n.departments=String(t).split(`,`).map(e=>e.trim()).filter(Boolean):e===`x0`?n.x0=Number(t):e===`x1`?n.x1=Number(t):e===`z0`?n.z0=Number(t):e===`z1`&&(n.z1=Number(t)),Y(),F()}else if(g?.kind===`portal`){let n=N();if(!n)return;e===`label`?n.label=String(t):e===`kind`?n.kind=String(t):e===`seconds`?n.seconds=Number(t):e===`accessible`?n.accessible=t===!0||t===`true`:e===`lower.x`?n.lower.x=Number(t):e===`lower.z`?n.lower.z=Number(t):e===`upper.x`?n.upper.x=Number(t):e===`upper.z`&&(n.upper.z=Number(t)),Y(),F()}else g?.kind===`underlay`&&p.underlay&&(e===`underlay.x`?p.underlay.x=Number(t):e===`underlay.z`?p.underlay.z=Number(t):e===`underlay.width`?p.underlay.width=Number(t):e===`underlay.height`&&(p.underlay.height=Number(t)),Y(),F())}}function rt(e,t){for(let e of p.stops)e.categories=(e.categories??[]).filter(e=>!t.includes(e));let n=p.stops.find(t=>t.id===e);n&&(n.categories=[...new Set([...n.categories??[],...t])]);for(let n of t)p.categoryStops[n]=e;I()}function it(e,t){if(!O()){if(t)rt(t,[e]);else{delete p.categoryStops[e];for(let t of p.stops)t.categories=(t.categories??[]).filter(t=>t!==e)}P(),I(),V(),Y()}}function at(e){(e!==f||e!==p.id)&&(ve(),f=e,p=he(e),m=p.levels[0]?.id??0,g=null,y=null,E=[],C=!1,B())}function ot(){st(`new`)}function st(e,t=``){e===`new`?R.innerHTML=`<form method="dialog" data-dialog="new"><div class="st-dialog-inner">
      <h2>A new store</h2>
      <p>Start with a blank floor. Import a plan next, trace the departments, and run the sample list through the real solver.</p>
      <div class="st-fields">
        <label class="st-field wide"><span>Name</span><input name="name" required value="My neighbourhood market" /></label>
        <label class="st-field"><span>Width m</span><input name="width" type="number" min="8" max="80" step="1" value="24" /></label>
        <label class="st-field"><span>Depth m</span><input name="depth" type="number" min="8" max="80" step="1" value="18" /></label>
        <label class="st-field wide"><span>Floors</span><select name="levels"><option value="1">One level</option><option value="2" selected>Ground + mezzanine</option></select></label>
      </div>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Create store</button></div>
    </div></form>`:e===`calibrate`?R.innerHTML=`<form method="dialog" data-dialog="calibrate"><div class="st-dialog-inner">
      <h2>Calibrate the underlay</h2>
      <p>${t} metres between the two points. This scales only the imported image; your traced shelves keep their coordinates.</p>
      <div class="st-fields"><label class="st-field wide"><span>Real distance (m)</span><input name="metres" type="number" min="0.5" step="0.1" value="10" autofocus /></label></div>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Apply scale</button></div>
    </div></form>`:e===`delete`&&(R.innerHTML=`<form method="dialog" data-dialog="delete"><div class="st-dialog-inner">
      <h2>Delete ${c(p.name)}?</h2>
      <p>This removes the local bundle. If it is published, the planner falls back to Meridian Market.</p>
      <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Keep it</button><button class="st-btn danger" type="submit">Delete store</button></div>
    </div></form>`),R.showModal()}R.addEventListener(`submit`,e=>{if(e.preventDefault(),e.submitter?.value===`cancel`){R.close();return}let t=e.target,n=t.dataset.dialog,r=new FormData(t);if(n===`new`){let e=String(r.get(`name`)??``).trim()||`Untitled market`,t=Math.max(8,Math.min(80,Number(r.get(`width`)??24))),n=Math.max(8,Math.min(80,Number(r.get(`depth`)??18))),i=Number(r.get(`levels`)??1),a=ae(e,t,n,i),o=a.id,s=2;for(;d.some(e=>e.id===o);)o=`${a.id}-${s++}`;a.id=o,d=[...d,a],u({version:1,bundles:d,updatedAt:Date.now()}),R.close(),f=o,p=D(a),m=0,g=null,y=null,C=!1,B(),L(),z(`Store created. Import a floor plan, then trace the shelves.`)}else if(n===`calibrate`){let e=Number(r.get(`metres`)??0),t=p.underlay;if(t&&E.length===2&&e>.2){let n=e/Math.hypot(E[1].x-E[0].x,E[1].z-E[0].z),r=E[0];t.x=r.x+(t.x-r.x)*n,t.z=r.z+(t.z-r.z)*n,t.width*=n,t.height*=n,E=[],P(),Y(),U(),z(`Underlay scaled ×${n.toFixed(2)}. Trace the walls on top.`)}R.close()}else if(n===`delete`){if(d=d.filter(e=>e.id!==p.id),u({version:1,bundles:d,updatedAt:Date.now()}),f===p.id)try{localStorage.getItem(`groceryrun:store:v1`)===p.id&&te(`meridian-market`)}catch{}R.close(),f=d[0]?.id??`meridian-market`,p=he(f),m=0,g=null,y=null,C=!1,B(),z(`Store deleted.`)}});function ct(e){R.innerHTML=`<form method="dialog" data-dialog="calibrate"><div class="st-dialog-inner">
    <h2>Calibrate the underlay</h2>
    <p>You measured ${e.toFixed(2)} m between the two points on the plan. Type the real-world distance. This scales only the imported image; traced shelves keep their coordinates.</p>
    <div class="st-fields"><label class="st-field wide"><span>Real distance (m)</span><input name="metres" type="number" min="0.5" step="0.1" value="${Math.max(1,Math.round(e))}" autofocus /></label></div>
    <div class="st-dialog-actions"><button class="st-btn ghost" value="cancel" formmethod="dialog">Cancel</button><button class="st-btn primary" type="submit">Apply scale</button></div>
  </div></form>`,R.showModal()}function lt(e,t){switch(e){case`home`:window.location.href=`./`;return;case`level`:m=Number(t.dataset.level),g=null,V(),Y(),U();return;case`tool`:h=t.dataset.tool,E=[],H(),Y();return;case`snap-toggle`:_=_>0?0:.25,H();return;case`zoom-in`:case`zoom-out`:case`zoom-fit`:if(e===`zoom-fit`)C=!1,J();else{let t=e===`zoom-in`?1/1.2:1.2,n=w.x+w.w/2,r=w.z+w.h/2;w={x:n-(n-w.x)*t,z:r-(r-w.z)*t,w:w.w*t,h:w.h*t}}Y();return;case`validate`:L(),z(v.some(e=>e.severity===`error`)?`Validation found blockers. See the list on the right.`:`Store validates. Route preview is ready.`);return;case`duplicate`:dt();return;case`new-store`:ot();return;case`load`:at(t.dataset.id??``);return;case`delete-store`:st(`delete`);return;case`underlay-import`:O()||document.getElementById(`st-underlay-file`).click();return;case`underlay-clear`:p.underlay=null,g=null,P(),V(),Y(),U();return;case`calibrate`:if(O())return;h=`calibrate`,E=[],H(),Y(),z(`Click two points on a known dimension.`);return;case`duplicate-fixture`:{let e=M();if(!e)return;let t=D(e);t.id=`${e.id}-copy-${Date.now().toString(36)}`,t.label&&=`${t.label} copy`,t.x0+=.6,t.x1+=.6,t.z0+=.6,t.z1+=.6,k().fixtures.push(t),g={kind:`fixture`,id:t.id},F(),B();return}case`delete-fixture`:case`delete-stop`:case`delete-zone`:case`delete-portal`:et();return;case`focus-selection`:{let e=_e(g);e!==null&&e!==m&&(m=e,V());let t=ut();if(t){let e=k().outline,n=Math.max(2,(e.x1-e.x0)*.12);w={x:t.x-n,z:t.z-n,w:n*2,h:n*2},C=!0}Y();return}case`export-bundle`:pt();return;case`import-bundle`:document.getElementById(`st-import-file`).click();return;case`publish`:ft();return;case`preview`:_t();return;case`preview-clear`:y=null,Y(),U();return;case`profile`:x=t.dataset.profile,U();return;default:return}}function ut(){if(g?.kind===`stop`||g?.kind===`checkout`){let e=j();return e?{x:e.x,z:e.z}:null}if(g?.kind===`fixture`){let e=M();return e?{x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2}:null}if(g?.kind===`zone`){let e=ge();return e?{x:(e.x0+e.x1)/2,z:(e.z0+e.z1)/2}:null}if(g?.kind===`portal`){let e=N();if(!e)return null;let t=g?.kind===`portal`&&g.side===`upper`?e.upper:e.lower;return{x:t.x,z:t.z}}return null}function dt(){let e=D(p),t=`${p.id}-copy`,n=2;for(;d.some(e=>e.id===t);)t=`${p.id}-copy-${n++}`;e.id=t,e.name=`${p.name} (studio)`,e.source=`studio`,e.version=`0.1.0`,e.notes=`Duplicated from the Meridian demo. Trace the real floor over the top.`,e.itemStops={},d=[...d,e],u({version:1,bundles:d,updatedAt:Date.now()}),f=t,p=D(e),m=0,g=null,y=null,C=!1,B(),L(),z(`Editable copy created.`)}function ft(){O()?(te(`meridian-market`),z(`Meridian Market is live in the planner.`)):(L(),v.some(e=>e.severity===`error`)?(z(`Fix the blockers before publishing. The validation list shows where.`),U()):(ve(),te(p.id),z(`${p.name} published. The planner now boots into this store.`,4200)))}function pt(){let e=new Blob([JSON.stringify(p,null,2)],{type:`application/json`}),t=URL.createObjectURL(e),n=document.createElement(`a`);n.href=t,n.download=`${ie(p.name)||p.id}.groceryrun.json`,n.click(),URL.revokeObjectURL(t),z(`Bundle exported.`)}function mt(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result??``)),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}async function ht(e){if(e.size>7e6){z(`That image is over 7 MB. Use a smaller export so the bundle still fits in local storage.`);return}let t=await mt(e),n=300,r=200;if(!e.type.includes(`svg`)){let e=new Image;e.src=t;try{await e.decode(),n=e.naturalWidth,r=e.naturalHeight}catch{z(`That image could not be read.`);return}}let i=p.levels[0].outline,a=(i.x1-i.x0)*.92,o=r/n*a;o>(i.z1-i.z0)*.92&&(o=(i.z1-i.z0)*.92,a=n/r*o),p.underlay={name:e.name,src:t,x:(i.x0+i.x1)/2-a/2,z:(i.z0+i.z1)/2-o/2,width:a,height:o,opacity:.55},g={kind:`underlay`,id:`underlay`},P(),V(),Y(),U(),z(`Plan imported. Use Calibrate on a known dimension, then trace the walls.`)}async function gt(e){try{let t=await e.text(),r=JSON.parse(t);if(!r||typeof r!=`object`||!Array.isArray(r.levels)||!Array.isArray(r.stops)){z(`That file is not a GroceryRun store bundle.`);return}let i=n({...r,id:r.id||ie(r.name||`imported-store`)}).filter(e=>e.severity===`error`),a=r.id||ie(r.name||`imported-store`),o=2;for(;d.some(e=>e.id===a);)a=`${ie(r.name||`imported-store`)}-${o++}`;let s={...r,id:a,source:r.source??`studio`};d=[...d,s],u({version:1,bundles:d,updatedAt:Date.now()}),f=a,p=D(s),m=0,g=null,y=null,C=!1,B(),L(),z(i.length?`Imported with ${i.length} blockers. Open Validation.`:`Bundle imported and validated.`)}catch(e){z(`Could not import: ${e.message}`)}}function _t(){L();let e=v.filter(e=>e.severity===`error`);if(e.length)z(`${e.length} blockers still stop a route. Check the validation list.`,4200),U();else{b=document.getElementById(`st-list`)?.value??b;try{t(p);let e=ee(b);if(!e.items.length){z(`The preview list is empty.`);return}let n=o(e.items,x);y={plan:n,lines:e.items.length,at:Date.now()},n.levels.includes(m)||(m=n.levels[0],V(),H()),Y(),U(),z(`${n.stops.length} stops · ${Math.round(n.distance)} m · ${Math.max(1,Math.round(n.duration/60))} min · ${e.items.length} lines`)}catch(e){z(`The solver could not route this store: ${e.message}`,5e3)}}}document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-act]`);if(t){e.preventDefault(),lt(t.dataset.act??``,t);return}let n=e.target.closest(`[data-issue]`);if(n){let e=v[Number(n.dataset.issue)];e&&bt(e)}}),document.addEventListener(`change`,e=>{let t=e.target;if(t.id===`st-store-select`){at(t.value);return}let n=t.dataset.assign;n?it(n,t.value):t.dataset.act===`snap-toggle`?(_=t.checked?.25:0,H()):t.dataset.underlayOpacity!==void 0&&p.underlay&&(p.underlay.opacity=Number(t.value),P(),Y())}),document.addEventListener(`input`,e=>{let t=e.target;t.id===`st-name`?(p.name=t.value,P()):t.id===`st-list`?b=t.value:t.dataset.underlayOpacity===void 0?t.dataset.field&&nt(t.dataset.field,t.type===`checkbox`?t.checked:t.value):p.underlay&&(p.underlay.opacity=Number(t.value),Y())}),document.addEventListener(`change`,e=>{let t=e.target;t.dataset.field&&nt(t.dataset.field,t.type===`checkbox`?t.checked:t.value)});var vt=document.getElementById(`st-underlay-file`);vt.addEventListener(`change`,()=>{let e=vt.files?.[0];e&&ht(e),vt.value=``});var yt=document.getElementById(`st-import-file`);yt.addEventListener(`change`,()=>{let e=yt.files?.[0];e&&gt(e),yt.value=``}),document.addEventListener(`keydown`,e=>{if(e.target?.closest?.(`input, textarea, select, [contenteditable="true"]`))return;let t=e.key.toLowerCase();t===`v`||t===`f`||t===`z`||t===`s`||t===`c`?(h=t===`v`?`select`:t===`f`?`fixture`:t===`z`?`zone`:t===`s`?`stop`:`calibrate`,E=[],H(),Y()):t===`escape`?(g=null,E=[],U(),Y()):(t===`delete`||t===`backspace`)&&g&&!O()&&(e.preventDefault(),et())});function bt(e){if(L(),e.level!==void 0&&e.level!==m&&(m=e.level,V(),H()),e.ref){if(p.portals.some(t=>t.id===e.ref)){let t=p.portals.find(t=>t.id===e.ref);g={kind:`portal`,id:t.id,side:t.fromLevel===m?`lower`:`upper`}}else if(p.zones.some(t=>t.id===e.ref))g={kind:`zone`,id:e.ref};else if(p.levels.some(t=>t.fixtures.some(t=>t.id===e.ref)))m=p.levels.find(t=>t.fixtures.some(t=>t.id===e.ref)).id,g={kind:`fixture`,id:e.ref};else if(p.stops.some(t=>t.id===e.ref))g={kind:`stop`,id:e.ref};else if(p.checkouts.some(t=>t.id===e.ref))g={kind:`checkout`,id:e.ref};else if(e.ref in p.categoryStops){let t=p.categoryStops[e.ref];g=xt(t)?{kind:`stop`,id:t}:null}}S=e.ref??null,e.point&&(w={x:e.point.x-6,z:e.point.z-6,w:12,h:12},C=!0),V(),Y(),U(),window.setTimeout(()=>{S=null,Y()},2400)}function xt(e){return p.stops.some(t=>t.id===e)||p.checkouts.some(t=>t.id===e)}function St(){let e=document.getElementById(`st-cursor`);e&&(e.textContent=`—`)}window.addEventListener(`resize`,()=>X());for(let e of p.levels)Number.isFinite(e.walk.inset)||(e.walk.inset=.1);B(),L(),J(),Y(),window.__STUDIO={state:()=>({bundle:p,levelId:m,tool:h,selection:g,preview:y,issues:v}),load:e=>at(e),select:(e,t,n)=>{g=e===`portal`?{kind:`portal`,id:t,side:n===`upper`?`upper`:`lower`}:{kind:e,id:t},U(),Y()},level:e=>{m=e,V(),Y()},tool:e=>{h=e,H(),Y()},preview:(e=`quickest`)=>{x=e,_t()},fit:()=>{C=!1,J(),Y()}},window.addEventListener(`focus`,()=>{document.querySelector(`#st-dialog[open]`)||L()});function $(e){return Number.isInteger(e)?String(e):e.toFixed(1)}function Ct(e){return l[e]??e.replace(/-/g,` `).replace(/\b\w/g,e=>e.toUpperCase())}
(function(){
  "use strict";
  const PHONES = window.PHONES || [];
  const $ = (s,c=document)=>c.querySelector(s);
  const $$ = (s,c=document)=>[...c.querySelectorAll(s)];
  const fmt = n => "SAR " + Number(n).toLocaleString("en-US");

  // Compare storage
  (function(){try{const c=JSON.parse(localStorage.getItem("compare")||"[]");if(!Array.isArray(c)||c.some(x=>typeof x!=="number"))localStorage.setItem("compare","[]");}catch(e){localStorage.setItem("compare","[]");}})();
  const getCompare = ()=> JSON.parse(localStorage.getItem("compare")||"[]");
  const setCompare = a => { localStorage.setItem("compare",JSON.stringify(a)); updateBadge(); };
  function updateBadge(){ const b=$("#compareBadge"); if(b) b.textContent=getCompare().length; }

  const getFavs = ()=> new Set(JSON.parse(localStorage.getItem("favs")||"[]"));
  const setFavs = s => localStorage.setItem("favs",JSON.stringify([...s]));

  // Search history
  function getHistory(){ return JSON.parse(localStorage.getItem("shist")||"[]"); }
  function addHistory(q){ if(!q.trim())return; let h=getHistory().filter(x=>x!==q); h.unshift(q); h=h.slice(0,5); localStorage.setItem("shist",JSON.stringify(h)); renderHistory(); }
  function renderHistory(){
    const el=$("#searchHistory"); if(!el) return;
    const h=getHistory();
    if(!h.length){ el.classList.remove("show"); return; }
    el.innerHTML = h.map(q=>`<div data-q="${escapeHtml(q)}">${escapeHtml(q)}</div>`).join("");
    el.classList.add("show");
    el.querySelectorAll("div").forEach(d=>d.onclick=()=>{ $("#searchInput").value=d.dataset.q; filter(); el.classList.remove("show"); });
  }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  // 3D tilt
  function tilt(card){
    card.addEventListener("mousemove",e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(800px) rotateY(${x*12}deg) rotateX(${-y*12}deg) translateZ(6px)`;
    });
    card.addEventListener("mouseleave",()=>{ card.style.transform=""; });
  }

  // Card HTML
  function cardHtml(p){
    const favs=getFavs();
    const cmp=getCompare();
    return `<div class="phone-card reveal" data-id="${p.id}">
      <div class="card-img-wrap">
        ${p.isTrending?'<span class="card-badge badge-trending">Trending</span>':''}
        ${p.isLatest&&!p.isTrending?'<span class="card-badge badge-latest">New</span>':''}
        <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy">
      </div>
      <button class="heart ${favs.has(p.id)?'active':''}" data-fav="${p.id}" aria-label="favorite">${favs.has(p.id)?'❤':'♡'}</button>
      <div class="card-brand">${escapeHtml(p.brand)}</div>
      <div class="card-name">${escapeHtml(p.name)}</div>
      <div class="rating">★ ${p.rating} <span style="color:var(--muted);font-size:11px">(${p.releaseDate})</span></div>
      <div class="card-price">${fmt(p.priceSAR)} ${p.oldPriceSAR?`<span class="old">${fmt(p.oldPriceSAR)}</span>`:''}</div>
      <div class="chips">
        <span class="chip">${p.ram[0]}GB RAM</span>
        <span class="chip">${p.storage[0]}GB</span>
        <span class="chip">${p.battery}</span>
      </div>
      <div class="stores">${p.stores.slice(0,3).map(s=>`<span class="store-badge">${escapeHtml(s.split(' ')[0])}</span>`).join("")}</div>
      <div style="margin-top:10px;display:flex;gap:6px">
        <a class="btn" style="padding:6px 12px;font-size:12px" href="./phone.html?id=${p.id}">View</a>
        <label style="display:flex;align-items:center;gap:4px;font-size:12px;cursor:pointer">
          <input type="checkbox" data-cmp="${p.id}" ${cmp.includes(p.id)?'checked':''}> Compare
        </label>
      </div>
    </div>`;
  }

  function renderGrid(el, phones){
    if(!el) return;
    const frag=document.createDocumentFragment();
    const wrap=document.createElement("div");
    wrap.innerHTML=phones.map(cardHtml).join("");
    // attach tilt
    const cards=wrap.querySelectorAll(".phone-card");
    cards.forEach(c=>{ tilt(c); });
    // move
    while(wrap.firstChild) frag.appendChild(wrap.firstChild);
    el.innerHTML="";
    el.appendChild(frag);
    // events
    el.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleFav(+b.dataset.fav); });
    el.querySelectorAll("[data-cmp]").forEach(cb=>{ cb.onchange=()=> toggleCompare(+cb.dataset.cmp, cb.checked); });
    el.querySelectorAll(".phone-card").forEach(c=>c.onclick=e=>{
      if(e.target.closest("button,a,input,label")) return;
      location.href="./phone.html?id="+c.dataset.id;
    });
    observeReveal();
  }

  function toggleFav(id){
    const s=getFavs();
    if(s.has(id)) s.delete(id); else s.add(id);
    setFavs(s);
    // re-render hearts
    $$("[data-fav]").forEach(b=>{ const active=getFavs().has(+b.dataset.fav); b.classList.toggle("active",active); b.textContent=active?'❤':'♡'; });
  }
  function toggleCompare(id, checked){
    let c=getCompare();
    if(checked){
      if(c.length>=3){ alert("Max 3 phones for compare"); return; }
      if(!c.includes(id)) c.push(id);
    } else {
      c=c.filter(x=>x!==id);
    }
    setCompare(c);
  }

  // Filtering
  let currentFilter = { brand:"All", maxPrice:7000, ram:"", storage:"", store:"", sort:"latest", search:"" };
  let visibleCount = 12;

  function filter(){
    let list = [...PHONES];
    if(currentFilter.search){
      const q=currentFilter.search.toLowerCase();
      list=list.filter(p=>p.name.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q));
    }
    if(currentFilter.brand!=="All") list=list.filter(p=>p.brand===currentFilter.brand);
    list=list.filter(p=>p.priceSAR<=currentFilter.maxPrice);
    if(currentFilter.ram) list=list.filter(p=>p.ram.includes(+currentFilter.ram));
    if(currentFilter.storage) list=list.filter(p=>p.storage.includes(+currentFilter.storage));
    if(currentFilter.store) list=list.filter(p=>p.stores.includes(currentFilter.store));
    switch(currentFilter.sort){
      case "price-asc": list.sort((a,b)=>a.priceSAR-b.priceSAR); break;
      case "price-desc": list.sort((a,b)=>b.priceSAR-a.priceSAR); break;
      case "popular": list.sort((a,b)=>b.rating-a.rating); break;
      default: list.sort((a,b)=> (b.isLatest?1:0)-(a.isLatest?1:0) || new Date(b.releaseDate)-new Date(a.releaseDate));
    }
    return list;
  }

  function renderAll(){
    const list=filter();
    // trending
    renderGrid($("#trendingGrid"), PHONES.filter(p=>p.isTrending).slice(0,8));
    // latest with load more
    renderGrid($("#latestGrid"), list.slice(0,visibleCount));
    // under 1500
    renderGrid($("#under1500Grid"), PHONES.filter(p=>p.priceSAR<=1500).sort((a,b)=>a.priceSAR-b.priceSAR).slice(0,4));
    // under 3000
    renderGrid($("#under3000Grid"), PHONES.filter(p=>p.priceSAR>1500&&p.priceSAR<=3000).sort((a,b)=>a.priceSAR-b.priceSAR).slice(0,4));
    // flagship
    renderGrid($("#flagshipGrid"), PHONES.filter(p=>p.priceSAR>=4000).sort((a,b)=>b.priceSAR-a.priceSAR).slice(0,4));
    updateLoadMore(list);
  }

  function updateLoadMore(list){
    const btn=$("#loadMore");
    if(!btn) return;
    btn.style.display = visibleCount>=list.length ? "none":"inline-block";
  }

  // Scroll reveal
  function observeReveal(){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("visible"); io.unobserve(e.target); } });
    },{threshold:.1});
    $$(".reveal").forEach(el=>{ if(!el.classList.contains("visible")) io.observe(el); });
  }

  // Particles
  function initParticles(){
    const c=$("#particles"); if(!c) return;
    const ctx=c.getContext("2d");
    let w,h,pts=[];
    function resize(){ w=c.width=innerWidth; h=c.height=innerHeight; }
    resize(); addEventListener("resize",resize);
    for(let i=0;i<60;i++) pts.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,r:Math.random()*1.5+.5});
    function draw(){
      ctx.clearRect(0,0,w,h);
      pts.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>w) p.vx*=-1;
        if(p.y<0||p.y>h) p.vy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle="rgba(212,175,55,.4)"; ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  // 3D hero parallax
  function initHero(){
    const phone=$("#phone3d");
    if(!phone) return;
    document.addEventListener("mousemove",e=>{
      const x=(e.clientX/innerWidth-.5)*20;
      const y=(e.clientY/innerHeight-.5)*20;
      phone.style.transform=`rotateY(${x}deg) rotateX(${-y}deg)`;
    });
  }

  // Debounce
  function debounce(fn,ms){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; }

  // Init
  document.addEventListener("DOMContentLoaded",()=>{
    initParticles();
    initHero();
    updateBadge();

    // Brand buttons
    const bb=$("#brandBtns");
    if(bb){
      bb.innerHTML=window.BRANDS.map(b=>`<button class="brand-btn ${b==='All'?'active':''}" data-brand="${b}">${b}</button>`).join("");
      bb.querySelectorAll("button").forEach(btn=>btn.onclick=()=>{
        bb.querySelectorAll("button").forEach(x=>x.classList.remove("active"));
        btn.classList.add("active");
        currentFilter.brand=btn.dataset.brand;
        visibleCount=12;
        renderAll();
      });
    }

    $("#priceRange")?.addEventListener("input",e=>{
      currentFilter.maxPrice=+e.target.value;
      $("#priceVal").textContent=e.target.value;
      renderAll();
    });
    $("#ramFilter")?.addEventListener("change",e=>{ currentFilter.ram=e.target.value; renderAll(); });
    $("#storageFilter")?.addEventListener("change",e=>{ currentFilter.storage=e.target.value; renderAll(); });
    $("#storeFilter")?.addEventListener("change",e=>{ currentFilter.store=e.target.value; renderAll(); });
    $("#sortSelect")?.addEventListener("change",e=>{ currentFilter.sort=e.target.value; renderAll(); });

    const searchInput=$("#searchInput");
    if(searchInput){
      searchInput.addEventListener("input", debounce(e=>{
        currentFilter.search=e.target.value;
        visibleCount=12;
        addHistory(e.target.value);
        renderAll();
      },300));
      searchInput.addEventListener("focus", renderHistory);
      document.addEventListener("click",e=>{ if(!e.target.closest(".searchbar")) $("#searchHistory")?.classList.remove("show"); });
    }

    $("#loadMore")?.addEventListener("click",()=>{ visibleCount+=12; renderAll(); });

    // Theme toggle
    $("#themeToggle")?.addEventListener("click",()=>{
      document.body.classList.toggle("light");
      $("#themeToggle").textContent=document.body.classList.contains("light")?"☀":"🌙";
      localStorage.setItem("theme",document.body.classList.contains("light")?"light":"dark");
    });
    if(localStorage.getItem("theme")==="light"){ document.body.classList.add("light"); $("#themeToggle").textContent="☀"; }

    // Lang toggle (UI only)
    $("#langToggle")?.addEventListener("click",()=>{ alert("Arabic coming soon / قريباً"); });

    renderAll();
  });
})();
(function(){
  "use strict";
  const PHONES = window.PHONES || [];
  const BRANDS = window.BRANDS || ["All"];
  const $ = (s,c=document)=>c.querySelector(s);
  const $$ = (s,c=document)=>Array.from(c.querySelectorAll(s));
  const fmt = n => "SAR " + Number(n).toLocaleString("en-US");

  function getCompare(){ try{const c=JSON.parse(localStorage.getItem("compare")||"[]"); if(!Array.isArray(c)) return []; return c.filter(x=>typeof x==="number");}catch(e){return [];} }
  function setCompare(a){ localStorage.setItem("compare",JSON.stringify(a)); updateBadge(); }
  function getFavs(){ try{return new Set(JSON.parse(localStorage.getItem("favs")||"[]"));}catch(e){return new Set();} }
  function setFavs(s){ localStorage.setItem("favs",JSON.stringify([...s])); }
  function getHistory(){ try{return JSON.parse(localStorage.getItem("shist")||"[]");}catch(e){return [];} }
  function addHistory(q){ if(!q||!q.trim())return; let h=getHistory().filter(x=>x!==q); h.unshift(q.trim()); h=h.slice(0,5); localStorage.setItem("shist",JSON.stringify(h)); renderHistory(); }
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  (function(){ try{const c=JSON.parse(localStorage.getItem("compare")||"[]"); if(!Array.isArray(c)||c.some(x=>typeof x!=="number")) localStorage.setItem("compare","[]");}catch(e){localStorage.setItem("compare","[]");} })();

  function updateBadge(){ const b=$("#compareBadge"); if(b) b.textContent=getCompare().length; }

  function attachTilt(card){
    card.addEventListener("mousemove",e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-0.5;
      const y=(e.clientY-r.top)/r.height-0.5;
      card.style.transform=`perspective(900px) rotateY(${x*14}deg) rotateX(${-y*14}deg) translateY(-12px) scale(1.03)`;
    });
    card.addEventListener("mouseleave",()=>{ card.style.transform=""; });
    card.classList.add("tilt-active");
  }

  function cardHtml(p){
    const favs=getFavs();
    const cmp=getCompare();
    const save = p.oldPriceSAR ? p.oldPriceSAR-p.priceSAR : 0;
    const storeName = p.stores && p.stores.length ? p.stores[0].split(" ")[0] : "Store";
    return `<div class="phone-card reveal tilt-card" data-id="${p.id}">
      <div class="card-img-wrap">
        ${p.isTrending?'<span class="card-badge badge-trending">HOT</span>':''}
        ${p.isLatest&&!p.isTrending?'<span class="card-badge badge-latest">NEW</span>':''}
        ${p.releaseDate&&p.releaseDate.startsWith("2026")?'<span class="card-badge badge-new2026" style="top:10px;right:48px">2026</span>':''}
        <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy">
      </div>
      <button class="heart ${favs.has(p.id)?'active':''}" data-fav="${p.id}" aria-label="favorite">${favs.has(p.id)?'❤':'♡'}</button>
      <div class="card-brand">${escapeHtml(p.brand)}</div>
      <div class="card-name">${escapeHtml(p.name)}</div>
      <div class="rating">★ ${p.rating} <span style="color:var(--muted);font-size:11px;font-weight:400">(${p.releaseDate})</span></div>
      <div class="card-price">${fmt(p.priceSAR)} ${p.oldPriceSAR?`<span class="old">${fmt(p.oldPriceSAR)}</span>`:''}${save>0?`<span class="save-pill">Save ${fmt(save).replace("SAR ","")}</span>`:''}</div>
      <div class="chips">
        <span class="chip">${p.ram[0]}GB RAM</span>
        <span class="chip">${p.storage[0]>=1024?'1TB':p.storage[0]+'GB'}</span>
        <span class="chip">${p.battery}</span>
      </div>
      <div class="stores">${p.stores.slice(0,3).map(s=>`<span class="store-badge">${escapeHtml(s.split(' ')[0])}</span>`).join("")}</div>
      <div class="best-store">✓ Best Price at: ${escapeHtml(storeName)}</div>
      <div class="card-actions">
        <a class="view-btn" href="./phone.html?id=${p.id}">View Details</a>
        <label class="cmp-label"><input type="checkbox" data-cmp="${p.id}" ${cmp.includes(p.id)?'checked':''}> Compare</label>
      </div>
    </div>`;
  }

  function renderGrid(el, phones){
    if(!el) return;
    el.innerHTML="";
    if(!phones.length){ el.innerHTML='<div class="empty-state" style="grid-column:1/-1"><h3>No phones found</h3><p>Try adjusting filters</p></div>'; return; }
    const frag=document.createDocumentFragment();
    const wrap=document.createElement("div");
    wrap.innerHTML=phones.map(cardHtml).join("");
    const cards=wrap.querySelectorAll(".phone-card");
    cards.forEach(c=>attachTilt(c));
    while(wrap.firstChild) frag.appendChild(wrap.firstChild);
    el.appendChild(frag);
    el.querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.stopPropagation(); toggleFav(+b.dataset.fav);});
    el.querySelectorAll("[data-cmp]").forEach(cb=>{ cb.onchange=()=> toggleCompare(+cb.dataset.cmp, cb.checked); });
    el.querySelectorAll(".phone-card").forEach(c=>c.onclick=e=>{
      if(e.target.closest("button,a,input,label,.heart")) return;
      location.href="./phone.html?id="+c.dataset.id;
    });
    observeReveal();
  }

  function toggleFav(id){
    const s=getFavs();
    if(s.has(id)) s.delete(id); else s.add(id);
    setFavs(s);
    $$("[data-fav]").forEach(b=>{
      const active=getFavs().has(+b.dataset.fav);
      b.classList.toggle("active",active);
      b.textContent=active?'❤':'♡';
    });
  }

  function toggleCompare(id, checked){
    let c=getCompare();
    if(checked){
      if(c.length>=3){ alert("Maximum 3 phones for compare"); const cb=document.querySelector(`[data-cmp="${id}"]`); if(cb) cb.checked=false; return; }
      if(!c.includes(id)) c.push(id);
    } else {
      c=c.filter(x=>x!==id);
    }
    setCompare(c);
  }

  let currentFilter = { brand:"All", maxPrice:7000, ram:"", storage:"", store:"", sort:"latest", search:"" };
  let visibleCount = 12;

  function filter(){
    let list = [...PHONES];
    if(currentFilter.search){
      const q=currentFilter.search.toLowerCase().trim();
      list=list.filter(p=>p.name.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)||p.processor.toLowerCase().includes(q));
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
    renderGrid($("#trendingGrid"), PHONES.filter(p=>p.isTrending).slice(0,10));
    renderGrid($("#latestGrid"), list.slice(0,visibleCount));
    renderGrid($("#under1500Grid"), PHONES.filter(p=>p.priceSAR<=1500).sort((a,b)=>a.priceSAR-b.priceSAR).slice(0,4));
    renderGrid($("#under3000Grid"), PHONES.filter(p=>p.priceSAR>1500&&p.priceSAR<=3000).sort((a,b)=>a.priceSAR-b.priceSAR).slice(0,4));
    renderGrid($("#flagshipGrid"), PHONES.filter(p=>p.priceSAR>=4000).sort((a,b)=>b.priceSAR-a.priceSAR).slice(0,4));
    renderGrid($("#featuredGrid"), PHONES.filter(p=>p.isLatest).slice(0,4));
    renderGrid($("#cameraGrid"), PHONES.filter(p=>/48MP|50MP|200MP/.test(p.camera)).slice(0,4));
    renderGrid($("#batteryGrid"), PHONES.filter(p=>parseInt(p.battery)>=5000).sort((a,b)=>parseInt(b.battery)-parseInt(a.battery)).slice(0,4));
    renderGrid($("#budgetGrid"), PHONES.filter(p=>p.priceSAR<=1000).sort((a,b)=>a.priceSAR-b.priceSAR).slice(0,4));
    renderGrid($("#premiumGrid"), PHONES.filter(p=>p.priceSAR>=4000).sort((a,b)=>b.priceSAR-a.priceSAR).slice(0,4));
    renderGrid($("#foldGrid"), PHONES.filter(p=>/fold|flip/i.test(p.name)).slice(0,4));
    renderGrid($("#gamingGrid"), PHONES.filter(p=>/Snapdragon 8|Dimensity 9/.test(p.processor)).slice(0,4));
    renderGrid($("#compactGrid"), PHONES.filter(p=>/6\.[123]/.test(p.display)).slice(0,4));
    renderGrid($("#fivegGrid"), PHONES.slice(0,4));
    updateLoadMore(list);
  }

  function updateLoadMore(list){
    const btn=$("#loadMore");
    if(!btn) return;
    btn.style.display = visibleCount>=list.length ? "none":"inline-block";
  }

  function observeReveal(){
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("visible"); io.unobserve(e.target); } });
    },{threshold:.08,rootMargin:"0px 0px -40px 0px"});
    $$(".reveal").forEach(el=>{ if(!el.classList.contains("visible")) io.observe(el); });
  }

  function initParticles(){
    const c=document.createElement("canvas");
    c.id="particles"; c.style.cssText="position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:1";
    document.body.appendChild(c);
    const ctx=c.getContext("2d");
    let w,h,pts=[];
    function resize(){ w=c.width=innerWidth; h=c.height=innerHeight; }
    resize(); addEventListener("resize",resize);
    for(let i=0;i<40;i++) pts.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:Math.random()*1.2+.4,o:Math.random()*.5+.2});
    function draw(){
      ctx.clearRect(0,0,w,h);
      pts.forEach(p=>{
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>w) p.vx*=-1;
        if(p.y<0||p.y>h) p.vy*=-1;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(212,175,55,${p.o})`; ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  }

  function debounce(fn,ms){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms); }; }

  function renderHistory(){
    const el=$("#searchHistory"); if(!el) return;
    const h=getHistory();
    if(!h.length){ el.classList.remove("show"); return; }
    el.innerHTML = h.map(q=>`<div data-q="${escapeHtml(q)}">🕐 ${escapeHtml(q)}</div>`).join("");
    el.classList.add("show");
    el.querySelectorAll("div").forEach(d=>d.onclick=()=>{ const inp=$("#searchInput"); inp.value=d.dataset.q; currentFilter.search=inp.value; visibleCount=12; renderAll(); el.classList.remove("show"); });
  }

  function initTheme(){
    const btn=$("#themeToggle");
    if(localStorage.getItem("theme")==="light"){ document.body.classList.add("light"); if(btn) btn.textContent="☀"; }
    btn?.addEventListener("click",()=>{
      document.body.classList.toggle("light");
      btn.textContent=document.body.classList.contains("light")?"☀":"🌙";
      localStorage.setItem("theme",document.body.classList.contains("light")?"light":"dark");
    });
  }

  document.addEventListener("DOMContentLoaded",()=>{
    initParticles();
    updateBadge();
    initTheme();

    const bb=$("#brandBtns");
    if(bb){
      bb.innerHTML=BRANDS.map(b=>`<button class="brand-btn ${b==='All'?'active':''}" data-brand="${b}">${b}</button>`).join("");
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
    $("#langToggle")?.addEventListener("click",()=>{ alert("Arabic coming soon / قريباً"); });

    document.addEventListener("click",e=>{
      const btn=e.target.closest(".ripple,.btn");
      if(!btn) return;
      const r=btn.getBoundingClientRect();
      const span=document.createElement("span");
      span.style.left=(e.clientX-r.left)+"px";
      span.style.top=(e.clientY-r.top)+"px";
      btn.appendChild(span);
      setTimeout(()=>span.remove(),600);
    });

    renderAll();
  });
})();

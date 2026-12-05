(function(){
  "use strict";
  const PHONES=window.PHONES||[];
  const fmt=n=>"SAR "+Number(n).toLocaleString("en-US");
  const ids=JSON.parse(localStorage.getItem("compare")||"[]");
  const phones=ids.map(i=>PHONES.find(p=>p.id===i)).filter(Boolean);
  const root=document.getElementById("compareRoot");
  const badge=document.getElementById("compareBadge");
  if(badge) badge.textContent=ids.length;
  if(!phones.length){ root.innerHTML='<div class="empty-state"><h3>No phones to compare</h3><p>Add phones from homepage using Compare checkbox.</p><a href="./index.html" class="btn btn-primary" style="margin-top:16px;display:inline-block">Go Home</a></div>'; return; }
  const bestRam=Math.max(...phones.map(p=>Math.max(...p.ram)));
  const bestBat=Math.max(...phones.map(p=>parseInt(p.battery)));
  const bestCam=phones.reduce((a,p)=> (parseInt(p.camera)>parseInt(a.camera)?p:a), phones[0]);
  const bestPrice=Math.min(...phones.map(p=>p.priceSAR));
  let html='<table class="compare-table"><thead><tr><th>Spec</th>'+phones.map(p=>`<th><img src="${p.image}" style="height:90px;margin:0 auto 8px"><br>${p.name}<br><span style="color:var(--gold)">${fmt(p.priceSAR)}</span></th>`).join("")+'</tr></thead><tbody>';
  const rows=[
    ["Brand",p=>p.brand],
    ["Price",p=>fmt(p.priceSAR),p=>p.priceSAR===bestPrice],
    ["RAM",p=>p.ram.join("/ ")+" GB",p=>Math.max(...p.ram)===bestRam],
    ["Storage",p=>p.storage.map(s=>s>=1024?'1TB':s+'GB').join("/ ")],
    ["Display",p=>p.display],
    ["Battery",p=>p.battery,p=>parseInt(p.battery)===bestBat],
    ["Camera",p=>p.camera,p=>p.id===bestCam.id],
    ["Processor",p=>p.processor],
    ["Rating",p=>p.rating+" ★"],
    ["Release",p=>p.releaseDate],
  ];
  rows.forEach(([label,fn,highlight])=>{
    html+=`<tr><td style="font-weight:700;color:var(--gold)">${label}</td>`+phones.map(p=>{
      const hl = highlight && highlight(p);
      return `<td class="${hl?'best':''}">${fn(p)}</td>`;
    }).join("")+`</tr>`;
  });
  html+='</tbody></table>';
  root.innerHTML=html;
  document.getElementById("clearBtn").onclick=()=>{ localStorage.setItem("compare","[]"); location.reload(); };
})();
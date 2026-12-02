/* Navigasi, status buka/tutup, tarif, instalasi PWA, dan service worker. */
window.AA=window.AA||{};
(function(){
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const views=['home','order','maps','tariff','profile'],hv=()=>{const h=location.hash.slice(1);return views.includes(h)?h:'home';};
  function show(v){
    $$('.view').forEach(e=>e.classList.toggle('active',e.dataset.view===v));
    $$('nav button').forEach(b=>{const on=b.dataset.go===v;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');});
    $(`.view[data-view="${v}"]`).scrollTop=0;if(v==='maps')AA.maps.onShow();
  }
  const go=v=>{if(hv()===v&&location.hash)show(v);else location.hash=v;};
  addEventListener('hashchange',()=>show(hv()));
  document.addEventListener('click',e=>{
    const g=e.target.closest('[data-go]');if(g)go(g.dataset.go);
    const l=e.target.closest('[data-setloc]');if(l){go('maps');AA.maps.setMode(l.dataset.setloc);}
  });

  function tick(){const s=AA.hours.status();$('#statusChip').classList.toggle('open',s.open);$('#statusText').textContent=s.open?'Layanan Sedang Buka':'Layanan Sedang Tutup';$('#statusSub').textContent=s.note;}
  tick();setInterval(tick,30000);document.addEventListener('visibilitychange',tick);

  AA.config.services.forEach(s=>{const b=document.createElement('button');b.className='svc';b.type='button';
    b.innerHTML=`<div class="ic"><svg class="i"><use href="#${s.icon}"/></svg></div><div><b>${s.name}</b><span>${s.desc}</span></div>`;
    b.onclick=()=>{AA.booking.setService(s.id);go('order');};$('#svcHome').append(b);});
  $$('[data-tariff]').forEach(AA.pricing.render);
  $$('[data-wa]').forEach(a=>a.href=AA.config.waLink('Halo AntarAja, saya ingin bertanya.'));

  $('#exRows').innerHTML=[2,2.01,5,5.01,8,8.01,10,10.01].map(k=>{const r=AA.pricing.fromKm(k);return`<tr><td>${AA.pricing.km(r.centi)}</td><td>${r.admin?'Hubungi admin':AA.pricing.rp(r.fee)}</td></tr>`;}).join('');
  $('#simKm').addEventListener('input',e=>{
    const v=e.target.value.trim().replace(',','.'),o=$('#simOut'),r=v===''?null:AA.pricing.fromKm(+v);
    o.textContent=v===''?'Masukkan jarak untuk melihat tarif.':!r?'Jarak tidak valid.':r.admin?'Lebih dari 10 km: hubungi admin untuk kesepakatan harga.':`${AA.pricing.km(r.centi)} → ${AA.pricing.rp(r.fee)} (${r.label})`;});

  let dip=null;const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)$('#installHint').hidden=true;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$$('[data-install]').forEach(b=>b.hidden=false);});
  addEventListener('appinstalled',()=>{dip=null;$$('[data-install]').forEach(b=>b.hidden=true);});
  $$('[data-install]').forEach(b=>b.onclick=async()=>{if(!dip)return;dip.prompt();await dip.userChoice;dip=null;b.hidden=true;});

  const net=()=>{$('#offBar').hidden=navigator.onLine;};addEventListener('online',net);addEventListener('offline',net);net();
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
  show(hv());
})();

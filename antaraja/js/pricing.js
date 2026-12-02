/* Tarif berdasarkan jarak rute jalan. Jarak dihitung dalam satuan 0,01 km (centi) dan SELALU dibulatkan ke atas. */
window.AA=window.AA||{};
AA.pricing=(()=>{
  const T=[{max:200,fee:8000,label:'0–2 km'},{max:500,fee:10000,label:'Lebih dari 2–5 km'},{max:800,fee:13000,label:'Lebih dari 5–8 km'},{max:1000,fee:15000,label:'Lebih dari 8–10 km'}];
  const rp=n=>'Rp'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  const km=c=>(c/100).toFixed(2).replace('.',',')+' km';
  function fromCenti(c){const t=T.find(x=>c<=x.max);return{centi:c,km:c/100,fee:t?t.fee:null,label:t?t.label:'Lebih dari 10 km',admin:!t};}
  const fromMeters=m=>isFinite(m)&&m>=0?fromCenti(Math.ceil(m/10)):null;
  const fromKm=k=>isFinite(k)&&k>=0?fromCenti(Math.round(k*100)):null;
  function render(el){el.innerHTML='<ul class="tiers">'+T.map(t=>`<li><span>${t.label}</span><b>${rp(t.fee)}</b></li>`).join('')+'<li class="adm"><span>Lebih dari 10 km</span><b>Hubungi admin</b></li></ul>';}
  return{tiers:T,rp,km,fromMeters,fromKm,fromCenti,render};
})();

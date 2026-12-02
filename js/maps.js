/* Peta (Leaflet + OpenStreetMap), pencarian alamat (Nominatim), GPS, dan rute jalan (OSRM). */
window.AA=window.AA||{};
(function(){
  if(typeof document==='undefined') return;
  const C=AA.config,$=i=>document.getElementById(i);
  const S=AA.maps_state={pickup:null,dest:null,route:null,status:'idle',error:''};
  AA.maps={state:S};
  let map,mode='pickup',markers={},line=null,routeSeq=0,rev={pickup:0,dest:0},last=0,tileWarned=false;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)),emit=()=>document.dispatchEvent(new CustomEvent('aa:maps'));
  const where=k=>k==='pickup'?'lokasi pengambilan (A)':'lokasi tujuan (B)';

  function say(text,type,busy){const m=$('mapMsg');m.className='msg '+(type||'');m.replaceChildren();if(busy){const s=document.createElement('i');s.className='spin';m.append(s);}const t=document.createElement('span');t.textContent=text;m.append(t);}
  function errText(e){
    if(!navigator.onLine) return 'Tidak ada koneksi internet. Sambungkan internet lalu coba lagi.';
    if(e&&e.name==='AbortError') return 'Server terlalu lama merespons. Coba lagi sebentar lagi.';
    if(e&&e.http===429) return 'Terlalu banyak permintaan ke server peta. Tunggu beberapa detik lalu coba lagi.';
    return 'Server peta atau rute sedang bermasalah. Coba lagi nanti.';
  }
  async function getJSON(url){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
    try{const r=await fetch(url,{signal:c.signal,headers:{Accept:'application/json'}});if(!r.ok)throw Object.assign(new Error('http'),{http:r.status});return await r.json();}
    finally{clearTimeout(t);}
  }
  async function geo(url){const w=Math.max(0,last+C.geo.gap-Date.now());last=Date.now()+w;if(w)await sleep(w);return getJSON(url);}
  const hint=()=>say(S.pickup&&S.dest?'Geser marker atau ketuk peta untuk mengubah lokasi.':'Ketuk peta, cari alamat, atau pakai GPS untuk menentukan '+where(mode)+'.');

  function icon(k){return L.divIcon({className:'',html:`<div class="mk ${k==='dest'?'b':''}"><b>${k==='dest'?'B':'A'}</b></div>`,iconSize:[34,34],iconAnchor:[17,38]});}
  function place(k){
    const p=S[k];
    if(!markers[k]){markers[k]=L.marker([p.lat,p.lng],{draggable:true,icon:icon(k)}).addTo(map);markers[k].on('dragend',e=>{const ll=e.target.getLatLng();setPoint(k,ll.lat,ll.lng);});}
    else markers[k].setLatLng([p.lat,p.lng]);
  }
  function setPoint(k,lat,lng,label){
    rev[k]++;S[k]={lat,lng,label:label||'Mencari alamat…'};place(k);
    if(!label) reverse(k,lat,lng,rev[k]);
    if(S.pickup&&S.dest) route(); else {routeSeq++;S.route=null;S.status='idle';S.error='';clearLine();hint();}
    emit();
  }
  function pick(k,lat,lng,label){setPoint(k,lat,lng,label);if(k==='pickup'&&!S.dest)setMode('dest');else if(S.status!=='loading')hint();}
  async function reverse(k,lat,lng,id){
    let label=`Titik di peta (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    try{const j=await geo(C.geo.reverse(lat,lng));if(j&&j.display_name)label=j.display_name;}catch(e){}
    if(id!==rev[k]||!S[k])return;S[k].label=label;emit();
  }
  function clearLine(){if(line){map.removeLayer(line);line=null;}}
  async function route(){
    const id=++routeSeq;S.route=null;S.status='loading';S.error='';clearLine();say('Menghitung rute jalan…','',true);emit();
    try{
      const j=await getJSON(C.router.url(S.pickup,S.dest));if(id!==routeSeq)return;
      const r=j&&j.code==='Ok'&&j.routes&&j.routes[0];
      if(!r){S.status='error';S.error='Rute jalan tidak ditemukan di antara dua titik ini. Coba geser marker ke jalan terdekat.';say(S.error,'err');}
      else{S.route=Object.assign(AA.pricing.fromMeters(r.distance),{minutes:Math.round(r.duration/60)});S.status='ok';
        line=L.polyline(r.geometry.coordinates.map(c=>[c[1],c[0]]),{color:'#0284c7',weight:5,opacity:.85}).addTo(map);map.fitBounds(line.getBounds(),{padding:[40,40]});
        say('Rute ditemukan.','ok');}
    }catch(e){if(id!==routeSeq)return;S.status='error';S.error=errText(e);say(S.error,'err');}
    emit();
  }
  function setMode(k){mode=k;document.querySelectorAll('#modeSeg [data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===k));if(S.status!=='loading')hint();}
  function renderBox(){
    const r=S.route,b=$('routeBox');b.hidden=!(S.status==='ok'&&r);if(b.hidden)return;
    $('rbKm').textContent=AA.pricing.km(r.centi);$('rbFee').textContent=r.admin?'Hubungi admin':AA.pricing.rp(r.fee);
    $('rbRange').textContent=r.admin?'Jarak lebih dari 10 km: tarif tidak otomatis, hubungi admin untuk kesepakatan harga.':`Termasuk rentang ${r.label}. Estimasi waktu sekitar ${r.minutes} menit.`;
  }
  function reset(){['pickup','dest'].forEach(k=>{S[k]=null;rev[k]++;if(markers[k]){map.removeLayer(markers[k]);delete markers[k];}});routeSeq++;S.route=null;S.status='idle';S.error='';clearLine();setMode('pickup');emit();}

  function locate(){
    if(!('geolocation' in navigator)) return say('GPS tidak tersedia di perangkat atau browser ini. Cari alamat atau ketuk peta.','err');
    say('Mencari lokasi GPS… (izinkan akses lokasi jika diminta)','',true);
    navigator.geolocation.getCurrentPosition(p=>{pick(mode,p.coords.latitude,p.coords.longitude);map.setView([p.coords.latitude,p.coords.longitude],16);},
      e=>say(e.code===1?'Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser, atau pilih lokasi dengan mengetuk peta.':e.code===3?'Pencarian lokasi GPS terlalu lama. Coba lagi di tempat terbuka.':'Lokasi GPS tidak tersedia saat ini. Ketuk peta untuk memilih lokasi.','err'),
      {enableHighAccuracy:true,timeout:15000,maximumAge:30000});
  }
  async function search(ev){
    ev.preventDefault();const q=$('searchInput').value.trim(),list=$('searchResults');list.hidden=true;
    if(q.length<3) return say('Ketik minimal 3 huruf nama jalan, desa, atau tempat.','err');
    say('Mencari alamat…','',true);
    try{
      const arr=await geo(C.geo.search(q));
      if(!Array.isArray(arr)||!arr.length) return say('Alamat tidak ditemukan. Coba nama jalan, desa, atau tempat yang lebih umum.','err');
      list.replaceChildren(...arr.map(x=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=x.display_name;
        b.onclick=()=>{list.hidden=true;pick(mode,+x.lat,+x.lon,x.display_name);map.setView([+x.lat,+x.lon],17);};li.append(b);return li;}));
      list.hidden=false;say(`Ditemukan ${arr.length} hasil. Pilih satu untuk ${where(mode)}.`,'ok');
    }catch(e){say(errText(e),'err');}
  }

  function init(){
    if(typeof L==='undefined'){$('mapFallback').hidden=false;say('Peta belum termuat (butuh internet).','err');return;}
    map=L.map('map').setView(C.map.center,C.map.zoom);
    L.tileLayer(C.tiles.url,{maxZoom:C.tiles.maxZoom,attribution:C.tiles.attribution}).addTo(map)
      .on('tileerror',()=>{if(!tileWarned){tileWarned=true;say(navigator.onLine?'Sebagian peta gagal dimuat. Server peta mungkin sedang bermasalah.':'Tidak ada koneksi internet, peta tidak bisa dimuat.','err');}});
    map.on('click',e=>pick(mode,e.latlng.lat,e.latlng.lng));
    $('searchForm').addEventListener('submit',search);$('gpsBtn').onclick=locate;$('resetBtn').onclick=reset;
    document.querySelectorAll('#modeSeg [data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
    document.addEventListener('aa:maps',renderBox);hint();
  }
  AA.maps.setMode=k=>map&&setMode(k);
  AA.maps.onShow=()=>setTimeout(()=>map&&map.invalidateSize(),280);
  init();
})();

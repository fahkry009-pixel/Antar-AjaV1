/* Formulir pemesanan + pesan WhatsApp. */
window.AA=window.AA||{};
AA.buildMessage=d=>['Halo AntarAja, saya ingin memesan layanan.','',
  `Nama: ${d.name}`,`Nomor WhatsApp: ${d.phone}`,`Jenis Layanan: ${d.service}`,
  `Lokasi Pengambilan: ${d.pickup}`,`Lokasi Tujuan: ${d.dest}`,`Detail Pesanan: ${d.detail}`,
  `Jarak: ${d.distance}`,`Tarif Pengantaran: ${d.fee}`,'','Mohon konfirmasi pesanan saya. Terima kasih.'].join('\n');
AA.normPhone=v=>{let d=String(v).replace(/\D/g,'');if(d.startsWith('62'))d='0'+d.slice(2);return d;};
AA.phoneOk=d=>/^08\d{7,11}$/.test(d);

if(typeof document!=='undefined')(function(){
  const $=i=>document.getElementById(i),st=()=>AA.maps.state;let svc=null;
  const svcName=()=>(AA.config.services.find(s=>s.id===svc)||{}).name;
  const gmap=p=>`${p.label}\n(Titik peta: https://www.google.com/maps?q=${p.lat.toFixed(6)},${p.lng.toFixed(6)})`;

  function renderPick(){
    const box=$('svcPick');box.replaceChildren();
    AA.config.services.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='pick'+(s.id===svc?' on':'');
      b.setAttribute('role','radio');b.setAttribute('aria-checked',String(s.id===svc));b.innerHTML=`<svg class="i"><use href="#${s.icon}"/></svg><span>${s.name}</span>`;
      b.onclick=()=>setService(s.id);box.append(b);});
  }
  function setService(id){svc=id;renderPick();render();}
  function check(){
    const s=st(),miss=[],name=$('fName').value.trim(),phone=AA.normPhone($('fPhone').value),detail=$('fDetail').value.trim();
    if(name.length<2)miss.push('nama');
    if(!AA.phoneOk(phone))miss.push('nomor WhatsApp yang valid (08…)');
    if(!svc)miss.push('jenis layanan');
    if(!s.pickup)miss.push('lokasi pengambilan');
    if(!s.dest)miss.push('lokasi tujuan');
    if(s.pickup&&s.dest&&s.status!=='ok')miss.push(s.status==='loading'?'tunggu rute selesai dihitung':'rute jalan belum berhasil dihitung');
    if(detail.length<3)miss.push('detail pesanan');
    return{miss,name,phone,detail};
  }
  function setLoc(id,p){const e=$(id);e.textContent=p?p.label:'Belum dipilih';e.classList.toggle('empty',!p);}
  function render(){
    const s=st(),r=s.route,{miss,name,phone,detail}=check();
    setLoc('fPick',s.pickup);setLoc('fDest',s.dest);
    $('sSvc').textContent=svcName()||'—';$('sPick').textContent=s.pickup?s.pickup.label:'—';$('sDest').textContent=s.dest?s.dest.label:'—';
    const km=r?AA.pricing.km(r.centi):'—',fee=r?(r.admin?'Hubungi admin (kesepakatan harga)':AA.pricing.rp(r.fee)):'—';
    $('sKm').textContent=km;$('sFee').textContent=fee;
    const n=$('routeNote');let t='',c='';
    if(s.status==='error'){t=s.error;c='err';}else if(s.status==='loading'){t='Menghitung rute jalan…';}
    else if(!s.pickup||!s.dest){t='Tentukan lokasi pengambilan dan tujuan di tab Maps agar jarak dan tarif terhitung.';}
    else if(r&&r.admin){t='Jarak lebih dari 10 km: tarif tidak otomatis. Kirim pesan ke admin untuk kesepakatan harga.';}
    n.hidden=!t;n.className='msg '+c;n.textContent=t;
    const a=$('waSend');$('waLabel').textContent=r&&r.admin?'Hubungi Admin via WhatsApp':'Pesan Melalui WhatsApp';
    if(miss.length){a.setAttribute('aria-disabled','true');a.removeAttribute('href');$('missing').textContent='Belum lengkap: '+miss.join(', ')+'.';}
    else{a.removeAttribute('aria-disabled');$('missing').textContent='';
      a.href=AA.config.waLink(AA.buildMessage({name,phone,service:svcName(),pickup:gmap(s.pickup),dest:gmap(s.dest),detail,distance:km,fee:r.admin?'Jarak lebih dari 10 km, mohon kesepakatan harga':AA.pricing.rp(r.fee)}));}
  }
  try{$('fName').value=localStorage.getItem('aa_name')||'';$('fPhone').value=localStorage.getItem('aa_phone')||'';}catch(e){}
  ['fName','fPhone','fDetail'].forEach(i=>$(i).addEventListener('input',()=>{try{localStorage.setItem('aa_name',$('fName').value);localStorage.setItem('aa_phone',$('fPhone').value);}catch(e){}render();}));
  $('waSend').addEventListener('click',e=>{if(e.currentTarget.getAttribute('aria-disabled')==='true'){e.preventDefault();const m=$('missing');m.classList.remove('shake');void m.offsetWidth;m.classList.add('shake');}});
  document.addEventListener('aa:maps',render);
  AA.booking={setService};renderPick();render();
})();

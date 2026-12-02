/* Dashboard admin AntarAja: login Firebase Auth + pengelolaan Firestore. Keamanan sebenarnya dijaga Firestore Security Rules, bukan tampilan ini. */
const $=i=>document.getElementById(i),A=window.AA,show=(i,on)=>{$(i).hidden=!on;};
function toast(m,ok=true){const t=$('toast');t.textContent=m;t.className=(ok?'ok':'err')+' show';clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',4500);}
function bootMsg(m){show('login',false);show('dash',false);show('boot',true);$('bootMsg').textContent=m;$('bootRetry').hidden=false;}
let F;
try{F=await import('./firebase-sdk.js');}catch(e){console.error(e);bootMsg('Tidak dapat memuat Firebase. Periksa koneksi internet lalu coba lagi.');throw e;}
const {auth,configured,openDb,doc,collection,onSnapshot,getDoc,setDoc,setPersistence,browserLocalPersistence,signInWithEmailAndPassword,signOut,onAuthStateChanged}=F;
const lerr=m=>{const e=$('lErr');e.textContent=m;e.hidden=!m;};
if(!configured){show('boot',false);show('login',true);lerr('Konfigurasi Firebase belum diisi. Isi file js/firebase-config.js terlebih dahulu.');$('lBtn').disabled=true;}
else main();

function main(){
  const db=openDb(false);let unsubs=[],D={};
  const authMsg=e=>({'auth/invalid-credential':'Email atau kata sandi salah.','auth/wrong-password':'Email atau kata sandi salah.','auth/user-not-found':'Email atau kata sandi salah.','auth/invalid-email':'Format email tidak valid.','auth/user-disabled':'Akun ini dinonaktifkan.','auth/too-many-requests':'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.','auth/network-request-failed':'Tidak ada koneksi internet.'}[e.code]||'Login gagal. Coba lagi.');
  const dirty=f=>f.dataset.dirty==='1',clean=f=>{delete f.dataset.dirty;};
  document.querySelectorAll('form[data-form]').forEach(f=>['input','change'].forEach(ev=>f.addEventListener(ev,()=>f.dataset.dirty='1')));
  const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};

  async function save(btn,ref,data){
    if(!navigator.onLine){toast('Tidak ada koneksi internet. Perubahan belum disimpan.',false);return false;}
    const t=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Menyimpan…';}
    try{await Promise.race([setDoc(ref,data,{merge:true}),new Promise((_,j)=>setTimeout(()=>j({code:'timeout'}),15000))]);toast('Perubahan berhasil disimpan.');return true;}
    catch(e){console.error(e);toast(e.code==='permission-denied'?'Ditolak: akun Anda tidak memiliki izin mengubah data ini.':e.code==='timeout'||e.code==='unavailable'?'Server tidak merespons. Periksa koneksi lalu coba lagi.':'Gagal menyimpan ('+(e.code||'error')+').',false);return false;}
    finally{if(btn){btn.disabled=false;btn.textContent=t;}}
  }
  const sbtn=e=>e.target.querySelector('button[type=submit]');

  /* ===== Login & pemeriksaan admin ===== */
  $('loginForm').onsubmit=async e=>{e.preventDefault();lerr('');$('lBtn').disabled=true;
    try{await setPersistence(auth,browserLocalPersistence);await signInWithEmailAndPassword(auth,$('lEmail').value.trim(),$('lPass').value);}
    catch(err){lerr(authMsg(err));}finally{$('lBtn').disabled=false;}};
  $('logout').onclick=()=>signOut(auth);
  function stop(){unsubs.forEach(u=>u());unsubs=[];}
  onAuthStateChanged(auth,async user=>{
    stop();show('boot',false);
    if(!user){show('dash',false);show('login',true);return;}
    show('login',false);show('dash',false);show('boot',true);$('bootMsg').textContent='Memeriksa akses admin…';$('bootRetry').hidden=true;
    let adm=null;
    try{const s=await getDoc(doc(db,'admins',user.uid));adm=s.exists()?s.data():null;}
    catch(err){
      if(err.code!=='permission-denied'){bootMsg('Tidak bisa memeriksa akses admin. Periksa koneksi internet lalu coba lagi.');return;}
    }
    if(!adm||adm.active!==true||!['owner','admin'].includes(adm.role)){
      await signOut(auth);show('boot',false);show('login',true);lerr('Akun ini tidak terdaftar sebagai admin aktif. Akses ditolak.');return;
    }
    start(user,adm);
  });

  /* ===== Data realtime ===== */
  function start(user,adm){
    show('boot',false);show('login',false);show('dash',true);$('who').textContent=`${user.email} · ${adm.role}`;
    const w=(k,ref,fn)=>unsubs.push(onSnapshot(ref,fn,e=>{console.error(k,e);toast(`Gagal memuat data ${k}`+(e.code==='permission-denied'?': akses ditolak.':'. Periksa koneksi.'),false);}));
    w('umum',doc(db,'settings','general'),s=>{D.general=s.exists()?s.data():{};fillGen();ov();});
    w('jam',doc(db,'settings','operatingHours'),s=>{D.hours=s.exists()?s.data():{};fillHrs();ov();});
    w('tarif',doc(db,'pricing','default'),s=>{D.pricing=s.exists()?s.data():{};fillPrc();ov();});
    w('layanan',collection(db,'services'),s=>{D.services={};s.forEach(x=>D.services[x.id]=x.data());cards();ov();});
    w('wilayah',collection(db,'serviceAreas'),s=>{D.areas={};s.forEach(x=>D.areas[x.id]=x.data());areas();});
  }
  document.getElementById('tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;
    document.querySelectorAll('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.dataset.p===b.dataset.t));};

  function ov(){
    const g=D.general||{};$('ovName').textContent=g.businessName||'—';
    if(D.hours)A.hours.set(D.hours);const s=A.hours.status();$('ovStatus').textContent=s.open?'Sedang buka':'Sedang tutup';$('ovNote').textContent=s.note;
    $('ovAcc').textContent=g.acceptingOrders===true?'Menerima pesanan':g.acceptingOrders===false?'Tidak menerima pesanan':'—';
    const sv=Object.values(D.services||{});$('ovSvc').textContent=`${sv.filter(x=>x.enabled===true).length} dari ${sv.length}`;
    if(D.pricing)A.pricing.set(D.pricing);A.pricing.render($('ovTariff'));
  }

  /* ===== Umum ===== */
  function fillGen(){if(dirty($('fGen')))return;const g=D.general||{};$('gName').value=g.businessName||'';$('gSlogan').value=g.slogan||'';$('gWa').value=g.whatsappNumber||'';$('gAcc').checked=g.acceptingOrders!==false;}
  $('fGen').onsubmit=async e=>{e.preventDefault();
    const name=$('gName').value.trim(),slogan=$('gSlogan').value.trim(),wa=A.config.normWa($('gWa').value);
    if(name.length<2||name.length>60)return toast('Nama bisnis harus 2–60 karakter.',false);
    if(slogan.length>120)return toast('Slogan maksimal 120 karakter.',false);
    if(!wa)return toast('Nomor WhatsApp tidak valid. Contoh: 083849228781 atau 6283849228781.',false);
    if(await save(sbtn(e),doc(db,'settings','general'),{businessName:name,slogan,whatsappNumber:wa,acceptingOrders:$('gAcc').checked})){clean($('fGen'));fillGen();}};

  /* ===== Jam operasional ===== */
  const rows={};
  A.hours.list().forEach(d=>{const r=mk('div','hrow'),sw=mk('label','sw'),on=mk('input'),o=mk('input'),c=mk('input');on.type='checkbox';o.type=c.type='time';
    sw.append(on,mk('span','',d.name));r.append(sw,o,mk('span','','–'),c);$('hrsRows').append(r);rows[d.key]={on,o,c,name:d.name};
    on.onchange=()=>{o.disabled=c.disabled=!on.checked;};});
  function fillHrs(){if(dirty($('fHrs')))return;for(const k in rows){const v=(D.hours||{})[k]||{},r=rows[k];r.on.checked=v.enabled!==false;r.o.value=v.open||'';r.c.value=v.close||'';r.o.disabled=r.c.disabled=!r.on.checked;}}
  $('fHrs').onsubmit=async e=>{e.preventDefault();const out={};
    for(const k in rows){const r=rows[k],old=(D.hours||{})[k]||{},d={enabled:r.on.checked,open:r.o.value||old.open||'00:00',close:r.c.value||old.close||'00:00'};
      const er=A.hours.validateDay({enabled:d.enabled,open:r.o.value,close:r.c.value});if(er)return toast(`${r.name}: ${er}.`,false);out[k]=d;}
    if(await save(sbtn(e),doc(db,'settings','operatingHours'),out)){clean($('fHrs'));fillHrs();}};

  /* ===== Tarif ===== */
  const P=['p0','p1','p2','p3'],PK=['rate0to2','rate2to5','rate5to8','rate8to10'];
  function fillPrc(){if(dirty($('fPrc')))return;const p=D.pricing||{};P.forEach((id,i)=>$(id).value=p[PK[i]]??'');$('pMax').value=p.maxDistance??'';}
  $('fPrc').onsubmit=async e=>{e.preventDefault();
    const v={r:P.map(id=>$(id).value.trim()===''?NaN:Number($(id).value)),max:$('pMax').value.trim()===''?NaN:Number($('pMax').value)},er=A.pricing.validate(v);
    if(er)return toast(er,false);
    const data={maxDistance:v.max};PK.forEach((k,i)=>data[k]=v.r[i]);
    if(await save(sbtn(e),doc(db,'pricing','default'),data)){clean($('fPrc'));fillPrc();}};

  /* ===== Layanan ===== */
  const refs={},ORD=['antarMakanan','titipanBelanja','antarBarang'];
  function cards(){
    const box=$('svcList'),ids=Object.keys(D.services).sort((a,b)=>(ORD.indexOf(a)+1||99)-(ORD.indexOf(b)+1||99)||a.localeCompare(b));
    if(!ids.length){box.replaceChildren(mk('p','mut','Dokumen layanan belum ditemukan di Firestore (koleksi services).'));return;}
    if(box.querySelector('.mut'))box.replaceChildren();
    ids.forEach(id=>{let r=refs[id];
      if(!r){const f=mk('form','card'),h=mk('h3','',id),n=mk('input'),d=mk('textarea'),sw=mk('label','sw'),en=mk('input'),b=mk('button','btn','Simpan');
        f.dataset.form='';f.noValidate=true;n.maxLength=40;d.maxLength=120;d.rows=2;en.type='checkbox';b.type='submit';
        const l1=mk('label','','Nama layanan'),l2=mk('label','','Deskripsi');l1.append(n);l2.append(d);sw.append(en,mk('span','','Layanan aktif'));f.append(h,l1,l2,sw,b);
        ['input','change'].forEach(ev=>f.addEventListener(ev,()=>f.dataset.dirty='1'));
        f.onsubmit=async e=>{e.preventDefault();const name=n.value.trim(),desc=d.value.trim();
          if(name.length<2||name.length>40)return toast('Nama layanan harus 2–40 karakter.',false);
          if(desc.length>120)return toast('Deskripsi maksimal 120 karakter.',false);
          if(await save(b,doc(db,'services',id),{name,description:desc,enabled:en.checked})){clean(f);fill(id);}};
        r=refs[id]={f,n,d,en};}
      box.append(r.f);fill(id);});
  }
  function fill(id){const r=refs[id],v=D.services[id]||{};if(dirty(r.f))return;r.n.value=v.name||'';r.d.value=v.description||'';r.en.checked=v.enabled===true;}

  /* ===== Wilayah ===== */
  function areas(){
    const box=$('areaList'),ord=['winongan','grati','rejoso','ranggeh'],ids=Object.keys(D.areas).sort((a,b)=>(ord.indexOf(a)+1||99)-(ord.indexOf(b)+1||99));
    box.replaceChildren();if(!ids.length)box.append(mk('p','mut','Dokumen wilayah belum ditemukan di Firestore (koleksi serviceAreas).'));
    ids.forEach(id=>{const v=D.areas[id],r=mk('label','arow'),cb=mk('input');cb.type='checkbox';cb.checked=v.enabled===true;r.append(mk('span','',v.name||id),cb);
      cb.onchange=async()=>{cb.disabled=true;const ok=await save(null,doc(db,'serviceAreas',id),{enabled:cb.checked});if(!ok)cb.checked=!cb.checked;cb.disabled=false;};box.append(r);});
  }
}

/* Jam operasional berdasarkan zona waktu Asia/Jakarta (WIB), bukan zona waktu perangkat. */
window.AA=window.AA||{};
AA.hours=(()=>{
  const S=[[7,21],[15,21],[15,21],[15,21],[15,21],[15,21],[7,21]]; // 0=Minggu ... 6=Sabtu: [buka,tutup]
  const N=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],W={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
  const f=h=>String(h).padStart(2,'0')+'.00';
  function wib(d){const p=new Intl.DateTimeFormat('en-US',{timeZone:AA.config.tz,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d),g=t=>p.find(x=>x.type===t).value;return{dow:W[g('weekday')],min:(+g('hour')%24)*60+ +g('minute')};}
  function status(d=new Date()){
    const {dow,min}=wib(d),[o,c]=S[dow],open=min>=o*60&&min<c*60;
    if(open) return{open,dow,note:`Buka hari ini sampai ${f(c)} WIB`};
    const n=(dow+1)%7;
    return{open,dow,note:min<o*60?`Buka lagi hari ini pukul ${f(o)} WIB`:`Buka lagi besok (${N[n]}) pukul ${f(S[n][0])} WIB`};
  }
  return{status,schedule:S};
})();

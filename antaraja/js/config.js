/* Pengaturan utama AntarAja. Ganti penyedia peta/pencarian/rute di sini saja. */
window.AA=window.AA||{};
AA.config={
  name:'AntarAja',waNumber:'6283849228781',waDisplay:'083849228781',tz:'Asia/Jakarta',
  services:[
    {id:'makanan',name:'Antar Makanan',desc:'Beli dan antar makanan favoritmu.',icon:'i-food'},
    {id:'belanja',name:'Titipan Belanja',desc:'Titip beli kebutuhan, kami yang belanjakan.',icon:'i-cart'},
    {id:'barang',name:'Antar Barang',desc:'Kirim barang dari satu titik ke titik lain.',icon:'i-box'}],
  map:{center:[-7.71,112.98],zoom:12},
  tiles:{url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'},
  geo:{gap:1100, // Nominatim: maksimal 1 permintaan/detik
    search:q=>'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=id&accept-language=id&viewbox=112.85,-7.55,113.15,-7.85&q='+encodeURIComponent(q),
    reverse:(la,ln)=>`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=id&lat=${la}&lon=${ln}`},
  router:{url:(a,b)=>`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`},
  waLink:t=>`https://wa.me/${AA.config.waNumber}?text=${encodeURIComponent(t)}`
};

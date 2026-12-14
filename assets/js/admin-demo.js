(() => {
  'use strict';
  const key = 'suterakoi-stock-demo-v1';
  const varieties = ['Kohaku','Showa','Sanke','Kujaku','Tancho','Ogon','Asagi','Shiro Utsuri'];
  const statuses = ['Tersedia','Karantina','Terjual'];
  const seed = () => varieties.map((variety,i) => ({id:'sample-'+i,code:'DEMO-'+String(i+1).padStart(3,'0'),variety,size:[34,36,37,28,30,32,40,33][i],pond:['Kolam A','Kolam B','Kolam C'][i%3],price:[1500000,2200000,1800000,950000,1700000,1250000,2800000,2100000][i],status:statuses[i%3],notes:'Data simulasi untuk presentasi.'}));
  const $ = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const currency = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
  function valid(x) { return x && ['id','code','pond','notes'].every(k=>typeof x[k]==='string') && varieties.includes(x.variety) && statuses.includes(x.status) && Number.isInteger(x.size) && x.size>0 && x.size<=150 && Number.isFinite(x.price) && x.price>=0 && x.price<=1e9; }
  let items = seed(), editing = null, pending = null;
  try { const saved=localStorage.getItem(key); if(saved!==null){const data=JSON.parse(saved);if(!Array.isArray(data)||!data.every(valid))throw Error();items=data;} } catch { $('message').textContent='Penyimpanan browser tidak tersedia atau data demo rusak. Data contoh dimuat untuk sesi ini.'; }
  function save(message) { try {localStorage.setItem(key,JSON.stringify(items));$('message').textContent=message;} catch {$('message').textContent=message+' Penyimpanan browser tidak tersedia, perubahan hanya berlaku pada sesi ini.';} render(); }
  function render(){
    $('stats').innerHTML=[['Total ikan',items.length,'ekor dalam demo'],...statuses.map(s=>[s,items.filter(x=>x.status===s).length,'ekor'])].map(([title,n,note])=>'<article class="stat"><span>'+title+'</span><strong>'+n+'</strong><small>'+note+'</small></article>').join('');
    const q=$('search').value.trim().toLowerCase(),status=$('filter').value;
    const shown=items.filter(x=>(!status||x.status===status)&&[x.code,x.variety,x.pond].some(t=>t.toLowerCase().includes(q)));
    $('count').textContent=shown.length+' dari '+items.length+' ikan contoh';$('empty').hidden=shown.length>0;
    $('rows').innerHTML=shown.map(x=>'<tr><td><strong>'+esc(x.variety)+'</strong><small>'+esc(x.code)+'</small></td><td>'+x.size+' cm</td><td>'+esc(x.pond)+'</td><td>'+currency(x.price)+'</td><td><span class="pill '+(x.status==='Karantina'?'quarantine':x.status==='Terjual'?'sold':'')+'">'+x.status+'</span></td><td><div class="row-actions"><button class="secondary" data-edit="'+esc(x.id)+'" aria-label="Edit '+esc(x.code)+'">Edit</button><button class="delete" data-delete="'+esc(x.id)+'" aria-label="Hapus '+esc(x.code)+'">Hapus</button></div></td></tr>').join('');
  }
  function open(item){editing=item?item.id:null;$('form').reset();$('form-error').textContent='';$('form-title').textContent=item?'Edit ikan':'Tambah ikan';if(item){for(const field of ['code','variety','size','pond','price','status','notes'])$('form').elements[field].value=item[field];}else{let n=items.length+1;while(items.some(x=>x.code==='DEMO-'+String(n).padStart(3,'0')))n++;$('form').elements.code.value='DEMO-'+String(n).padStart(3,'0');}$('editor').showModal();}
  function confirmAction(title,text,action){$('confirm-title').textContent=title;$('confirm-text').textContent=text;pending=action;$('confirm').showModal();}
  $('add').onclick=()=>open();$('close').onclick=$('cancel').onclick=()=>$('editor').close();
  $('search').oninput=$('filter').onchange=render;
  $('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const item={id:editing||crypto.randomUUID(),code:String(f.get('code')).trim().toUpperCase(),variety:f.get('variety'),size:Number(f.get('size')),pond:String(f.get('pond')).trim(),price:Number(f.get('price')),status:f.get('status'),notes:String(f.get('notes')).trim()};if(!valid(item)||!item.code||!item.pond){$('form-error').textContent='Lengkapi kode, kolam, dan angka yang valid.';return;}if(items.some(x=>x.id!==editing&&x.code.toUpperCase()===item.code)){$('form-error').textContent='Kode ikan sudah digunakan. Pilih kode lain.';return;}if(editing)items=items.map(x=>x.id===editing?item:x);else items.unshift(item);$('editor').close();save('Data ikan berhasil disimpan.');};
  $('rows').onclick=e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit)open(items.find(x=>x.id===edit.dataset.edit));if(del){const item=items.find(x=>x.id===del.dataset.delete);confirmAction('Hapus '+item.code+'?','Ikan ini akan dihapus dari data demo di browser ini.',()=>{items=items.filter(x=>x.id!==item.id);save('Ikan dihapus dari demo.');});}};
  $('reset').onclick=()=>confirmAction('Reset data demo?','Semua perubahan demo di browser ini akan diganti dengan delapan ikan contoh awal.',()=>{items=seed();$('search').value='';$('filter').value='';save('Data contoh berhasil dipulihkan.');});
  $('confirm-cancel').onclick=()=>$('confirm').close();$('confirm-yes').onclick=()=>{const action=pending;pending=null;$('confirm').close();if(action)action();};$('confirm').addEventListener('close',()=>{pending=null;});render();
})();

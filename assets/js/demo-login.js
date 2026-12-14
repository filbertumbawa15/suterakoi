// Public demo credentials are intentional. This is a presentation flow, not server authentication.
(() => {
  'use strict';
  const key='suterakoi-demo-session-v1';
  const $=id=>document.getElementById(id);
  let active=false;
  try { active=sessionStorage.getItem(key)==='active'; } catch {}
  function display(){
    $('login-screen').hidden=active;
    $('inventory-screen').hidden=!active;
    document.title=active?'Inventory · DUMMY DATA — Sutera Koi':'Login Demo — Sutera Koi';
    if(!active)document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  }
  $('fill-demo').onclick=()=>{$('username').value='demo';$('password').value='SuteraDemo123';$('login-error').textContent='';};
  $('show-password').onclick=()=>{const show=$('password').type==='password';$('password').type=show?'text':'password';$('show-password').textContent=show?'Sembunyikan':'Lihat';$('show-password').setAttribute('aria-pressed',String(show));$('show-password').setAttribute('aria-label',show?'Sembunyikan password':'Tampilkan password');};
  $('login-form').onsubmit=e=>{e.preventDefault();if($('username').value.trim()!=='demo'||$('password').value!=='SuteraDemo123'){$('login-error').textContent='Akun demo belum sesuai. Gunakan username demo dan password SuteraDemo123.';return;}active=true;try{sessionStorage.setItem(key,'active');}catch{document.getElementById('message').textContent='Sesi demo hanya berlaku sampai halaman dimuat ulang karena penyimpanan browser tidak tersedia.';}$('login-form').reset();$('password').type='password';$('show-password').textContent='Lihat';$('show-password').setAttribute('aria-pressed','false');$('show-password').setAttribute('aria-label','Tampilkan password');$('login-error').textContent='';display();window.scrollTo(0,0);$('add').focus();};
  $('logout').onclick=()=>{active=false;try{sessionStorage.removeItem(key);}catch{}display();window.scrollTo(0,0);$('username').focus();};
  window.addEventListener('pageshow',()=>{try{active=sessionStorage.getItem(key)==='active';}catch{}display();});display();
})();

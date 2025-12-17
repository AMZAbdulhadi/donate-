(function(){
  'use strict';

  function qs(s){ return document.querySelector(s); }

  function saveUser(name){
    try{
      localStorage.setItem('donate_user', JSON.stringify({ name }));
      return true;
    }catch(e){ console.warn('save failed', e); return false; }
  }

  function init(){
    const form = qs('#login-form');
    const input = qs('#name');
    const feedback = qs('#login-feedback');

    // If already logged in, show the start screen instead of redirecting
    try{
      const raw = localStorage.getItem('donate_user');
      if(raw){ const u = JSON.parse(raw); if(u && u.name){ // show start
          const start = document.getElementById('start-screen');
          const formWrap = document.getElementById('login-form');
          const startUser = document.getElementById('start-user');
          if(startUser) startUser.textContent = u.name;
          if(formWrap) formWrap.style.display = 'none';
          if(start) start.style.display = 'block';
          return;
        } }
    }catch(e){}

    if(!form) return;

    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      feedback.textContent = '';
      const name = input.value && input.value.trim();
      if(!name){ feedback.textContent = 'الرجاء إدخال اسم صالح.'; return; }
      const ok = saveUser(name);
      if(!ok){ feedback.textContent = 'تعذّر حفظ اسمك محليًا.'; return; }
      // show start screen (do not redirect immediately)
      const start = document.getElementById('start-screen');
      const formWrap = document.getElementById('login-form');
      const startUser = document.getElementById('start-user');
      if(startUser) startUser.textContent = name;
      if(formWrap) formWrap.style.display = 'none';
      if(start) start.style.display = 'block';
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

(function(){
  'use strict';

  function qs(sel){ return document.querySelector(sel); }

  function getQueryParam(name){
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  async function loadData(){
    try{
      const res = await fetch('data/achievements.json');
      if(!res.ok) throw new Error('failed to load data');
      return await res.json();
    }catch(e){ console.warn(e); return []; }
  }

  // load user-added achievements from localStorage and merge
  function loadLocalAdded(){
    try{
      const raw = localStorage.getItem('achievements_added');
      return raw ? JSON.parse(raw) : [];
    }catch(e){ return []; }
  }

  function formatCurrency(n){
    try{ return new Intl.NumberFormat('ar-EG', { style:'currency', currency:'EGP', maximumFractionDigits:0 }).format(n); }
    catch(e){ return n + ' '; }
  }

  async function init(){
    const id = getQueryParam('id');
    const data = await loadData();
    const added = loadLocalAdded();
    const merged = data.concat(added);
    const item = merged.find(x => x.id === id) || merged[0];
    const isCustom = added.some(a => a.id === (item && item.id));

    qs('#ach-title').textContent = item.title;
    qs('#ach-status').textContent = item.status + ' • ' + item.date;
    qs('#ach-details').textContent = item.details || item.short;
    qs('#ach-progress').style.width = (item.progress || 0) + '%';
    qs('#ach-raised').textContent = formatCurrency(item.raised || 0);
    qs('#ach-target').textContent = formatCurrency(item.target || 0);

    // donation handling
    const form = qs('#donate-form');
    const message = qs('#donation-message');

    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      const name = form.elements['name'] && form.elements['name'].value ? form.elements['name'].value.trim() : 'متبرع'
      const amount = parseFloat(form.elements['amount'].value);
      if(!amount || amount <= 0){
        message.style.display = 'block';
        message.textContent = 'رجاءً أدخل مبلغ صالح للتبرع.';
        return;
      }

      // save donation locally (demo) and update UI
      try{
        const raw = localStorage.getItem('donations');
        const arr = raw ? JSON.parse(raw) : [];
        arr.push({ id: item.id, name, amount, date: new Date().toISOString() });
        localStorage.setItem('donations', JSON.stringify(arr));
      }catch(e){ console.warn(e); }

      // optimistic update of raised/percentage
      item.raised = (item.raised || 0) + amount;
      const newPct = Math.min(100, Math.round((item.raised / (item.target || (item.raised))) * 100));
      qs('#ach-progress').style.width = newPct + '%';
      qs('#ach-raised').textContent = formatCurrency(item.raised);

      // if the item came from localStorage, update it there as well
      if(isCustom){
        try{
          const rawAdded = localStorage.getItem('achievements_added');
          const arr = rawAdded ? JSON.parse(rawAdded) : [];
          const idx = arr.findIndex(x => x.id === item.id);
          if(idx >= 0){ arr[idx].raised = item.raised; arr[idx].progress = newPct; localStorage.setItem('achievements_added', JSON.stringify(arr)); }
        }catch(e){ console.warn('failed updating local campaign', e); }
      }

      message.style.display = 'block';
      message.textContent = 'تم استلام تبرعك، شكراً لك!';
      form.reset();
    });
  }

  // init after DOM
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

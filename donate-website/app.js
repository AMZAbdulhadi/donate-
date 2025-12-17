// تهيئة النصوص المتغيرة والوظائف التفاعلية للصفحة
(function(){
  'use strict';

  // كلمات متغيرة تعرض في العنصر ذو المعرف animated-word
  const WORDS = [
    'شكراً لك',
    'تبرع الآن',
    'معاً نُغيّر',
    'أمل للمحتاجين'
  ];

  // تهيئة العنصر المتحرك
  function initAnimatedWord(selector){
    const el = document.querySelector(selector);
    if(!el) return;

    let wordIndex = 0;
    let letterIndex = 0;
    let typing = true; // true = typing, false = deleting
    const TYPING_SPEED = 80; // ms per char
    const DELETING_SPEED = 40;
    const PAUSE_AFTER = 1200;

    function tick(){
      const current = WORDS[wordIndex];
      if(typing){
        letterIndex++;
        el.textContent = current.slice(0, letterIndex);
        if(letterIndex >= current.length){
          typing = false;
          setTimeout(tick, PAUSE_AFTER);
          return;
        }
        setTimeout(tick, TYPING_SPEED);
      } else {
        letterIndex--;
        el.textContent = current.slice(0, letterIndex);
        if(letterIndex <= 0){
          typing = true;
          wordIndex = (wordIndex + 1) % WORDS.length;
          setTimeout(tick, 220);
          return;
        }
        setTimeout(tick, DELETING_SPEED);
      }
    }

    tick();
  }

  // إدارة حالة المستخدم البسيطة (localStorage)
  function initUserArea(){
    const guestArea = document.getElementById('guest-area');
    const userArea = document.getElementById('user-area');
    const userNameEl = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const registerLink = document.querySelector('#guest-area a[href="register.html"]');

    function showGuest(){
      guestArea.classList.remove('hidden');
      userArea.classList.add('hidden');
    }

    function showUser(name){
      guestArea.classList.add('hidden');
      userArea.classList.remove('hidden');
      userNameEl.textContent = name || 'مستخدم';
    }

    function load(){
      try{
        const raw = localStorage.getItem('donate_user');
        if(!raw){ showGuest(); return; }
        const u = JSON.parse(raw);
        if(u && u.name){ showUser(u.name); }
        else showGuest();
      }catch(e){ console.warn('failed reading localStorage', e); showGuest(); }
    }

    function saveUser(name){
      try{ localStorage.setItem('donate_user', JSON.stringify({ name })); }
      catch(e){ console.warn('failed saving user', e); }
    }

    if(registerLink){
      registerLink.addEventListener('click', function(ev){
        ev.preventDefault();
        const name = prompt('ادخل اسمك للمتابعة (هذا مثال تجريبي):');
        if(name && name.trim()){
          saveUser(name.trim());
          load();
        }
      });
    }

    if(logoutBtn){
      logoutBtn.addEventListener('click', function(){
        try{ localStorage.removeItem('donate_user'); }
        catch(e){ console.warn(e); }
        load();
      });
    }

    load();
  }

  // تحسينات صغيرة عند التحميل
  function ready(fn){
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  // تهيئة كل شيء
  ready(function(){
    initAnimatedWord('#animated-word');
    initUserArea();
  });

})();

// -------------------------
// Custom cursor + hover detection
// -------------------------
(function(){
  if(('ontouchstart' in window) || window.matchMedia('(hover: none)').matches){
    // on touch devices skip custom cursor
    return;
  }

  const CURSOR_CLASS = 'cursor';
  const HOVER_CLASS = 'cursor--hover';

  const cursor = document.createElement('div');
  cursor.className = CURSOR_CLASS;
  document.body.appendChild(cursor);

  let mouseX = 0, mouseY = 0;
  let posX = 0, posY = 0;
  const speed = 0.18; // smoothing

  function onMove(e){
    mouseX = e.clientX;
    mouseY = e.clientY;
  }

  window.addEventListener('mousemove', onMove, { passive: true });

  function raf(){
    posX += (mouseX - posX) * speed;
    posY += (mouseY - posY) * speed;
    cursor.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-50%, -50%)`;
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // elements considered interactive — include our interactive-hover class
  const SELECTOR = 'a, button, .btn, .animated-word, .interactive-hover, [data-cursor]';

  // Use pointermove + elementFromPoint to reliably detect the interactive element
  // under the cursor. This avoids issues with mouseover/mouseout bubbling and
  // ensures elements with .interactive-hover respond even if they don't match
  // the previous selector set.
  let hoveredEl = null;
  function updateHoverStateAt(x, y){
    const el = document.elementFromPoint(x, y);
    const interactive = el && el.closest ? el.closest(SELECTOR) : null;

    if(interactive !== hoveredEl){
      if(hoveredEl){
        hoveredEl.classList && hoveredEl.classList.remove('is-hover');
      }
      if(interactive){
        interactive.classList && interactive.classList.add('is-hover');
        cursor.classList.add(HOVER_CLASS);
      } else {
        cursor.classList.remove(HOVER_CLASS);
      }
      hoveredEl = interactive;
    }
  }

  // pointermove covers mouse & pen; skip on touch devices earlier.
  window.addEventListener('pointermove', (ev)=>{
    updateHoverStateAt(ev.clientX, ev.clientY);
  }, { passive: true });

  // keyboard focus support: apply the same visual treatment when an element
  // receives focus via keyboard navigation.
  document.addEventListener('focusin', (e)=>{
    const t = e.target && e.target.matches ? (e.target.matches(SELECTOR) ? e.target : e.target.closest(SELECTOR)) : null;
    if(t){
      if(hoveredEl && hoveredEl !== t){ hoveredEl.classList && hoveredEl.classList.remove('is-hover'); }
      hoveredEl = t;
      hoveredEl.classList && hoveredEl.classList.add('is-hover');
      cursor.classList.add(HOVER_CLASS);
    }
  });
  document.addEventListener('focusout', (e)=>{
    const t = e.target && e.target.matches ? (e.target.matches(SELECTOR) ? e.target : e.target.closest(SELECTOR)) : null;
    if(t && hoveredEl === t){
      t.classList && t.classList.remove('is-hover');
      hoveredEl = null;
      cursor.classList.remove(HOVER_CLASS);
    }
  });

  // Navigate to detail page when clicking/tapping an achievement card
  document.addEventListener('click', function(ev){
    const card = ev.target.closest && ev.target.closest('.achievement-card');
    if(card && card.dataset && card.dataset.id){
      // Navigate to achievement detail page with an id query param
      window.location.href = `achievement.html?id=${encodeURIComponent(card.dataset.id)}`;
    }
  });

})();


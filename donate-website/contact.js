(function(){
  'use strict';

  function qs(sel){ return document.querySelector(sel); }

  function validateEmail(email){
    return /\S+@\S+\.\S+/.test(email);
  }

  function init(){
    const form = qs('#contact-form');
    const feedback = qs('#contact-feedback');

    if(!form) return;

    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      feedback.textContent = '';

      const name = form.elements['name'].value.trim();
      const email = form.elements['email'].value.trim();
      const subject = form.elements['subject'].value.trim();
      const message = form.elements['message'].value.trim();

      if(!email || !validateEmail(email)){
        feedback.textContent = 'الرجاء إدخال بريد إلكتروني صالح.';
        return;
      }
      if(!subject){ feedback.textContent = 'الرجاء إدخال عنوان للرسالة.'; return; }
      if(!message){ feedback.textContent = 'الرجاء كتابة رسالة.'; return; }

      // store locally (demo)
      try{
        const raw = localStorage.getItem('contacts');
        const arr = raw ? JSON.parse(raw) : [];
        arr.push({ name: name || 'مجهول', email, subject, message, date: new Date().toISOString() });
        localStorage.setItem('contacts', JSON.stringify(arr));
      }catch(e){ console.warn('failed save contact', e); }

      feedback.textContent = 'تم إرسال رسالتك. سنرد عليك قريبًا. شكراً لك!';
      feedback.classList.add('contact-success');
      form.reset();

      // optional: hide message after a short time
      setTimeout(()=>{
        feedback.classList.remove('contact-success');
      }, 6000);
    });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

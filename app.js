// Multilingual static site behavior + contact form handling + small UX
const locales = {};
async function loadLocale(code){
  if(locales[code]) return locales[code];
  const res = await fetch(`locales/${code}.json`);
  const data = await res.json();
  locales[code] = data;
  return data;
}

function applyLocale(data){
  // set direction
  if(data.dir && data.dir === 'rtl'){
    document.documentElement.setAttribute('dir','rtl');
  } else {
    document.documentElement.setAttribute('dir','ltr');
  }
  // translate elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    const parts = key.split('.');
    let v = data;
    for(const p of parts){
      v = v?.[p];
      if(v === undefined) break;
    }
    if(typeof v === 'string'){
      if(el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea') {
        el.placeholder = v;
      } else {
        el.textContent = v;
      }
    }
  });
  // set brand if present
  const brand = data.brand || {};
  if(brand.name){
    document.querySelectorAll('.brand-text').forEach(b=>b.textContent = brand.name);
  }
}

document.addEventListener('DOMContentLoaded', async ()=>{
  const year = document.getElementById('year');
  year.textContent = new Date().getFullYear();

  const langSelect = document.getElementById('langSelect');
  // load default from browser or saved
  const saved = localStorage.getItem('drakos_lang') || (navigator.language || 'tr').slice(0,2);
  langSelect.value = saved.startsWith('en')?'en': (saved.startsWith('es')?'es': (saved.startsWith('ar')?'ar':'tr'));
  const data = await loadLocale(langSelect.value);
  applyLocale(data);

  langSelect.addEventListener('change', async (e)=>{
    const code = e.target.value;
    localStorage.setItem('drakos_lang', code);
    const d = await loadLocale(code);
    applyLocale(d);
  });

  // contact form: client-side "send" simulation
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    if(!name || !email || !message){ note.textContent = 'Lütfen tüm alanları doldurun.'; return; }
    // provide mailto fallback and local save
    const mailto = `mailto:example@drakos.local?subject=${encodeURIComponent('Yeni müşteri: '+name)}&body=${encodeURIComponent(message+'\n\nE-posta: '+email)}`;
    note.textContent = 'Form gönderildi — e-posta istemciniz açılacak. Ayrıca veriler tarayıcıda saklandı (demo).';
    localStorage.setItem('drakos_contact_'+Date.now(), JSON.stringify({name,email,message}));
    setTimeout(()=>{ window.location.href = mailto; }, 800);
  });

  // small parallax for dragon card
  const scene = document.getElementById('dragonScene');
  const card = scene.querySelector('.dragon-card');
  scene.addEventListener('mousemove', (ev)=>{
    const rect = scene.getBoundingClientRect();
    const x = (ev.clientX - rect.left) / rect.width - 0.5;
    const y = (ev.clientY - rect.top) / rect.height - 0.5;
    const rx = y * -12;
    const ry = x * 18;
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
  });
  scene.addEventListener('mouseleave', ()=>{ card.style.transform = ''; });

});

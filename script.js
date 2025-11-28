document.addEventListener('DOMContentLoaded', ()=>{
  // 1) Assign IDs to sections for anchor navigation (simple mapping)
  const header = document.querySelector('header'); if(header) header.id = 'home';
  const sections = Array.from(document.querySelectorAll('main section, body > section'));
  // If there are headings in order, map them: Gallery, About Us, Contact
  ['gallery','about','contact'].forEach((id,i)=>{ if(sections[i]) sections[i].id = id; });

  // Update nav links to point to sections (graceful if already set)
  const navLinks = document.querySelectorAll('nav a');
  if(navLinks && navLinks.length){
    if(navLinks[0]) navLinks[0].setAttribute('href','#home');
    if(navLinks[1]) navLinks[1].setAttribute('href','#gallery');
    if(navLinks[2]) navLinks[2].setAttribute('href','#about');
    if(navLinks[3]) navLinks[3].setAttribute('href','#contact');
  }

  // 2) Add lazy loading to images if not present
  document.querySelectorAll('img').forEach(img=>{ if(!img.getAttribute('loading')) img.setAttribute('loading','lazy'); });

  // 3) Create a mobile nav toggle button if none exists
  const nav = document.querySelector('nav');
  if(nav){
    const toggle = document.createElement('button');
    toggle.className = 'mobile-toggle';
    toggle.setAttribute('aria-expanded','false');
    toggle.setAttribute('aria-label','Open navigation');
    toggle.innerHTML = '☰';
    // Insert at beginning of nav
    nav.insertBefore(toggle, nav.firstChild);

    toggle.addEventListener('click', ()=>{
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
  }

  // 4) Smooth scrolling for internal links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(href && href.startsWith('#')){
        const target = document.querySelector(href);
        if(target){ e.preventDefault(); target.scrollIntoView({behavior:'smooth', block:'start'}); }
      }
    });
  });

  // 5) Gallery lightbox logic
  const galleryItems = document.querySelectorAll('.gallery-item');
  if(galleryItems.length){
    // create modal container
    const modal = document.createElement('div'); modal.className = 'rmodal hidden'; modal.setAttribute('role','dialog'); modal.setAttribute('aria-hidden','true');
    modal.innerHTML = `
      <div class="content">
        <div class="meta"><button class="close">Close</button></div>
        <img alt="enlarged image" src=""/>
        <div style="display:flex;justify-content:center;margin-top:6px;gap:8px"><button class="prev">◀</button><button class="next">▶</button></div>
      </div>`;
    document.body.appendChild(modal);

    const modalImg = modal.querySelector('img');
    const closeBtn = modal.querySelector('.close');
    const prevBtn = modal.querySelector('.prev');
    const nextBtn = modal.querySelector('.next');

    let items = Array.from(galleryItems).map(item=>({img:item.querySelector('img')?.src||'', caption:item.querySelector('p')?.textContent||''}));
    let index = 0;

    function openModal(i){ index = i; modalImg.src = items[index].img; modal.classList.remove('hidden'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; }
    function closeModal(){ modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow='auto'; }
    function showIndex(i){ index = (i+items.length)%items.length; modalImg.src = items[index].img; }

    galleryItems.forEach((g,i)=> g.addEventListener('click', ()=> openModal(i)));
    closeBtn.addEventListener('click', closeModal);
    nextBtn.addEventListener('click', ()=> showIndex(index+1));
    prevBtn.addEventListener('click', ()=> showIndex(index-1));
    modal.addEventListener('click', (ev)=>{ if(ev.target === modal) closeModal(); });

    // keyboard nav when modal open
    document.addEventListener('keydown', (e)=>{
      if(!modal.classList.contains('hidden')){
        if(e.key === 'Escape') closeModal();
        if(e.key === 'ArrowRight') showIndex(index+1);
        if(e.key === 'ArrowLeft') showIndex(index-1);
      }
    });
  }

  // 6) Contact form handling — simple client-side validation + demo submit
  const form = document.querySelector('form');
  if(form){
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');

      // basic validation
      if(!name.value.trim() || !email.value.trim() || !message.value.trim()){
        return showFormMessage(form,'Please complete all required fields.','error');
      }

      // Demo: show success, reset form — swap with real API when ready
      showFormMessage(form,'Thanks — your message has been received. We will contact you shortly.','ok');
      form.reset();
    });
  }

  function showFormMessage(form, text, kind='ok'){
    let el = form.querySelector('.form-success');
    if(!el){ el = document.createElement('div'); el.className = 'form-success'; form.appendChild(el); }
    el.textContent = text;
    if(kind==='error') el.style.background='#ffecec', el.style.color='#611313';
  }

});


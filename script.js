const grid=document.getElementById('inventoryGrid');
const count=document.getElementById('count');
const searchInput=document.getElementById('searchInput');
const categorySelect=document.getElementById('categorySelect');
const typeSelect=document.getElementById('typeSelect');
const conditionSelect=document.getElementById('conditionSelect');
const noResults=document.getElementById('noResults');
const modal=document.getElementById('itemModal');
const menuToggle=document.getElementById('menuToggle');
const mainNav=document.getElementById('mainNav');
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});

function uniqueValues(key){return [...new Set(INVENTORY.map(x=>x[key]).filter(Boolean))].sort();}
function fillSelect(el,values){values.forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;el.appendChild(o);});}
fillSelect(categorySelect,uniqueValues('category'));
fillSelect(typeSelect,uniqueValues('type'));

function regularFromSale(sale){return sale/0.75;}
function priceHTML(item){
  if(typeof item.price!=='number' || !Number.isFinite(item.price) || item.price<=0){
    return `<div class="price-stack call-price"><div class="sale-label">PRICING</div><div class="sale-price">CONTACT US</div></div>`;
  }
  const regular=regularFromSale(item.price);
  return `<div class="price-stack"><div class="price-topline"><span class="regular-price">${money.format(regular)}</span><span class="discount-badge">25% OFF</span></div><div class="sale-label">SALE PRICE</div><div class="sale-price">${money.format(item.price)}</div></div>`;
}
function fallbackImage(img){img.onerror=null;img.src='assets/big-star-hero.jpg';}
function cardHTML(item){
  const rep=item.representativeImage===true||item.image?.startsWith('http')?'REPRESENTATIVE PHOTO':'';
  return `<article class="item-card">
    <div class="image-wrap" role="button" tabindex="0" data-open-item="${item.id}" aria-label="View details for ${item.title.replaceAll('"','&quot;')}" style="cursor:pointer"><img loading="lazy" decoding="async" src="${item.image||'assets/big-star-hero.jpg'}" alt="${item.title.replaceAll('"','&quot;')}" onerror="fallbackImage(this)">${rep?`<span class="image-label">${rep}</span>`:''}${(item.images||[]).length>1?`<span class="photo-count">📷 ${(item.images||[]).length} PHOTOS</span>`:''}</div>
    <div class="item-body">
      <div class="item-category">${item.category}</div>
      <h3 role="button" tabindex="0" data-open-item="${item.id}" aria-label="View details for ${item.title.replaceAll('"','&quot;')}" style="cursor:pointer">${item.title}</h3>
      ${priceHTML(item)}
      <div class="card-actions"><button class="btn-outline" onclick="openItem('${item.id}')">VIEW DETAILS</button><a class="btn-gold" href="mailto:bigstarmachinery@gmail.com?body=${encodeURIComponent('Hi Big Star Machinery, I am interested in '+item.title+'.')}">EMAIL US</a></div>
    </div>
  </article>`;
}
grid.addEventListener('click',event=>{
  const target=event.target.closest('[data-open-item]');
  if(target)openItem(target.dataset.openItem);
});
grid.addEventListener('keydown',event=>{
  if(event.key!=='Enter'&&event.key!==' ')return;
  const target=event.target.closest('[data-open-item]');
  if(!target)return;
  event.preventDefault();
  openItem(target.dataset.openItem);
});
function matches(item){
  const q=searchInput.value.trim().toLowerCase();
  const hay=[item.title,item.category,item.type,item.serial,...(item.details||[])].filter(Boolean).join(' ').toLowerCase();
  const qOK=!q||hay.includes(q);
  const catOK=categorySelect.value==='All'||item.category===categorySelect.value;
  const typeOK=typeSelect.value==='All'||item.type===typeSelect.value;
  const condOK=conditionSelect.value==='All'||item.status===conditionSelect.value;
  return qOK&&catOK&&typeOK&&condOK;
}
let renderTimer;
function render(){
  const items=INVENTORY.filter(matches);
  const html=items.map(cardHTML).join('');
  requestAnimationFrame(()=>{
    grid.innerHTML=html;
    count.textContent=items.length;
    noResults.hidden=items.length>0;
  });
}
function debouncedRender(){
  clearTimeout(renderTimer);
  renderTimer=setTimeout(render,220);
}
searchInput.addEventListener('input',debouncedRender);
[categorySelect,typeSelect,conditionSelect].forEach(el=>el.addEventListener('change',render));
document.getElementById('filterButton').addEventListener('click',render);
menuToggle.addEventListener('click',()=>mainNav.classList.toggle('open'));
mainNav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>mainNav.classList.remove('open')));

function setModalImage(src,title,index){
  const main=document.getElementById('modalImage');
  main.src=src;
  main.alt=`${title} photo ${index+1}`;
  main.onerror=function(){fallbackImage(this)};
  document.querySelectorAll('.modal-thumb').forEach((b,i)=>b.classList.toggle('active',i===index));
}
function openItem(id){
  const item=INVENTORY.find(x=>String(x.id)===String(id));if(!item)return;
  const photos=(item.images&&item.images.length?item.images:[item.image]).filter(Boolean);
  setModalImage(photos[0]||'assets/big-star-hero.jpg',item.title,0);
  const thumbs=document.getElementById('modalThumbs');
  thumbs.innerHTML=photos.length>1?photos.map((src,i)=>`<button class="modal-thumb ${i===0?'active':''}" type="button" data-photo-index="${i}" aria-label="View photo ${i+1}"><img loading="lazy" decoding="async" src="${src}" alt="" onerror="fallbackImage(this)"></button>`).join(''):'';
  thumbs.querySelectorAll('.modal-thumb').forEach(btn=>btn.addEventListener('click',()=>setModalImage(photos[Number(btn.dataset.photoIndex)],item.title,Number(btn.dataset.photoIndex))));
  document.getElementById('modalCategory').textContent=item.category;
  document.getElementById('modalTitle').textContent=item.title;
  document.getElementById('modalPrice').innerHTML=priceHTML(item);
  document.getElementById('modalDetails').innerHTML=(item.details||[]).map(x=>`<li>${x}</li>`).join('');
  document.getElementById('modalMeta').innerHTML=item.serial?`<strong>Serial:</strong> ${item.serial}`:'';
  document.getElementById('modalText').href='mailto:bigstarmachinery@gmail.com?body='+encodeURIComponent('Hi Big Star Machinery, I am interested in '+item.title+'. Please send me more information.');
  modal.hidden=false;document.body.style.overflow='hidden';
}
window.openItem=openItem;window.fallbackImage=fallbackImage;
function closeModal(){modal.hidden=true;document.body.style.overflow='';}
document.querySelectorAll('[data-close-modal]').forEach(el=>el.addEventListener('click',closeModal));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeModal();});
render();

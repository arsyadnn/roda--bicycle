const products=[
 {id:1,name:"Aero Trail 27.5",type:"mountain",label:"Mountain bike",desc:"Sepeda tangguh untuk rute harian dan jalur santai.",price:1850000,image:"bike-trail.jpg"},
 {id:2,name:"Mini City Basket",type:"compact",label:"Compact bike",desc:"Praktis dan ekspresif, lengkap dengan keranjang depan.",price:1250000,image:"bike-mini.jpg"},
 {id:3,name:"Urban Classic",type:"city",label:"City bike",desc:"Gaya klasik dengan rak depan untuk kebutuhan harian.",price:1650000,image:"bike-city.jpg"}
];
const CART_KEY="roda_bicycle_cart_v1";
const fmt=n=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
const readCart=()=>{try{return JSON.parse(localStorage.getItem(CART_KEY)||"{}")}catch(e){return {}}};
let cart=readCart();
function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));updateCartCount();renderCartPage();}
function updateCartCount(){
 const count=Object.values(cart).reduce((sum,q)=>sum+Number(q||0),0);
 const el=document.getElementById("navCartCount");if(el)el.textContent=count;
}
function showToast(message){
 const toast=document.getElementById("toast");if(!toast)return;
 toast.textContent=message;toast.classList.add("show");
 window.setTimeout(()=>toast.classList.remove("show"),1800);
}
function trackEvent(name,params={}){
 if(typeof window.gtag==="function")window.gtag("event",name,params);
}
function renderProducts(){
 const root=document.getElementById("products");if(!root)return;
 const search=document.getElementById("search");
 const query=(search?.value||"").toLowerCase();
 const active=document.querySelector(".filter.active");
 const selected=active?.dataset.filter||"all";
 const shown=products.filter(p=>(selected==="all"||p.type===selected)&&(p.name+" "+p.label+" "+p.desc).toLowerCase().includes(query));
 root.innerHTML=shown.length?shown.map(p=>`
 <article class="product">
  <span class="tag">${p.label}</span>
  <div class="product-photo"><img src="${p.image}" alt="${p.name}"></div>
  <div class="product-info"><div class="product-type">RODA collection</div><h3>${p.name}</h3>
  <div class="desc">${p.desc}</div><div class="price-row"><span class="price">${fmt(p.price)}</span>
  <button class="add" data-add="${p.id}" aria-label="Tambah ${p.name} ke keranjang">+</button></div></div>
 </article>`).join(""):`<div class="no-results">Produk tidak ditemukan. Coba kata kunci lain.</div>`;
}
function cartEntries(){return Object.entries(cart).filter(([id,q])=>products.some(p=>p.id===Number(id))&&Number(q)>0);}
function totalCart(){return cartEntries().reduce((sum,[id,q])=>sum+products.find(p=>p.id===Number(id)).price*Number(q),0);}
function renderCartPage(){
 const root=document.getElementById("cartPageItems");if(!root)return;
 const entries=cartEntries();
 root.innerHTML=entries.length?entries.map(([id,q])=>{
  const p=products.find(x=>x.id===Number(id));
  return `<div class="cart-page-row"><img src="${p.image}" alt="${p.name}"><div class="item-info"><strong>${p.name}</strong><small>${fmt(p.price)} · ${p.label}</small><div class="qty"><button data-minus="${p.id}" aria-label="Kurangi">−</button><span>${q}</span><button data-plus="${p.id}" aria-label="Tambah">+</button></div></div><button class="remove-item" data-remove="${p.id}">Hapus</button></div>`;
 }).join(""):`<div class="empty-cart">Tas belanjamu masih kosong.<br>Yuk, temukan sepeda favoritmu!<br><a class="text-link" href="produk.html">Lihat koleksi sepeda ↗</a></div>`;
 const qty=entries.reduce((sum,[id,q])=>sum+Number(q),0);
 const qtyEl=document.getElementById("cartPageQty"),totalEl=document.getElementById("cartPageTotal");
 if(qtyEl)qtyEl.textContent=qty;
 if(totalEl)totalEl.textContent=fmt(totalCart());
}
function checkout(){
 const entries=cartEntries();
 if(!entries.length){showToast("Tas belanja masih kosong.");return;}
 const lines=entries.map(([id,q])=>{const p=products.find(x=>x.id===Number(id));return `- ${p.name} x${q} = ${fmt(p.price*Number(q))}`;});
 const total=totalCart();
 trackEvent("whatsapp_order",{currency:"IDR",value:total,items:entries.map(([id,q])=>({item_id:id,item_name:products.find(p=>p.id===Number(id)).name,quantity:Number(q)}))});
 const message="Halo RODA, saya ingin memesan:\n"+lines.join("\n")+"\nTotal: "+fmt(total)+"\nMohon info ketersediaan dan pengirimannya.";
 // Ganti nomor berikut dengan nomor WhatsApp toko dalam format internasional, misalnya 6281234567890.
 const whatsappNumber="";
 const url=whatsappNumber
  ?"https://wa.me/"+whatsappNumber+"?text="+encodeURIComponent(message)
  :"https://wa.me/?text="+encodeURIComponent(message);
 window.open(url,"_blank","noopener");
}
document.addEventListener("DOMContentLoaded",()=>{
 updateCartCount();renderProducts();renderCartPage();
 const productRoot=document.getElementById("products");
 if(productRoot)productRoot.addEventListener("click",e=>{
  const button=e.target.closest("[data-add]");if(!button)return;
  const id=Number(button.dataset.add);cart[id]=(cart[id]||0)+1;saveCart();
  const p=products.find(x=>x.id===id);
  trackEvent("add_to_cart",{currency:"IDR",value:p.price,item_id:p.id,item_name:p.name,items:[{item_id:p.id,item_name:p.name,price:p.price,quantity:1}]});
  showToast("Produk ditambahkan ke tas belanja.");
 });
 document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));
  button.classList.add("active");renderProducts();
 }));
 const search=document.getElementById("search");if(search)search.addEventListener("input",renderProducts);
 const cartRoot=document.getElementById("cartPageItems");
 if(cartRoot)cartRoot.addEventListener("click",e=>{
  const plus=e.target.closest("[data-plus]"),minus=e.target.closest("[data-minus]"),remove=e.target.closest("[data-remove]");
  if(plus){const id=Number(plus.dataset.plus);cart[id]=(cart[id]||0)+1;}
  else if(minus){const id=Number(minus.dataset.minus);cart[id]=Math.max(0,(cart[id]||0)-1);if(!cart[id])delete cart[id];}
  else if(remove){delete cart[Number(remove.dataset.remove)];}
  else return;
  saveCart();
 });
 const checkoutButton=document.getElementById("checkoutPage");if(checkoutButton)checkoutButton.addEventListener("click",checkout);
 const contactForm=document.getElementById("contactForm");
 if(contactForm)contactForm.addEventListener("submit",e=>{
  e.preventDefault();const data=new FormData(contactForm);
  trackEvent("contact_form_submit",{form_name:"RODA contact"});
  const subject="Pesan dari website RODA";
  const body=`Nama: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`;
  window.location.href="mailto:halo@roda.example?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
 });
});

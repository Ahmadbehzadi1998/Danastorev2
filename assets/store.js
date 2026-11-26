const products=[
{id:1,name:"Good Day Pure Black",fa:"پیور بلک",desc:"قهوه فوری خالص · ۴۰ ساشه · ۱۰۰ گرم",image:"/assets/pure-black.webp"},
{id:2,name:"Good Day Original 3 in 1",fa:"اورجینال ۳ در ۱",desc:"قهوه فوری ۳ در ۱ · بستهٔ طلایی",image:"/assets/original-3in1.webp"},
{id:3,name:"Cappuccino Strong Italiano",fa:"کاپوچینو استرانگ ایتالیانو",desc:"کاپوچینو با طعم قوی",image:"/assets/cappuccino-strong-italiano.webp"},
{id:4,name:"Cappuccino No Added Sugar",fa:"کاپوچینو بدون شکر",desc:"بدون شکر افزوده · ۲۰ ساشه",image:"/assets/cappuccino-no-added-sugar.webp"},
{id:5,name:"Cappuccino Classic",fa:"کاپوچینو کلاسیک",desc:"کاپوچینو کلاسیک · ۲۰ ساشه",image:"/assets/cappuccino-classic.webp"},
{id:6,name:"Good Day Latte",fa:"لاته",desc:"لاته · ۱۰ ساشه · ۲۸۰ گرم",image:"/assets/latte.webp"}];
let cart=[];try{const saved=JSON.parse(localStorage.getItem("dana-cart-v2")||"[]");cart=Array.isArray(saved)?saved.filter(x=>x&&Number.isInteger(x.id)&&products.some(p=>p.id===x.id)&&Number.isInteger(x.qty)&&x.qty>0):[]}catch(e){cart=[]}
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
function render(){try{document.getElementById("productGrid").innerHTML=products.map(p=>`<article class="product"><span class="tag">GOOD DAY</span><div class="photo"><img src="${p.image}" alt="${p.name}" loading="lazy" decoding="async" data-image-fallback="true"><span class="placeholder" style="display:none">☕</span></div><h3>${p.fa}</h3><p>${p.name}</p><div class="prodFoot"><span class="price">قیمت روز · استعلام</span><button class="add" data-add="${p.id}">افزودن +</button></div></article>`).join("");}catch(e){}updateCount();}}
function updateCount(){let n=cart.reduce((a,b)=>a+b.qty,0);["count","floatCount"].forEach(id=>document.getElementById(id).textContent=fa(n));localStorage.setItem("dana-cart-v2",JSON.stringify(cart))}
function add(id){let x=cart.find(x=>x.id===id);x?x.qty++:cart.push({id,qty:1});updateCount();toast("محصول به سبد اضافه شد")}
async function copyOrderText(message){
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext){
      await navigator.clipboard.writeText(message);
      return true;
    }
  }catch(e){}
  try{window.prompt("متن سفارش را کپی کنید:",message)}catch(e){}
  return false;
}
async function sendProductMessage(id,channel){
  const p=products.find(item=>item.id===id);
  if(!p)return;
  const msg="سلام، وقت بخیر.\\nبرای محصول «"+p.fa+"» از برند Good Day پیام می‌دهم.\\nلطفاً موجودی، قیمت روز و شرایط سفارش این محصول را اعلام کنید.\\n\\nDANA STORE";
  if(channel==="whatsapp"){
    window.location.href="https://wa.me/989106008116?text="+encodeURIComponent(msg);
    return;
  }
  const copied=await copyOrderText(msg);
  toast(copied?"متن سفارش کپی شد؛ آن را در دایرکت جای‌گذاری کنید":"متن سفارش برای کپی نمایش داده شد");
  window.location.href="https://www.instagram.com/danastore.abadan/";
}
function toast(t){let e=document.getElementById("toast");e.textContent=t;e.style.display="block";setTimeout(()=>e.style.display="none",2200)}
function openCart(){document.getElementById("cartModal").classList.add("show");renderCart()}function closeCart(){document.getElementById("cartModal").classList.remove("show")}
function renderCart(){let el=document.getElementById("cartItems");el.innerHTML=(cart.length?cart.map(x=>{let p=products.find(p=>p.id===x.id);return `<div class="cartrow"><span>${p.fa}</span><span><button data-cart-change="${x.id}" data-delta="-1">−</button> ${fa(x.qty)} <button data-cart-change="${x.id}" data-delta="1">+</button></span></div>`}).join(""):"سبد خرید خالی است.")}
function change(id,d){let x=cart.find(x=>x.id===id);if(x){x.qty+=d;if(x.qty<=0)cart=cart.filter(y=>y.id!==id)}updateCount();renderCart()}
async function sendOrder(channel){
  if(!cart.length){toast("سبد خرید خالی است");return}
  const name=document.getElementById("customer").value||"مشتری";
  const note=document.getElementById("note").value;
  const lines=cart.map(x=>{
    const p=products.find(p=>p.id===x.id);
    return "• "+p.fa+" ("+p.name+") × "+x.qty;
  }).join("\\n");
  const msg="سلام، سفارش جدید از DANA STORE\\nنام: "+name+"\\n"+lines+"\\nتوضیحات: "+note+"\\nلطفاً موجودی و قیمت روز را اعلام کنید.";
  if(channel==="instagram"){
    const copied=await copyOrderText(msg);
    toast(copied?"متن سفارش کپی شد؛ آن را در دایرکت جای‌گذاری کنید":"متن سفارش برای کپی نمایش داده شد");
    window.location.href="https://www.instagram.com/danastore.abadan/";
    return;
  }
  window.location.href="https://wa.me/989106008116?text="+encodeURIComponent(msg);
}
updateCount();
window.addEventListener("keydown",e=>{if(e.key==="Escape")closeCart()});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}))}
document.addEventListener("click",event=>{
  const element=event.target instanceof Element?event.target.closest("[data-action],[data-add],[data-cart-change],[data-order-channel]"):null;
  if(!element)return;
  if(element.dataset.action==="backdrop-close"){if(event.target===element)closeCart();return}
  if(element.dataset.action==="open-cart"){openCart();return}
  if(element.dataset.action==="close-cart"){closeCart();return}
  if(element.dataset.add){add(Number(element.dataset.add));return}
  if(element.dataset.cartChange){change(Number(element.dataset.cartChange),Number(element.dataset.delta||0));return}
  if(element.dataset.orderChannel)sendOrder(element.dataset.orderChannel);
});
document.addEventListener("error",event=>{
  const image=event.target;
  if(image instanceof HTMLImageElement&&image.dataset.imageFallback==="true"){
    image.style.display="none";
    if(image.nextElementSibling)image.nextElementSibling.style.display="block";
  }
},true);

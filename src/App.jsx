import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpLeft, Instagram, Menu, MessageCircle, Package, Search, ShoppingBag, Sparkles, X, LogOut, Plus, Trash2, Pencil, LayoutDashboard, ShoppingCart } from 'lucide-react';
import { hasSupabaseConfig, supabase } from './lib/supabase';
const AdminDashboard = lazy(() => import('./AdminDashboard.jsx'));

const WA = '96178785644';
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');
const STORE_PATH = `${BASE_PATH}/`;
const ADMIN_REDIRECT_URL = 'https://hasandeeb2326-maker.github.io/dropofart/?admin=1';
const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number(n||0));

export default function App(){
  const [products,setProducts]=useState([]);
  const [categories,setCategories]=useState([]);
  const [orders,setOrders]=useState([]);
  const [category,setCategory]=useState('الكل');
  const [query,setQuery]=useState('');
  const [cart,setCart]=useState([]);
  const [cartOpen,setCartOpen]=useState(false);
  const [checkoutOpen,setCheckoutOpen]=useState(false);
  const [placingOrder,setPlacingOrder]=useState(false);
  const [customer,setCustomer]=useState({name:'',phone:'',city:'',address:'',notes:''});
  const [whatsapp,setWhatsapp]=useState(WA);
  const [menuOpen,setMenuOpen]=useState(false);
  const [admin,setAdmin]=useState(location.hash==='#/admin'||location.pathname.startsWith(`${BASE_PATH}/admin')||new URLSearchParams(location.search).get('admin')==='1');
  const [session,setSession]=useState(null);
  const [isOwner,setIsOwner]=useState(false);
  const [email,setEmail]=useState('');
  const [otpSent,setOtpSent]=useState(false);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({name_ar:'',description_ar:'',price:'',stock_quantity:'0',category:'ديكور المنزل',image_url:'',is_available:true,status:'published'});

  async function loadOrders(){if(!supabase||!isOwner)return;const {data,error}=await supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(100);if(!error)setOrders(data||[]);}
  async function loadProducts(){
    if(!supabase){setProducts([]);return;}
    const {data,error}=await supabase.from('products').select('*, product_images(url,is_main), categories(name_ar)').eq('status','published').eq('is_available',true).order('created_at',{ascending:false});
    if(error){setNotice('تعذّر تحميل المنتجات. تأكدي من إعدادات قاعدة البيانات.');return;}
    setProducts((data||[]).map(p=>({...p,image_url:p.product_images?.find(i=>i.is_main)?.url||p.product_images?.[0]?.url||'',category:p.categories?.name_ar||''})));
  }
  async function loadSettings(){if(!supabase)return;const {data,error}=await supabase.from('store_settings').select('value').eq('key','whatsapp_number').maybeSingle();if(!error&&data?.value){const number=String(data.value).replace(/\D/g,'');if(number)setWhatsapp(number);}}
  async function loadCategories(){if(!supabase){setCategories([]);return;}const {data,error}=await supabase.from('categories').select('name_ar').eq('is_active',true).order('sort_order',{ascending:true});if(!error)setCategories((data||[]).map(item=>item.name_ar).filter(Boolean));}
  async function checkOwner(user){
    if(!user||!supabase){setIsOwner(false);return;}
    const {data,error}=await supabase.from('owner_accounts').select('user_id').eq('user_id',user.id).maybeSingle();
    if(error){setIsOwner(false);setNotice('تعذّر التحقق من صلاحية حساب المالكة.');return;}
    const allowed=Boolean(data);
    setIsOwner(allowed);
    if(!allowed)setNotice('تم التحقق من البريد، لكن هذا الحساب غير مخوّل لإدارة المتجر.');
  }
  useEffect(()=>{
    if(!supabase)return;
    supabase.auth.getSession().then(({data})=>{setSession(data.session);checkOwner(data.session?.user);});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{setSession(s);checkOwner(s?.user);});
    return ()=>subscription.unsubscribe();
  },[]);
  useEffect(()=>{loadProducts();loadSettings();loadCategories();},[]);
  useEffect(()=>{if(isOwner)loadOrders();},[isOwner]);
  useEffect(()=>{const syncRoute=()=>setAdmin(location.hash==='#/admin'||location.pathname.startsWith(`${BASE_PATH}/admin')||new URLSearchParams(location.search).get('admin')==='1');addEventListener('popstate',syncRoute);addEventListener('hashchange',syncRoute);return()=>{removeEventListener('popstate',syncRoute);removeEventListener('hashchange',syncRoute)}},[]);
  useEffect(()=>{const nodes=document.querySelectorAll('[data-reveal]');if(!('IntersectionObserver' in window)){nodes.forEach(node=>node.classList.add('is-visible'));return;}const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:0.12,rootMargin:'0px 0px -36px 0px'});nodes.forEach(node=>observer.observe(node));return()=>observer.disconnect();},[products.length,categories.length,category,query]);
  useEffect(()=>{let meta=document.querySelector('meta[name="robots"]');if(admin){if(!meta){meta=document.createElement('meta');meta.name='robots';document.head.appendChild(meta);}meta.content='noindex,nofollow';}else if(meta){meta.remove();}},[admin]);
  function goStore(){history.pushState({},'', STORE_PATH);setAdmin(false);window.scrollTo(0,0)}
  async function signIn(e){
    e.preventDefault();
    if(!supabase){setNotice('إعدادات Supabase غير مكتملة على الموقع.');return;}
    if(!email.trim()){setNotice('اكتبي البريد الإلكتروني أولاً.');return;}
    setBusy(true);
    setNotice('');
    try{
      const {error}=await supabase.auth.signInWithOtp({
        email:email.trim().toLowerCase(),
        options:{shouldCreateUser:false,emailRedirectTo:ADMIN_REDIRECT_URL}
      });
      if(error){
        const timedOut=error.status===504||/timeout|deadline/i.test(error.message||'');
        setOtpSent(false);
        setNotice(timedOut
          ?'خدمة البريد في Supabase تأخرت ولم تؤكد الإرسال. لا تكرري المحاولة بسرعة؛ إعداد SMTP مخصص مطلوب لحل التأخير.'
          :'تعذّر إرسال رابط الدخول: '+error.message);
        return;
      }
      setOtpSent(true);
      setNotice('أرسلنا رابط دخول آمن إلى بريدك. افتحي الرابط من نفس الجهاز، وسيعيدك مباشرة إلى لوحة التحكم.');
    }catch(error){
      setOtpSent(false);
      setNotice('تعذّر الاتصال بخدمة الدخول. '+(error?.message||''));
    }finally{
      setBusy(false);
    }
  }
  async function signOut(){await supabase.auth.signOut();setIsOwner(false);setSession(null);goStore();}
  function addToCart(p){setCart(old=>{const found=old.find(x=>x.id===p.id);return found?old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...old,{...p,qty:1}]});setNotice('انضافت القطعة إلى السلة');}
  const filtered=useMemo(()=>products.filter(p=>(category==='الكل'||(p.category||p.category_name||'').includes(category))&&((p.name_ar||'').includes(query)||(p.description_ar||'').includes(query))),[products,category,query]);
  async function saveProduct(e){e.preventDefault();if(!supabase)return;setBusy(true);const {image_url,category,...fields}=form;const {data:cat}=await supabase.from('categories').select('id').eq('name_ar',category).maybeSingle();const payload={...fields,category_id:cat?.id||null,price:Number(form.price),stock_quantity:Number(form.stock_quantity),is_available:Boolean(form.is_available),status:'published'};let result=editing?await supabase.from('products').update(payload).eq('id',editing).select('id').single():await supabase.from('products').insert(payload).select('id').single();if(result.error){setBusy(false);setNotice('لم يتم حفظ المنتج: '+result.error.message);return;}if(image_url){await supabase.from('product_images').delete().eq('product_id',result.data.id);const imgResult=await supabase.from('product_images').insert({product_id:result.data.id,url:image_url,is_main:true,sort_order:0});if(imgResult.error){setBusy(false);setNotice('تم حفظ المنتج لكن تعذّر حفظ الصورة: '+imgResult.error.message);return;}}setBusy(false);setNotice('تم حفظ المنتج');setEditing(null);setForm({name_ar:'',description_ar:'',price:'',stock_quantity:'0',category:'ديكور المنزل',image_url:'',is_available:true,status:'published'});await loadProducts();}
  async function deleteProduct(id){if(!confirm('تأكيد حذف المنتج؟'))return;const {error}=await supabase.from('products').delete().eq('id',id);setNotice(error?'تعذّر حذف المنتج':'تم حذف المنتج');loadProducts();}
  function editProduct(p){setEditing(p.id);setForm({name_ar:p.name_ar||'',description_ar:p.description_ar||'',price:String(p.price||''),stock_quantity:String(p.stock_quantity||0),category:p.category||'ديكور المنزل',image_url:p.image_url||'',is_available:p.is_available!==false,status:'published'});window.scrollTo(0,0);}
  const total=cart.reduce((s,p)=>s+Number(p.price||0)*p.qty,0);
  async function checkout(e){e.preventDefault();if(!supabase){setNotice('المتجر غير متصل بقاعدة البيانات حالياً.');return;}if(!cart.length)return;setPlacingOrder(true);setNotice('');const orderNumber=`DOA-${Date.now()}`;const payload={order_number:orderNumber,customer_name:customer.name.trim(),phone:customer.phone.trim(),city:customer.city.trim()||null,address:customer.address.trim()||null,notes:customer.notes.trim()||null,items:cart.map(p=>({product_id:p.id,name:p.name_ar,price:Number(p.price||0),quantity:p.qty,line_total:Number(p.price||0)*p.qty})),subtotal:Number(total.toFixed(2)),delivery_fee:0,total:Number(total.toFixed(2)),currency:'USD',payment_method:'cash_on_delivery',status:'new'};const {error}=await supabase.from('orders').insert(payload);setPlacingOrder(false);if(error){setNotice('لم نتمكن من تسجيل الطلب: '+error.message);return;}const lines=cart.map(p=>`• ${p.name_ar} × ${p.qty} — ${money(Number(p.price||0)*p.qty)}`).join('\n');const message=`مرحباً، أريد تأكيد الطلب رقم ${orderNumber}.\nالاسم: ${customer.name}\nالهاتف: ${customer.phone}\nالمدينة: ${customer.city||'غير محددة'}\nالعنوان: ${customer.address||'سأحدده لاحقاً'}\n${customer.notes?`ملاحظات: ${customer.notes}\n`:''}القطع:\n${lines}\nالمجموع: ${money(total)}\nطريقة الدفع: عند الاستلام`;setCart([]);setCheckoutOpen(false);setCartOpen(false);setCustomer({name:'',phone:'',city:'',address:'',notes:''});window.location.assign(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`);}
  if(admin)return <Suspense fallback={<main className="admin-login-page"><div className="admin-login-card"><span className="admin-kicker">DROP OF ART</span><h1>جارٍ فتح مساحة المالكة…</h1></div></main>}><AdminDashboard supabase={supabase} session={session} isOwner={isOwner} email={email} setEmail={setEmail} otpSent={otpSent} resetLogin={()=>{setOtpSent(false);setNotice('')}} notice={notice} setNotice={setNotice} busy={busy} setBusy={setBusy} signIn={signIn} signOut={signOut} loadProducts={loadProducts} storePath={STORE_PATH}/></Suspense>;
  return <div className="site"><div className="announcement">صُنع بحب في لبنان <span>✦</span> قطع فنية بتفاصيل تحكي حكاية</div><header className="header"><button className="icon-btn mobile-menu" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button><a className="brand" href="/" onClick={e=>{e.preventDefault();goStore()}}><span className="brand-symbol">ق</span><span><b>قطرة فن</b><small>DROP OF ART · BY HADEEL</small></span></a><nav className={menuOpen?'nav open':'nav'}><a href="#shop" onClick={()=>setMenuOpen(false)}>المتجر</a><a href="#story" onClick={()=>setMenuOpen(false)}>قصتنا</a><a href="#contact" onClick={()=>setMenuOpen(false)}>تواصل</a></nav><div className="head-actions"><button className="icon-btn" onClick={()=>setCartOpen(true)} aria-label="السلة"><ShoppingBag/><i>{cart.reduce((n,p)=>n+p.qty,0)}</i></button><a className="whatsapp-head" href={`https://wa.me/${whatsapp}`} target="_blank"><MessageCircle size={16}/> واتساب</a></div></header>
  <section className="hero"><div className="hero-copy" data-reveal><span className="eyebrow"><Sparkles size={14}/> HANDMADE WITH LOVE IN LEBANON</span><h1>كل قطعة إلها حكاية،<br/><em>وكل تفصيل فيه فن.</em></h1><p>قطع يدوية وهدايا مصمّمة لتترك أثراً جميلاً. تفاصيل صغيرة، ومعانٍ كبيرة.</p><a className="primary" href="#shop">اكتشفي المجموعة <ArrowLeft size={17}/></a><div className="hero-note">فنّ يُصنع على مهل، ليبقى طويلاً.</div></div><div className="hero-art" data-reveal><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="art-center"><span>ق</span><small>DROP<br/>OF ART</small></div><div className="art-caption">MADE BY HAND <span>✦</span> MADE WITH HEART</div></div></section>
  <section className="trust-strip" data-reveal><span>✦ صناعة يدوية</span><span>✦ تفاصيل مخصصة</span><span>✦ لمسة لبنانية</span><span>✦ هدايا من القلب</span></section>
  <section className="shop-section" id="shop" data-reveal><div className="section-heading"><div><span className="eyebrow">THE COLLECTION</span><h2>اختاري قطعتك المفضّلة</h2><p>كل قطعة تُحضّر بعناية لتكون جزءاً من حكايتك.</p></div><label className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="دوّري على قطعة…"/></label></div><div className="chips">{['الكل',...categories].map(c=><button key={c} className={category===c?'chip active':'chip'} onClick={()=>setCategory(c)}>{c}</button>)}</div>{!hasSupabaseConfig?<div className="empty"><Package/><h3>المتجر قيد التجهيز</h3><p>سيتم عرض القطع هنا بعد ربط قاعدة البيانات.</p></div>:filtered.length===0?<div className="empty"><Sparkles/><h3>كل الحكايات الجميلة تبدأ بقطعة</h3><p>ما في منتجات معروضة حالياً. قريباً رح تلاقوا قطعنا هون.</p></div>:<div className="product-grid">{filtered.map((p,index)=><article className="product-card" data-reveal style={{'--reveal-delay':`${index*65}ms`}} key={p.id}><div className="product-image">{p.image_url?<img src={p.image_url} alt={p.name_ar}/>:<div className="placeholder-art"><Sparkles/></div>}<button className="quick-add" onClick={()=>addToCart(p)}><Plus size={16}/> أضيفي للسلة</button></div><div className="product-meta"><div><h3>{p.name_ar}</h3><p>{p.description_ar}</p></div><b>{money(p.price)}</b></div></article>)}</div>}</section>
  <section className="story" id="story" data-reveal><div className="story-mark">ق</div><div><span className="eyebrow">A LITTLE STORY</span><h2>من إيدينا… لبيوتكم.</h2><p>قطرة فن مساحة للإبداع والحرف اليدوية اللبنانية. من الجبس والريزن إلى الهدايا والتفاصيل المخصصة، نصنع قطعاً تحمل روحاً خاصة.</p></div></section>
  <footer id="contact"><div className="footer-brand"><span className="brand-symbol">ق</span><div><b>قطرة فن</b><small>DROP OF ART · BY HADEEL</small></div></div><p>كل قطعة إلها حكاية... وكل تفصيل فيه لمسة فن.</p><div className="footer-links"><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle/> واتساب</a><a href="https://instagram.com/" target="_blank" rel="noreferrer"><Instagram/> إنستغرام</a></div><small className="copyright">© 2026 DROP OF ART · MADE WITH LOVE IN LEBANON</small></footer>
  {cartOpen&&<div className="drawer-backdrop" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><h2>سلة المشتريات</h2><button className="icon-btn" onClick={()=>setCartOpen(false)}><X/></button></div>{cart.length===0?<div className="empty"><ShoppingBag/><h3>السلة بعدها فاضية</h3><p>اختاري قطعة بتحبيها وبتلاقيها هون.</p></div>:<><div className="cart-lines">{cart.map(p=><div className="cart-line" key={p.id}><div><b>{p.name_ar}</b><small>{money(p.price)} × {p.qty}</small></div><div className="qty"><button onClick={()=>setCart(cart.map(x=>x.id===p.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button><span>{p.qty}</span><button onClick={()=>setCart(cart.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x))}>+</button></div></div>)}</div><div className="cart-total"><span>المجموع</span><b>{money(total)}</b></div>{checkoutOpen?<form className="checkout-form" onSubmit={checkout}><h3>بيانات توصيل الطلب</h3><label>الاسم الكامل<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="اسمك الكامل"/></label><label>رقم الهاتف<input required type="tel" inputMode="tel" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} placeholder="+961…"/></label><label>المدينة / المنطقة<input value={customer.city} onChange={e=>setCustomer({...customer,city:e.target.value})} placeholder="المنطقة"/></label><label>العنوان<input value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder="الشارع أو أقرب نقطة دلالة"/></label><label>ملاحظات إضافية<textarea rows="2" value={customer.notes} onChange={e=>setCustomer({...customer,notes:e.target.value})} placeholder="تفاصيل أو تخصيص للطلب (اختياري)"/></label><button className="primary wide" disabled={placingOrder}>{placingOrder?'جارٍ تسجيل الطلب…':'تأكيد الطلب والمتابعة إلى واتساب'}</button><button type="button" className="outline wide" onClick={()=>setCheckoutOpen(false)} disabled={placingOrder}>رجوع إلى السلة</button></form>:<button className="primary wide" onClick={()=>setCheckoutOpen(true)}>متابعة لإتمام الطلب <ArrowUpLeft/></button>}</>}</aside></div>}
  {notice&&<div className="toast">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}</div>;
}
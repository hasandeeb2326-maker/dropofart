import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { ArrowUp, ArrowLeft, ArrowUpLeft, ArrowRight, ChevronLeft, ChevronRight, Instagram, Music2, Menu, MessageCircle, Package, Search, ShoppingBag, Sparkles, X, LogOut, Plus, Trash2, Pencil, LayoutDashboard, ShoppingCart, SlidersHorizontal, Image as ImageIcon, Heart, Star } from 'lucide-react';
import { hasSupabaseConfig, supabase } from './lib/supabase';
const AdminDashboard = lazy(() => import('./AdminDashboard.jsx'));

const WA = '96178785644';
// Licensed visual references for the first visit. Owner-selected hero photos and
// real published product photos always take priority over these editorial images.
const HERO_INSPIRATION_IMAGES = [
  'https://images.pexels.com/photos/28287677/pexels-photo-28287677.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/7256635/pexels-photo-7256635.jpeg?auto=compress&cs=tinysrgb&w=900',
  'https://images.pexels.com/photos/16680893/pexels-photo-16680893.jpeg?auto=compress&cs=tinysrgb&w=900'
];
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');
const STORE_PATH = `${BASE_PATH}/`;
const ADMIN_REDIRECT_URL = 'https://hasandeeb2326-maker.github.io/dropofart/?admin=1';

const COPY = {
  ar: {
    top:'صُنع بحب في لبنان',top2:'قطع فنية تروي حكايات بتفاصيلها',menu:'القائمة',shop:'المتجر',story:'قصتنا',contact:'تواصل',cart:'سلة المشتريات',switchLanguage:'Switch to English',
    eyebrow:'صناعة يدوية بحب في لبنان',heroTitle:'لكل قطعة حكاية،',heroAccent:'وفي كل تفصيل لمسة فنية.',heroBody:'قطع يدوية وهدايا مصمّمة لتترك أثراً جميلاً. تفاصيل صغيرة، ومعانٍ كبيرة.',discover:'اكتشفي المجموعة',heroNote:'فنّ يُصنع على مهل، ليبقى طويلاً.',handmade:'صناعة يدوية',heartmade:'من القلب',
    trust1:'صناعة يدوية',trust2:'تفاصيل مخصصة',trust3:'لمسة لبنانية',trust4:'هدايا من القلب',collection:'المجموعة الفنية',collectionTitle:'اختاري قطعتك المفضّلة',collectionBody:'كل قطعة تُحضّر بعناية لتكون جزءاً من حكايتك.',search:'ابحثي عن قطعة…',all:'الكل',setupTitle:'المتجر قيد التجهيز',setupBody:'ستظهر المنتجات هنا عند توفرها في المتجر.',emptyTitle:'كل الحكايات الجميلة تبدأ بقطعة',emptyBody:'لا توجد منتجات معروضة حالياً. ستُضاف القطع المتاحة فور تجهيزها.',emptyNote:'نضيف فقط القطع الحقيقية التي تختارها المالكة.',add:'أضيفي للسلة',
    ourStory:'حكايتنا',storyTitle:'من أيدينا إلى منازلكم.',storyBody:'قطرة فن مساحة للإبداع والحرف اليدوية اللبنانية. من الجبس والريزن إلى الهدايا والتفاصيل المخصصة، نصنع قطعاً تحمل روحاً خاصة.',slogan:'لكل قطعة حكاية... وفي كل تفصيل لمسة فنية.',whatsapp:'واتساب',instagram:'إنستغرام',whatsappChat:'تواصلي معنا عبر واتساب',chatNow:'تواصلي معنا',details:'عرض تفاصيل القطعة',available:'متاحة للطلب',personalize:'تخصيص القطعة',personalizeHint:'أدخلي الاسم أو العبارة المطلوبة',addToBag:'أضيفي للسلة',added:'أُضيفت القطعة إلى السلة',sort:'ترتيب حسب',newest:'الأحدث',priceLow:'السعر: الأقل أولاً',priceHigh:'السعر: الأعلى أولاً',emptyFilter:'لم نعثر على قطع تطابق بحثك',emptyFilterBody:'يرجى تجربة كلمة أخرى أو اختيار تصنيف مختلف.',productImages:'صور القطعة',pieces:'قطع',subtotal:'المجموع الفرعي',deliveryFeeLabel:'رسوم التوصيل',free:'مجاناً',
    cartTitle:'سلة المشتريات',close:'إغلاق',cartEmpty:'سلة المشتريات فارغة',cartEmptyBody:'أضيفي القطع التي تختارينها لتظهر هنا.',decrease:'تقليل الكمية',increase:'زيادة الكمية',total:'المجموع',deliveryDetails:'بيانات توصيل الطلب',fullName:'الاسم الكامل',phone:'رقم الهاتف',city:'المدينة / المنطقة',address:'العنوان',notes:'ملاحظات إضافية',notesPlaceholder:'تفاصيل أو تخصيص للطلب (اختياري)',savingOrder:'جارٍ تسجيل الطلب…',confirmOrder:'تأكيد الطلب والمتابعة إلى واتساب',backToCart:'العودة إلى سلة المشتريات',checkout:'متابعة لإتمام الطلب'
  },
  en: {
    top:'Handmade with love in Lebanon',top2:'Artful details, made to tell a story',menu:'Menu',shop:'Shop',story:'Our story',contact:'Contact',cart:'Shopping bag',switchLanguage:'التبديل إلى العربية',
    eyebrow:'HANDMADE WITH LOVE IN LEBANON',heroTitle:'Every piece has a story,',heroAccent:'every detail holds art.',heroBody:'Handcrafted pieces and thoughtful gifts, made to leave a lasting impression. Little details, meaningful moments.',discover:'DISCOVER',heroNote:'Art made slowly, meant to stay.',handmade:'MADE BY HAND',heartmade:'MADE WITH HEART',
    trust1:'Handcrafted pieces',trust2:'Personalized details',trust3:'Lebanese touch',trust4:'Gifts from the heart',collection:'THE COLLECTION',collectionTitle:'Find your favourite piece',collectionBody:'Every piece is thoughtfully made to become part of your story.',search:'Search the collection…',all:'All',setupTitle:'The shop is being prepared',setupBody:'Products will appear here when the catalogue is connected.',emptyTitle:'Every beautiful story starts with a piece',emptyBody:'There are no published products yet. Check back soon for the real collection.',emptyNote:'Only real pieces selected by the owner will be listed.',add:'Add to bag',
    ourStory:'OUR STORY',storyTitle:'Made by hand, shared with heart.',storyBody:'Drop of Art is a home for Lebanese creativity and handmade craft. From gypsum and resin to thoughtful gifts and custom details, every piece carries its own spirit.',slogan:'Every piece has a story. Every detail holds a touch of art.',whatsapp:'WhatsApp',instagram:'Instagram',whatsappChat:'Chat with us on WhatsApp',chatNow:'Chat with us',details:'View details',available:'Available to order',personalize:'Personalize this piece',personalizeHint:'Add the name or wording you would like',addToBag:'Add to bag',added:'Added to your bag',sort:'Sort by',newest:'Newest',priceLow:'Price: low to high',priceHigh:'Price: high to low',emptyFilter:'No pieces match this search',emptyFilterBody:'Try another search term or choose a different category.',productImages:'Product images',pieces:'pieces',subtotal:'Subtotal',deliveryFeeLabel:'Delivery fee',free:'Free',
    cartTitle:'Your shopping bag',close:'Close',cartEmpty:'Your bag is empty',cartEmptyBody:'Find a piece you love and it will appear here.',decrease:'Decrease quantity',increase:'Increase quantity',total:'Total',deliveryDetails:'Delivery details',fullName:'Full name',phone:'Phone number',city:'City / area',address:'Address',notes:'Additional notes',notesPlaceholder:'Customization or order notes (optional)',savingOrder:'Saving your order…',confirmOrder:'Confirm order & continue to WhatsApp',backToCart:'Back to bag',checkout:'Continue to checkout'
  }
};
const CATEGORY_EN = {
  'فن الجفصين':'Gypsum Art','عالم الريزن':'Resin Art','إبداعات الكونكريت':'Concrete Creations','الشموع الفنية':'Artisan Candles','ديكورات المنزل':'Home Décor','الهدايا المخصصة':'Personalized Gifts','توزيعات الأعراس والخطوبة':'Wedding & Engagement Favours','تنسيقات وتجفيف الورد':'Dried Floral Arrangements','ديكورات ولوحات جدارية':'Wall Art & Décor','بوكسات الأنشطة والإبداع':'Creative DIY Kits'
};

const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number(n||0));

export default function App(){
  const [products,setProducts]=useState([]);
  const [productsLoading,setProductsLoading]=useState(true);
  const [productsLoadError,setProductsLoadError]=useState('');
  const [lang,setLang]=useState(()=>localStorage.getItem('doa-language')==='en'?'en':'ar');
  const [categories,setCategories]=useState([]);
  const [favoriteIds,setFavoriteIds]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('doa-favorites')||'[]');return Array.isArray(saved)?saved.filter(x=>typeof x==='string').slice(0,300):[];}catch{return [];}});
  const [showFavorites,setShowFavorites]=useState(false);
  const [selectedOccasion,setSelectedOccasion]=useState('');
  const [customerReviews,setCustomerReviews]=useState([]);
  const [customerGallery,setCustomerGallery]=useState([]);
  const [customerContentLoading,setCustomerContentLoading]=useState(true);
  const [craftStories,setCraftStories]=useState([]);
  const [reviewForm,setReviewForm]=useState({name:'',phone:'',title:'',comment:'',rating:5,product_id:'',share_to_gallery:false,caption:''});
  const [reviewFile,setReviewFile]=useState(null);
  const [galleryForm,setGalleryForm]=useState({name:'',phone:'',caption:''});
  const [galleryFile,setGalleryFile]=useState(null);
  const [reviewBusy,setReviewBusy]=useState(false);
  const [galleryBusy,setGalleryBusy]=useState(false);
  const [reviewNotice,setReviewNotice]=useState('');
  const [galleryNotice,setGalleryNotice]=useState('');
  const [sortBy,setSortBy]=useState('newest');
  const [catalogMode,setCatalogMode]=useState('all');
  const [availableOnly,setAvailableOnly]=useState(false);
  const [minPrice,setMinPrice]=useState('');
  const [maxPrice,setMaxPrice]=useState('');
  const [selectedProduct,setSelectedProduct]=useState(null);
  const [selectedImage,setSelectedImage]=useState('');
  const [personalization,setPersonalization]=useState('');
  const [selectedColor,setSelectedColor]=useState('');
  const [selectedQty,setSelectedQty]=useState(1);
  const [imageZoomed,setImageZoomed]=useState(false);
  const [orders,setOrders]=useState([]);
  const [category,setCategory]=useState('الكل');
  const [query,setQuery]=useState('');
  const [cart,setCart]=useState(()=>{
    try{
      const saved=JSON.parse(localStorage.getItem('doa-cart')||'[]');
      return Array.isArray(saved)
        ? saved.filter(item=>item&&typeof item.id==='string'&&Number.isInteger(Number(item.qty))&&Number(item.qty)>0).slice(0,40).map(item=>({...item,qty:Number(item.qty),unit_price:Number(item.unit_price??item.discount_price??item.price??0)}))
        : [];
    }catch{return [];}
  });
  const [cartOpen,setCartOpen]=useState(false);
  const [reviewsExpanded,setReviewsExpanded]=useState(false);
  const [checkoutOpen,setCheckoutOpen]=useState(false);
  const [trackOrderOpen,setTrackOrderOpen]=useState(false);
  const [trackingNumber,setTrackingNumber]=useState('');
  const [trackingPhone,setTrackingPhone]=useState('');
  const [trackingBusy,setTrackingBusy]=useState(false);
  const [trackingResult,setTrackingResult]=useState(null);
  const [trackingError,setTrackingError]=useState('');
  const [placingOrder,setPlacingOrder]=useState(false);
  const [checkoutPayment,setCheckoutPayment]=useState('cash_on_delivery');
  const [customer,setCustomer]=useState({name:'',phone:'',city:'',address:'',notes:''});
  const [messageForm,setMessageForm]=useState({name:'',phone:'',email:'',subject:'',message:''});
  const [customForm,setCustomForm]=useState({name:'',phone:'',email:'',product_type:'',occasion:'',wording:'',date:'',idea:'',size:'',colors:'',budget:''});
  const [contactFile,setContactFile]=useState(null);
  const [customFile,setCustomFile]=useState(null);
  const [contactBusy,setContactBusy]=useState(false);
  const [customBusy,setCustomBusy]=useState(false);
  const [contactNotice,setContactNotice]=useState('');
  const [customNotice,setCustomNotice]=useState('');
  const [faqOpen,setFaqOpen]=useState(0);
  const [websiteTrap,setWebsiteTrap]=useState('');
  const [whatsapp,setWhatsapp]=useState(WA);
  const [deliveryFee,setDeliveryFee]=useState(0);
  const [instagramUrl,setInstagramUrl]=useState('');
  const [tiktokUrl,setTiktokUrl]=useState('');
  const [whatsappChannelUrl,setWhatsappChannelUrl]=useState('');
  const [workingHours,setWorkingHours]=useState('');
  const [deliveryPolicy,setDeliveryPolicy]=useState('');
  const [paymentPolicy,setPaymentPolicy]=useState('');
  const [returnsPolicy,setReturnsPolicy]=useState('');
  const [heroImages,setHeroImages]=useState(['','','']);
  const [menuOpen,setMenuOpen]=useState(false);
  const pageFromHash=()=>location.hash==='#shop'?'shop':location.hash==='#contact'?'contact':location.hash==='#collections'?'collections':'home';
  const [page,setPage]=useState(pageFromHash);
  const [showTop,setShowTop]=useState(false);
  const [showWhatsApp,setShowWhatsApp]=useState(false);
  const [headerScrolled,setHeaderScrolled]=useState(false);
  const [introVisible,setIntroVisible]=useState(()=>!sessionStorage.getItem('doa-intro-seen') && location.hash!=='#/admin' && !new URLSearchParams(location.search).has('admin'));
  const [admin,setAdmin]=useState(location.hash==='#/admin'||location.pathname.startsWith(`${BASE_PATH}/admin`)||new URLSearchParams(location.search).get('admin')==='1');
  const [session,setSession]=useState(null);
  const [isOwner,setIsOwner]=useState(false);
  const [email,setEmail]=useState('hasandeeb2326@gmail.com');
  const [otpSent,setOtpSent]=useState(false);
  const [notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({name_ar:'',description_ar:'',price:'',stock_quantity:'0',category:'ديكور المنزل',image_url:'',is_available:true,status:'published'});

  function markImageUnavailable(e){const img=e.currentTarget;img.style.display="none";img.parentElement?.classList.add("image-unavailable");}
  async function loadOrders(){if(!supabase||!isOwner)return;const {data,error}=await supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(100);if(!error)setOrders(data||[]);}
  async function loadProducts(){
    setProductsLoading(true);
    setProductsLoadError('');
    if(!supabase){setProducts([]);setProductsLoading(false);return;}
    try{
      // Fetch each table separately: an unavailable nested PostgREST relationship
      // must never make the entire public product catalogue disappear.
      const {data:rows,error}=await supabase.from('products').select('*').eq('status','published').order('created_at',{ascending:false});
      if(error)throw error;
      const items=rows||[];
      const productIds=items.map(p=>p.id).filter(Boolean);
      const categoryIds=[...new Set(items.map(p=>p.category_id).filter(Boolean))];
      const [imagesResult,categoriesResult]=await Promise.all([
        productIds.length?supabase.from('product_images').select('id,product_id,url,storage_path,is_main,sort_order').in('product_id',productIds):Promise.resolve({data:[],error:null}),
        categoryIds.length?supabase.from('categories').select('id,name_ar,name_en').in('id',categoryIds):Promise.resolve({data:[],error:null})
      ]);
      const imagesByProduct=new Map();
      (imagesResult.data||[]).forEach(image=>{
        const list=imagesByProduct.get(image.product_id)||[];
        list.push(image);imagesByProduct.set(image.product_id,list);
      });
      const categoriesById=new Map((categoriesResult.data||[]).map(c=>[c.id,c]));
      const hydrated=items.map(p=>{
        const productImages=(imagesByProduct.get(p.id)||[]).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0));
        const mainImage=productImages.find(i=>i.is_main)||productImages[0];
        const cat=categoriesById.get(p.category_id);
        return {...p,product_images:productImages,image_url:mainImage?.url||p.image_url||'',category:cat?.name_ar||'',category_en:cat?.name_en||''};
      });
      setProducts(hydrated);
      if(imagesResult.error||categoriesResult.error)setNotice('تم تحميل المنتجات، لكن تعذّر تحميل بعض تفاصيل الصور أو الفئات.');
    }catch(error){
      console.error('Product catalogue load failed:',error);
      setProducts([]);
      setProductsLoadError(error?.message||'تعذّر تحميل المنتجات. تحقّقي من اتصال قاعدة البيانات وصلاحية عرض المنتجات.');
      setNotice('تعذّر تحميل المنتجات. تحقّقي من اتصال قاعدة البيانات وصلاحية عرض المنتجات.');
    }finally{setProductsLoading(false);}
  }
  async function loadSettings(){if(!supabase)return;const {data,error}=await supabase.from('store_settings').select('key,value');if(error)return;const values=Object.fromEntries((data||[]).map(row=>[row.key,row.value]));if(values.whatsapp_number){const number=String(values.whatsapp_number).replace(/[^0-9]/g,'');if(number)setWhatsapp(number);}setDeliveryFee(Math.max(0,Number(values.delivery_fee)||0));setInstagramUrl(values.instagram_url||'');setTiktokUrl(values.tiktok_url||'');setWhatsappChannelUrl(values.whatsapp_channel_url||'');setWorkingHours(values.working_hours||'');setDeliveryPolicy(values.delivery_policy||'');setPaymentPolicy(values.payment_policy||'');setReturnsPolicy(values.returns_policy||'');setHeroImages([values.hero_image_1||'',values.hero_image_2||'',values.hero_image_3||'']);}
  async function loadCategories(){if(!supabase){setCategories([]);return;}const {data,error}=await supabase.from('categories').select('id,name_ar,name_en,image_url,sort_order').eq('is_active',true).order('sort_order',{ascending:true});if(!error)setCategories(data||[]);}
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
  async function loadCustomerContent(){
    if(!supabase){setCustomerContentLoading(false);return;}
    setCustomerContentLoading(true);
    try{
      const [reviewsResult,galleryResult,craftResult]=await Promise.all([
        supabase.from('customer_reviews').select('id,product_id,customer_name,title,comment,rating,image_path,status,admin_reply,created_at').eq('status','approved').order('created_at',{ascending:false}).limit(30),
        supabase.from('customer_gallery').select('id,review_id,customer_name,caption,image_path,status,created_at').eq('status','approved').order('created_at',{ascending:false}).limit(36),
        supabase.from('craft_stories').select('id,title_ar,title_en,description_ar,description_en,material_ar,material_en,media_url,media_type,sort_order').eq('is_published',true).order('sort_order').order('created_at',{ascending:false}).limit(20)
      ]);
      const reviewRows=reviewsResult.data||[];
      const galleryRows=galleryResult.data||[];
      const imagePaths=[...new Set([...reviewRows,...galleryRows].map(row=>row.image_path).filter(Boolean))];
      let approvedImageUrls={};
      if(imagePaths.length){
        const {data:mediaData,error:mediaError}=await supabase.functions.invoke('customer-media',{body:{paths:imagePaths}});
        if(!mediaError&&mediaData?.urls)approvedImageUrls=mediaData.urls;
      }
      if(!reviewsResult.error)setCustomerReviews(reviewRows.map(row=>({...row,image_url:row.image_path?approvedImageUrls[row.image_path]||'':''})));
      else console.warn('Approved customer reviews could not be loaded:',reviewsResult.error);
      if(!galleryResult.error)setCustomerGallery(galleryRows.map(row=>({...row,image_url:row.image_path?approvedImageUrls[row.image_path]||'':''})));
      else console.warn('Approved customer gallery could not be loaded:',galleryResult.error);
      if(!craftResult.error)setCraftStories(craftResult.data||[]);
      else console.warn('Published craft stories could not be loaded:',craftResult.error);
    }catch(error){
      console.error('Customer content could not be loaded:',error);
    }finally{
      setCustomerContentLoading(false);
    }
  }
  useEffect(()=>{loadProducts();loadSettings();loadCategories();loadCustomerContent();},[]);
  useEffect(()=>{if(isOwner)loadOrders();},[isOwner]);
  useEffect(()=>{const syncRoute=()=>setAdmin(location.hash==='#/admin'||location.pathname.startsWith(`${BASE_PATH}/admin`)||new URLSearchParams(location.search).get('admin')==='1');addEventListener('popstate',syncRoute);addEventListener('hashchange',syncRoute);return()=>{removeEventListener('popstate',syncRoute);removeEventListener('hashchange',syncRoute)}},[]);
  useEffect(()=>{
    const openSharedProduct=()=>{
      const match=window.location.hash.match(/^#product-([0-9a-f-]+)$/i);
      if(!match)return;
      const product=products.find(item=>item.id===match[1]);
      if(product)openProduct(product);
    };
    window.addEventListener('hashchange',openSharedProduct);
    if(products.length)openSharedProduct();
    return()=>window.removeEventListener('hashchange',openSharedProduct);
  },[products]);
  useEffect(()=>{if(!introVisible)return;const timer=window.setTimeout(()=>{setIntroVisible(false);sessionStorage.setItem('doa-intro-seen','1');},1250);return()=>window.clearTimeout(timer);},[introVisible]);
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.documentElement.dataset.motion='editorial';localStorage.setItem('doa-language',lang);},[lang]);
  useEffect(()=>{try{localStorage.setItem('doa-favorites',JSON.stringify(favoriteIds));}catch(error){console.warn('Favorites could not be saved:',error);}},[favoriteIds]);
  useEffect(()=>{
    try{
      if(cart.length)localStorage.setItem('doa-cart',JSON.stringify(cart));
      else localStorage.removeItem('doa-cart');
    }catch(error){console.warn('Cart could not be saved on this device:',error);}
  },[cart]);
  useEffect(()=>{
    let disposed=false;
    let disposeMotion=()=>{};
    import('./motion')
      .then(({initDropOfArtMotion})=>{
        if(disposed)return;
        disposeMotion=initDropOfArtMotion();
      })
      .catch(error=>{
        console.warn('Editorial motion could not be loaded; using static content:',error);
        if(!disposed)document.querySelectorAll('[data-reveal]').forEach(node=>node.classList.add('is-visible'));
      });
    return ()=>{
      disposed=true;
      disposeMotion();
    };
  },[products.length,categories.length,category,query]);
  useEffect(()=>{
    if(!cartOpen&&!selectedProduct)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const onKeyDown=e=>{
      if(e.key==='Escape'){
        if(cartOpen)setCartOpen(false);
        if(selectedProduct)setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown',onKeyDown);
    return ()=>{
      document.body.style.overflow=previousOverflow;
      window.removeEventListener('keydown',onKeyDown);
    };
  },[cartOpen,selectedProduct]);
  useEffect(()=>{
    let frame=0;
    const updateProgress=()=>{
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        const root=document.documentElement;
        const max=root.scrollHeight-window.innerHeight;
        root.style.setProperty('--page-progress',max>0?String(window.scrollY/max):'0');
        setShowTop(window.scrollY>520);
        setShowWhatsApp(true);
        setHeaderScrolled(window.scrollY>28);
        frame=0;
      });
    };
    updateProgress();
    window.addEventListener('scroll',updateProgress,{passive:true});
    window.addEventListener('resize',updateProgress);
    const hero=document.querySelector('.hero-modern');
    const finePointer=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const move=e=>{
      const r=hero.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      hero.style.setProperty('--pointer-x',String(x));
      hero.style.setProperty('--pointer-y',String(y));
    };
    const reset=()=>{hero?.style.setProperty('--pointer-x','0');hero?.style.setProperty('--pointer-y','0')};
    if(hero&&finePointer&&!reduce){hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',reset);}
    return ()=>{
      window.removeEventListener('scroll',updateProgress);
      window.removeEventListener('resize',updateProgress);
      if(frame)cancelAnimationFrame(frame);
      if(hero){hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',reset);}
    };
  },[]);

  useEffect(()=>{
    const fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!fine||reduce)return;
    const cursor=document.querySelector('.doa-cursor');
    if(!cursor)return;
    let raf=0;
    const move=e=>{if(raf)return;raf=requestAnimationFrame(()=>{cursor.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;raf=0;});};
    const active=()=>cursor.classList.add('is-active');
    const inactive=()=>cursor.classList.remove('is-active');
    document.addEventListener('pointermove',move,{passive:true});
    document.querySelectorAll('a,button,input,textarea,select').forEach(el=>{el.addEventListener('pointerenter',active);el.addEventListener('pointerleave',inactive);});
    return()=>{document.removeEventListener('pointermove',move);if(raf)cancelAnimationFrame(raf);document.querySelectorAll('a,button,input,textarea,select').forEach(el=>{el.removeEventListener('pointerenter',active);el.removeEventListener('pointerleave',inactive);});};
  },[]);
  useEffect(()=>{let meta=document.querySelector('meta[name="robots"]');if(admin){if(!meta){meta=document.createElement('meta');meta.name='robots';document.head.appendChild(meta);}meta.content='noindex,nofollow';}else if(meta){meta.remove();}},[admin]);
  function goPage(next){setPage(next);history.pushState({},'',`${STORE_PATH}#${next}`);setMenuOpen(false);window.scrollTo({top:0,behavior:'smooth'});}
  useEffect(()=>{const syncPage=()=>setPage(pageFromHash());window.addEventListener('hashchange',syncPage);return()=>window.removeEventListener('hashchange',syncPage);},[]);
  function goStore(){history.pushState({},'', STORE_PATH);setAdmin(false);setPage('home');window.scrollTo(0,0)}
  async function signInWithGoogle(){
    if(!supabase){setNotice('إعدادات قاعدة البيانات غير مكتملة على الموقع.');return;}
    setBusy(true);setNotice('');
    try{
      // Check provider status before starting OAuth; otherwise Supabase redirects
      // to a raw 400 JSON page when Google is disabled.
      const settingsResponse=await fetch(`${supabase.supabaseUrl}/auth/v1/settings`,{
        method:'GET',
        headers:{
          apikey:supabase.supabaseKey,
          Authorization:`Bearer ${supabase.supabaseKey}`
        }
      });
      if(!settingsResponse.ok)throw new Error('تعذّر التحقق من إعدادات تسجيل الدخول.');
      const authSettings=await settingsResponse.json();
      if(authSettings?.external?.google!==true){
        setBusy(false);
        setNotice('تسجيل Google غير مفعّل بعد في Supabase. يجب إضافة Google Web Client ID وClient Secret في Authentication ثم Providers ثم Google، وبعدها تفعيل المزوّد. بقيت الصفحة هنا ولن يتم تحويلك إلى شاشة خطأ.');
        return;
      }
      const {error}=await supabase.auth.signInWithOAuth({
        provider:'google',
        options:{redirectTo:ADMIN_REDIRECT_URL,queryParams:{prompt:'select_account'}}
      });
      if(error){
        setBusy(false);
        setNotice('تعذّر بدء تسجيل Google: '+(error.message||'يرجى مراجعة إعدادات OAuth.'));
      }
    }catch(error){
      setBusy(false);
      setNotice(error?.message||'تعذّر التحقق من إعدادات تسجيل Google. حاولي مجدداً.');
    }
  }
  async function signInWithEmail(){
    if(!supabase){setNotice('إعدادات قاعدة البيانات غير مكتملة.');return;}
    const address=email.trim().toLowerCase();
    if(!address){setNotice('أدخلي بريد المالكة الإلكتروني للتفعيل الأول فقط.');return;}
    setBusy(true);setNotice('');
    try{
      localStorage.setItem('doa-owner-email',address);
      const {error}=await supabase.auth.signInWithOtp({
        email:address,
        options:{shouldCreateUser:false,emailRedirectTo:ADMIN_REDIRECT_URL}
      });
      if(error)throw error;
      setOtpSent(false);
      setNotice('تم إرسال رابط الدخول إلى بريد المالكة. افتحي الرسالة واضغطي الرابط للعودة إلى لوحة التحكم.');
    }catch(error){
      const detail=String(error?.message||'');
      if(/unexpected_failure|500|smtp|email/i.test(detail)) setNotice('تعذّر إرسال رابط التفعيل لأن إعداد خادم البريد في Supabase فيه خطأ. يلزم تصحيح SMTP قبل أن يعمل التفعيل أو استعادة كلمة المرور.');
      else setNotice(detail||'تعذّر إرسال رابط التفعيل. تحققي من إعدادات البريد في Supabase.');
    }finally{setBusy(false);}
  }

  async function verifyOwnerOtp(token){
    if(!supabase){setNotice('إعدادات قاعدة البيانات غير مكتملة.');return;}
    const address=email.trim().toLowerCase();
    const code=String(token||'').trim().replace(/\\s/g,'');
    if(!address||!code){setNotice('أدخلي البريد ورمز التحقق.');return;}
    setBusy(true);setNotice('');
    try{
      const {error}=await supabase.auth.verifyOtp({email:address,token:code,type:'email'});
      if(error)throw error;
      setOtpSent(false);
    }catch(error){setNotice('تعذّر التحقق من الرمز: '+(error?.message||'تأكدي من الرمز وحاولي مجدداً.'));}
    finally{setBusy(false);}
  }
  async function signInWithPassword(password, emailOverride=''){
    if(!supabase){setNotice('إعدادات قاعدة البيانات غير مكتملة.');return;}
    const address=String(emailOverride||email||localStorage.getItem('doa-owner-email')||'').trim().toLowerCase();
    if(!address){setNotice('أدخلي البريد الإلكتروني لحساب المالكة.');return;}
    setBusy(true);setNotice('');
    try{
      localStorage.setItem('doa-owner-email',address);
      const {error}=await supabase.auth.signInWithPassword({email:address,password});
      if(error)throw error;
      setNotice('');
    }catch(error){
      const message=String(error?.message||'');
      if(/invalid login credentials/i.test(message)) setNotice('تعذّر الدخول. قد تكون كلمة المرور غير صحيحة، أو لم يتم تعيين كلمة مرور لهذا الحساب بعد. إذا كانت هذه أول مرة، يجب تعيينها من جلسة مالكة موثّقة قبل استخدام الدخول بكلمة المرور.');
      else if(/email not confirmed/i.test(message)) setNotice('البريد الإلكتروني غير مؤكّد بعد. استخدمي تفعيل الحساب عبر البريد أولاً.');
      else setNotice('تعذّر تسجيل الدخول: '+(message||'تحققي من الاتصال وحاولي مجدداً.'));
    }finally{setBusy(false);}
  }
  async function setOwnerPassword(password){
    if(!supabase||!session?.user||!isOwner){setNotice('يجب تفعيل حساب المالكة أولاً.');return false;}
    if(String(password||'').length<10){setNotice('اختاري كلمة مرور من 10 أحرف أو أكثر.');return false;}
    setBusy(true);setNotice('');
    try{
      const {data,error}=await supabase.auth.updateUser({
        password,
        data:{...(session.user.user_metadata||{}),password_login_enabled:true}
      });
      if(error)throw error;
      if(data?.user)setSession(current=>current?({...current,user:data.user}):current);
      if(data?.user?.email)localStorage.setItem('doa-owner-email',data.user.email);
      setNotice('تم حفظ كلمة المرور. يمكنك الآن الدخول لاحقاً بالبريد وكلمة المرور.');
      return true;
    }catch(error){
      setNotice('تعذّر حفظ كلمة المرور: '+(error?.message||'حاولي مجدداً.'));
      return false;
    }finally{setBusy(false);}
  }
  async function signOut(){await supabase.auth.signOut();setIsOwner(false);setSession(null);goStore();}
  const priceFor = product => Number(product.discount_price || product.price || 0);
  function addToCart(p, customText='', quantity=1){
    const stock=Number(p.stock_quantity);
    const existing=cart.find(x=>x.id===p.id);
    const nextQty=(existing?.qty||0)+quantity;
    if(Number.isFinite(stock)&&(stock<=0||nextQty>stock)){
      setNotice(lang==='ar'?'هذه القطعة غير متاحة حالياً أو أن الكمية المطلوبة تتجاوز المخزون.':'This piece is unavailable or the requested quantity exceeds current stock.');
      return;
    }
    setCart(old=>{
      const line=old.find(x=>x.id===p.id);
      return line
        ? old.map(x=>x.id===p.id?{...x,qty:x.qty+quantity,personalization:customText||x.personalization||''}:x)
        : [...old,{...p,qty:quantity,personalization:customText,unit_price:priceFor(p)}];
    });
    setCheckoutOpen(false);
    setSelectedProduct(null);
    setPersonalization('');
    setCartOpen(true);
    setNotice(copy.added);
  }
  async function lookupOrder(e){
    e.preventDefault();
    if(!supabase||trackingBusy)return;
    setTrackingBusy(true);setTrackingError('');setTrackingResult(null);
    try{
      const {data,error}=await supabase.rpc('track_store_order',{p_order_number:trackingNumber.trim(),p_phone:trackingPhone.trim()});
      if(error)throw error;
      if(!data){setTrackingError(lang==='ar'?'لم نعثر على طلب بهذه البيانات. تأكدي من رقم الطلب ورقم الهاتف.':'No order matched those details. Check the order number and phone number.');return;}
      setTrackingResult(data);
    }catch(error){
      setTrackingError(lang==='ar'?'تعذّر جلب حالة الطلب حالياً. حاولي مجدداً أو تواصلي معنا عبر واتساب.':'We could not retrieve the order right now. Try again or contact us on WhatsApp.');
    }finally{setTrackingBusy(false);}
  }
  const orderStatusLabel=status=>{
    const labels={
      new:lang==='ar'?'طلب جديد':'New order',
      confirmed:lang==='ar'?'تم التأكيد':'Confirmed',
      preparing:lang==='ar'?'قيد التجهيز':'Preparing',
      shipped:lang==='ar'?'تم الشحن':'Shipped',
      completed:lang==='ar'?'مكتمل':'Completed',
      cancelled:lang==='ar'?'ملغي':'Cancelled'
    };
    return labels[String(status||'').toLowerCase()]||String(status||'');
  };
  function openProduct(product){setSelectedProduct(product);setSelectedImage(product.product_images?.find(i=>i.is_main)?.url||product.image_url||product.product_images?.[0]?.url||'');setPersonalization('');setSelectedColor('');setSelectedQty(1);setImageZoomed(false);}
  const isNewProduct=p=>p.created_at&&(Date.now()-new Date(p.created_at).getTime())<14*24*60*60*1000;
  function toggleFavorite(productId){setFavoriteIds(ids=>ids.includes(productId)?ids.filter(id=>id!==productId):[...ids,productId]);}
  function askAboutProduct(product){
    const title=lang==='en'?(product.name_en||product.name_ar):product.name_ar;
    const url=window.location.origin+window.location.pathname+'#product-'+product.id;
    const message=lang==='en'?'Hello Drop of Art, I would like to ask about: '+title+'\n'+url:'مرحباً قطرة فن، أريد الاستفسار عن: '+title+'\n'+url;
    window.open('https://wa.me/'+whatsapp+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  }
  const soldOut=p=>!p.is_available||Number(p.stock_quantity)<=0;
  const filtered=useMemo(()=>{
    const needle=query.trim().toLocaleLowerCase();
    const min=minPrice===''?null:Number(minPrice);
    const max=maxPrice===''?null:Number(maxPrice);
    const list=products.filter(p=>{
      const price=priceFor(p);
      const onOffer=Number(p.discount_price)>0&&Number(p.discount_price)<Number(p.price);
      return (category==='الكل'||p.category===category)
        &&(!showFavorites||favoriteIds.includes(p.id))
        &&(!selectedOccasion||(p.occasions||[]).includes(selectedOccasion))
        &&(!needle||[p.name_ar,p.name_en,p.description_ar,p.description_en,p.category,p.category_en].some(v=>String(v||'').toLocaleLowerCase().includes(needle)))
        &&(!availableOnly||!soldOut(p))
        &&(min===null||(!Number.isNaN(min)&&price>=min))
        &&(max===null||(!Number.isNaN(max)&&price<=max))
        &&(catalogMode==='all'||(catalogMode==='featured'&&p.is_featured)||(catalogMode==='new'&&isNewProduct(p))||(catalogMode==='offers'&&onOffer));
    });
    return [...list].sort((a,b)=>sortBy==='price-low'?priceFor(a)-priceFor(b):sortBy==='price-high'?priceFor(b)-priceFor(a):new Date(b.created_at)-new Date(a.created_at));
  },[products,category,query,sortBy,lang,showFavorites,favoriteIds,selectedOccasion,catalogMode,availableOnly,minPrice,maxPrice]);
  async function saveProduct(e){e.preventDefault();if(!supabase)return;setBusy(true);const {image_url,category,...fields}=form;const {data:cat}=await supabase.from('categories').select('id').eq('name_ar',category).maybeSingle();const payload={...fields,category_id:cat?.id||null,price:Number(form.price),stock_quantity:Number(form.stock_quantity),is_available:Boolean(form.is_available),status:'published'};let result=editing?await supabase.from('products').update(payload).eq('id',editing).select('id').single():await supabase.from('products').insert(payload).select('id').single();if(result.error){setBusy(false);setNotice('لم يتم حفظ المنتج: '+result.error.message);return;}if(image_url){await supabase.from('product_images').delete().eq('product_id',result.data.id);const imgResult=await supabase.from('product_images').insert({product_id:result.data.id,url:image_url,is_main:true,sort_order:0});if(imgResult.error){setBusy(false);setNotice('تم حفظ المنتج لكن تعذّر حفظ الصورة: '+imgResult.error.message);return;}}setBusy(false);setNotice('تم حفظ المنتج');setEditing(null);setForm({name_ar:'',description_ar:'',price:'',stock_quantity:'0',category:'ديكور المنزل',image_url:'',is_available:true,status:'published'});await loadProducts();}
  async function deleteProduct(id){if(!confirm('تأكيد حذف المنتج؟'))return;const {error}=await supabase.from('products').delete().eq('id',id);setNotice(error?'تعذّر حذف المنتج':'تم حذف المنتج');loadProducts();}
  function editProduct(p){setEditing(p.id);setForm({name_ar:p.name_ar||'',description_ar:p.description_ar||'',price:String(p.price||''),stock_quantity:String(p.stock_quantity||0),category:p.category||'ديكور المنزل',image_url:p.image_url||'',is_available:p.is_available!==false,status:'published'});window.scrollTo(0,0);}
  const featuredVases=products.filter(p=>p.is_featured).slice(0,4);
  const latestProducts=products.slice(0,4);
  const customerReviewAverage=customerReviews.length?customerReviews.reduce((sum,review)=>sum+(Number(review.rating)||0),0)/customerReviews.length:0;
  const visibleCustomerGallery=customerGallery.filter(item=>Boolean(item.image_url));
  const heroFallbackProducts=products.filter(p=>!soldOut(p)&&p.image_url).slice(0,3);
  const displayHeroImages=heroImages.map((image,index)=>image||heroFallbackProducts[index]?.image_url||'');
  const subtotal=cart.reduce((sum,p)=>sum+Number(p.unit_price??priceFor(p))*p.qty,0);
  const total=subtotal+deliveryFee;
  const copy = COPY[lang];
  const direction = lang === 'ar' ? 'rtl' : 'ltr';
  const categoryText = value => (lang === 'en' ? (CATEGORY_EN[value] || value) : value);
  async function encodeCustomerFile(file){
    if(!file)return null;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error(lang==='ar'?'اختاري صورة بصيغة JPG أو PNG أو WebP.':'Choose a JPG, PNG or WebP image.');
    if(file.size>5*1024*1024)throw new Error(lang==='ar'?'حجم الصورة يجب ألا يتجاوز 5MB.':'Image size must be 5MB or less.');
    return await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,type:file.type,data:reader.result});reader.onerror=()=>reject(new Error('تعذّرت قراءة الصورة.'));reader.readAsDataURL(file);});
  }
  async function sendCustomerSubmission(kind,payload,file){
    if(!supabase)throw new Error(lang==='ar'?'الخدمة غير متصلة حالياً.':'The service is not connected.');
    const {data,error}=await supabase.functions.invoke('customer-submissions',{body:{kind,payload,file:await encodeCustomerFile(file),website:websiteTrap}});
    if(error)throw error;
    if(data?.error)throw new Error(data.error);
    if(!data?.ok)throw new Error(lang==='ar'?'تعذّر حفظ الطلب.':'Could not save your request.');
  }
  async function submitMessage(e){
    e.preventDefault();if(contactBusy)return;setContactBusy(true);setContactNotice('');
    try{await sendCustomerSubmission('message',messageForm,contactFile);setMessageForm({name:'',phone:'',email:'',subject:'',message:''});setContactFile(null);setWebsiteTrap('');setContactNotice(lang==='ar'?'وصلتنا رسالتك بنجاح. سنتواصل معك قريباً.':'Your message was received. We will get back to you soon.');}
    catch(error){setContactNotice(error.message|| (lang==='ar'?'تعذّر إرسال الرسالة. حاولي مجدداً.':'Could not send the message. Please try again.'));}
    finally{setContactBusy(false);}
  }
  async function submitReview(e){
    e.preventDefault();if(reviewBusy)return;
    if(!reviewForm.name.trim()||reviewForm.comment.trim().length<5){setReviewNotice(lang==='ar'?'يرجى إدخال الاسم ورأي من 5 أحرف على الأقل.':'Please enter your name and a review of at least 5 characters.');return;}
    setReviewBusy(true);setReviewNotice('');
    try{
      await sendCustomerSubmission('review',reviewForm,reviewFile);
      setReviewForm({name:'',phone:'',title:'',comment:'',rating:5,product_id:'',share_to_gallery:false,caption:''});setReviewFile(null);
      setReviewNotice(lang==='ar'?'وصل تقييمك! سيظهر بعد مراجعته والموافقة عليه.':'Thank you! Your review will appear after approval.');
    }catch(error){setReviewNotice(error.message|| (lang==='ar'?'تعذّر إرسال التقييم.':'Could not submit your review.'));}
    finally{setReviewBusy(false);}
  }
  async function submitGallery(e){
    e.preventDefault();if(galleryBusy)return;
    if(!galleryFile){setGalleryNotice(lang==='ar'?'اختاري صورة للمنتج أولاً.':'Please choose a product photo first.');return;}
    setGalleryBusy(true);setGalleryNotice('');
    try{
      await sendCustomerSubmission('gallery',galleryForm,galleryFile);
      setGalleryForm({name:'',phone:'',caption:''});setGalleryFile(null);
      setGalleryNotice(lang==='ar'?'وصلت صورتك! ستظهر في المعرض بعد الموافقة عليها.':'Photo received! It will appear after approval.');
    }catch(error){setGalleryNotice(error.message|| (lang==='ar'?'تعذّر إرسال الصورة.':'Could not submit the photo.'));}
    finally{setGalleryBusy(false);}
  }
  async function submitCustomRequest(e){
    e.preventDefault();if(customBusy)return;setCustomBusy(true);setCustomNotice('');
    try{const requestPayload={...customForm,idea:[customForm.product_type&&('نوع القطعة: '+customForm.product_type),customForm.occasion&&('المناسبة: '+customForm.occasion),customForm.wording&&('الاسم أو العبارة: '+customForm.wording),customForm.date&&('التاريخ المطلوب: '+customForm.date),customForm.idea].filter(Boolean).join('\\n')};await sendCustomerSubmission('custom_request',requestPayload,customFile);setCustomForm({name:'',phone:'',email:'',product_type:'',occasion:'',wording:'',date:'',idea:'',size:'',colors:'',budget:''});setCustomFile(null);setWebsiteTrap('');setCustomNotice(lang==='ar'?'تم استلام طلبك المخصص. سنتواصل معك لمناقشة التفاصيل.':'Your custom request was received. We will contact you to discuss the details.');}
    catch(error){setCustomNotice(error.message|| (lang==='ar'?'تعذّر إرسال الطلب. حاولي مجدداً.':'Could not send the request. Please try again.'));}
    finally{setCustomBusy(false);}
  }
  const faqItems=lang==='ar'?[
    ['كيف يتم تأكيد الطلب والتوصيل؟',deliveryPolicy||'بعد إرسال الطلب، نتابع معك عبر واتساب لتأكيد القطع والعنوان وتفاصيل التوصيل قبل التجهيز.'],
    ['ما طرق الدفع المتاحة؟',paymentPolicy||'يمكن الدفع نقداً عند الاستلام أو التحويل يدوياً عبر Whish Money. في حالة التحويل، يتم التواصل معك للتحقق منه قبل تأكيد الطلب.'],
    ['هل يمكن طلب قطعة بتصميم خاص؟','نعم، أرسلي فكرة القطعة والمقاس والألوان والميزانية التقريبية من نموذج الطلب المخصص.'],
    ['كيف أعتني بقطع الجبس والريزن؟','تختلف العناية حسب الخامة والتشطيب؛ راجعي تعليمات العناية الموجودة في تفاصيل كل قطعة أو اسألي فريق قطرة فن.'],
    ['ماذا لو أردت تعديل أو إلغاء طلب؟',returnsPolicy||'تواصلي معنا عبر واتساب بأسرع وقت، وسنراجع حالة الطلب وإمكانية التعديل.']
  ]:[
    ['How are orders and delivery confirmed?',deliveryPolicy||'After you submit an order, we follow up on WhatsApp to confirm the pieces, address and delivery details before preparation.'],
    ['Which payment methods are available?',paymentPolicy||'Choose cash on delivery or manual Whish Money transfer. Manual transfers are checked with you before the order is confirmed.'],
    ['Can I request a custom piece?','Yes. Share your idea, size, colors and approximate budget through the custom request form.'],
    ['How should I care for gypsum and resin pieces?','Care depends on the material and finish. Check each product’s care notes or contact us for guidance.'],
    ['Can I change or cancel an order?',returnsPolicy||'Contact us on WhatsApp as soon as possible and we will review the order status and available options.']
  ];
  async function checkout(e){
    e.preventDefault();
    if(!supabase){setNotice(lang==='en'?'The store is not connected to the database.':'المتجر غير متصل بقاعدة البيانات حالياً.');return;}
    if(!cart.length||placingOrder)return;
    setPlacingOrder(true);
    setNotice('');
    try{
      const {data:placed,error}=await supabase.rpc('create_store_order',{
        p_order:{
          customer_name:customer.name.trim(),
          phone:customer.phone.trim(),
          city:customer.city.trim()||null,
          address:customer.address.trim()||null,
          notes:customer.notes.trim()||null,
          payment_method:checkoutPayment,
          items:cart.map(p=>({
            product_id:p.id,
            quantity:p.qty,
            personalization:p.personalization||null
          }))
        }
      });
      if(error)throw error;
      if(!placed?.order_number)throw new Error('تعذّر تأكيد رقم الطلب من قاعدة البيانات.');
      const newline=String.fromCharCode(10);
      const lines=(placed.items||[]).map(item=>{
        const name=lang==='en'?(item.name_en||item.name_ar):item.name_ar;
        return `• ${name} × ${item.quantity} — ${money(item.line_total)}${item.personalization?`${newline}  ${copy.personalize}: ${item.personalization}`:''}`;
      }).join(newline);
      const serverSubtotal=Number(placed.subtotal||0);
      const serverFee=Number(placed.delivery_fee||0);
      const serverTotal=Number(placed.total||0);
      const message=lang==='en'
        ?[`Hello, I would like to confirm order ${placed.order_number}.`,`Name: ${customer.name}`,`Phone: ${customer.phone}`,`City: ${customer.city||'Not specified'}`,`Address: ${customer.address||'To be confirmed'}`,customer.notes?`Notes: ${customer.notes}`:null,'Items:',lines,`${copy.subtotal}: ${money(serverSubtotal)}`,`${copy.deliveryFeeLabel}: ${serverFee>0?money(serverFee):copy.free}`,`Total: ${money(serverTotal)}`,'Payment: '+(checkoutPayment==='whish_manual'?'Whish Money (manual transfer)':'Cash on delivery')].filter(Boolean).join(newline)
        :[`مرحباً، أريد تأكيد الطلب رقم ${placed.order_number}.`,`الاسم: ${customer.name}`,`الهاتف: ${customer.phone}`,`المدينة: ${customer.city||'غير محددة'}`,`العنوان: ${customer.address||'سأحدده لاحقاً'}`,customer.notes?`ملاحظات: ${customer.notes}`:null,'القطع:',lines,`${copy.subtotal}: ${money(serverSubtotal)}`,`${copy.deliveryFeeLabel}: ${serverFee>0?money(serverFee):copy.free}`,`المجموع: ${money(serverTotal)}`,'طريقة الدفع: '+(checkoutPayment==='whish_manual'?'Whish Money — تحويل يدوي إلى 76080540':'الدفع عند الاستلام')].filter(Boolean).join(newline);
      setCart([]);setCheckoutOpen(false);setCartOpen(false);
      setCustomer({name:'',phone:'',city:'',address:'',notes:''});
      setDeliveryFee(serverFee);
      window.location.assign(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`);
    }catch(error){
      const raw=error?.message||'';
      const friendly=raw.includes('الكمية المتوفرة')||raw.includes('غير متاحة')||raw.includes('غير كافية')
        ?raw
        :(lang==='en'?'We could not create the order. Please review the details and try again.':'تعذّر تسجيل الطلب. يرجى مراجعة البيانات والمحاولة مجدداً.');
      setNotice(friendly);
    }finally{
      setPlacingOrder(false);
    }
  }
  if(admin)return <Suspense fallback={<main className="admin-login-page"><div className="admin-login-card"><span className="admin-kicker">DROP OF ART</span><h1>جارٍ فتح مساحة المالكة…</h1></div></main>}><AdminDashboard supabase={supabase} session={session} isOwner={isOwner} email={email} setEmail={setEmail} otpSent={otpSent} resetLogin={()=>{setOtpSent(false);setNotice('')}} notice={notice} setNotice={setNotice} busy={busy} setBusy={setBusy} signInWithGoogle={signInWithGoogle} signInWithEmail={signInWithEmail} verifyOwnerOtp={verifyOwnerOtp} signInWithPassword={signInWithPassword} setOwnerPassword={setOwnerPassword} needsPasswordSetup={Boolean(session?.user && session.user.user_metadata?.password_login_enabled !== true)} lang={lang} setLang={setLang} signOut={signOut} loadProducts={loadProducts} storePath={STORE_PATH}/></Suspense>;
  return <div className={`site marketplace-storefront page-${page}`} dir={direction} lang={lang}>
    {introVisible&&<div className="doa-intro-loader" role="status" aria-label="DROP OF ART"><img src={BASE_PATH + '/drop-of-art-logo-v2.webp'} alt=""/><span>DROP OF ART</span><i/></div>}
    <span className="doa-cursor" aria-hidden="true"/>
    <a className="skip-link" href="#shop" onClick={e=>{e.preventDefault();goPage('shop')}}>{lang==='ar'?'تخطي إلى المتجر':'Skip to shop'}</a>
    <div className="announcement"><span>{copy.top}</span><i>✦</i><span>{copy.top2}</span></div>
    <header className={headerScrolled?"header is-scrolled":"header"}>
      <button className="icon-btn mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label={copy.menu} aria-expanded={menuOpen}>{menuOpen?<X size={20}/>:<img className="mobile-menu-logo" src={BASE_PATH + '/drop-of-art-logo-v2.webp'} alt="" aria-hidden="true"/>}</button>
      <a className="brand" href={STORE_PATH} onClick={e=>{e.preventDefault();goStore()}} aria-label="Drop of Art">
        <img className="brand-logo" src={BASE_PATH + '/drop-of-art-logo-v2.webp'} alt="قطرة فن DROP OF ART by Hadeel"/>
      </a>
      <label className="market-header-search">
        <Search size={18}/>
        <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')goPage('shop')}} placeholder={lang==='ar'?'ابحثي عن قطعة أو هدية…':'Search pieces and gifts…'} aria-label={lang==='ar'?'البحث عن المنتجات':'Search products'}/>
        <kbd>⌕</kbd>
      </label>
      <nav className={menuOpen?'nav open':'nav'} aria-label={lang==='ar'?'التنقل الرئيسي':'Main navigation'}>
        <a href="#home" aria-current={page==='home'?'page':undefined} onClick={e=>{e.preventDefault();goPage('home')}}>{lang==='ar'?'الرئيسية':'Home'}</a>
        <a href="#shop" aria-current={page==='shop'?'page':undefined} onClick={e=>{e.preventDefault();goPage('shop')}}>{copy.shop}</a>
        <a href="#collections" aria-current={page==='collections'?'page':undefined} onClick={e=>{e.preventDefault();goPage('collections')}}>{lang==='ar'?'المجموعات':'Collections'}</a>
        <a href="#contact" aria-current={page==='contact'?'page':undefined} onClick={e=>{e.preventDefault();goPage('contact')}}>{copy.contact}</a>
        <button type="button" onClick={()=>{setCatalogMode('featured');goPage('shop')}}>{lang==='ar'?'مختاراتنا':'Featured'}</button>
        <button type="button" onClick={()=>{setCatalogMode('new');goPage('shop')}}>{lang==='ar'?'وصل حديثاً':'New arrivals'}</button>
        <button type="button" onClick={()=>{setCatalogMode('offers');goPage('shop')}}>{lang==='ar'?'العروض':'Offers'}</button>
        <button type="button" className="nav-track-order" onClick={()=>{setTrackOrderOpen(true);setMenuOpen(false);setTrackingResult(null);setTrackingError('');}}>{lang==='ar'?'تتبّع طلبك':'Track order'}</button>
      </nav>
      <div className="head-actions">
        <button className="language-toggle" onClick={()=>setLang(lang==='ar'?'en':'ar')} aria-label={copy.switchLanguage}>{lang==='ar'?'EN':'عربي'}</button>
        <button type="button" className="icon-btn favorite-header-trigger" onClick={()=>{setShowFavorites(v=>!v);setSelectedOccasion('');goPage('shop');}} aria-label={lang==='ar'?'المنتجات المحفوظة':'Saved pieces'}><Heart fill={showFavorites?'currentColor':'none'}/><i>{favoriteIds.length}</i></button>
         <button type="button" className="icon-btn cart-trigger" onClick={()=>setCartOpen(true)} aria-label={copy.cart + ' (' + cart.reduce((n,p)=>n+p.qty,0) + ')'}><ShoppingBag aria-hidden="true"/><span className="cart-trigger-label">{lang==='ar'?'السلة':'Bag'}</span><i aria-live="polite" aria-atomic="true">{cart.reduce((n,p)=>n+p.qty,0)}</i></button>
      </div>
    </header>
    <nav className="market-category-nav" aria-label={lang==='ar'?'تصفّح المجموعات':'Browse collections'}>
      <button type="button" className={category==='الكل'?'is-active':''} onClick={()=>{setCategory('الكل');setCatalogMode('all');goPage('shop')}}>{lang==='ar'?'كل القطع':'All pieces'}</button>
      {categories.slice(0,8).map(c=><button type="button" key={c.id} className={category===c.name_ar?'is-active':''} onClick={()=>{setCategory(c.name_ar);setCatalogMode('all');setShowFavorites(false);goPage('shop')}}>{lang==='en'?(c.name_en||c.name_ar):c.name_ar}</button>)}
      <button type="button" onClick={()=>{setTrackOrderOpen(true);setTrackingResult(null);setTrackingError('')}}>{lang==='ar'?'تتبّع طلب':'Track order'}</button>
    </nav>

    {cart.length>0&&!cartOpen&&<button type="button" className="mobile-cart-reopen" onClick={()=>setCartOpen(true)} aria-label={copy.cartTitle+' ('+cart.reduce((n,p)=>n+p.qty,0)+')'}><ShoppingBag aria-hidden="true"/><span>{lang==='ar'?'السلة':'Bag'}</span><b>{cart.reduce((n,p)=>n+p.qty,0)}</b></button>}

    {page==='collections'&&<section className="collections-page" id="collections-page" data-reveal>
      <div className="collections-page-heading">
        <span className="eyebrow">{lang==='ar'?'اكتشفي مجموعات قطرة فن':'DISCOVER DROP OF ART'}</span>
        <h1>{lang==='ar'?'تسوّقي حسب المجموعة':'Shop by collection'}</h1>
        <p>{lang==='ar'?'اختاري المجموعة الأقرب إلى ذوقك، واستكشفي القطع الحقيقية المتاحة في المتجر.':'Explore each collection and discover the real pieces currently published in our store.'}</p>
      </div>
      <div className="collections-page-toolbar">
        <span>{categories.length} {lang==='ar'?'مجموعات':'collections'}</span>
        <button type="button" onClick={()=>{setCategory('الكل');setCatalogMode('all');setShowFavorites(false);goPage('shop')}}>{lang==='ar'?'عرض كل المنتجات':'Shop all pieces'} <ArrowLeft size={16}/></button>
      </div>
      <div className="collections-page-grid">
        {categories.map((c,index)=>{
          const items=products.filter(p=>p.category===c.name_ar);
          const sample=items.find(p=>p.image_url);
          const image=c.image_url||sample?.image_url||'';
          return <article className="collections-page-card" key={c.id}>
            <button type="button" className="collections-page-card-image" onClick={()=>{setCategory(c.name_ar);setCatalogMode('all');setShowFavorites(false);goPage('shop')}} aria-label={lang==='ar'?'استكشاف '+c.name_ar:'Explore '+(c.name_en||c.name_ar)}>
              {image?<img src={image} alt="" loading="lazy" decoding="async" onError={markImageUnavailable}/>:<span className="collections-page-placeholder"><i>✳</i><b>DROP OF ART</b></span>}
              <span className="collections-page-index">0{index+1}</span>
              <span className="collections-page-discover">{lang==='ar'?'اكتشفي المجموعة':'Explore collection'} <ArrowLeft size={15}/></span>
            </button>
            <div className="collections-page-card-info">
              <div><h2>{lang==='en'?(c.name_en||c.name_ar):c.name_ar}</h2><small>{items.length} {lang==='ar'?'قطع':'pieces'}</small></div>
              <button type="button" onClick={()=>{setCategory(c.name_ar);setCatalogMode('all');setShowFavorites(false);goPage('shop')}} aria-label={lang==='ar'?'عرض المجموعة':'View collection'}><ArrowUpLeft size={19}/></button>
            </div>
          </article>;
        })}
      </div>
      {categories.length===0&&<div className="collections-page-empty">{lang==='ar'?'ستظهر المجموعات هنا عند تفعيلها من لوحة التحكم.':'Collections will appear here once enabled in the owner dashboard.'}</div>}
    </section>}
    <section className="doa-hero" id="home" data-reveal>
      <div className="doa-hero-copy">
        <div className="doa-hero-kicker"><span className="doa-kicker-mark">✳</span><span>{lang==='ar'?'فنّ يدوي من لبنان':'HANDMADE IN LEBANON'}</span><i></i><small>DROP OF ART</small></div>
        <h1>{lang==='ar'?<>لكل قطعة حكاية،<br/><em>وفي كل تفصيل فنّ.</em></>:<>Every piece tells<br/><em>a story of its own.</em></>}</h1>
        <p>{lang==='ar'?'قطع فنية وهدايا مصنوعة يدوياً من الجبس والريزن والكونكريت، بتصاميم تحمل لمستك وترافق لحظاتك.':'Handmade art and thoughtful gifts in gypsum, resin and concrete — designed to bring a personal touch to the moments that matter.'}</p>
        <div className="doa-hero-actions">
          <a className="doa-button-primary" href="#shop" onClick={e=>{e.preventDefault();goPage('shop')}}>{lang==='ar'?'تصفّحي المجموعة':'Shop the collection'}<ArrowLeft size={17}/></a>
          <a className="doa-button-secondary" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(lang==='ar'?'مرحباً قطرة فن، أود الاستفسار عن طلب قطعة مخصصة.':'Hello Drop of Art, I would like to ask about a custom piece.')}`} target="_blank" rel="noreferrer" aria-label={lang==='ar'?'اطلبي عبر واتساب':'Order on WhatsApp'}>{lang==='ar'?'اطلبي عبر واتساب':'Order on WhatsApp'}<MessageCircle size={16}/></a>
        </div>
        <div className="doa-hero-signature"><span>01</span><i></i><p>{lang==='ar'?'كل قطعة إلها حكاية، وكل تفصيل فيه لمسة فن.':'Every piece has a story. Every detail has an artistic touch.'}</p></div>
      </div>
      <div className="doa-hero-visual">
        <div className="doa-hero-orbit doa-orbit-one"></div><div className="doa-hero-orbit doa-orbit-two"></div>
        <figure className="doa-hero-photo doa-hero-photo-main">
          {displayHeroImages[0]?<img src={displayHeroImages[0]} alt={lang==='ar'?'تفاصيل فنية من عالم الحِرف اليدوية':'An editorial view of handmade art'} fetchPriority="high" decoding="async"/>:<div className="doa-hero-placeholder"><Sparkles/><span>DROP OF ART</span></div>}
        </figure>
        <figure className="doa-hero-photo doa-hero-photo-side">
          {displayHeroImages[1]?<img src={displayHeroImages[1]} alt={lang==='ar'?'إلهام من فن الريزن والديكور':'Resin and decor inspiration'} loading="lazy" decoding="async"/>:<div className="doa-hero-placeholder"><Sparkles/></div>}
        </figure>
        <figure className="doa-hero-photo doa-hero-photo-small">
          {displayHeroImages[2]?<img src={displayHeroImages[2]} alt={lang==='ar'?'تفاصيل من عالم القطع الفنية':'Details from the world of art'} loading="lazy" decoding="async"/>:<div className="doa-hero-placeholder"><Sparkles/></div>}
        </figure>
        <div className="doa-hero-seal"><span>MADE</span><b>WITH</b><span>CARE</span><i>✳</i></div>
        <div className="doa-hero-visual-caption"><span>THE ART OF GIVING</span><i>—</i><span>LEBANON</span></div>
      </div>
      <div className="doa-hero-bottomline"><span>GYPSUM · RESIN · CONCRETE</span><i></i><span>{lang==='ar'?'صناعة يدوية بلمسة شخصية':'HANDCRAFTED WITH A PERSONAL TOUCH'}</span></div>
    </section>

    <section className="doa-category-index" id="collections" aria-label={lang==='ar'?'تصفّحي حسب الفئة':'Browse by category'} data-reveal>
      <div className="doa-category-heading">
        <div><span className="doa-section-kicker">{lang==='ar'?'اكتشفي عالم قطرة فن':'DISCOVER DROP OF ART'}</span><h2>{lang==='ar'?'لكل فكرة، فئة من الفن':'A collection for every idea'}</h2><p>{lang==='ar'?'اختاري نوع القطع التي تبحثين عنها وابدئي الاستكشاف.':'Choose the kind of piece you have in mind and start exploring.'}</p></div>
        <a href="#shop">{lang==='ar'?'كل القطع':'All pieces'}<ArrowLeft size={16}/></a>
      </div>
      <div className="doa-category-list">
        {categories.map((c,index)=>{
          const categoryProduct=products.find(p=>p.category===c.name_ar&&p.image_url);
          const categoryCount=products.filter(p=>p.category===c.name_ar).length;
          return <button type="button" key={c.id} className="doa-category-link" onClick={()=>{setCategory(c.name_ar);setShowFavorites(false);setSelectedOccasion('');goPage('shop');}}>
            <span className="doa-category-number">{String(index+1).padStart(2,'0')} <i> / {lang==='ar'?'المجموعة':'THE COLLECTION'}</i></span>
            {categoryProduct?.image_url?<img className="doa-category-image" src={categoryProduct.image_url} alt="" loading="lazy" decoding="async"/>:<span className="doa-category-art" aria-hidden="true"><b>DROP<br/>OF ART</b><i>✳</i></span>}
            <span className="doa-category-copy"><b>{lang==='en'?(c.name_en||c.name_ar):c.name_ar}</b><small>{categoryCount?categoryCount+' '+(lang==='ar'?'قطع':'PIECES'):(lang==='ar'?'اكتشفي الفئة':'DISCOVER THE EDIT')}</small></span>
            <i className="doa-category-arrow"><ArrowUpLeft size={18}/></i>
          </button>;
        })}
      </div>
      <div className="doa-category-foot"><span>{lang==='ar'?'صُنع في لبنان':'MADE IN LEBANON'}</span><i>✳</i><span>{lang==='ar'?'قطع يدوية ومخصّصة':'HANDMADE & PERSONALIZED'}</span></div>
    </section>
    <section className="trust-panel" aria-label={lang==='ar'?'ما يميز قطرة فن':'The Drop of Art difference'} data-reveal>
      <div className="trust-item">
        <span aria-hidden="true">✦</span>
        <div><b>{lang==='ar'?'صناعة يدوية':'Handcrafted'}</b><small>{lang==='ar'?'اهتمام بكل تفصيل':'Care in every detail'}</small></div>
      </div>
      <div className="trust-item">
        <span aria-hidden="true">◇</span>
        <div><b>{lang==='ar'?'تفاصيل مخصصة':'Made personal'}</b><small>{lang==='ar'?'لمسات حسب فكرتك':'Personal touches'}</small></div>
      </div>
      <div className="trust-item">
        <span aria-hidden="true">⌂</span>
        <div><b>{lang==='ar'?'روح لبنانية':'Lebanese spirit'}</b><small>{lang==='ar'?'إبداع من لبنان':'Created in Lebanon'}</small></div>
      </div>
      <div className="trust-item">
        <span aria-hidden="true">♡</span>
        <div><b>{lang==='ar'?'تواصل مباشر':'Personal support'}</b><small>{lang==='ar'?'نحن هنا لمساعدتك':'Here to help you'}</small></div>
      </div>
    </section>
    <section className="craft-marquee" aria-label={lang==='ar'?'قطرة فن، صناعة يدوية في لبنان':'Drop of Art, handmade in Lebanon'} data-reveal>
      <div className="craft-marquee-track" dir="ltr">
        <span className="craft-marquee-set">
          <b className="craft-marquee-brand">Drop of Art</b><i aria-hidden="true">✦</i>
          <b>{lang==='ar'?'صُنع بحب في لبنان':'Handmade in Lebanon'}</b><i aria-hidden="true">✦</i>
          <b>{lang==='ar'?'لكل قطعة حكاية':'Every piece has a story'}</b><i aria-hidden="true">✦</i>
          <b>{lang==='ar'?'تفاصيل فنية مخصصة':'Artful details, made personal'}</b><i aria-hidden="true">✦</i>
        </span>
        <span className="craft-marquee-set" aria-hidden="true">
          <b className="craft-marquee-brand">Drop of Art</b><i>✦</i>
          <b>{lang==='ar'?'صُنع بحب في لبنان':'Handmade in Lebanon'}</b><i>✦</i>
          <b>{lang==='ar'?'لكل قطعة حكاية':'Every piece has a story'}</b><i>✦</i>
          <b>{lang==='ar'?'تفاصيل فنية مخصصة':'Artful details, made personal'}</b><i>✦</i>
        </span>
      </div>
    </section>
    {(productsLoading||featuredVases.length>0)&&<section className="featured-vases" id="vases" data-reveal>
      <div className="featured-vases-heading"><div><span className="eyebrow">{lang==='ar'?'المجموعة الأولى':'THE SIGNATURE COLLECTION'}</span><h2>{lang==='ar'?'مختارات من قطرة فن':'Selected by Drop of Art'}</h2><p>{lang==='ar'?'قطع اختيرت بعناية لتُبرز روح قطرة فن وتفاصيلها اليدوية.':'Thoughtfully selected pieces that express the spirit of Drop of Art.'}</p></div><a href="#shop">{lang==='ar'?'تصفّحي المجموعة':'Explore the collection'}<ArrowLeft size={16}/></a></div>
      {productsLoading?<div className="product-skeleton-grid">{[0,1,2,3].map(i=><div className="product-skeleton" key={i}><i/><b/><span/></div>)}</div>:featuredVases.length===0?<div className="featured-empty"><span>01</span><div><b>{lang==='ar'?'قطع جديدة قريباً':'New pieces coming soon'}</b><p>{lang==='ar'?'نحضّر المجموعة بعناية. ستظهر هنا القطع الحقيقية فور توفرها.':'We are preparing this collection with care. Real pieces will appear here as soon as they are available.'}</p></div></div>:<div className="product-grid featured-vases-grid">{featuredVases.map((p,index)=><article className="product-card doa-product-card" data-reveal style={{'--reveal-delay':`${index*100}ms`}} key={p.id}><button type="button" className={'favorite-toggle'+(favoriteIds.includes(p.id)?' is-favorite':'')} onClick={()=>toggleFavorite(p.id)} aria-label={favoriteIds.includes(p.id)?(lang==='ar'?'إزالة من المفضلة':'Remove from favourites'):(lang==='ar'?'إضافة للمفضلة':'Add to favourites')}><Heart fill={favoriteIds.includes(p.id)?'currentColor':'none'}/></button><button className={`product-visual${soldOut(p)?' is-sold-out':''}`} onClick={()=>openProduct(p)} aria-label={copy.details}><span className="product-image-stack">{p.image_url?<><img className="product-image-primary" loading="lazy" decoding="async" src={p.image_url} onError={markImageUnavailable} alt={lang==='en'?(p.name_en||p.name_ar):p.name_ar}/>{p.product_images?.filter(i=>i.url!==p.image_url)[0]&&<img className="product-image-secondary" loading="lazy" decoding="async" src={p.product_images.filter(i=>i.url!==p.image_url)[0].url} alt="" aria-hidden="true"/>}</>:<div className="placeholder-art"><Sparkles/></div>}</span><span className="product-card-badges">{soldOut(p)&&<i className="product-badge sold-out-badge">{lang==='ar'?'نفدت الكمية':'Sold out'}</i>}{!soldOut(p)&&p.is_featured&&<i className="product-badge featured-badge">{lang==='ar'?'مختارة':'Featured'}</i>}{!soldOut(p)&&isNewProduct(p)&&<i className="product-badge new-badge">{lang==='ar'?'جديد':'New'}</i>}</span><span className="product-view-label">{copy.details}<ArrowUpLeft size={15}/></span></button><div className="product-meta"><div className="product-copy"><span className="product-category">{lang==='en'?(p.category_en||'Gypsum Art'):(p.category||'فن الجفصين')}</span><button className="product-title" onClick={()=>openProduct(p)}>{lang==='en'?(p.name_en||p.name_ar):p.name_ar}</button></div><div className="product-price"><b>{money(priceFor(p))}</b></div><button className="quick-add" disabled={soldOut(p)} onClick={()=>addToCart(p)}>{soldOut(p)?(lang==='ar'?'غير متوفرة حالياً':'Currently unavailable'):<><Plus size={16}/>{copy.add}</>}</button></div></article>)}</div>}
    </section>}
    {latestProducts.length>0&&<section className="latest-arrivals-section" id="latest-arrivals" data-reveal>
      <div className="latest-arrivals-heading"><div><span className="eyebrow">{lang==='ar'?'وصلت حديثاً':'JUST ARRIVED'}</span><h2>{lang==='ar'?'أحدث القطع':'Latest additions'}</h2><p>{lang==='ar'?'اكتشفي أحدث الأعمال التي أُضيفت إلى مجموعة قطرة فن.':'Explore the newest pieces added to the Drop of Art collection.'}</p></div><a href="#shop">{lang==='ar'?'عرض كل المنتجات':'View all pieces'}<ArrowLeft size={16}/></a></div>
      <div className="latest-arrivals-grid">{latestProducts.map((p,index)=><article className="latest-arrival-card" key={p.id} style={{'--reveal-delay':`${index*80}ms`}}>
        <button type="button" className="latest-arrival-image" onClick={()=>openProduct(p)} aria-label={copy.details}>
          {p.image_url?<img src={p.image_url} alt={lang==='en'?(p.name_en||p.name_ar):p.name_ar} loading={index===0?'eager':'lazy'} decoding="async" onError={markImageUnavailable}/>:<span className="placeholder-art"><Sparkles/></span>}
          <span>{soldOut(p)?(lang==='ar'?'نفدت الكمية':'Sold out'):(lang==='ar'?'اكتشفي القطعة':'Discover piece')}</span>
        </button>
        <div className="latest-arrival-info"><small>{lang==='en'?(p.category_en||'Handmade art'):(p.category||'فن يدوي')}</small><button type="button" onClick={()=>openProduct(p)}>{lang==='en'?(p.name_en||p.name_ar):p.name_ar}</button><b>{money(priceFor(p))}</b><button type="button" className="latest-arrival-add" disabled={soldOut(p)} onClick={()=>addToCart(p)}>{soldOut(p)?(lang==='ar'?'غير متوفرة حالياً':'Unavailable'):(lang==='ar'?'إضافة إلى السلة':'Add to bag')}</button></div>
      </article>)}</div>
    </section>}
    {categories.filter(c=>products.some(p=>p.category===c.name_ar&&!soldOut(p))).slice(0,3).map((c,index)=>{
      const groupProducts=products.filter(p=>p.category===c.name_ar&&!soldOut(p)).slice(0,4);
      return <section className="market-collection-section" key={c.id} data-reveal>
        <div className="market-collection-heading">
          <div><span className="eyebrow">{lang==='ar'?'تصفّحي حسب المجموعة':'SHOP THE COLLECTION'} · 0{index+1}</span><h2>{lang==='en'?(c.name_en||c.name_ar):c.name_ar}</h2><p>{lang==='ar'?'قطع مختارة من هذه المجموعة، أضيفت من لوحة قطرة فن.':'Real pieces from this collection, published by Drop of Art.'}</p></div>
          <button type="button" onClick={()=>{setCategory(c.name_ar);setCatalogMode('all');goPage('shop')}}>{lang==='ar'?'عرض المجموعة':'View collection'} <ArrowLeft size={16}/></button>
        </div>
        <div className="market-collection-products">
          {groupProducts.map(p=><article className="market-mini-product" key={p.id}>
            <button type="button" className="market-mini-image" onClick={()=>openProduct(p)} aria-label={copy.details}>
              {p.image_url?<img src={p.image_url} alt={lang==='en'?(p.name_en||p.name_ar):p.name_ar} loading="lazy" onError={markImageUnavailable}/>:<span><Sparkles/></span>}
              {p.discount_price&&Number(p.discount_price)<Number(p.price)&&<i>{lang==='ar'?'عرض':'Sale'}</i>}
            </button>
            <div className="market-mini-info">
              <small>{lang==='en'?(c.name_en||c.name_ar):c.name_ar}</small>
              <button type="button" className="market-mini-title" onClick={()=>openProduct(p)}>{lang==='en'?(p.name_en||p.name_ar):p.name_ar}</button>
              <div className="market-mini-price">{p.discount_price&&Number(p.discount_price)<Number(p.price)?<><b>{money(p.discount_price)}</b><del>{money(p.price)}</del></>:<b>{money(p.price)}</b>}</div>
              <button type="button" className="market-mini-add" onClick={()=>((Array.isArray(p.color_options)&&p.color_options.length>0)||p.allow_personalization)?openProduct(p):addToCart(p)}>{((Array.isArray(p.color_options)&&p.color_options.length>0)||p.allow_personalization)?(lang==='ar'?'اختاري الخيارات':'Choose options'):(lang==='ar'?'أضيفي للسلة':'Add to bag')}</button>
            </div>
          </article>)}
        </div>
      </section>;
    })}

    <section className="brand-intro" id="brand-intro" data-reveal>
      <div className="brand-intro-kicker"><span>01 / {lang==='ar'?'الحكاية':'THE STORY'}</span><i>✦</i><span>{lang==='ar'?'قطرة فن':'DROP OF ART'}</span></div>
      <div className="brand-intro-main">
        <div className="brand-intro-heading"><span className="eyebrow">{lang==='ar'?'أكثر من مجرد هدية':'MORE THAN A GIFT'}</span><h2>{lang==='ar'?<>نحوّل التفاصيل الصغيرة<br/><em>إلى حكايات تبقى.</em></>:<>We turn little details<br/><em>into stories that stay.</em></>}</h2></div>
        <div className="brand-intro-copy"><p>{lang==='ar'?'قطرة فن علامة لبنانية للحرف اليدوية والهدايا الفنية. نؤمن أن الجمال يسكن في التفاصيل، لذلك نصنع قطعاً تحمل لمسة شخصية وروحاً دافئة، لترافق لحظاتكم وتحوّلها إلى ذكريات.':'Drop of Art is a Lebanese handmade art and gifting brand. We believe beauty lives in the details, creating thoughtful pieces with a personal touch and a warm spirit — made to accompany your moments and become lasting memories.'}</p><a href="#story">{lang==='ar'?'اكتشفي حكايتنا':'Discover our story'} <ArrowLeft size={16}/></a></div>
      </div>
      <div className="brand-values">
        <article><span>01</span><b>{lang==='ar'?'صُنع بحب':'Made with care'}</b><p>{lang==='ar'?'كل قطعة تبدأ بفكرة ولمسة من القلب.':'Every piece begins with an idea and a thoughtful touch.'}</p></article>
        <article><span>02</span><b>{lang==='ar'?'تفاصيل تشبهك':'Made personal'}</b><p>{lang==='ar'?'مساحة للتخصيص لتكون هديتك أقرب إليك.':'Personal touches that make each gift feel like yours.'}</p></article>
        <article><span>03</span><b>{lang==='ar'?'روح لبنانية':'Lebanese spirit'}</b><p>{lang==='ar'?'إبداع وحرف يدوية بروح من لبنان.':'Creative handmade work with a spirit rooted in Lebanon.'}</p></article>
      </div>
    </section>

    <section className="shop-section doa-catalog" id="shop" data-reveal>
      <div className="section-heading doa-catalog-heading">
        <div><span className="eyebrow">{copy.collection}</span><h2>{showFavorites?(lang==='ar'?'قطعك المحفوظة':'Your saved pieces'):copy.collectionTitle}</h2><p>{showFavorites?(lang==='ar'?'القطع التي حفظتِها على هذا الجهاز.':'Pieces saved on this device.'):copy.collectionBody}</p></div>
        <label className="search doa-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={copy.search}/></label>
      </div>
      <p className="catalog-result-count doa-result-count">{filtered.length} {copy.pieces}</p>
      <div className="catalog-service-notes">
        <p>{lang==='ar'?'توفّر القطعة وإمكانية التخصيص يحتاجان إلى تأكيد من المالكة قبل اعتماد الطلب.':'Piece availability and customization must be confirmed by the owner before an order is accepted.'}</p>
        {deliveryPolicy&&<p><b>{lang==='ar'?'نطاق التوصيل: ':'Delivery area: '}</b>{deliveryPolicy}</p>}
      </div>
      {(showFavorites||selectedOccasion)&&<button type="button" className="clear-special-filter" onClick={()=>{setShowFavorites(false);setSelectedOccasion('');setCategory('الكل');}}>{lang==='ar'?'عرض كل المنتجات ×':'Show all products ×'}</button>}
       <div className="catalog-feature-tabs" role="group" aria-label={lang==='ar'?'تصفية المجموعات':'Filter collections'}>
         {[
           ['all',lang==='ar'?'كل القطع':'All pieces'],
           ['featured',lang==='ar'?'مختارة':'Featured'],
           ['new',lang==='ar'?'وصل حديثاً':'New arrivals'],
           ['offers',lang==='ar'?'العروض':'Offers']
         ].map(([key,label])=><button type="button" key={key} className={catalogMode===key?'catalog-feature-tab active':'catalog-feature-tab'} onClick={()=>setCatalogMode(key)}>{label}</button>)}
       </div>
       <div className="catalog-filter-row">
         <label className="catalog-price-field"><span>{lang==='ar'?'السعر من':'Price from'}</span><input type="number" min="0" inputMode="decimal" value={minPrice} onChange={e=>setMinPrice(e.target.value)} placeholder="0"/></label>
         <label className="catalog-price-field"><span>{lang==='ar'?'إلى':'To'}</span><input type="number" min="0" inputMode="decimal" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder={lang==='ar'?'أي سعر':'Any'}/></label>
         <button type="button" className={availableOnly?'catalog-availability active':'catalog-availability'} aria-pressed={availableOnly} onClick={()=>setAvailableOnly(v=>!v)}>{lang==='ar'?'المتوفّر فقط':'In stock only'}</button>
         {(minPrice||maxPrice||availableOnly||catalogMode!=='all')&&<button type="button" className="catalog-clear-filters" onClick={()=>{setMinPrice('');setMaxPrice('');setAvailableOnly(false);setCatalogMode('all');}}>{lang==='ar'?'مسح الفلاتر':'Clear filters'}</button>}
       </div>
       <div className="catalog-toolbar"><div className="chips"><button className={category==='الكل'?'chip active':'chip'} onClick={()=>setCategory('الكل')}>{copy.all}</button>{categories.map(c=><button key={c.id} className={category===c.name_ar?'chip active':'chip'} onClick={()=>setCategory(c.name_ar)}>{lang==='en'?(c.name_en||c.name_ar):c.name_ar}</button>)}</div><label className="sort-select"><SlidersHorizontal size={16}/><select value={sortBy} onChange={e=>setSortBy(e.target.value)} aria-label={copy.sort}><option value="newest">{copy.newest}</option><option value="price-low">{copy.priceLow}</option><option value="price-high">{copy.priceHigh}</option></select></label></div>
      {!hasSupabaseConfig?<div className="empty"><Package/><h3>{copy.setupTitle}</h3><p>{copy.setupBody}</p></div>:productsLoading?<div className="product-skeleton-grid">{[0,1,2,3,4,5].map(i=><div className="product-skeleton" key={i}><i/><b/><span/></div>)}</div>:productsLoadError?<div className="catalog-load-error" role="alert"><Package/><h3>{lang==='ar'?'تعذّر تحميل المنتجات':'Products could not be loaded'}</h3><p>{lang==='ar'?'هذه مشكلة اتصال أو صلاحيات، وليست دليلاً على أن المتجر فارغ.':'This is a connection or access issue, not proof that the shop is empty.'}</p><button type="button" onClick={loadProducts}>{lang==='ar'?'إعادة المحاولة':'Try again'}</button></div>:filtered.length===0?<div className="empty empty-catalog"><span className="empty-ornament"><Sparkles size={23}/></span><span className="empty-catalog-kicker">{lang==='ar'?'مجموعة قطرة فن':'THE DROP OF ART COLLECTION'}</span><h3>{query||category!=='الكل'?copy.emptyFilter:copy.emptyTitle}</h3><p>{query||category!=='الكل'?copy.emptyFilterBody:copy.emptyBody}</p><small>{copy.emptyNote}</small>{!query&&category==='الكل'&&<><div className="empty-catalog-details"><span>{lang==='ar'?'قطع يدوية':'HANDMADE PIECES'}</span><i>✦</i><span>{lang==='ar'?'طلبات مخصصة':'CUSTOM REQUESTS'}</span><i>✦</i><span>{lang==='ar'?'صُنع في لبنان':'MADE IN LEBANON'}</span></div><a className="empty-catalog-cta" href={'https://wa.me/'+whatsapp+'?text='+encodeURIComponent(lang==='ar'?'مرحباً قطرة فن، أود الاستفسار عن القطع المتاحة حالياً.':'Hello Drop of Art, I would like to ask about currently available pieces.')} target="_blank" rel="noreferrer">{lang==='ar'?'استفسري عبر واتساب':'Ask us on WhatsApp'}<MessageCircle size={15}/></a></>}</div>:<div className="product-grid">{filtered.map((p,index)=><article className="product-card" data-reveal style={{'--reveal-delay':`${Math.min(index,8)*65}ms`}} key={p.id}><button type="button" className={'favorite-toggle'+(favoriteIds.includes(p.id)?' is-favorite':'')} onClick={()=>toggleFavorite(p.id)} aria-label={favoriteIds.includes(p.id)?(lang==='ar'?'إزالة من المفضلة':'Remove from favourites'):(lang==='ar'?'إضافة للمفضلة':'Add to favourites')}><Heart fill={favoriteIds.includes(p.id)?'currentColor':'none'}/></button><button className={`product-visual${soldOut(p)?' is-sold-out':''}`} onClick={()=>openProduct(p)} aria-label={copy.details}><span className="product-image-stack">{p.image_url?<><img className="product-image-primary" loading="lazy" decoding="async" src={p.image_url} onError={markImageUnavailable} alt={lang==='en'?(p.name_en||p.name_ar):p.name_ar}/>{p.product_images?.filter(i=>i.url!==p.image_url)[0]&&<img className="product-image-secondary" loading="lazy" decoding="async" src={p.product_images.filter(i=>i.url!==p.image_url)[0].url} alt="" aria-hidden="true"/>}</>:<div className="placeholder-art"><Sparkles/></div>}</span><span className="product-card-badges">{soldOut(p)&&<i className="product-badge sold-out-badge">{lang==='ar'?'نفدت الكمية':'Sold out'}</i>}{!soldOut(p)&&p.is_featured&&<i className="product-badge featured-badge">{lang==='ar'?'مختارة':'Featured'}</i>}{!soldOut(p)&&isNewProduct(p)&&<i className="product-badge new-badge">{lang==='ar'?'جديد':'New'}</i>}</span><span className="product-view-label">{copy.details}<ArrowUpLeft size={15}/></span></button><div className="product-meta"><div className="product-copy"><span className="product-category">{lang==='en'?(p.category_en||categoryText(p.category)):p.category}</span><button className="product-title" onClick={()=>openProduct(p)}>{lang==='en'?(p.name_en||p.name_ar):p.name_ar}</button><p>{lang==='en'?(p.description_en||p.description_ar):p.description_ar}</p></div><div className="product-price">{p.discount_price&&Number(p.discount_price)<Number(p.price)?<><b>{money(p.discount_price)}</b><del>{money(p.price)}</del></>:<b>{money(p.price)}</b>}</div><button className="quick-add" disabled={soldOut(p)} onClick={()=>addToCart(p)}>{soldOut(p)?(lang==='ar'?'غير متوفرة حالياً':'Currently unavailable'):<><Plus size={16}/>{copy.add}</>}</button></div></article>)}</div>}
    </section>

    <section className="occasion-guide" aria-label={lang==='ar'?'اختاري حسب المناسبة':'Find a piece for the moment'} data-reveal>
      <div className="occasion-guide-head">
        <span className="eyebrow">{lang==='ar'?'اختاري حسب المناسبة':'MADE FOR YOUR MOMENTS'}</span>
        <h2>{lang==='ar'?'تفاصيل صغيرة… لمناسبات كبيرة':'Little details for meaningful moments'}</h2>
        <p>{lang==='ar'?'من هدية بسيطة إلى ذكرى تبقى، اكتشفي اللمسة المناسبة.':'From a thoughtful gift to a keepsake, find a detail that feels just right.'}</p>
      </div>
      <div className="occasion-guide-grid">{[
          ['birthday','عيد ميلاد','Birthday'],['engagement','خطوبة','Engagement'],['wedding','زواج','Wedding'],['newborn','مولود جديد','New baby'],
          ['new-home','بيت جديد','New home'],['loved-one','لشخص عزيز','Someone special'],['religious','مناسبات دينية','Religious occasions'],['personal','هدية شخصية','Personal gift']
        ].map(([key,ar,enLabel],index)=><button type="button" className={'occasion-tile'+(selectedOccasion===key?' is-selected':'')} key={key} onClick={()=>{setSelectedOccasion(key);setShowFavorites(false);setCategory('الكل');document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});}}>
          <span className="occasion-number">{String(index+1).padStart(2,'0')}</span><span className="occasion-symbol">✧</span>
          <b>{lang==='ar'?ar:enLabel}</b><small>{lang==='ar'?'اكتشفي القطع التي تم تحديدها لهذه المناسبة.':'Explore products tagged for this occasion.'}</small>
          <i>{lang==='ar'?'اكتشفي القطع':'Explore pieces'} <ArrowLeft size={15}/></i>
        </button>)}</div>
    </section>

    <section className="story" id="story" data-reveal>
      <div className="story-logo-wrap"><img src={BASE_PATH + '/drop-of-art-logo-v2.webp'} alt="Drop of Art"/></div>
      <div><span className="eyebrow">{copy.ourStory}</span><h2>{copy.storyTitle}</h2><p>{copy.storyBody}</p><a className="story-cta" href="#brand-intro">{lang==='ar'?'اكتشفي قصتنا':'Our story'}<ArrowLeft size={16}/></a></div>
    </section>
    <section className="craft-values" aria-label={lang==='ar'?'فلسفة قطرة فن':'The Drop of Art philosophy'} data-reveal>
      <div className="craft-values-heading"><span className="eyebrow">{lang==='ar'?'ما الذي يميّزنا':'THE DETAILS MATTER'}</span><h2>{lang==='ar'?'الفن في كل تفصيل':'Art lives in the details'}</h2></div>
      <div className="craft-values-grid">
        <article><span className="craft-value-icon"><Sparkles size={20}/></span><small>01 / {lang==='ar'?'اللمسة':'THE TOUCH'}</small><h3>{lang==='ar'?'تفاصيل مصنوعة بعناية':'Thoughtful details'}</h3><p>{lang==='ar'?'نهتم بالتفاصيل الصغيرة التي تمنح كل قطعة طابعها الخاص.':'We care about the small details that give every piece its own character.'}</p></article>
        <article><span className="craft-value-icon"><Package size={20}/></span><small>02 / {lang==='ar'?'الخامات':'THE MATERIALS'}</small><h3>{lang==='ar'?'خامات وتنسيقات فنية':'Artful materials'}</h3><p>{lang==='ar'?'من الجبس والريزن والكونكريت، نمنح الخامات مساحة لتتحول إلى قطع فنية.':'From gypsum and resin to concrete, materials become pieces with an artistic point of view.'}</p></article>
        <article><span className="craft-value-icon"><Pencil size={20}/></span><small>03 / {lang==='ar'?'التخصيص':'MADE PERSONAL'}</small><h3>{lang==='ar'?'فكرتك جزء من التصميم':'Your idea, part of the design'}</h3><p>{lang==='ar'?'نرحّب بالأفكار والطلبات المخصصة لتكون القطعة أقرب إلى ذوقك وحكايتك.':'Custom ideas help make a piece feel closer to your taste and your story.'}</p></article>
      </div>
    </section>

    <section className="craft-process-section" id="craft-process" data-reveal>
      <div className="craft-process-heading"><span className="eyebrow">{lang==='ar'?'من أيدينا إليك':'FROM OUR HANDS TO YOUR HOME'}</span><h2>{lang==='ar'?'الحكاية تبدأ من التفاصيل':'The making is part of the story'}</h2><p>{lang==='ar'?'لمحات حقيقية من مراحل العمل والخامات والتفاصيل التي تصنع الفرق.':'A closer look at real making stages, materials and thoughtful details.'}</p></div>
      {craftStories.length===0?<div className="craft-process-empty">{lang==='ar'?'سنشارك هنا مراحل صناعة القطع فور إضافة الصور والفيديوهات من لوحة التحكم.':'Behind-the-scenes photos and videos will appear here when added from the owner dashboard.'}</div>:<div className="craft-process-grid">{craftStories.map(item=><article key={item.id} className="craft-process-card">{item.media_url&&(item.media_type==='video'?<video src={item.media_url} controls playsInline preload="metadata"/>:<img src={item.media_url} loading="lazy" alt={lang==='en'?(item.title_en||item.title_ar):item.title_ar}/>)}<div><span>{item.material_ar||item.material_en||(lang==='ar'?'صناعة يدوية':'Handmade process')}</span><h3>{lang==='en'?(item.title_en||item.title_ar):item.title_ar}</h3><p>{lang==='en'?(item.description_en||item.description_ar):item.description_ar}</p></div></article>)}</div>}
    </section>
    {!customerContentLoading&&customerReviews.length>0&&<section className="customer-reviews-section" id="reviews" data-reveal>
      <div className="customer-section-heading"><span className="eyebrow">{lang==='ar'?'تجارب حقيقية من زبائننا':'REAL CUSTOMER EXPERIENCES'}</span><h2>{lang==='ar'?'ما رأيكم بقطرة فن؟':'What do you think of Drop of Art?'}</h2><p>{lang==='ar'?'يساعدنا كل رأي على تطوير عملنا وتعزيز تواصلنا معكم.':'Every genuine review helps us grow and improve.'}</p></div>
      <button type="button" className="review-summary review-summary-toggle" onClick={()=>setReviewsExpanded(v=>!v)} aria-expanded={reviewsExpanded}>
        <strong>{customerReviews.length?customerReviewAverage.toFixed(1):'—'}</strong>
        {customerReviews.length>0
          ? <span className="review-summary-stars" aria-label={lang==='ar'?'متوسط التقييم '+customerReviewAverage.toFixed(1)+' من 5':'Average rating '+customerReviewAverage.toFixed(1)+' out of 5'}>{'★'.repeat(Math.round(customerReviewAverage))}{'☆'.repeat(5-Math.round(customerReviewAverage))}</span>
          : <span className="review-summary-empty">{lang==='ar'?'لا توجد تقييمات منشورة بعد':'No published reviews yet'}</span>}
        <small>{customerReviews.length} {lang==='ar'?'تقييم منشور':'published reviews'}</small>
        <span className="review-toggle-action">{reviewsExpanded?(lang==='ar'?'إخفاء الآراء −':'Hide reviews −'):(customerReviews.length?(lang==='ar'?'عرض آراء الزبائن +':'Read customer reviews +'):(lang==='ar'?'كوني أول من يشارك تجربته +':'Be the first to share +'))}</span>
      </button>
      {reviewsExpanded&&<><div className="customer-review-grid">{customerReviews.map(review=><article className="customer-review-card" key={review.id}><div className="review-stars" aria-label={review.rating+' / 5'}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div>{review.title&&<h3>{review.title}</h3>}<p>{review.comment}</p>{review.image_url&&<img src={review.image_url} loading="lazy" alt={lang==='ar'?'صورة أرفقها الزبون':'Customer shared product'}/>}<b>{review.customer_name}</b><small>{new Date(review.created_at).toLocaleDateString(lang==='ar'?'ar-LB':'en-US')}</small>{review.admin_reply&&<blockquote>{lang==='ar'?'رد قطرة فن: ':'Drop of Art reply: '}{review.admin_reply}</blockquote>}</article>)}</div>
      <form className="customer-review-form" onSubmit={submitReview}>
        <h3>{lang==='ar'?'شاركونا تجربتكم':'Share your experience'}</h3>
        <label>{lang==='ar'?'اسمك':'Your name'}<input required maxLength="100" value={reviewForm.name} onChange={e=>setReviewForm(f=>({...f,name:e.target.value}))}/></label>
        <label>{lang==='ar'?'رقم الهاتف (اختياري لمنع التكرار)':'Phone (optional, for duplicate prevention)'}<input type="tel" value={reviewForm.phone} onChange={e=>setReviewForm(f=>({...f,phone:e.target.value}))}/></label>
        <label>{lang==='ar'?'المنتج (اختياري)':'Product (optional)'}<select value={reviewForm.product_id} onChange={e=>setReviewForm(f=>({...f,product_id:e.target.value}))}><option value="">{lang==='ar'?'تجربة عامة':'Overall experience'}</option>{products.map(p=><option key={p.id} value={p.id}>{p.name_ar}</option>)}</select></label>
        <label>{lang==='ar'?'عنوان اختياري':'Optional title'}<input maxLength="140" value={reviewForm.title} onChange={e=>setReviewForm(f=>({...f,title:e.target.value}))}/></label>
        <div className="review-rating-field"><span>{lang==='ar'?'تقييمك':'Your rating'}</span><div>{[1,2,3,4,5].map(star=><button type="button" key={star} onClick={()=>setReviewForm(f=>({...f,rating:star}))} aria-label={star+' stars'}><Star size={24} fill={reviewForm.rating>=star?'currentColor':'none'}/></button>)}</div></div>
        <label>{lang==='ar'?'اكتبي رأيك':'Your review'}<textarea required minLength="5" maxLength="2000" rows="4" value={reviewForm.comment} onChange={e=>setReviewForm(f=>({...f,comment:e.target.value}))}/></label>
        <label>{lang==='ar'?'صورة للقطعة (اختياري)':'Product photo (optional)'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setReviewFile(e.target.files?.[0]||null)}/></label>
        {reviewFile&&<label className="review-share-gallery"><input type="checkbox" checked={reviewForm.share_to_gallery} onChange={e=>setReviewForm(f=>({...f,share_to_gallery:e.target.checked}))}/>{lang==='ar'?'أسمح بعرض الصورة في معرض «قطرة فن في منازلكم» بعد الموافقة':'I allow this photo to appear in the customer gallery after approval'}</label>}
        <input className="customer-honeypot" tabIndex="-1" autoComplete="off" value={websiteTrap} onChange={e=>setWebsiteTrap(e.target.value)} aria-hidden="true"/>
        <button className="primary" disabled={reviewBusy}>{reviewBusy?(lang==='ar'?'جارٍ الإرسال…':'Sending…'):(lang==='ar'?'إرسال التقييم':'Submit review')}</button>
        {reviewNotice&&<p className="customer-form-notice" role="status">{reviewNotice}</p>}
        <small>{lang==='ar'?'لن يظهر التقييم أو الصورة للزوار قبل مراجعتها والموافقة عليها.':'Your review and photo stay private until approved by the store owner.'}</small>
      </form></>}
    </section>}
    {!customerContentLoading&&visibleCustomerGallery.length>0&&<section className="customer-gallery-section" id="customer-gallery" data-reveal>
      <div className="customer-section-heading"><span className="eyebrow">{lang==='ar'?'صور من منازلكم':'FROM YOUR HOMES'}</span><h2>{lang==='ar'?'قطرة فن في منازلكم ❤️':'Drop of Art in your homes ❤️'}</h2><p>{lang==='ar'?'صور حقيقية من زبائننا، بعد استلام القطع.':'Real customer photos shared after receiving their pieces.'}</p></div>
      <div className="customer-gallery-grid">{visibleCustomerGallery.map(item=><article key={item.id}><img src={item.image_url} loading="lazy" alt={item.caption||'Drop of Art customer photo'}/><div>{item.customer_name&&<b>{item.customer_name}</b>}{item.caption&&<p>{item.caption}</p>}</div></article>)}</div>
      <form className="customer-gallery-form" onSubmit={submitGallery}>
        <h3>{lang==='ar'?'شاركونا صورة قطعتكم في بيتكم':'Share your piece at home'}</h3>
        <label>{lang==='ar'?'الاسم (اختياري)':'Name (optional)'}<input maxLength="100" value={galleryForm.name} onChange={e=>setGalleryForm(f=>({...f,name:e.target.value}))}/></label>
        <label>{lang==='ar'?'تعليق (اختياري)':'Caption (optional)'}<textarea rows="2" maxLength="500" value={galleryForm.caption} onChange={e=>setGalleryForm(f=>({...f,caption:e.target.value}))}/></label>
        <label>{lang==='ar'?'صورة المنتج':'Product photo'}<input required type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setGalleryFile(e.target.files?.[0]||null)}/></label>
        <input className="customer-honeypot" tabIndex="-1" autoComplete="off" value={websiteTrap} onChange={e=>setWebsiteTrap(e.target.value)} aria-hidden="true"/>
        <button className="primary" disabled={galleryBusy}>{galleryBusy?(lang==='ar'?'جارٍ الرفع…':'Uploading…'):(lang==='ar'?'إرسال الصورة للمراجعة':'Submit photo for review')}</button>
        {galleryNotice&&<p className="customer-form-notice" role="status">{galleryNotice}</p>}
        <small>{lang==='ar'?'تُحفظ الصورة ولا تظهر إلا بعد موافقة صاحبة البراند.':'Photos are shown publicly only after owner approval.'}</small>
      </form>
    </section>}
    <section className="contact-experience" id="contact" data-reveal>
      <div className="contact-heading"><span className="eyebrow">{lang==='ar'?'نحن هنا لمساعدتك':'WE ARE HERE TO HELP'}</span><h2>{lang==='ar'?'لنتحدث عن فكرتك':'Let’s talk about your idea'}</h2><p>{lang==='ar'?'للاستفسارات أو لطلب قطعة مصمّمة خصيصاً لك، يسعدنا أن نسمع منك.':'For questions or a piece made especially for you, we would love to hear from you.'}</p></div>
      <div className="contact-studio">
        <div className="studio-intro">
          <span className="studio-kicker">{lang==='ar'?'استوديو قطرة فن':'THE DROP OF ART STUDIO'}</span>
          <h3>{lang==='ar'?'من أول فكرة… إلى قطعة تشبهك.':'From your first idea to a piece that feels like you.'}</h3>
          <p>{lang==='ar'?'أخبرينا عن فكرتك، وسنساعدك على اختيار الخامات والتفاصيل المناسبة لتحويلها إلى قطعة نصنعها يدوياً.':'Tell us what you have in mind. We will help shape the materials and details to bring your idea to life.'}</p>
          <a className="studio-main-cta" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(lang==='ar'?'مرحباً قطرة فن، لدي فكرة أرغب في مناقشتها معكم.':'Hello Drop of Art, I have an idea I would love to discuss.')}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/>{lang==='ar'?'ابدئي محادثة':'Start a conversation'}<ArrowLeft size={16}/></a>
          <small className="studio-response-note">{lang==='ar'?'تواصُل مباشر وبسيط عبر واتساب':'A simple, direct conversation on WhatsApp'}</small>
        </div>
        <div className="studio-journey">
          <article className="studio-step"><span>01</span><div><b>{lang==='ar'?'شارِكينا فكرتك':'Share your idea'}</b><p>{lang==='ar'?'أخبرينا عن المناسبة أو القطعة التي تتخيلينها.':'Tell us about the occasion or the piece you imagine.'}</p></div></article>
          <article className="studio-step"><span>02</span><div><b>{lang==='ar'?'نرسم التفاصيل معاً':'Shape the details together'}</b><p>{lang==='ar'?'نناقش الألوان والخامات والمقاس واللمسات الخاصة.':'We discuss colours, materials, size and personal touches.'}</p></div></article>
          <article className="studio-step"><span>03</span><div><b>{lang==='ar'?'نبدأ بصناعة حكايتك':'We create your piece'}</b><p>{lang==='ar'?'بعد الاتفاق على التفاصيل، نبدأ بتحضير قطعتك بعناية.':'Once the details are agreed, we carefully begin making your piece.'}</p></div></article>
          <div className="studio-note"><Sparkles size={17}/><span>{lang==='ar'?'تبدأ كل قطعة مخصصة بحوار، لا بنموذج طويل.':'Every custom piece starts with a conversation, not a long form.'}</span></div>
        </div>
      </div>
      <section className="custom-design-builder" id="custom-design">
        <div className="custom-design-heading"><span className="eyebrow">{lang==='ar'?'صمّمي قطعتك':'MAKE IT YOURS'}</span><h3>{lang==='ar'?'من فكرتك… إلى قطعة تعبّر عنك':'From your idea to a piece that feels like you'}</h3><p>{lang==='ar'?'اختاري التفاصيل الأساسية، وأخبرينا عن فكرتك. سنراجع الطلب ونتواصل معك قبل اعتماد التصميم.':'Choose the details and tell us your idea. We review every request and contact you before confirming the design.'}</p></div>
        <form className="custom-design-form" onSubmit={submitCustomRequest}>
          <label>{lang==='ar'?'اسمك':'Your name'}<input required maxLength="100" value={customForm.name} onChange={e=>setCustomForm(v=>({...v,name:e.target.value}))}/></label>
          <label>{lang==='ar'?'رقم الهاتف':'Phone number'}<input required type="tel" value={customForm.phone} onChange={e=>setCustomForm(v=>({...v,phone:e.target.value}))}/></label>
          <label>{lang==='ar'?'البريد الإلكتروني (اختياري)':'Email (optional)'}<input type="email" value={customForm.email} onChange={e=>setCustomForm(v=>({...v,email:e.target.value}))}/></label>
          <label>{lang==='ar'?'نوع القطعة':'Piece type'}<select value={customForm.product_type} onChange={e=>setCustomForm(v=>({...v,product_type:e.target.value}))}><option value="">{lang==='ar'?'اختاري نوع القطعة':'Choose a type'}</option>{[['فن الجفصين','Gypsum art'],['ريزن','Resin art'],['كونكريت','Concrete decor'],['هدية مخصصة','Personalised gift'],['توزيعات','Event favours'],['ديكور منزلي','Home decor'],['تصميم خاص','Custom design']].map(([ar,en])=><option key={ar} value={ar}>{lang==='ar'?ar:en}</option>)}</select></label>
          <label>{lang==='ar'?'المناسبة':'Occasion'}<select value={customForm.occasion} onChange={e=>setCustomForm(v=>({...v,occasion:e.target.value}))}><option value="">{lang==='ar'?'اختياري':'Optional'}</option>{[['عيد ميلاد','Birthday'],['خطوبة','Engagement'],['زواج','Wedding'],['مولود جديد','New baby'],['بيت جديد','New home'],['هدية شخصية','Personal gift'],['مناسبة دينية','Religious occasion'],['أخرى','Other']].map(([ar,en])=><option key={ar} value={ar}>{lang==='ar'?ar:en}</option>)}</select></label>
          <label>{lang==='ar'?'اللون أو الألوان':'Colour preferences'}<input value={customForm.colors} onChange={e=>setCustomForm(v=>({...v,colors:e.target.value}))} placeholder={lang==='ar'?'عاجي، زيتي، ذهبي…':'Ivory, sage, gold…'}/></label>
          <label>{lang==='ar'?'الحجم أو المقاس':'Size'}<input value={customForm.size} onChange={e=>setCustomForm(v=>({...v,size:e.target.value}))}/></label>
          <label>{lang==='ar'?'الاسم أو العبارة على القطعة':'Name or wording on the piece'}<input value={customForm.wording} onChange={e=>setCustomForm(v=>({...v,wording:e.target.value}))}/></label>
          <label>{lang==='ar'?'التاريخ المطلوب':'Needed by date'}<input type="date" value={customForm.date} onChange={e=>setCustomForm(v=>({...v,date:e.target.value}))}/></label>
          <label>{lang==='ar'?'الميزانية التقريبية':'Approximate budget'}<input value={customForm.budget} onChange={e=>setCustomForm(v=>({...v,budget:e.target.value}))} placeholder="$…"/></label>
          <label className="custom-design-full">{lang==='ar'?'أخبرينا عن فكرتك':'Tell us about your idea'}<textarea required minLength="5" rows="4" value={customForm.idea} onChange={e=>setCustomForm(v=>({...v,idea:e.target.value}))}/></label>
          <label className="custom-design-full">{lang==='ar'?'صورة مرجعية (اختياري)':'Reference image (optional)'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setCustomFile(e.target.files?.[0]||null)}/></label>
          <input className="customer-honeypot" tabIndex="-1" autoComplete="off" value={websiteTrap} onChange={e=>setWebsiteTrap(e.target.value)} aria-hidden="true"/>
          <button className="primary custom-design-full" disabled={customBusy}>{customBusy?(lang==='ar'?'جارٍ إرسال الطلب…':'Sending request…'):(lang==='ar'?'إرسال فكرة التصميم':'Send my design idea')} <ArrowLeft size={16}/></button>
          {customNotice&&<p className="customer-form-notice custom-design-full" role="status">{customNotice}</p>}
        </form>
      </section>
      <div className="faq-block"><div><span className="eyebrow">{lang==='ar'?'معلومات تهمك':'HELP & DETAILS'}</span><h3>{lang==='ar'?'أسئلة متكررة':'Frequently asked questions'}</h3></div><div className="faq-list">{faqItems.map(([question,answer],index)=><article className={faqOpen===index?'faq-item is-open':'faq-item'} key={question}><button type="button" onClick={()=>setFaqOpen(faqOpen===index?-1:index)} aria-expanded={faqOpen===index}><span>{question}</span><i>{faqOpen===index?'−':'+'}</i></button>{faqOpen===index&&<p>{answer}</p>}</article>)}</div></div>
    </section>

    <footer>
      <img className="footer-logo" src={BASE_PATH + '/drop-of-art-logo-v2.webp'} alt="Drop of Art by Hadeel"/>
      <p>{copy.slogan}</p>
      <details className="privacy-policy">
        <summary>{lang==='ar'?'سياسة الخصوصية':'Privacy policy'}</summary>
        <p>{lang==='ar'?'نستخدم بيانات الاسم ورقم الهاتف والعنوان لتأكيد الطلبات والتواصل بشأنها فقط. لا تظهر معلومات التواصل للزوار. التقييمات وصور الزبائن لا تُنشر إلا بعد موافقة صاحبة قطرة فن. صور الزبائن تُحفظ في مساحة تخزين خاصة ولا تُتاح للزوار إلا بعد الموافقة، والطلبات محفوظة في قاعدة بيانات محمية. وقد تفتح روابط واتساب خدمة خارجية عند اختيار التواصل.':'We use names, phone numbers and addresses to fulfil and follow up on orders. Contact details are not public. Customer reviews and photos are published only after owner approval. Customer photos are stored privately and are not available to visitors until approved. Orders are stored in a protected database. WhatsApp links open an external service.'}</p>
      </details>
      {workingHours&&<div className="footer-working-hours">{lang==='ar'?'ساعات العمل: ':'Working hours: '}{workingHours}</div>}
      <h3 className="footer-social-heading">{lang==="ar"?"مواقع التواصل الاجتماعي":"Follow us"}</h3>
      <div className="footer-brand-socials" aria-label={lang==="ar"?"مواقع التواصل الاجتماعي":"Social media"}>
        {tiktokUrl&&<a className="brand-social tiktok-brand" href={tiktokUrl} target="_blank" rel="noreferrer" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.6 7.1a6.8 6.8 0 0 1-4.2-1.5v8.1a6.2 6.2 0 1 1-5.4-6.1v3.3a2.9 2.9 0 1 0 2.1 2.8V2.5h3.3c.2 2 1.8 3.6 4.2 3.8v.8Z"/></svg></a>}
        <a className="brand-social whatsapp-brand" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.6 9.6 0 0 0-8.2 14.6L2.5 22l5.4-1.4A9.8 9.8 0 1 0 12 2.2Zm0 17.3a7.6 7.6 0 0 1-3.9-1.1l-.3-.2-3.2.8.9-3.1-.2-.3A7.6 7.6 0 1 1 12 19.5Zm4.2-5.7c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.8c-.1.2-.3.2-.5.1a6.2 6.2 0 0 1-3.1-2.7c-.2-.3.2-.4.6-1 .1-.2 0-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.3 3.8 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.5-.3Z"/></svg></a>
        {instagramUrl&&<a className="brand-social instagram-brand" href={instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.6" cy="6.6" r="1.2" fill="currentColor"/></svg></a>}
      </div>
      <div className="footer-channel-row">
        <span className="footer-channel-label">{lang==='ar'?'قناة واتساب':'WhatsApp Channel'}</span>
      <a className={`whatsapp-channel-float${whatsappChannelUrl?' is-ready':''}`} href={whatsappChannelUrl||undefined} onClick={e=>{if(!whatsappChannelUrl)e.preventDefault();}} target="_blank" rel="noreferrer" aria-label={lang==='ar'?'قناة واتساب':'WhatsApp Channel'} title={whatsappChannelUrl?(lang==='ar'?'تابعي قناة واتساب':'Follow WhatsApp Channel'):(lang==='ar'?'أضيفي رابط القناة من إعدادات المتجر':'Add your channel link in store settings')} aria-disabled={!whatsappChannelUrl}>
        <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M7.5 13.2h4.1l6.4-4v13.6l-6.4-4H7.5zM12 18.8l2.2 5.1h3.1l-2.6-6.8M21 12.2c1.4 1 2.1 2.2 2.1 3.8s-.7 2.8-2.1 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <span>{lang==='ar'?'قناة واتساب':'WhatsApp Channel'}</span>
      </a>
      </div>
      <div className="footer-signature" dir="ltr">By Hadeel Deeb</div>
      <small className="copyright">© 2026 DROP OF ART · MADE WITH LOVE IN LEBANON</small>
    </footer>

    <button className={`back-to-top${showTop?" is-visible":""}`} onClick={()=>window.scrollTo({top:0,behavior:"smooth"})} aria-label={lang==="ar"?"العودة إلى الأعلى":"Back to top"} tabIndex={showTop?0:-1}><ArrowUp size={19}/></button>

    <a className={`whatsapp-float whatsapp-fixed${showWhatsApp?" is-visible":""}`} href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(lang==='ar'?'مرحباً قطرة فن، أود الاستفسار عن قطعة يدوية أو هدية مخصصة. هل يمكنكم مساعدتي؟':'Hello Drop of Art, I would like to ask about a handmade piece or a custom gift. Could you help me?')}`} target="_blank" rel="noopener noreferrer" aria-label={copy.whatsappChat} title={copy.whatsappChat}>
        <svg className="whatsapp-brand-mark" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16.02 3.2c-7.06 0-12.8 5.72-12.8 12.76 0 2.25.6 4.45 1.73 6.39L3.1 28.8l6.62-1.73a12.82 12.82 0 0 0 6.3 1.65h.01c7.04 0 12.77-5.73 12.77-12.77 0-3.41-1.33-6.62-3.75-9.03a12.7 12.7 0 0 0-9.03-3.72Zm0 23.35h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-3.93 1.03 1.05-3.83-.25-.4a10.57 10.57 0 0 1-1.62-5.68c0-5.83 4.74-10.57 10.57-10.57 2.82 0 5.47 1.1 7.46 3.1a10.5 10.5 0 0 1 3.1 7.47c0 5.83-4.74 10.59-10.58 10.59Zm5.8-7.93c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.52-.16-.74.16-.22.33-.84 1.05-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.5-2.63-1.6-.97-.86-1.62-1.92-1.81-2.25-.19-.32-.02-.5.14-.66.14-.14.32-.38.49-.57.16-.19.21-.33.32-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.55-.73-.56l-.62-.01c-.22 0-.57.08-.87.4-.3.33-1.14 1.11-1.14 2.7 0 1.6 1.17 3.14 1.33 3.36.16.22 2.3 3.5 5.57 4.9.78.34 1.39.55 1.86.7.78.25 1.49.21 2.05.13.63-.1 1.9-.78 2.17-1.54.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z"/></svg>
        <span>{copy.chatNow}</span>
      </a>

    {trackOrderOpen&&<div className="product-modal-backdrop track-order-backdrop" onClick={()=>setTrackOrderOpen(false)}><section className="track-order-modal" role="dialog" aria-modal="true" aria-labelledby="track-order-title" dir={direction} onClick={e=>e.stopPropagation()}>
      <button type="button" className="product-modal-close" onClick={()=>setTrackOrderOpen(false)} aria-label={copy.close}><X/></button>
      <span className="eyebrow">{lang==='ar'?'متابعة طلبات قطرة فن':'DROP OF ART ORDER CARE'}</span>
      <h2 id="track-order-title">{lang==='ar'?'تتبّعي حالة طلبك':'Track your order'}</h2>
      <p>{lang==='ar'?'أدخلي رقم الطلب ورقم الهاتف المستخدم عند إرساله.':'Enter the order number and the phone number used at checkout.'}</p>
      <form className="track-order-form" onSubmit={lookupOrder}>
        <label>{lang==='ar'?'رقم الطلب':'Order number'}<input required value={trackingNumber} onChange={e=>setTrackingNumber(e.target.value)} placeholder={lang==='ar'?'مثال: DOA-0001':'e.g. DOA-0001'}/></label>
        <label>{lang==='ar'?'رقم الهاتف':'Phone number'}<input required type="tel" inputMode="tel" value={trackingPhone} onChange={e=>setTrackingPhone(e.target.value)} placeholder="+961…"/></label>
        <button className="primary wide" disabled={trackingBusy}>{trackingBusy?(lang==='ar'?'جارٍ البحث…':'Checking…'):(lang==='ar'?'عرض حالة الطلب':'Check order status')}</button>
      </form>
      {trackingError&&<p className="track-order-error" role="alert">{trackingError}</p>}
      {trackingResult&&<div className="track-order-result" role="status">
        <div><span>{lang==='ar'?'رقم الطلب':'Order number'}</span><b dir="ltr">{trackingResult.order_number}</b></div>
        <div><span>{lang==='ar'?'الحالة الحالية':'Current status'}</span><b>{orderStatusLabel(trackingResult.status)}</b></div>
        <div><span>{lang==='ar'?'تاريخ الطلب':'Order date'}</span><b>{new Date(trackingResult.created_at).toLocaleDateString(lang==='ar'?'ar-LB':'en-US')}</b></div>
        <div><span>{lang==='ar'?'الإجمالي':'Total'}</span><b>{money(trackingResult.total)} {trackingResult.currency||'USD'}</b></div>
      </div>}
      <small>{lang==='ar'?'تُستخدم بياناتك فقط للتحقق من الطلب وعرض حالته، ولا نعرض العنوان أو تفاصيل التواصل.':'Your details are used only to verify the order. Addresses and private contact details are never displayed.'}</small>
    </section></div>}
    {selectedProduct&&<div className="product-modal-backdrop" onClick={()=>setSelectedProduct(null)}><section className="product-modal" role="dialog" aria-modal="true" aria-label={copy.details} dir={direction} onClick={e=>e.stopPropagation()}><button className="product-modal-close" onClick={()=>setSelectedProduct(null)} aria-label={copy.close}><X/></button><div className="product-modal-gallery"><div className={`product-modal-main${imageZoomed?' is-zoomed':''}`} onClick={()=>setImageZoomed(v=>!v)} onTouchStart={e=>{e.currentTarget.dataset.touchX=String(e.touches[0].clientX);}} onTouchEnd={e=>{const start=Number(e.currentTarget.dataset.touchX||0);const delta=e.changedTouches[0].clientX-start;const imgs=selectedProduct.product_images||[];if(Math.abs(delta)>45&&imgs.length>1){const current=Math.max(0,imgs.findIndex(i=>i.url===selectedImage));const next=(current+(delta<0?1:-1)+imgs.length)%imgs.length;setSelectedImage(imgs[next].url);setImageZoomed(false);}}}>{selectedImage?<img src={selectedImage} onError={markImageUnavailable} alt={lang==='en'?(selectedProduct.name_en||selectedProduct.name_ar):selectedProduct.name_ar}/>:<div className="placeholder-art"><ImageIcon/></div>}</div>{selectedProduct.product_images?.length>1&&<div className="product-thumbs">{selectedProduct.product_images.map((image,index)=><button key={image.id||image.url} className={selectedImage===image.url?'active':''} onClick={()=>setSelectedImage(image.url)} aria-label={`${copy.productImages} ${index+1}`}><img src={image.url} onError={markImageUnavailable} alt=""/></button>)}</div>}</div><div className="product-modal-info"><span className="eyebrow">{lang==='en'?(selectedProduct.category_en||categoryText(selectedProduct.category)):selectedProduct.category}</span><h2>{lang==='en'?(selectedProduct.name_en||selectedProduct.name_ar):selectedProduct.name_ar}</h2><div className="product-modal-price">{selectedProduct.discount_price&&Number(selectedProduct.discount_price)<Number(selectedProduct.price)?<><b>{money(selectedProduct.discount_price)}</b><del>{money(selectedProduct.price)}</del></>:<b>{money(selectedProduct.price)}</b>}</div><p className="product-modal-description">{lang==='en'?(selectedProduct.description_en||selectedProduct.description_ar):selectedProduct.description_ar}</p><div className={`product-availability${soldOut(selectedProduct)?' is-unavailable':''}`}><span className="availability-dot"></span>{soldOut(selectedProduct)?(lang==='ar'?'نفدت الكمية حالياً':'Currently sold out'):(lang==='ar'?`متوفر: ${selectedProduct.stock_quantity} قطعة`:`In stock: ${selectedProduct.stock_quantity}`)}</div><div className="product-detail-specs">{(lang==='ar'?[['الخامة',selectedProduct.material_ar],['الحجم',selectedProduct.dimensions_ar],['العناية',selectedProduct.care_ar],['تفاصيل الصناعة',selectedProduct.handmade_note_ar],['مدة التجهيز',selectedProduct.production_time_ar]]:[['Material',selectedProduct.material_en||selectedProduct.material_ar],['Size',selectedProduct.dimensions_en||selectedProduct.dimensions_ar],['Care',selectedProduct.care_en||selectedProduct.care_ar],['Handmade note',selectedProduct.handmade_note_en||selectedProduct.handmade_note_ar],['Preparation time',selectedProduct.production_time_en||selectedProduct.production_time_ar]]).filter(item=>item[1]).map(([label,value])=><div className="product-spec-row" key={label}><b>{label}</b><span>{value}</span></div>)}</div>{Array.isArray(selectedProduct.color_options)&&selectedProduct.color_options.length>0&&<label className="personalization-field">{lang==='ar'?'اختاري اللون':'Choose a colour'}<select value={selectedColor} onChange={e=>setSelectedColor(e.target.value)}><option value="">{lang==='ar'?'اختياري':'Optional'}</option>{selectedProduct.color_options.map(color=><option key={color} value={color}>{color}</option>)}</select></label>}{selectedProduct.allow_personalization&&<label className="personalization-field">{selectedProduct.personalization_label||copy.personalize}<textarea rows="3" value={personalization} onChange={e=>setPersonalization(e.target.value)} placeholder={copy.personalizeHint}/></label>}<div className="product-quantity-control"><span>{lang==='ar'?'الكمية':'Quantity'}</span><div><button type="button" disabled={selectedQty<=1||soldOut(selectedProduct)} onClick={()=>setSelectedQty(q=>Math.max(1,q-1))} aria-label={lang==='ar'?'تقليل الكمية':'Decrease quantity'}>−</button><b>{selectedQty}</b><button type="button" disabled={soldOut(selectedProduct)||selectedQty>=Number(selectedProduct.stock_quantity)} onClick={()=>setSelectedQty(q=>Math.min(Number(selectedProduct.stock_quantity)||1,q+1))} aria-label={lang==='ar'?'زيادة الكمية':'Increase quantity'}>+</button></div></div><button className="primary wide product-modal-add" disabled={soldOut(selectedProduct)} onClick={()=>addToCart(selectedProduct,[selectedColor,personalization].filter(Boolean).join(' · '),selectedQty)}><ShoppingBag size={18}/>{soldOut(selectedProduct)?(lang==='ar'?'نفدت الكمية':'Sold out'):copy.addToBag}</button><button type="button" className="product-favorite-modal" onClick={()=>toggleFavorite(selectedProduct.id)}><Heart size={17} fill={favoriteIds.includes(selectedProduct.id)?'currentColor':'none'}/>{favoriteIds.includes(selectedProduct.id)?(lang==='ar'?'إزالة من المفضلة':'Remove from favourites'):(lang==='ar'?'أضيفي للمفضلة':'Save to favourites')}</button><button type="button" className="product-whatsapp-ask" onClick={()=>askAboutProduct(selectedProduct)}><MessageCircle size={17}/>{lang==='ar'?'اسألي عن المنتج عبر واتساب':'Ask about this piece on WhatsApp'}</button><button type="button" className="product-share-button" onClick={()=>{const shareUrl=window.location.href.split('#')[0]+`#product-${selectedProduct.id}`;if(navigator.share)navigator.share({title:lang==='ar'?selectedProduct.name_ar:(selectedProduct.name_en||selectedProduct.name_ar),text:lang==='ar'?'اكتشفي هذه القطعة من قطرة فن':'Discover this handmade piece from Drop of Art',url:shareUrl}).catch(()=>{});else{navigator.clipboard?.writeText(shareUrl);setNotice(lang==='ar'?'تم نسخ رابط القطعة':'Product link copied');}}}>{lang==='ar'?'مشاركة القطعة':'Share this piece'}</button><p className="product-modal-note">{copy.handmade} · {copy.whatsapp}</p><p className="product-modal-confirmation">{lang==='ar'?'يُؤكَّد توفر القطعة وإمكانية تخصيصها مع المالكة قبل اعتماد الطلب.':'Availability and customization are confirmed with the owner before the order is accepted.'}</p>{products.filter(p=>p.id!==selectedProduct.id&&p.category===selectedProduct.category&&!soldOut(p)).slice(0,4).length>0&&<div className="related-products"><b>{lang==='ar'?'قد تعجبك أيضاً':'You may also like'}</b><div>{products.filter(p=>p.id!==selectedProduct.id&&p.category===selectedProduct.category&&!soldOut(p)).slice(0,4).map(p=><button type="button" key={p.id} onClick={()=>openProduct(p)}><img src={p.image_url||''} onError={markImageUnavailable} alt="" loading="lazy"/><span>{lang==='en'?(p.name_en||p.name_ar):p.name_ar}</span></button>)}</div></div>}</div></section></div>}
  {cartOpen&&<div className="drawer-backdrop" onClick={()=>setCartOpen(false)}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={copy.cartTitle} dir={direction} onClick={e=>e.stopPropagation()}>
      <div className="drawer-head"><h2>{copy.cartTitle}</h2><button className="icon-btn" onClick={()=>setCartOpen(false)} aria-label={copy.close}><X/></button></div>
      {cart.length===0?<div className="empty"><ShoppingBag/><h3>{copy.cartEmpty}</h3><p>{copy.cartEmptyBody}</p></div>:<>
        <div className="cart-lines">{cart.map(p=><div className="cart-line" key={p.id}><div><b>{lang==='en'?(p.name_en||p.name_ar):p.name_ar}</b><small>{money(p.unit_price??priceFor(p))} × {p.qty}</small>{p.personalization&&<small>{copy.personalize}: {p.personalization}</small>}</div><div className="qty"><button aria-label={copy.decrease} onClick={()=>setCart(cart.map(x=>x.id===p.id?{...x,qty:Math.max(1,x.qty-1)}:x))}>−</button><span>{p.qty}</span><button aria-label={copy.increase} onClick={()=>{const line=cart.find(x=>x.id===p.id);if(Number(p.stock_quantity)<=0||line.qty>=Number(p.stock_quantity)){setNotice(lang==='ar'?'وصلتِ إلى الحد المتاح من المخزون.':'The available stock limit has been reached.');return;}setCart(cart.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x));}}>+</button></div></div>)}</div>
        <div className="cart-summary"><div className="cart-summary-line"><span>{copy.subtotal}</span><b>{money(subtotal)}</b></div><div className="cart-summary-line"><span>{copy.deliveryFeeLabel}</span><b>{deliveryFee>0?money(deliveryFee):copy.free}</b></div><div className="cart-total"><span>{copy.total}</span><b>{money(total)}</b></div></div>
        {checkoutOpen?<form className="checkout-form" onSubmit={checkout}><h3>{copy.deliveryDetails}</h3>
          <div className="checkout-policy-note"><p><b>{lang==='ar'?'التوصيل ومدة التجهيز':'Delivery & preparation'}:</b> {deliveryPolicy|| (lang==='ar'?'سيتم تأكيد تفاصيل التوصيل ومدة التجهيز معك عبر واتساب قبل اعتماد الطلب.':'Delivery details and preparation time will be confirmed with you on WhatsApp before the order is finalised.')}</p><p>{lang==='ar'?'توفّر القطع والتخصيص يخضعان للتأكيد النهائي مع المالكة قبل اعتماد الطلب.':'Piece availability and customization are subject to final confirmation with the owner before the order is accepted.'}</p><p><b>{lang==='ar'?'طريقة الدفع':'Payment method'}:</b> {paymentPolicy|| (lang==='ar'?'الدفع نقداً عند الاستلام أو التحويل اليدوي عبر Whish Money.':'Cash on delivery or manual Whish Money transfer.')}</p><p><b>{lang==='ar'?'رسوم التوصيل':'Delivery fee'}:</b> {deliveryFee>0?money(deliveryFee):(lang==='ar'?'مجاناً':'Free')}</p></div>
           <fieldset className="checkout-payment-options"><legend>{lang==='ar'?'اختاري طريقة الدفع':'Choose a payment method'}</legend>
             <label><input type="radio" name="checkout-payment" value="cash_on_delivery" checked={checkoutPayment==='cash_on_delivery'} onChange={()=>setCheckoutPayment('cash_on_delivery')}/><span>{lang==='ar'?'الدفع نقداً عند الاستلام':'Cash on delivery'}</span></label>
             <label><input type="radio" name="checkout-payment" value="whish_manual" checked={checkoutPayment==='whish_manual'} onChange={()=>setCheckoutPayment('whish_manual')}/><span>{lang==='ar'?'التحويل عبر Whish Money':'Whish Money transfer'}</span></label>
             {checkoutPayment==='whish_manual'&&<div className="checkout-whish-details"><b>{lang==='ar'?'رقم Whish Money للدفع':'Whish Money payment number'}</b><div dir="ltr" className="checkout-whish-number">76080540 <button type="button" onClick={()=>{navigator.clipboard?.writeText('76080540');setNotice(lang==='ar'?'تم نسخ رقم Whish Money':'Whish Money number copied');}}>{lang==='ar'?'نسخ الرقم':'Copy number'}</button></div><p>{lang==='ar'?'حوّلي المبلغ الإجمالي الموضح أعلاه إلى هذا الرقم، ثم أكملي الطلب. سيتم التواصل معك للتحقق من التحويل قبل اعتماد الطلب.':'Transfer the total shown above to this number, then submit your order. We will contact you to verify the transfer before confirming the order.'}</p></div>}
           </fieldset>
          <label>{copy.fullName}<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder={copy.fullName}/></label>
          <label>{copy.phone}<input required type="tel" inputMode="tel" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} placeholder="+961…"/></label>
          <label>{copy.city}<input value={customer.city} onChange={e=>setCustomer({...customer,city:e.target.value})} placeholder={copy.city}/></label>
          <label>{copy.address}<input value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})} placeholder={copy.address}/></label>
          <label>{copy.notes}<textarea rows="2" value={customer.notes} onChange={e=>setCustomer({...customer,notes:e.target.value})} placeholder={copy.notesPlaceholder}/></label>
          <button className="primary wide" disabled={placingOrder}>{placingOrder?copy.savingOrder:copy.confirmOrder}</button><button type="button" className="outline wide" onClick={()=>setCheckoutOpen(false)} disabled={placingOrder}>{copy.backToCart}</button>
        </form>:<button className="primary wide" onClick={()=>setCheckoutOpen(true)}>{copy.checkout} <ArrowUpLeft/></button>}
      </>}
    </aside></div>}
    {notice&&<div className="toast" role="status">{notice}<button onClick={()=>setNotice('')} aria-label={copy.close}><X size={14}/></button></div>}
  </div>;
}
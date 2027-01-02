import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Marquee } from './components/ui/marquee.jsx';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, Check, ChevronDown,
  ChevronLeft, ChevronRight, Clock3, Flower2, Gift, Heart, Image as ImageIcon,
  Instagram, Languages, Leaf, Mail, MapPin, Menu, MessageCircle, Minus, Package,
  Palette, Phone, Plus, Search, Send, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal,
  Sparkles, Star, Truck, X, Youtube, BookOpen, Gem, HandHeart, Home, Facebook,
  Pin, Music2, ExternalLink, LoaderCircle, Upload, FileText, Users
} from 'lucide-react';
import { supabase } from './lib/supabase';
import AdminDashboard from './AdminDashboard.jsx';
import ar from './i18n/ar.json';
import en from './i18n/en.json';
import './hadeel.css';

const PHONE = '+96178785644';
const WA = '96178785644';
const BASE = import.meta.env.BASE_URL || '/';
const dict = { ar, en };
const routeNames = ['home','shop','product','custom','workshops','gallery','learn','about','contact','policies'];
const socialItems = [
  ['social_instagram_url', Instagram, 'Instagram', 'social_instagram_visible', 'instagram'],
  ['social_tiktok_url', Music2, 'TikTok', 'social_tiktok_visible', 'tiktok'],
  ['social_facebook_url', Facebook, 'Facebook', 'social_facebook_visible', 'facebook'],
  ['social_youtube_url', Youtube, 'YouTube', 'social_youtube_visible', 'youtube'],
  ['social_pinterest_url', Pin, 'Pinterest', 'social_pinterest_visible', 'pinterest']
];
const categoryTiles = [
  { key:'gypsum', icon:Flower2, tone:'plaster', searchAr:'جفصين', searchEn:'gypsum' },
  { key:'resin', icon:Gem, tone:'resin', searchAr:'ريزين', searchEn:'resin' },
  { key:'trays', icon:Package, tone:'trays', searchAr:'صواني', searchEn:'trays' },
  { key:'handmade', icon:HandHeart, tone:'craft', searchAr:'هدايا', searchEn:'gifts' }
];
const occasionOptions = [
  ['wedding','زفاف','Wedding'],['newborn','مولود جديد','Newborn'],['birthday','عيد ميلاد','Birthday'],
  ['mothers-day','عيد الأم','Mother’s Day'],['ramadan-eid','رمضان والعيد','Ramadan & Eid'],
  ['corporate','هدايا مؤسسية','Corporate gifts']
];
const paymentKeys = [
  ['payment_cash_on_delivery_enabled','cash','payment_cash_instructions'],
  ['payment_whish_manual_enabled','whish','payment_whish_instructions'],
  ['payment_bank_transfer_enabled','bank','payment_bank_instructions'],
  ['payment_omt_enabled','omt','payment_omt_instructions']
];
const paymentMethodValues = {cash:'cash_on_delivery',whish:'whish_manual',bank:'bank_transfer',omt:'omt'};
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number(value || 0));
const cleanPhone = value => String(value || PHONE).replace(/[^0-9]/g,'');
const normalizeArabic = value => String(value || '')
  .normalize('NFD')
  .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'')
  .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
  .toLocaleLowerCase()
  .trim();
const safeJson = value => { try { return JSON.parse(value || '[]'); } catch { return []; } };
const isExternalUrl = value => /^https?:\/\//i.test(String(value || ''));
const publicUrl = path => {
  if (!path) return '';
  if (isExternalUrl(path)) return path;
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data?.publicUrl || '';
};
const fileToPayload = async (file, lang) => {
  if (!file) return null;
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error(lang==='ar'?'اختاري صورة بصيغة JPG أو PNG أو WebP.':'Choose a JPG, PNG or WebP image.');
  if (file.size > 5*1024*1024) throw new Error(lang==='ar'?'حجم الصورة يجب ألا يتجاوز 5MB.':'Image size must be 5MB or less.');
  return await new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = () => resolve({name:file.name,type:file.type,data:reader.result});
    reader.onerror = () => reject(new Error(lang==='ar'?'تعذّرت قراءة الصورة.':'Could not read the image.'));
    reader.readAsDataURL(file);
  });
};
const getInitialLanguage = () => {
  try { return localStorage.getItem('hadeel-language') === 'en' ? 'en' : 'ar'; }
  catch { return 'ar'; }
};
const routeFromLocation = () => {
  const hash = String(window.location.hash || '');
  const params = new URLSearchParams(window.location.search);
  if (hash === '#/admin' || params.get('admin') === '1' || window.location.pathname.endsWith('/admin')) return 'admin';
  const parts = hash.replace(/^#\/?/,'').split('/');
  return parts[0] || 'home';
};


const revealEase = [0.22, 1, 0.36, 1];
const revealVariants = { hidden: { opacity: 0, y: 28, filter: 'blur(5px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.68, ease: revealEase } } };
function Reveal({ as = 'div', className = '', children, amount = 0.14, ...props }) { const reduce=useReducedMotion(); const Tag=motion[as]||motion.div; return <Tag className={className + " transform-gpu will-change-transform"} variants={revealVariants} initial={reduce?false:'hidden'} whileInView="visible" viewport={{once:true,amount,margin:'0px 0px -55px 0px'}} transition={reduce?{duration:0}:{ease:revealEase}} {...props}>{children}</Tag>; }


function CraftJourneyCard({item,index,total,progress,lang,isAr}) {
  const span=1/Math.max(total,1);
  const start=index*span;
  const enter=start+span*.2;
  const hold=start+span*.8;
  const end=(index+1)*span;
  const opacity=useTransform(progress,index===0?[0,enter,hold,end]:[start,enter,hold,end],index===0?[1,1,1,0]:[0,1,1,0]);
  const y=useTransform(progress,index===0?[0,enter,end]:[start,enter,end],index===0?[0,0,-38]:[46,0,-38]);
  const scale=useTransform(progress,index===0?[0,enter,end]:[start,enter,end],index===0?[1,1,1.035]:[.94,1,1.035]);
  const title=isAr?(item.title_ar||item.title_en):(item.title_en||item.title_ar);
  const description=isAr?(item.description_ar||item.description_en):(item.description_en||item.description_ar);
  return <motion.article className="h-craft-journey-card" style={{opacity,y,scale}} aria-label={title}>
    <div className="h-craft-journey-media">
      {item.media_type==="video"
        ? <video src={item.media_url} controls playsInline preload="metadata" aria-label={title}/>
        : <img src={item.media_url} alt={title} loading="lazy"/>}
      <span className="h-craft-journey-number">{String(index+1).padStart(2,"0")} / {String(total).padStart(2,"0")}</span>
      <span className="h-craft-journey-material">{isAr?(item.material_ar||"صناعة يدوية"):(item.material_en||"HANDMADE")}</span>
    </div>
    <div className="h-craft-journey-copy">
      <span className="h-craft-journey-kicker">{isAr?"من داخل الاستوديو":"INSIDE THE STUDIO"}</span>
      <h3>{title}</h3>
      {description&&<p>{description}</p>}
      <span className="h-craft-journey-rule"/>
    </div>
  </motion.article>;
}

function CraftJourney({items,lang,isAr,reduce}) {
  const sectionRef=useRef(null);
  const {scrollYProgress}=useScroll({target:sectionRef,offset:["start start","end end"]});
  const smoothedProgress=useSpring(scrollYProgress,{stiffness:105,damping:26,restDelta:.001});
  const progress=reduce?scrollYProgress:smoothedProgress;
  if(!items?.length)return null;
  return <section ref={sectionRef} className="h-craft-journey" style={{height:Math.max(items.length,1)*78+22+"vh"}} aria-label={isAr?"حكاية صناعة القطع":"The making journey"}>
    <div className="h-craft-journey-sticky">
      <div className="h-craft-journey-top">
        <div className="h-craft-journey-intro">
          <span className="h-eyebrow">{isAr?"من داخل عالم قطرة فن":"INSIDE DROP OF ART"}</span>
          <h2>{isAr?"من أول لمسة... إلى قطعة إلها حكاية":"From the first touch to a piece with a story"}</h2>
          <p>{isAr?"مرّري لتكتشفي تفاصيل حقيقية من مراحل الصناعة. كل مشهد من محتوى الاستوديو الذي تنشره هديل.":"Scroll through real moments from the making process, published by the studio."}</p>
        </div>
        <div className="h-craft-journey-progress" aria-hidden="true">
          <span>{isAr?"رحلة الصناعة":"THE MAKING JOURNEY"}</span>
          <div><motion.i style={{scaleX:progress,transformOrigin:isAr?"right":"left"}}/></div>
        </div>
      </div>
      <div className="h-craft-journey-stage">
        {items.map((item,index)=><CraftJourneyCard key={item.id} item={item} index={index} total={items.length} progress={progress} lang={lang} isAr={isAr}/>)}
      </div>
      <div className="h-craft-journey-hint"><span>{isAr?"تابعي التمرير":"KEEP SCROLLING"}</span><i>↓</i></div>
    </div>
  </section>;
}


function ResinSignature() {
  return <div className="h-resin-signature" aria-hidden="true">
    <svg viewBox="0 0 520 420" preserveAspectRatio="none">
      <defs>
        <linearGradient id="doa-resin-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9D5A2"/><stop offset=".48" stopColor="#B88D45"/><stop offset="1" stopColor="#F2E2B8"/>
        </linearGradient>
        <linearGradient id="doa-resin-mauve" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#D8B9CE" stopOpacity=".12"/><stop offset=".55" stopColor="#A88BB5" stopOpacity=".42"/><stop offset="1" stopColor="#E8D5E5" stopOpacity=".12"/>
        </linearGradient>
      </defs>
      <path className="h-resin-wash" d="M72 220C80 90 192 35 300 55c100 18 155 90 142 183-10 77-77 132-173 143-98 11-190-34-197-116-5-59 29-104 82-127 50-22 110-12 144 18" fill="none" stroke="url(#doa-resin-mauve)" strokeWidth="34" strokeLinecap="round"/>
      <path className="h-resin-orbit-path" pathLength="100" d="M54 245C50 112 157 34 274 43c111 8 195 81 194 177-1 95-82 159-190 162-112 3-203-57-208-144-4-64 37-113 103-131" fill="none" stroke="url(#doa-resin-gold)" strokeWidth="1.35" strokeLinecap="round"/>
      <path className="h-resin-inner-path" d="M100 310c55 50 153 65 232 25 48-24 77-63 79-104" fill="none" stroke="#C7A66A" strokeOpacity=".55" strokeWidth="1"/>
      <circle className="h-resin-drop h-resin-drop-one" cx="84" cy="104" r="4" fill="#C7A66A"/>
      <circle className="h-resin-drop h-resin-drop-two" cx="438" cy="116" r="3" fill="#B99A60"/>
      <circle className="h-resin-drop h-resin-drop-three" cx="390" cy="354" r="5" fill="#B89AB8"/>
    </svg>
  </div>;
}

export default function HadeelApp() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 150, damping: 32, restDelta: 0.001 });
  const heroPointerX = useMotionValue(0);
  const heroPointerY = useMotionValue(0);
  const heroRotateX = useSpring(useTransform(heroPointerY, [-1, 1], [5, -5]), { stiffness: 150, damping: 24, mass: 0.6 });
  const heroRotateY = useSpring(useTransform(heroPointerX, [-1, 1], [-7, 7]), { stiffness: 150, damping: 24, mass: 0.6 });
  const heroGlowX = useSpring(useTransform(heroPointerX, [-1, 1], [-48, 48]), { stiffness: 110, damping: 26 });
  const heroGlowY = useSpring(useTransform(heroPointerY, [-1, 1], [-32, 32]), { stiffness: 110, damping: 26 });
  const handleHeroPointerMove = useCallback((event) => {
    if (shouldReduceMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    heroPointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    heroPointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  }, [shouldReduceMotion, heroPointerX, heroPointerY]);
  const resetHeroPointer = useCallback(() => {
    heroPointerX.set(0);
    heroPointerY.set(0);
  }, [heroPointerX, heroPointerY]);

  const [route,setRoute] = useState(routeFromLocation);

  useEffect(() => {
    if (route !== 'home' || shouldReduceMotion) return undefined;
    const root = document.documentElement;
    if (!root) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo('.h-resin-orbit-path', { strokeDasharray: 100, strokeDashoffset: 100 }, {
        strokeDashoffset: 0, duration: 2.15, ease: 'power2.inOut', delay: .35
      });
      gsap.fromTo('.h-resin-wash', { opacity: 0, scale: .86, transformOrigin: '50% 50%' }, {
        opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out', delay: .2
      });
      gsap.fromTo('.h-resin-drop', { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, {
        opacity: 1, scale: 1, duration: .65, stagger: .18, ease: 'back.out(2)', delay: 1
      });
      gsap.to('.h-resin-drop', { y: -5, duration: 2.6, stagger: .35, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.8 });
      gsap.utils.toArray('.h-process-grid > div').forEach((card, index) => {
        gsap.fromTo(card, { y: 34, opacity: 0, rotateX: -5 }, {
          y: 0, opacity: 1, rotateX: 0, duration: .8, delay: index * .09, ease: 'power3.out',
          scrollTrigger: { trigger: '.h-process-grid', start: 'top 82%', once: true }
        });
      });
    }, root);
    return () => context.revert();
  }, [route, shouldReduceMotion]);
  const [lang,setLang] = useState(getInitialLanguage);
  const [menuOpen,setMenuOpen] = useState(false);
  const [searchOpen,setSearchOpen] = useState(false);
  const [query,setQuery] = useState('');
  const [loading,setLoading] = useState(true);
  const [loadError,setLoadError] = useState('');
  const [products,setProducts] = useState([]);
  const [categories,setCategories] = useState([]);
  const [workshops,setWorkshops] = useState([]);
  const [courses,setCourses] = useState([]);
  const [articles,setArticles] = useState([]);
  const [gallery,setGallery] = useState([]);
  const [craftStories,setCraftStories] = useState([]);
  const [galleryCategory,setGalleryCategory] = useState('all');
  const [bulkFile,setBulkFile] = useState(null);
  const [faqs,setFaqs] = useState([]);
  const [reviews,setReviews] = useState([]);
  const [zones,setZones] = useState([]);
  const [settings,setSettings] = useState({
    brand_name_ar:'هديل',brand_name_en:'Hadeel',whatsapp_number:PHONE,
    whatsapp_greeting_ar:'مرحبا هديل، بدي أستفسر عن...',payment_cash_on_delivery_enabled:'true',
    payment_whish_manual_enabled:'false',payment_bank_transfer_enabled:'false',payment_omt_enabled:'false',
    made_to_order_lead_days_min:'3',made_to_order_lead_days_max:'10'
  });
  const [activeCategory,setActiveCategory] = useState('all');
  const [availability,setAvailability] = useState('all');
  const [sort,setSort] = useState('newest');
  const [favorites,setFavorites] = useState(()=>{try{return safeJson(localStorage.getItem('hadeel-favorites')).filter(Boolean)}catch{return[]}});
  const [showFavorites,setShowFavorites] = useState(false);
  const [minPrice,setMinPrice] = useState('');
  const [maxPrice,setMaxPrice] = useState('');
  const [budgetRange,setBudgetRange] = useState('all');
  const [filterColor,setFilterColor] = useState('');
  const [filterMaterial,setFilterMaterial] = useState('');
  const [filterSize,setFilterSize] = useState('');
  const [filterOccasion,setFilterOccasion] = useState('');
  const [cart,setCart] = useState(()=>{try{return safeJson(localStorage.getItem('hadeel-cart'))}catch{return[]}});
  const [cartOpen,setCartOpen] = useState(false);
  const [selectedProduct,setSelectedProduct] = useState(null);
  const [selectedImage,setSelectedImage] = useState('');
  const [selectedVariant,setSelectedVariant] = useState({color:'',size:'',finish:''});
  const [personalization,setPersonalization] = useState('');
  const [giftWrap,setGiftWrap] = useState(false);
  const [giftNote,setGiftNote] = useState('');
  const [deliveryType,setDeliveryType] = useState('delivery');
  const deliverySelectionInitialized = useRef(false);
  const [deliveryZone,setDeliveryZone] = useState('');
  const [promoCode,setPromoCode] = useState('');
  const [paymentMethod,setPaymentMethod] = useState('cash_on_delivery');
  const [customer,setCustomer] = useState({name:'',phone:'',email:'',city:'',address:'',notes:''});
  const [placingOrder,setPlacingOrder] = useState(false);
  const [orderResult,setOrderResult] = useState(null);
  const [orderWhatsAppHref,setOrderWhatsAppHref] = useState('');
  const [notice,setNotice] = useState('');
  const [noticeType,setNoticeType] = useState('success');
  const [activeFaq,setActiveFaq] = useState(null);
  const [customBusy,setCustomBusy] = useState(false);
  const [customNotice,setCustomNotice] = useState('');
  const [customFile,setCustomFile] = useState(null);
  const [customDraft,setCustomDraft] = useState({item:'',material:'',size:'',colors:'',style:'',wording:'',occasion:'',deadline:'',budget:'',name:'',phone:'',email:'',notes:''});
  const [bulkBusy,setBulkBusy] = useState(false);
  const [bulkNotice,setBulkNotice] = useState('');
  const [bulkDraft,setBulkDraft] = useState({name:'',phone:'',email:'',project_type:'events',quantity:'1',budget:'',target_date:'',details:''});
  const [contactBusy,setContactBusy] = useState(false);
  const [contactNotice,setContactNotice] = useState('');
  const [contactDraft,setContactDraft] = useState({name:'',phone:'',email:'',subject:'',message:''});
  const [contactFile,setContactFile] = useState(null);
  const [newsletterEmail,setNewsletterEmail] = useState('');
  const [newsletterBusy,setNewsletterBusy] = useState(false);
  const [newsletterNotice,setNewsletterNotice] = useState('');
  const [bookingDraft,setBookingDraft] = useState({name:'',phone:'',email:'',seats:1,notes:''});
  const [bookingTarget,setBookingTarget] = useState(null);
  const [bookingBusy,setBookingBusy] = useState(false);
  const [bookingNotice,setBookingNotice] = useState('');
  const [courseTarget,setCourseTarget] = useState(null);
  const [courseBusy,setCourseBusy] = useState(false);
  const [courseNotice,setCourseNotice] = useState('');
  const [consent,setConsent] = useState(()=>{try{return localStorage.getItem('hadeel-cookie-choice')||''}catch{return''}});
  const [session,setSession] = useState(null);
  const [isOwner,setIsOwner] = useState(false);
  const [isPrimaryOwner,setIsPrimaryOwner] = useState(false);
  const [accessRequestStatus,setAccessRequestStatus] = useState('');
  const [ownerEmail,setOwnerEmail] = useState(()=>{try{return localStorage.getItem('hadeel-owner-email')||''}catch{return''}});
  const [otpSent,setOtpSent] = useState(false);
  const [ownerNotice,setOwnerNotice] = useState('');
  const [ownerBusy,setOwnerBusy] = useState(false);
  const [trackOpen,setTrackOpen] = useState(false);
  const [trackDraft,setTrackDraft] = useState({order:'',phone:''});
  const [trackResult,setTrackResult] = useState(null);
  const [trackBusy,setTrackBusy] = useState(false);
  const [trackError,setTrackError] = useState('');

  const direction = lang === 'ar' ? 'rtl' : 'ltr';
  const isAr = lang === 'ar';
  const t = useCallback((key) => {
    const value = key.split('.').reduce((source,part)=>source?.[part],dict[lang]);
    return value === undefined || value === null ? key : value;
  },[lang]);
  const displayMoney = useCallback((value)=>{
    const usd=money(value);
    const rate=Number(settings.lbp_exchange_rate||0);
    if(!Number.isFinite(rate)||rate<=0)return usd;
    const lbp=new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Number(value||0)*rate);
    return usd+' · '+lbp+' LBP';
  },[settings.lbp_exchange_rate]);
  const whatsapp = cleanPhone(settings.whatsapp_number || PHONE);
  const whatsappUrl = 'https://wa.me/' + whatsapp;
  const callUrl = 'tel:+' + whatsapp;
  const whatsappGreeting = settings.whatsapp_greeting_ar || 'مرحبا هديل، بدي أستفسر عن...';
  const brandLogoUrl = isExternalUrl(settings.brand_logo_url) ? settings.brand_logo_url : `${BASE}drop-of-art-logo-v2.webp`;
  const activeSocials = useMemo(()=>socialItems.filter(([key,, ,visibleKey])=>isExternalUrl(settings[key])&&settings[visibleKey]==='true'),[settings]);
  const activeZones = zones.filter(zone=>zone.is_active);
  const enabledPayments = paymentKeys.filter(([flag])=>settings[flag]==='true');
  const paymentSignature = enabledPayments.map(([,key])=>paymentMethodValues[key]||key).join('|');
  const pageTitles = {
    home: isAr?'الرئيسية':'Home',shop:t('nav.shop'),product:selectedProduct?(isAr?selectedProduct.name_ar:selectedProduct.name_en||selectedProduct.name_ar):t('nav.shop'),custom:t('nav.custom'),
    workshops:t('nav.workshops'),gallery:t('nav.gallery'),learn:t('nav.learn'),
    about:t('nav.about'),contact:t('nav.contact'),policies:t('policies.title')
  };

  const navigate = useCallback((next)=>{
    if(next==='admin'){
      history.pushState({},'',window.location.pathname + window.location.search + '#/admin');
      setRoute('admin');
    } else {
      history.pushState({},'','#/'+next);
      setRoute(next);
    }
    setSelectedProduct(null);
    setMenuOpen(false);setSearchOpen(false);setCartOpen(false);setNotice('');
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  },[]);
  const browseCategory = useCallback((item)=>{
    const terms=[item.searchAr,item.searchEn].map(normalizeArabic);
    const matchingCategory=categories.find(category=>
      [category.name_ar,category.name_en].some(name=>terms.some(term=>term&&normalizeArabic(name).includes(term)))
    );
    setActiveCategory(matchingCategory?.id||'all');
    setAvailability('all');
    setQuery(matchingCategory?'':item.searchAr);
    navigate('shop');
  },[categories,navigate]);

  function openProduct(product){
    setSelectedProduct(product);
    history.pushState({},'','#/product/'+encodeURIComponent(product.slug||product.id));
    setRoute('product');setSearchOpen(false);setMenuOpen(false);
    window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }

  const loadStore = useCallback(async()=>{
    setLoading(true);setLoadError('');
    if(!supabase){setLoadError('supabase');setLoading(false);return;}
    try {
      const jobs = await Promise.allSettled([
        supabase.from('store_settings').select('key,value'),
        supabase.from('products').select('*').eq('status','published').eq('is_available',true).eq('is_sample',false).order('created_at',{ascending:false}),
        supabase.from('categories').select('id,name_ar,name_en,image_url,sort_order').eq('is_active',true).order('sort_order'),
        supabase.from('workshops').select('*').eq('status','published').eq('is_sample',false).order('starts_at'),
        supabase.from('courses').select('*').eq('status','published').eq('is_sample',false).order('created_at',{ascending:false}),
        supabase.from('blog_posts').select('*').eq('status','published').eq('is_sample',false).order('published_at',{ascending:false}),
        supabase.from('gallery_items').select('*').eq('status','published').eq('is_sample',false).order('sort_order').order('created_at',{ascending:false}),
        supabase.from('faqs').select('*').eq('is_published',true).eq('is_sample',false).order('sort_order'),
        supabase.from('customer_reviews').select('id,customer_name,title,comment,rating,created_at').eq('status','approved').eq('is_sample',false).order('created_at',{ascending:false}).limit(8),
        supabase.from('delivery_zones').select('*').eq('is_active',true).order('sort_order'),
        supabase.from('craft_stories').select('*').eq('is_published',true).order('sort_order').order('created_at',{ascending:false}).limit(8)
      ]);
      const value=(index)=>jobs[index].status==='fulfilled'&&!jobs[index].value.error?jobs[index].value.data||[]:[];
      const settingsRows=value(0);
      if(jobs[0].status==='fulfilled'&&!jobs[0].value.error){
        const merged={...settings};
        settingsRows.forEach(row=>merged[row.key]=row.value);
        setSettings(merged);
      }
      const rows=value(1);
      const ids=rows.map(item=>item.id);
      let imageRows=[];
      if(ids.length){
        const res=await supabase.from('product_images').select('id,product_id,url,storage_path,sort_order,is_main').in('product_id',ids).order('sort_order');
        if(!res.error)imageRows=res.data||[];
      }
      const imgMap=new Map();
      imageRows.forEach(img=>{const list=imgMap.get(img.product_id)||[];list.push(img);imgMap.set(img.product_id,list)});
      const catMap=new Map(value(2).map(c=>[c.id,c]));
      setProducts(rows.map(p=>{
        const imgs=imgMap.get(p.id)||[];
        const main=imgs.find(i=>i.is_main)||imgs[0];
        const cat=catMap.get(p.category_id);
        return {...p,images:imgs,image_url:main?.url||p.image_url||'',category_ar:cat?.name_ar||'',category_en:cat?.name_en||''};
      }));
      setCategories(value(2));
      const workshopRows=value(3);
      const workshopSeats=await Promise.all(workshopRows.map(workshop=>supabase.rpc('get_workshop_seats_left',{p_workshop_id:workshop.id})));
      setWorkshops(workshopRows.map((workshop,index)=>({...workshop,seats_left:workshopSeats[index]?.error?null:workshopSeats[index]?.data})));
      setCourses(value(4));setArticles(value(5));
      setGallery(value(6));setFaqs(value(7));setReviews(value(8));setZones(value(9));setCraftStories(value(10));
      const requiredOkay=jobs[0].status==='fulfilled'&&!jobs[0].value.error && jobs[1].status==='fulfilled'&&!jobs[1].value.error;
      if(!requiredOkay) setLoadError('partial');
    } catch(error) {
      console.error('Hadeel storefront load error',error);
      setLoadError('general');
    } finally { setLoading(false); }
  },[]);

  useEffect(()=>{loadStore()},[loadStore]);
  useEffect(()=>{
    if(!loading&&!deliverySelectionInitialized.current){
      if(activeZones.length===0)setDeliveryType('pickup');
      deliverySelectionInitialized.current=true;
    }
  },[loading,activeZones.length]);
  useEffect(()=>{
    const allowed=enabledPayments.map(([,key])=>paymentMethodValues[key]||key);
    if(allowed.length&&!allowed.includes(paymentMethod))setPaymentMethod(allowed[0]);
  },[paymentSignature,paymentMethod]);
  useEffect(()=>{if(route==='product'&&!selectedProduct&&products.length){const slug=decodeURIComponent(String(window.location.hash||'').split('/')[2]||'');const found=products.find(p=>p.id===slug||p.slug===slug);if(found)setSelectedProduct(found)}},[route,products,selectedProduct]);
  useEffect(()=>{
    try { localStorage.setItem('hadeel-language',lang); } catch {}
    document.documentElement.lang=lang;document.documentElement.dir=direction;
  },[lang,direction]);
  useEffect(()=>{try{localStorage.setItem('hadeel-cart',JSON.stringify(cart))}catch{}},[cart]);
  useEffect(()=>{try{localStorage.setItem('hadeel-favorites',JSON.stringify(favorites))}catch{}},[favorites]);
  useEffect(()=>{document.title=(pageTitles[route]||'Hadeel')+' | '+(isAr?'هديل':'Hadeel');},[route,pageTitles,isAr]);
  useEffect(()=>{
    const sync=()=>setRoute(routeFromLocation());
    window.addEventListener('hashchange',sync);window.addEventListener('popstate',sync);
    return()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync)};
  },[]);
  useEffect(()=>{
    if(!supabase)return;
    let active=true;
    supabase.auth.getSession().then(({data})=>{if(active){setSession(data.session);checkOwner(data.session?.user)}});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
      setSession(next);
      // Defer database work until Supabase has released its internal auth lock.
      // Calling checkOwner directly inside this callback can stall the auth flow.
      queueMicrotask(()=>{if(active)checkOwner(next?.user)});
    });
    return()=>{active=false;subscription.unsubscribe()};
  },[]);
  useEffect(()=>{
    if(!cartOpen&&!selectedProduct&&!bookingTarget&&!courseTarget&&!trackOpen)return;
    const old=document.body.style.overflow;document.body.style.overflow='hidden';
    const close=(e)=>{if(e.key==='Escape'){setCartOpen(false);setSelectedProduct(null);setBookingTarget(null);setCourseTarget(null);setTrackOpen(false)}};
    window.addEventListener('keydown',close);
    return()=>{document.body.style.overflow=old;window.removeEventListener('keydown',close)};
  },[cartOpen,selectedProduct,bookingTarget,courseTarget,trackOpen]);

  async function checkOwner(user){
    if(!user||!supabase){
      setIsOwner(false);
      setIsPrimaryOwner(false);
      setAccessRequestStatus('');
      return;
    }
    const {data,error}=await supabase.from('owner_accounts').select('user_id').eq('user_id',user.id).maybeSingle();
    if(error){
      setIsOwner(false);
      setIsPrimaryOwner(false);
      setAccessRequestStatus('unavailable');
      return;
    }
    const allowed=Boolean(data);
    setIsOwner(allowed);
    if(allowed){
      const {data:primaryStatus,error:primaryError}=await supabase.rpc('is_primary_admin_owner');
      setIsPrimaryOwner(!primaryError&&Boolean(primaryStatus));
      setAccessRequestStatus('approved');
      return;
    }
    setIsPrimaryOwner(false);
    const {data:requestStatus,error:requestError}=await supabase.rpc('request_admin_access');
    if(requestError){setAccessRequestStatus('unavailable');return}
    setAccessRequestStatus(String(requestStatus||'pending'));
  }
  async function ownerLogin(){
    if(!supabase||!ownerEmail.trim()){setOwnerNotice(isAr?'أدخلي بريدك الإلكتروني لطلب صلاحية الإدارة.':'Enter your email to request admin access.');return}
    setOwnerBusy(true);setOwnerNotice('');
    try{
      localStorage.setItem('hadeel-owner-email',ownerEmail.trim().toLowerCase());
      const {error}=await supabase.auth.signInWithOtp({email:ownerEmail.trim().toLowerCase(),options:{shouldCreateUser:true,emailRedirectTo:window.location.origin+window.location.pathname+'?admin=1'}});
      if(error)throw error;setOtpSent(true);setOwnerNotice(isAr?'تم إرسال رابط/رمز التحقق. بعد تأكيد البريد سيُسجَّل طلبك، ولن تدخل لوحة الإدارة إلا بعد موافقة المالك.':'A verification link/code has been sent. After verifying your email, your request will be recorded; admin access stays locked until the owner approves.');
    }catch(error){setOwnerNotice(error.message|| (isAr?'تعذّر إرسال رابط الدخول.':'Could not send the sign-in link.'))}
    finally{setOwnerBusy(false)}
  }
  async function passwordLogin(password){
    if(!ownerEmail.trim()){setOwnerNotice(isAr?'أدخلي بريد المالكة الإلكتروني.':'Enter the owner email.');return}
    setOwnerBusy(true);setOwnerNotice('');
    try{const {error}=await supabase.auth.signInWithPassword({email:ownerEmail.trim().toLowerCase(),password});if(error)throw error}
    catch(error){setOwnerNotice(error.message||'Sign-in failed.')}
    finally{setOwnerBusy(false)}
  }
  async function verifyOwnerOtp(token){
    if(!ownerEmail.trim()||!String(token||'').trim()){setOwnerNotice(isAr?'أدخلي البريد ورمز التحقق.':'Enter the email and verification code.');return}
    setOwnerBusy(true);setOwnerNotice('');
    try{const {error}=await supabase.auth.verifyOtp({email:ownerEmail.trim().toLowerCase(),token:String(token).trim(),type:'email'});if(error)throw error;setOtpSent(false)}
    catch(error){setOwnerNotice(error.message||'Verification failed.')}
    finally{setOwnerBusy(false)}
  }
  async function sendCustomerSubmission(kind,payload,file){
    if(!supabase)throw new Error(isAr?'الخدمة غير متصلة حالياً.':'The service is not connected.');
    const {data,error}=await supabase.functions.invoke('customer-submissions',{body:{kind,payload,file:await fileToPayload(file,lang),website:''}});
    if(error)throw error;if(data?.error)throw new Error(data.error);if(!data?.ok)throw new Error(isAr?'تعذّر حفظ الطلب.':'Could not save your request.');
    return data;
  }
  function whatsappLink(message){
    return whatsappUrl+'?text='+encodeURIComponent(message);
  }
  function productWhatsApp(product){
    const name=isAr?(product.name_ar||'قطعة من هديل'):(product.name_en||product.name_ar);
    const message=(isAr?whatsappGreeting:'Hello Hadeel, I would like to ask about this piece:')+'\n'+name+'\n'+(isAr?'السعر: ':'Price: ')+money(product.discount_price||product.price)+'\n'+window.location.href;
    window.open(whatsappLink(message),'_blank','noopener,noreferrer');
  }
  function addToCart(product,qty=1,personal=''){
    const current=cart.find(row=>row.product.id===product.id);
    const mode=product.availability_mode||'in_stock';
    if(mode!=='made_to_order' && Number(product.stock_quantity||0)<(Number(current?.qty||0)+qty)){
      setNotice(isAr?'الكمية المتوفرة لا تكفي.':'There is not enough stock.','error');return;
    }
    setCart(rows=>{
      const row=rows.find(item=>item.product.id===product.id&&item.personalization===personal);
      return row?rows.map(item=>item===row?{...item,qty:item.qty+qty}:item):[...rows,{product,qty,personalization:personal}];
    });
    setSelectedProduct(null);setCartOpen(true);setNotice(isAr?'أُضيفت القطعة إلى السلة.':'Added to your bag.','success');
  }
  const filteredProducts=useMemo(()=>{
    const needle=normalizeArabic(query);
    let list=products.filter(p=>{
      const matchesCategory=activeCategory==='all'||p.category_id===activeCategory||p.category_ar===activeCategory;
      const matchSearch=!needle||[p.name_ar,p.name_en,p.description_ar,p.description_en,p.category_ar,p.category_en].some(v=>normalizeArabic(v).includes(needle));
      const mode=p.availability_mode||'in_stock';
      const matchAvailability=availability==='all'||(availability==='in_stock'&&mode==='in_stock'&&Number(p.stock_quantity)>0)||(availability===mode);
      const price=Number(p.discount_price||p.price||0);
      const matchMin=minPrice===''||price>=Number(minPrice);
      const matchMax=maxPrice===''||price<=Number(maxPrice);
      const matchBudget=budgetRange==='all'||(budgetRange==='under25'&&price<25)||(budgetRange==='25to50'&&price>=25&&price<=50)||(budgetRange==='50to100'&&price>50&&price<=100)||(budgetRange==='over100'&&price>100);
      const matchColor=!filterColor||(p.color_options||[]).some(v=>normalizeArabic(v)===normalizeArabic(filterColor));
      const matchSize=!filterSize||(p.size_options||[]).some(v=>normalizeArabic(v)===normalizeArabic(filterSize));
      const matchMaterial=!filterMaterial||normalizeArabic([p.material_ar,p.material_en].join(' ')).includes(normalizeArabic(filterMaterial));
      const matchOccasion=!filterOccasion||(p.occasions||[]).includes(filterOccasion);
      const matchFavorite=!showFavorites||favorites.includes(p.id);
      return matchesCategory&&matchSearch&&matchAvailability&&matchMin&&matchMax&&matchBudget&&matchColor&&matchSize&&matchMaterial&&matchOccasion&&matchFavorite;
    });
    list=[...list].sort((a,b)=>sort==='price_asc'?Number(a.discount_price||a.price)-Number(b.discount_price||b.price):sort==='price_desc'?Number(b.discount_price||b.price)-Number(a.discount_price||a.price):new Date(b.created_at)-new Date(a.created_at));
    return list;
  },[products,query,activeCategory,availability,sort,minPrice,maxPrice,budgetRange,filterColor,filterMaterial,filterSize,filterOccasion,showFavorites,favorites]);
  const cartSubtotal=cart.reduce((sum,item)=>sum+Number(item.product.discount_price||item.product.price||0)*item.qty,0);
  const selectedZone=activeZones.find(zone=>zone.zone_code===deliveryZone);
  const deliveryFeeBeforeFreeShipping=deliveryType==='pickup'?0:Number(selectedZone?.fee??0);
  const freeShippingThreshold=Math.max(0,Number(settings.free_shipping_threshold||0));
  const cartDelivery=deliveryType==='delivery'&&freeShippingThreshold>0&&cartSubtotal>=freeShippingThreshold?0:deliveryFeeBeforeFreeShipping;
  const cartTotal=cartSubtotal+cartDelivery;
  const featuredProducts=products.filter(p=>p.is_featured).slice(0,4);
  const newProducts=products.slice(0,4);

  async function submitCustom(e){
    e.preventDefault();setCustomBusy(true);setCustomNotice('');
    try{
      const payload={name:customDraft.name,phone:customDraft.phone,email:customDraft.email,item_type:customDraft.item,material:customDraft.material,size:customDraft.size,colors:customDraft.colors,style:customDraft.style,wording:customDraft.wording,occasion:customDraft.occasion,deadline:customDraft.deadline,budget:customDraft.budget,notes:customDraft.notes,idea:[customDraft.item,customDraft.material,customDraft.style,customDraft.wording,customDraft.occasion,customDraft.deadline,customDraft.notes].filter(Boolean).join(' — ')};
      const saved=await sendCustomerSubmission('custom_request',payload,customFile);
      setCustomNotice(t('custom.success')+(saved?.reference?' · '+(isAr?'رقم الطلب: ':'Reference: ')+saved.reference:''));setCustomDraft({item:'',material:'',size:'',colors:'',style:'',wording:'',occasion:'',deadline:'',budget:'',name:'',phone:'',email:'',notes:''});setCustomFile(null);
    }catch(error){setCustomNotice(error.message||t('custom.error'))}
    finally{setCustomBusy(false)}
  }
  async function submitProductInquiry(product,payload,file){
    const itemName=isAr?(product.name_ar||'قطعة من هديل'):(product.name_en||product.name_ar);
    const result=await sendCustomerSubmission('custom_request',{
      ...payload,
      item_type:itemName,
      idea:[isAr?'طلب تخصيص لقطعة: ':'Custom request for: ',itemName,payload.idea||'',payload.notes||''].filter(Boolean).join(' — '),
      product_id:product.id
    },file);
    return result;
  }
  async function submitBulkQuote(e){
    e.preventDefault();setBulkBusy(true);setBulkNotice('');
    try{
      const payload={name:bulkDraft.name.trim(),phone:bulkDraft.phone.trim(),email:bulkDraft.email.trim(),
        project_type:bulkDraft.project_type,quantity:Number(bulkDraft.quantity)||1,budget:bulkDraft.budget||null,
        target_date:bulkDraft.target_date||null,details:bulkDraft.details};
      const saved=await sendCustomerSubmission('bulk_quote',payload,bulkFile);
      setBulkNotice(t('custom.bulkSuccess')+(saved?.reference?' · '+(isAr?'رقم الطلب: ':'Reference: ')+saved.reference:''));
      setBulkDraft({name:'',phone:'',email:'',project_type:'events',quantity:'1',budget:'',target_date:'',details:''});
      setBulkFile(null);
    }catch(error){setBulkNotice(error.message||'Could not send request.')}
    finally{setBulkBusy(false)}
  }
  async function submitContact(e){
    e.preventDefault();setContactBusy(true);setContactNotice('');
    try{await sendCustomerSubmission('message',contactDraft,contactFile);setContactNotice(t('contact.success'));setContactDraft({name:'',phone:'',email:'',subject:'',message:''});setContactFile(null)}
    catch(error){setContactNotice(error.message||t('contact.error'))}
    finally{setContactBusy(false)}
  }
  async function subscribe(e){
    e.preventDefault();if(!newsletterEmail.trim())return;setNewsletterBusy(true);setNewsletterNotice('');
    try{await sendCustomerSubmission('newsletter',{email:newsletterEmail},null);setNewsletterEmail('');setNewsletterNotice(t('home.newsletterSuccess'))}
    catch(error){setNewsletterNotice(error.message||t('home.newsletterError'))}
    finally{setNewsletterBusy(false)}
  }
  async function requestWorkshopBooking(e){
    e.preventDefault();if(!bookingTarget)return;setBookingBusy(true);setBookingNotice('');
    try{
      const {data,error}=await supabase.rpc('request_workshop_booking',{
        p_workshop_id:bookingTarget.id,p_customer_name:bookingDraft.name.trim(),p_phone:bookingDraft.phone.trim(),
        p_email:bookingDraft.email.trim()||null,p_seats:Number(bookingDraft.seats)||1,p_notes:bookingDraft.notes||null
      });
      if(error)throw error;
      const isWaitlist=data?.status==='waitlist';
      setBookingNotice((isWaitlist?(isAr?'الورشة ممتلئة حالياً، أُضيف اسمك إلى قائمة الانتظار. المرجع: ':'The workshop is full. You have been added to the waitlist. Reference: '):(isAr?'تم استلام طلب الحجز. المرجع: ':'Booking request received. Reference: '))+(data?.booking_ref||''));
      setBookingDraft({name:bookingDraft.name,phone:bookingDraft.phone,email:bookingDraft.email,seats:1,notes:''});
    }catch(error){setBookingNotice(error.message||t('workshops.error'))}
    finally{setBookingBusy(false)}
  }
  async function enrollCourse(e){
    e.preventDefault();if(!courseTarget)return;setCourseBusy(true);setCourseNotice('');
    try{
      const {data,error}=await supabase.from('course_enrollments').insert({
        course_id:courseTarget.id,customer_name:bookingDraft.name.trim(),phone:bookingDraft.phone.trim(),
        email:bookingDraft.email.trim()||null,notes:bookingDraft.notes||null,status:'new',is_sample:false
      }).select('enrollment_ref').single();
      if(error)throw error;setCourseNotice((isAr?'وصل طلبك. المرجع: ':'Request received. Reference: ')+(data?.enrollment_ref||''));setCourseTarget(null);
    }catch(error){setCourseNotice(error.message||'Could not submit your request.')}
    finally{setCourseBusy(false)}
  }
  async function placeOrder(e){
    e.preventDefault();if(!cart.length||placingOrder)return;setPlacingOrder(true);setOrderResult(null);
    try{
      const payload={
        customer_name:customer.name.trim(),phone:customer.phone.trim(),email:customer.email.trim()||null,
        city:customer.city.trim()||null,address:customer.address.trim()||null,notes:customer.notes.trim()||null,
        payment_method:paymentMethod,fulfillment_type:deliveryType,delivery_zone_code:deliveryType==='delivery'?deliveryZone||null:null,
        promo_code:promoCode.trim()||null,gift_wrap:giftWrap,gift_note:giftNote.trim()||null,
        items:cart.map(line=>({product_id:line.product.id,quantity:line.qty,personalization:line.personalization||null}))
      };
      const {data,error}=await supabase.rpc('create_store_order',{p_order:payload});
      if(error)throw error;if(!data?.order_number)throw new Error('Order reference was not returned.');
      setOrderResult(data);setCart([]);setGiftWrap(false);setGiftNote('');setPromoCode('');
      const orderLines=(data.items||[]).map(item=>(isAr?item.name_ar:item.name_en||item.name_ar)+' × '+item.quantity+' — '+money(item.line_total));
      const message=(isAr?'مرحباً هديل، تم إرسال طلبي رقم ':'Hello Hadeel, I have placed order ')+data.order_number+'\n'+orderLines.join('\n')+'\n'+(Number(data.discount_amount)>0?(isAr?'الخصم: ':'Discount: ')+displayMoney(data.discount_amount)+'\n':'')+(isAr?'الإجمالي: ':'Total: ')+displayMoney(data.total)+'\n'+(isAr?'طريقة الاستلام: ':'Fulfilment: ')+(deliveryType==='pickup'?(isAr?'استلام':'Pickup'):(isAr?'توصيل':'Delivery'));
      setOrderWhatsAppHref(whatsappLink(message));
      setCartOpen(true);
    }catch(error){setNotice(error.message||t('cart.error'),'error')}
    finally{setPlacingOrder(false)}
  }
  async function trackOrder(e){
    e.preventDefault();setTrackBusy(true);setTrackError('');setTrackResult(null);
    try{const {data,error}=await supabase.rpc('track_store_order',{p_order_number:trackDraft.order.trim(),p_phone:trackDraft.phone.trim()});if(error)throw error;if(!data)throw new Error(isAr?'لم نعثر على طلب بهذه البيانات.':'No order matched those details.');setTrackResult(data)}
    catch(error){setTrackError(error.message||'Unable to track this order.')}
    finally{setTrackBusy(false)}
  }

  const productImage=(product)=>product.image_url||'';
  const socials=(className='')=>activeSocials.map(([key,,name,,slug])=><a className={className+' h-social-brand'} key={key} href={settings[key]} target="_blank" rel="noopener noreferrer" aria-label={name} title={name}><img src={'https://cdn.simpleicons.org/'+slug+'/51483E'} alt="" width="19" height="19" loading="lazy"/></a>);
  const waButton=(label,cls='h-button h-button-primary')=><a className={cls} href={whatsappUrl+'?text='+encodeURIComponent(whatsappGreeting)} target="_blank" rel="noreferrer"><MessageCircle size={18}/>{label}</a>;

  useEffect(()=>{
    const meta=(attribute,key,value)=>{
      let element=document.querySelector('meta['+attribute+'="'+key+'"]');
      if(!element){element=document.createElement('meta');element.setAttribute(attribute,key);document.head.appendChild(element);}
      element.content=value;
    };
    const isProduct=route==='product'&&selectedProduct;
    const isArticle=route==='learn'&&selectedProduct?.article;
    const pageTitle=isProduct?(isAr?selectedProduct.name_ar:selectedProduct.name_en||selectedProduct.name_ar)
      :isArticle?(isAr?selectedProduct.article.title_ar:selectedProduct.article.title_en||selectedProduct.article.title_ar)
      :(pageTitles[route]||'Hadeel');
    const pageDescription=isProduct?(isAr?(selectedProduct.description_ar||'قطعة يدوية من استوديو هديل في لبنان.'):(selectedProduct.description_en||'A handmade piece from Hadeel Studio in Lebanon.'))
      :isArticle?(isAr?(selectedProduct.article.excerpt_ar||selectedProduct.article.title_ar):(selectedProduct.article.excerpt_en||selectedProduct.article.title_en||selectedProduct.article.title_ar))
      :(isAr?'استوديو هديل للأعمال اليدوية في لبنان — فن الجفصين والريزين والهدايا المصنوعة بعناية.':'Hadeel handmade studio in Lebanon — gypsum art, finished resin décor and thoughtful gifts.');
    document.title=pageTitle+' | '+(isAr?'هديل':'Hadeel');
    meta('name','description',pageDescription);
    meta('name','robots',route==='admin'?'noindex,nofollow':'index,follow');
    meta('property','og:title',pageTitle+' | '+(isAr?'هديل':'Hadeel'));
    meta('property','og:description',pageDescription);
    meta('property','og:type',isProduct?'product':isArticle?'article':'website');
    meta('property','og:site_name','Hadeel | هديل');
    const canonical=window.location.origin+window.location.pathname+'#/'+route+(isProduct?'/'+encodeURIComponent(selectedProduct.slug||selectedProduct.id):'');
    const canonicalLink=document.querySelector('link[rel="canonical"]');
    if(canonicalLink)canonicalLink.href=canonical;
    ['ar-LB','en'].forEach(language=>{
      let alternate=document.querySelector('link[rel="alternate"][hreflang="'+language+'"]');
      if(!alternate){alternate=document.createElement('link');alternate.rel='alternate';alternate.hreflang=language;document.head.appendChild(alternate);}
      alternate.href=canonical;
    });
  },[route,isAr,selectedProduct,pageTitles]);

  useEffect(()=>{
    if(route==='admin')return;
    const business={
      '@context':'https://schema.org','@type':'LocalBusiness',name:'Hadeel | هديل',
      description:'Handmade gypsum décor, finished resin art and handmade gifts in Lebanon.',
      telephone:'+'+whatsapp,priceRange:'$$',
      address:settings.site_address_en?{'@type':'PostalAddress',streetAddress:settings.site_address_en,addressCountry:'LB'}:undefined,
      sameAs:activeSocials.map(([key,, ,visibleKey])=>settings[key]).filter(Boolean)
    };
    const structured=[business];
    if(route==='product'&&selectedProduct){
      const item=selectedProduct;
      structured.push({'@context':'https://schema.org','@type':'Product',
        name:isAr?(item.name_ar||item.name_en):(item.name_en||item.name_ar),
        description:isAr?(item.description_ar||item.description_en):(item.description_en||item.description_ar),
        image:item.image_url||undefined,sku:item.slug||item.id,material:item.material_en||item.material_ar,
        offers:{'@type':'Offer',priceCurrency:'USD',price:Number(item.discount_price||item.price||0),
          availability:(item.availability_mode==='made_to_order'||Number(item.stock_quantity)>0)?'https://schema.org/InStock':'https://schema.org/OutOfStock',
          url:window.location.origin+window.location.pathname+'#/product/'+encodeURIComponent(item.slug||item.id)}
      });
    }
    if(route==='learn'&&selectedProduct?.article){
      const article=selectedProduct.article;
      structured.push({'@context':'https://schema.org','@type':'Article',
        headline:isAr?(article.title_ar||article.title_en):(article.title_en||article.title_ar),
        description:isAr?(article.excerpt_ar||article.excerpt_en):(article.excerpt_en||article.excerpt_ar),
        image:article.cover_image_url||undefined,datePublished:article.published_at||article.created_at,
        author:{'@type':'Organization',name:'Hadeel | هديل'}
      });
    }
    if(route==='workshops'){
      workshops.filter(item=>item.status==='published'&&!item.is_sample&&item.starts_at).forEach(item=>{
        structured.push({'@context':'https://schema.org','@type':'Event',
          name:isAr?(item.title_ar||item.title_en):(item.title_en||item.title_ar),
          startDate:item.starts_at,endDate:item.ends_at||undefined,
          eventAttendanceMode:item.format==='online'?'https://schema.org/OnlineEventAttendanceMode':'https://schema.org/OfflineEventAttendanceMode',
          location:item.format==='online'?undefined:{'@type':'Place','name':item.location_en||item.location_ar||'Lebanon'},
          offers:{'@type':'Offer',price:Number(item.price||0),priceCurrency:'USD',
            availability:item.booking_open?'https://schema.org/InStock':'https://schema.org/SoldOut'}
        });
      });
    }
    if(faqs.length){
      structured.push({'@context':'https://schema.org','@type':'FAQPage',
        mainEntity:faqs.map(item=>({'@type':'Question',
          name:isAr?(item.question_ar||item.question_en):(item.question_en||item.question_ar),
          acceptedAnswer:{'@type':'Answer',text:isAr?(item.answer_ar||item.answer_en):(item.answer_en||item.answer_ar)}
        }))
      });
    }
    const id='hadeel-structured-data';
    const old=document.getElementById(id);if(old)old.remove();
    const script=document.createElement('script');script.id=id;script.type='application/ld+json';
    script.textContent=JSON.stringify(structured);document.head.appendChild(script);
    return()=>script.remove();
  },[route,settings,activeSocials,isAr,whatsapp,selectedProduct,workshops,faqs]);

  if(route==='admin'){
    return <AdminDashboard
      supabase={supabase} session={session} isOwner={isOwner} isPrimaryOwner={isPrimaryOwner} email={ownerEmail} setEmail={setOwnerEmail} accessRequestStatus={accessRequestStatus} refreshAccess={()=>checkOwner(session?.user)}
      otpSent={otpSent} resetLogin={()=>{setOtpSent(false);setOwnerNotice('')}}
      notice={ownerNotice} setNotice={setOwnerNotice} busy={ownerBusy} setBusy={setOwnerBusy}
      signInWithEmail={ownerLogin} signInWithPassword={passwordLogin} verifyOwnerOtp={verifyOwnerOtp}
      needsPasswordSetup={Boolean(session?.user && session.user.user_metadata?.password_login_enabled!==true)}
      beginOwnerPasswordReauth={async()=>{if(!session?.user||!isOwner)return false;const {error}=await supabase.auth.reauthenticate();if(error){setOwnerNotice(error.message);return false;}setOwnerNotice(isAr?'أرسلنا رمز تحقق إلى بريد المالكة. أدخليه هنا لإكمال إنشاء كلمة المرور.':'A verification code was sent to the owner email. Enter it here to finish setting the password.');return true;}}
      setOwnerPassword={async(password,nonce)=>{if(!session?.user||!isOwner)return false;if(!String(nonce||'').trim()){setOwnerNotice(isAr?'أدخلي رمز إعادة التحقق أولاً.':'Enter the reauthentication code first.');return false;}const {error}=await supabase.auth.updateUser({password,nonce:String(nonce).trim(),data:{...(session.user.user_metadata||{}),password_login_enabled:true}});if(error){setOwnerNotice(error.message);return false;}setOwnerNotice(isAr?'تم تحديث كلمة المرور.':'Password updated.');return true;}}
      lang={lang} setLang={setLang} signOut={async()=>{await supabase.auth.signOut();setIsOwner(false);setIsPrimaryOwner(false);setSession(null);navigate('home')}}
      loadProducts={loadStore} storePath={window.location.pathname+'#/'} brandLogoUrl={brandLogoUrl}
    />;
  }

  return (
    <div className="hadeel-site" lang={lang} dir={direction}>
      <div className="h-announcement"><Sparkles size={13}/><span>{settings.announcement_ar||t('announcement')}</span><i>✦</i>{settings.announcement_en&&<span dir="ltr" className="h-announcement-en">{settings.announcement_en}</span>}</div>
      <header className="h-header">
        <motion.div className="h-scroll-progress" style={{scaleX:scrollProgress,transformOrigin:direction==='rtl'?'right':'left'}} aria-hidden="true"/>
        <button className="h-mobile-menu" type="button" aria-label={t('nav.shop')} onClick={()=>setMenuOpen(v=>!v)}><Menu/></button>
        <a className="h-wordmark" href="#/" onClick={e=>{e.preventDefault();navigate('home')}} aria-label="قطرة فن Drop of Art by Hadeel">
          <img className="h-brand-logo" src={brandLogoUrl} alt="قطرة فن | DROP OF ART by Hadeel" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=`${BASE}drop-of-art-logo-v2.webp`;}} />
        </a>
        <nav className={'h-nav'+(menuOpen?' is-open':'')} aria-label="Main navigation">
          {['shop','custom','workshops','gallery','learn','about','contact'].map(key=><a href={'#/'+key} key={key} onClick={e=>{e.preventDefault();navigate(key)}}>{t('nav.'+key)}</a>)}
        </nav>
        <div className="h-header-actions">
          <button type="button" className="h-icon-button" aria-label={t('nav.search')} onClick={()=>setSearchOpen(v=>!v)}><Search/></button>
          <button type="button" className={'h-icon-button h-fav-trigger'+(showFavorites?' active':'')} aria-label={t('nav.wishlist')} aria-pressed={showFavorites} onClick={()=>{setShowFavorites(v=>!v);setRoute('shop');setAvailability('all');setQuery('');window.scrollTo({top:0,behavior:'smooth'})}}><Heart aria-hidden="true"/><span>{t('nav.wishlist')}</span><small>{favorites.length||''}</small></button>
          <button type="button" className={'h-cart-trigger'+(cartOpen?' active':'')} aria-label={t('nav.cart')} aria-expanded={cartOpen} onClick={()=>{setOrderResult(null);setCartOpen(true)}}><ShoppingCart aria-hidden="true"/><span>{t('nav.cart')}</span><b>{cart.reduce((sum,item)=>sum+item.qty,0)}</b></button>
          <button type="button" className="h-language" onClick={()=>setLang(lang==='ar'?'en':'ar')}><Languages size={16}/>{t('nav.language')}</button>
        </div>
      </header>
      {searchOpen&&<form className="h-search-bar" onSubmit={e=>{e.preventDefault();navigate('shop')}}><Search/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('nav.search')}/><button>{t('nav.shop')}</button><button type="button" onClick={()=>setSearchOpen(false)} aria-label={t('common.close')}><X/></button></form>}
      {menuOpen&&<button className="h-menu-backdrop" aria-label={t('common.close')} onClick={()=>setMenuOpen(false)}/>}
      {route==='home'&&<main>
        <section className="h-hero">
          <motion.div className="h-hero-copy will-change-transform" initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] }}><span className="h-eyebrow"><i/> {t('home.eyebrow')}</span><h1>{t('home.title')}</h1><p>{t('home.subtitle')}</p>
            <div className="h-hero-actions">
              <motion.button className="h-button h-button-primary" onClick={()=>browseCategory(categoryTiles[0])} whileHover={shouldReduceMotion?undefined:{y:-4,scale:1.035}} whileTap={shouldReduceMotion?undefined:{scale:.96}} transition={{type:'spring',stiffness:360,damping:20}}>{t('home.shopCta')}<ArrowLeft/></motion.button>
              <motion.a className="h-button h-button-outline" href={whatsappLink(isAr?whatsappGreeting:'Hello Hadeel, I would like to order a handmade piece.')} target="_blank" rel="noreferrer" whileHover={shouldReduceMotion?undefined:{y:-4,scale:1.035}} whileTap={shouldReduceMotion?undefined:{scale:.96}} transition={{type:'spring',stiffness:360,damping:20}}>{t('home.customCta')}<MessageCircle/></motion.a>
            </div>
            <div className="h-hero-foot"><span>GYPSUM</span><i>·</i><span>RESIN ART</span><i>·</i><span>HANDMADE</span></div>
          </motion.div>
          <motion.div className="h-hero-gallery will-change-transform" initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: shouldReduceMotion ? 0 : 0.82, delay: shouldReduceMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }} onPointerMove={handleHeroPointerMove} onPointerLeave={resetHeroPointer} whileTap={shouldReduceMotion?undefined:{scale:.985}} style={{rotateX:heroRotateX,rotateY:heroRotateY,transformPerspective:1000,transformStyle:'preserve-3d'}} aria-label={isAr?'نماذج من أعمال الاستوديو':'Studio craft details'}>
            <ResinSignature/><motion.span className="h-hero-spotlight" style={{x:heroGlowX,y:heroGlowY}} aria-hidden="true"/>
            {settings.hero_image_1?<img className="h-hero-img h-hero-img-main" src={settings.hero_image_1} alt={isAr?'صورة من أعمال الاستوديو':'Studio handmade work'} fetchPriority="high"/>:<div className="h-hero-art h-hero-art-main"><img src={brandLogoUrl} alt="قطرة فن | DROP OF ART by Hadeel"/><small>HANDMADE STUDIO</small></div>}
            {settings.hero_image_2?<img className="h-hero-img h-hero-img-side" src={settings.hero_image_2} alt={isAr?'تفاصيل قطعة مصنوعة يدوياً':'Handmade piece detail'} loading="lazy"/>:<div className="h-hero-art h-hero-art-side"><Gem/><small>RESIN</small></div>}
            {settings.hero_image_3?<img className="h-hero-img h-hero-img-small" src={settings.hero_image_3} alt={isAr?'تفاصيل حرفية':'Craft detail'} loading="lazy"/>:<div className="h-hero-art h-hero-art-small"><Leaf/><small>CRAFT</small></div>}
            <div className="h-hero-stamp"><span>H</span><small>MADE WITH CARE</small></div>
          </motion.div>
          <span className="h-hero-bottom">{isAr?'من لبنان، بتفاصيل تشبهك':'From Lebanon, with details that feel like you'}</span>
        </section>
        <section className="h-magic-marquee-section" aria-label={isAr?'خامات وأقسام الاستوديو':'Studio materials and crafts'}>
          <Marquee pauseOnHover className="h-magic-marquee">
            {[t('home.gypsum'),t('home.resin'),t('home.trays'),t('home.handmade')].map(label=><span className="h-magic-marquee-item" key={label}><i aria-hidden="true">✦</i>{label}</span>)}
          </Marquee>
        </section>
        <Reveal as="section" className="h-section h-category-section"><div className="h-section-head"><span className="h-eyebrow">{t('home.categoriesEyebrow')}</span><h2>{t('home.categoriesTitle')}</h2><p>{t('home.categoriesBody')}</p></div>
          <div className="h-category-grid">
            {categoryTiles.map(item=>{
              const Icon=item.icon;
              return <motion.button key={item.key} className={'h-category-tile tone-'+item.tone+' transform-gpu'} whileHover={shouldReduceMotion?undefined:{y:-8,scale:1.02}} whileTap={shouldReduceMotion?undefined:{scale:.98}} transition={{type:'spring',stiffness:260,damping:20}} onClick={()=>browseCategory(item)}>
                <Icon aria-hidden="true"/><span>{t('home.'+item.key)}</span><small>{t('home.categoryAction')}</small><ArrowUpRight aria-hidden="true"/>
              </motion.button>;
            })}
          </div>
        </Reveal>
          <div className="h-category-grid">{categoryTiles.map(item=><motion.button key={item.key} className={'h-category-tile tone-'+item.tone+' transform-gpu'} whileHover={shouldReduceMotion?undefined:{y:-8,scale:1.02}} whileTap={shouldReduceMotion?undefined:{scale:.98}} transition={{type:"spring",stiffness:260,damping:20}} onClick={()=>{setActiveCategory('all');setAvailability('all');setRoute('shop');setQuery(item.key==='gypsum'?'جفصين':item.key==='resin'?'ريزين':'يدوية')}}><i className={item.key==='gypsum'?'fi fi-rr-flower':item.key==='resin'?'fi fi-rr-gem':'fi fi-rr-hand-holding-heart'} aria-hidden="true"/><span>{isAr?item.ar:item.en}</span><small>{isAr?'اكتشفي المجموعة':'Explore collection'}</small><ArrowUpRight/></motion.button>)}</div>
        </Reveal>
        <Reveal as="section" className="h-section h-product-section"><div className="h-section-head h-section-between"><div><span className="h-eyebrow">{t('home.newTitle')}</span><h2>{t('home.newTitle')}</h2></div><button className="h-text-link" onClick={()=>navigate('shop')}>{t('common.viewAll')}<ArrowLeft/></button></div>
          <ProductGrid products={newProducts} lang={lang} t={t} favorites={favorites} toggleFavorite={id=>setFavorites(rows=>rows.includes(id)?rows.filter(x=>x!==id):[...rows,id])} onOpen={openProduct} onAdd={addToCart}/>
        </Reveal>
        <Reveal as="section" className="h-section h-featured-section"><div className="h-section-head h-section-between"><div><span className="h-eyebrow">{t('home.featuredTitle')}</span><h2>{t('home.featuredTitle')}</h2></div><button className="h-text-link" onClick={()=>navigate('shop')}>{t('common.viewAll')}<ArrowLeft/></button></div>
          <ProductGrid products={featuredProducts} lang={lang} t={t} favorites={favorites} toggleFavorite={id=>setFavorites(rows=>rows.includes(id)?rows.filter(x=>x!==id):[...rows,id])} onOpen={setSelectedProduct} onAdd={addToCart}/>
        </Reveal>
        <Reveal as="section" className="h-process-section"><div className="h-section-head"><span className="h-eyebrow">{t('home.howTitle')}</span><h2>{t('home.howTitle')}</h2><p>{t('home.howBody')}</p></div><motion.div className="h-process-grid" variants={{visible:{transition:{staggerChildren:.12,delayChildren:.08}}}}>{t('home.steps').map((item,index)=><motion.div key={item} variants={revealVariants}><i>0{index+1}</i><span><i className={['fi fi-rr-lightbulb','fi fi-rr-palette','fi fi-rr-hand-heart','fi fi-rr-box-open'][index]} aria-hidden="true"/></span><b>{item}</b></motion.div>)}</motion.div></Reveal>
        <Reveal as="section" className="h-custom-banner"><div><span className="h-eyebrow">{t('home.customTitle')}</span><h2>{t('home.customTitle')}</h2><p>{t('home.customBody')}</p><button className="h-button h-button-light" onClick={()=>navigate('custom')}>{t('home.customButton')}<ArrowLeft/></button></div><div className="h-banner-orbit"><Gift/><span>هديل</span></div></Reveal>
        <Reveal as="section" className="h-section"><div className="h-section-head h-section-between"><div><span className="h-eyebrow">{t('home.workshopsTitle')}</span><h2>{t('home.workshopsTitle')}</h2></div><button className="h-text-link" onClick={()=>navigate('workshops')}>{t('common.viewAll')}<ArrowLeft/></button></div><WorkshopCards workshops={workshops.slice(0,3)} lang={lang} t={t} onBook={setBookingTarget}/></Reveal>
        <Reveal as="section" className="h-section h-gallery-teaser"><div className="h-section-head h-section-between"><div><span className="h-eyebrow">{t('home.galleryTitle')}</span><h2>{t('home.galleryTitle')}</h2></div><button className="h-text-link" onClick={()=>navigate('gallery')}>{t('common.viewAll')}<ArrowLeft/></button></div><GalleryGrid items={gallery.slice(0,6)} lang={lang} onOpen={item=>setSelectedProduct({gallery:item})}/></Reveal>
        <Reveal as="section" className="h-section h-why-section"><div className="h-section-head"><span className="h-eyebrow">{t('home.whyTitle')}</span><h2>{t('home.whyTitle')}</h2></div><div className="h-why-grid">{[0,1,2,3].map((n)=><article key={n}><ShieldCheck/><b>{t('home.whyItems')[n]?.[0]||''}</b><p>{t('home.whyItems')[n]?.[1]||''}</p></article>)}</div></Reveal>
        <CraftJourney items={craftStories} lang={lang} isAr={isAr} reduce={shouldReduceMotion}/>
        {reviews.length>0&&<section className="h-section"><div className="h-section-head"><span className="h-eyebrow">{t('home.reviewsTitle')}</span><h2>{t('home.reviewsTitle')}</h2></div><div className="h-review-grid">{reviews.map(row=><article key={row.id}><div className="h-stars">{'★'.repeat(Number(row.rating)||5)}</div><b>{row.title||row.customer_name}</b><p>{row.comment}</p><small>{row.customer_name}</small></article>)}</div></section>}
        <Reveal as="section" className="h-section h-articles-teaser"><div className="h-section-head h-section-between"><div><span className="h-eyebrow">{t('home.articlesTitle')}</span><h2>{t('home.articlesTitle')}</h2></div><button className="h-text-link" onClick={()=>navigate('learn')}>{t('common.viewAll')}<ArrowLeft/></button></div><ArticleCards articles={articles.slice(0,3)} lang={lang} onOpen={item=>navigate('learn')}/></Reveal>
        <Newsletter t={t} email={newsletterEmail} setEmail={setNewsletterEmail} busy={newsletterBusy} notice={newsletterNotice} onSubmit={subscribe}/>
      </main>}
      {route==='shop'&&<main className="h-page"><PageIntro eyebrow={t('shop.eyebrow')} title={t('shop.title')} body={t('shop.body')}/>
        <div className="h-shop-tools"><div className="h-search-input"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('nav.search')}/></div><select value={activeCategory} onChange={e=>setActiveCategory(e.target.value)}><option value="all">{t('shop.all')}</option>{categories.map(c=><option key={c.id} value={c.id}>{isAr?c.name_ar:c.name_en||c.name_ar}</option>)}</select><select value={availability} onChange={e=>setAvailability(e.target.value)}><option value="all">{t('shop.filterAvailability')}</option><option value="in_stock">{t('shop.inStock')}</option><option value="made_to_order">{t('shop.madeToOrder')}</option><option value="one_of_a_kind">{t('shop.oneOfAKind')}</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="newest">{t('shop.newest')}</option><option value="price_asc">{t('shop.lowHigh')}</option><option value="price_desc">{t('shop.highLow')}</option></select><input className="h-price-filter" type="number" min="0" value={minPrice} onChange={e=>setMinPrice(e.target.value)} placeholder={t('shop.minPrice')}/><input className="h-price-filter" type="number" min="0" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder={t('shop.maxPrice')}/><select value={budgetRange} onChange={e=>setBudgetRange(e.target.value)}><option value="all">{t('shop.filterBudget')}</option><option value="under25">{t('shop.under25')}</option><option value="25to50">$25–50</option><option value="50to100">$50–100</option><option value="over100">{t('shop.over100')}</option></select><select value={filterMaterial} onChange={e=>setFilterMaterial(e.target.value)}><option value="">{t('shop.filterMaterial')}</option>{[...new Set(products.map(p=>isAr?p.material_ar:p.material_en||p.material_ar).filter(Boolean))].map(v=><option key={v}>{v}</option>)}</select><select value={filterColor} onChange={e=>setFilterColor(e.target.value)}><option value="">{t('shop.filterColor')}</option>{[...new Set(products.flatMap(p=>p.color_options||[]))].map(v=><option key={v}>{v}</option>)}</select><select value={filterSize} onChange={e=>setFilterSize(e.target.value)}><option value="">{t('shop.filterSize')}</option>{[...new Set(products.flatMap(p=>p.size_options||[]))].map(v=><option key={v}>{v}</option>)}</select><select value={filterOccasion} onChange={e=>setFilterOccasion(e.target.value)}><option value="">{t('shop.filterOccasion')}</option>{occasionOptions.map(([id,a,b])=><option key={id} value={id}>{isAr?a:b}</option>)}</select><button type="button" className="h-clear-filters" onClick={()=>{setQuery('');setActiveCategory('all');setAvailability('all');setSort('newest');setMinPrice('');setMaxPrice('');setBudgetRange('all');setFilterMaterial('');setFilterColor('');setFilterSize('');setFilterOccasion('');setShowFavorites(false)}}>{t('shop.clear')}</button></div>
        {loading?<LoadingState t={t}/>:loadError&&products.length===0?<ErrorState t={t} onRetry={loadStore}/>:filteredProducts.length===0?<EmptyState title={products.length?t('shop.searchEmpty'):t('shop.noProducts')} body={t('shop.noProductsBody')}/>:<ProductGrid products={filteredProducts} lang={lang} t={t} favorites={favorites} toggleFavorite={id=>setFavorites(rows=>rows.includes(id)?rows.filter(x=>x!==id):[...rows,id])} onOpen={setSelectedProduct} onAdd={addToCart}/>}
      </main>}
      {route==='product'&&<main className="h-page h-product-page">
        {selectedProduct?<ProductDetail product={selectedProduct} lang={lang} t={t} money={displayMoney} onAdd={addToCart} onWhatsApp={productWhatsApp} onCustomRequest={submitProductInquiry} onBack={()=>navigate('shop')} isFavorite={favorites.includes(selectedProduct.id)} onToggleFavorite={()=>setFavorites(rows=>rows.includes(selectedProduct.id)?rows.filter(x=>x!==selectedProduct.id):[...rows,selectedProduct.id])}/>:loading?<LoadingState t={t}/>:<EmptyState title={t('shop.searchEmpty')} body={t('shop.noProductsBody')}/>}
      </main>}
      {route==='custom'&&<main className="h-page"><PageIntro eyebrow={t('custom.eyebrow')} title={t('custom.title')} body={t('custom.body')}/><form className="h-form h-custom-form" onSubmit={submitCustom}>
        <div className="h-form-steps">{t('custom.steps').map((s,i)=><span key={s}><i>{i+1}</i>{s}</span>)}</div>
        <div className="h-form-grid">
          <label>{t('custom.item')}<input required value={customDraft.item} onChange={e=>setCustomDraft({...customDraft,item:e.target.value})}/></label>
          <label>{t('custom.material')}<select value={customDraft.material} onChange={e=>setCustomDraft({...customDraft,material:e.target.value})}><option value="">—</option><option>Gypsum / جفصين</option><option>Finished resin artwork / قطعة ريزين جاهزة</option><option>Handmade craft / أشغال يدوية</option><option>Not sure / غير محدد</option></select></label>
          <label>{t('custom.size')}<input value={customDraft.size} onChange={e=>setCustomDraft({...customDraft,size:e.target.value})}/></label>
          <label>{t('custom.colors')}<input value={customDraft.colors} onChange={e=>setCustomDraft({...customDraft,colors:e.target.value})}/></label>
          <label>{t('custom.style')}<input value={customDraft.style} onChange={e=>setCustomDraft({...customDraft,style:e.target.value})}/></label>
          <label>{t('custom.text')}<input value={customDraft.wording} onChange={e=>setCustomDraft({...customDraft,wording:e.target.value})}/></label>
          <label>{t('custom.occasion')}<select value={customDraft.occasion} onChange={e=>setCustomDraft({...customDraft,occasion:e.target.value})}><option value="">—</option>{occasionOptions.map(([id,a,b])=><option key={id} value={id}>{isAr?a:b}</option>)}</select></label>
          <label>{t('custom.deadline')}<input type="date" value={customDraft.deadline} onChange={e=>setCustomDraft({...customDraft,deadline:e.target.value})}/></label>
          <label>{t('custom.budget')}<input value={customDraft.budget} onChange={e=>setCustomDraft({...customDraft,budget:e.target.value})}/></label>
          <label>{t('custom.reference')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setCustomFile(e.target.files?.[0]||null)}/></label>
          <label>{t('custom.name')}<input required value={customDraft.name} onChange={e=>setCustomDraft({...customDraft,name:e.target.value})}/></label>
          <label>{t('custom.phone')}<input required type="tel" value={customDraft.phone} onChange={e=>setCustomDraft({...customDraft,phone:e.target.value})}/></label>
          <label>{t('custom.email')}<input type="email" value={customDraft.email} onChange={e=>setCustomDraft({...customDraft,email:e.target.value})}/></label>
          <label className="h-form-full">{t('custom.notes')}<textarea rows="4" value={customDraft.notes} onChange={e=>setCustomDraft({...customDraft,notes:e.target.value})}/></label>
        </div>
        <button className="h-button h-button-primary" disabled={customBusy}>{customBusy?t('common.sending'):t('custom.submit')}<Send size={17}/></button>
        {customNotice&&<p className="h-form-notice" role="status">{customNotice}</p>}
      </form>
      <section className="h-bulk-panel"><div><span className="h-eyebrow">{t('custom.bulkTitle')}</span><h2>{t('custom.bulkTitle')}</h2><p>{t('custom.bulkBody')}</p></div>
        <form className="h-form" onSubmit={submitBulkQuote}><div className="h-form-grid">
          <label>{t('custom.name')}<input required value={bulkDraft.name} onChange={e=>setBulkDraft({...bulkDraft,name:e.target.value})}/></label><label>{t('custom.phone')}<input required value={bulkDraft.phone} onChange={e=>setBulkDraft({...bulkDraft,phone:e.target.value})}/></label>
          <label>{t('custom.email')}<input type="email" value={bulkDraft.email} onChange={e=>setBulkDraft({...bulkDraft,email:e.target.value})}/></label><label>{t('custom.projectType')}<select value={bulkDraft.project_type} onChange={e=>setBulkDraft({...bulkDraft,project_type:e.target.value})}><option value="events">Wedding / Newborn favours</option><option value="corporate">Corporate gifts</option><option value="interior">Interior décor project</option></select></label>
          <label>{t('custom.quantity')}<input type="number" min="1" max="10000" value={bulkDraft.quantity} onChange={e=>setBulkDraft({...bulkDraft,quantity:e.target.value})}/></label><label>{t('custom.targetDate')}<input type="date" value={bulkDraft.target_date} onChange={e=>setBulkDraft({...bulkDraft,target_date:e.target.value})}/></label>
          <label>{t('custom.budget')}<input value={bulkDraft.budget} onChange={e=>setBulkDraft({...bulkDraft,budget:e.target.value})}/></label><label className="h-form-full">{t('custom.notes')}<textarea required rows="4" value={bulkDraft.details} onChange={e=>setBulkDraft({...bulkDraft,details:e.target.value})}/></label>
          <label className="h-form-full">{t('custom.reference')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setBulkFile(e.target.files?.[0]||null)}/></label>
        </div><button className="h-button h-button-primary" disabled={bulkBusy}>{bulkBusy?t('common.sending'):t('custom.bulkSubmit')}</button>{bulkNotice&&<p className="h-form-notice" role="status">{bulkNotice}</p>}</form>
      </section></main>}
      {route==='workshops'&&<main className="h-page"><PageIntro eyebrow={t('workshops.eyebrow')} title={t('workshops.title')} body={t('workshops.body')}/>
        <WorkshopCards workshops={workshops} lang={lang} t={t} onBook={setBookingTarget} emptyText={t('workshops.empty')}/>
        <section className="h-course-section"><div className="h-section-head"><span className="h-eyebrow">{t('workshops.courses')}</span><h2>{t('workshops.courses')}</h2></div>{courses.length?courses.map(course=><article key={course.id} className="h-course-card"><div><h3>{isAr?course.title_ar:course.title_en||course.title_ar}</h3><p>{isAr?course.excerpt_ar:course.excerpt_en||course.excerpt_ar}</p><small>{money(course.price)} · {isAr?course.duration_ar:course.duration_en}</small>{Array.isArray(isAr?course.lesson_list_ar:course.lesson_list_en)&&(isAr?course.lesson_list_ar:course.lesson_list_en).length>0&&<details className="h-course-lessons"><summary>{isAr?'محتوى الدورة':'Course outline'}</summary><ol>{(isAr?course.lesson_list_ar:course.lesson_list_en).map((lesson,index)=><li key={index}>{lesson}</li>)}</ol></details>}{course.preview_url&&isExternalUrl(course.preview_url)&&<a className="h-text-link" href={course.preview_url} target="_blank" rel="noreferrer">{t('workshops.preview')}<ExternalLink/></a>}</div><button className="h-button h-button-secondary" onClick={()=>{setCourseTarget(course);setBookingDraft({name:'',phone:'',email:'',seats:1,notes:''});setCourseNotice('')}}>{t('workshops.enroll')}</button></article>):<EmptyState title={t('workshops.courseEmpty')} body={t('workshops.body')}/>}</section>
      </main>}
      {route==='gallery'&&<main className="h-page"><PageIntro eyebrow={t('gallery.eyebrow')} title={t('gallery.title')} body={t('gallery.body')}/><div className="h-gallery-filters">{[['all',t('gallery.all')],['gypsum',t('gallery.gypsum')],['resin',t('gallery.resin')],['handmade',t('gallery.handmade')],['projects',t('gallery.projects')]].map(([key,label])=><button type="button" key={key} className={galleryCategory===key?'active':''} onClick={()=>setGalleryCategory(key)}>{label}</button>)}</div><GalleryGrid items={galleryCategory==='all'?gallery:gallery.filter(item=>item.category===galleryCategory)} lang={lang} onOpen={item=>setSelectedProduct({gallery:item})} emptyText={t('gallery.empty')}/></main>}
      {route==='learn'&&<main className="h-page"><PageIntro eyebrow={t('learn.eyebrow')} title={t('learn.title')} body={t('learn.body')}/><ArticleCards articles={articles} lang={lang} emptyText={t('learn.empty')} onOpen={item=>setSelectedProduct({article:item})}/></main>}
      {route==='about'&&<main className="h-page"><PageIntro eyebrow={t('about.eyebrow')} title={settings.about_title_ar&&isAr?settings.about_title_ar:settings.about_title_en&&!isAr?settings.about_title_en:t('about.title')} body={isAr?(settings.about_body_ar||t('about.body')):(settings.about_body_en||t('about.body'))}/><section className="h-about-grid"><article><Leaf/><h2>{t('about.values')}</h2><p>{isAr?(settings.about_values_ar||t('home.whyItems')[0]?.[1]||''):(settings.about_values_en||t('home.whyItems')[0]?.[1]||'')}</p></article><article><Sparkles/><h2>{t('about.process')}</h2><p>{isAr?(settings.about_process_ar||'نراجع الفكرة والخامة والوقت والتفاصيل قبل تأكيد الطلب.'): (settings.about_process_en||'We review the idea, material, timing and details before confirming a request.')}</p></article></section></main>}
      {route==='contact'&&<main className="h-page"><PageIntro eyebrow={t('contact.eyebrow')} title={t('contact.title')} body={t('contact.body')}/><section className="h-contact-layout"><div className="h-contact-card"><a href={whatsappUrl+'?text='+encodeURIComponent(whatsappGreeting)} target="_blank" rel="noreferrer"><MessageCircle/><span><b>{t('contact.whatsapp')}</b><small dir="ltr">{settings.whatsapp_number||PHONE}</small></span><ArrowUpRight/></a><a href={callUrl}><Phone/><span><b>{t('contact.call')}</b><small dir="ltr">{settings.whatsapp_number||PHONE}</small></span><ArrowUpRight/></a>{settings.site_email&&<a href={'mailto:'+settings.site_email}><Mail/><span><b>{t('contact.email')}</b><small>{settings.site_email}</small></span><ArrowUpRight/></a>}{(isAr?settings.site_address_ar:settings.site_address_en)&&<div><MapPin/><span><b>{t('contact.address')}</b><small>{isAr?settings.site_address_ar:settings.site_address_en}</small></span></div>}{(isAr?settings.studio_working_hours_ar:settings.studio_working_hours_en)&&<div><Clock3/><span><b>{t('contact.hours')}</b><small>{isAr?settings.studio_working_hours_ar:settings.studio_working_hours_en}</small></span></div>}{settings.map_url&&isExternalUrl(settings.map_url)&&<a href={settings.map_url} target="_blank" rel="noreferrer"><MapPin/><span><b>{t('contact.map')}</b></span><ExternalLink/></a>}{activeSocials.length>0&&<div className="h-social-row">{socials()}</div>}</div>
        <form className="h-form" onSubmit={submitContact}><h2>{t('contact.message')}</h2><div className="h-form-grid"><label>{t('custom.name')}<input required value={contactDraft.name} onChange={e=>setContactDraft({...contactDraft,name:e.target.value})}/></label><label>{t('custom.phone')}<input required type="tel" value={contactDraft.phone} onChange={e=>setContactDraft({...contactDraft,phone:e.target.value})}/></label><label>{t('custom.email')}<input type="email" value={contactDraft.email} onChange={e=>setContactDraft({...contactDraft,email:e.target.value})}/></label><label>{t('contact.subject')}<input required value={contactDraft.subject} onChange={e=>setContactDraft({...contactDraft,subject:e.target.value})}/></label><label className="h-form-full">{t('contact.messageBody')}<textarea required rows="5" value={contactDraft.message} onChange={e=>setContactDraft({...contactDraft,message:e.target.value})}/></label><label className="h-form-full">{t('contact.attachment')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setContactFile(e.target.files?.[0]||null)}/></label></div><button className="h-button h-button-primary" disabled={contactBusy}>{contactBusy?t('common.sending'):t('contact.submit')}<Send/></button>{contactNotice&&<p className="h-form-notice">{contactNotice}</p>}</form></section><section className="h-faq-section"><div className="h-section-head"><span className="h-eyebrow">{t('contact.faq')}</span><h2>{t('contact.faq')}</h2></div>{faqs.map((faq,index)=><article className="h-faq" key={faq.id}><button onClick={()=>setActiveFaq(activeFaq===index?null:index)}><b>{isAr?faq.question_ar:faq.question_en||faq.question_ar}</b><ChevronDown/></button>{activeFaq===index&&<p>{isAr?faq.answer_ar:faq.answer_en||faq.answer_ar}</p>}</article>)}</section></main>}
      {route==='policies'&&<main className="h-page"><PageIntro eyebrow={t('policies.eyebrow')} title={t('policies.title')}/><section className="h-policy-grid">{[['shipping','delivery_policy_ar','delivery_policy_en'],['returns','returns_policy_ar','returns_policy_en'],['madeToOrder','made_to_order_terms_ar','made_to_order_terms_en'],['care','care_policy_ar','care_policy_en'],['privacy','privacy_policy_ar','privacy_policy_en'],['terms','terms_ar','terms_en']].map(([key,arKey,enKey])=><article key={key}><h2>{t('policies.'+key)}</h2><p>{isAr?(settings[arKey]||t('policies.notSet')):(settings[enKey]||t('policies.notSet'))}</p></article>)}</section></main>}
      {!routeNames.includes(route)&&<main className="h-page"><PageIntro title="404" body={t('common.noResults')}/><button className="h-button h-button-primary" onClick={()=>navigate('home')}>{t('nav.shop')}</button></main>}
      <footer className="h-footer"><div className="h-footer-brand"><a className="h-wordmark h-wordmark-footer" href="#/" onClick={e=>{e.preventDefault();navigate('home')}} aria-label="قطرة فن | DROP OF ART by Hadeel"><img className="h-brand-logo h-brand-logo-footer" src={brandLogoUrl} alt="قطرة فن | DROP OF ART by Hadeel" loading="lazy" /></a><p>{t('footer.line')}</p>{socials('h-social')}</div><div className="h-footer-links"><b>{t('footer.quick')}</b>{['shop','custom','workshops','gallery','learn','about','contact','policies'].map(key=><button key={key} onClick={()=>navigate(key)}>{t('nav.'+key)||t('policies.title')}</button>)}</div><div className="h-footer-contact"><b>{t('footer.contact')}</b><a href={whatsappUrl+'?text='+encodeURIComponent(whatsappGreeting)} target="_blank" rel="noreferrer"><MessageCircle size={15}/> WhatsApp</a><a href={callUrl}><Phone size={15}/> {settings.whatsapp_number||PHONE}</a><button type="button" onClick={()=>setTrackOpen(true)}>{isAr?'تتبّع الطلب':'Track an order'}</button>{settings.site_email&&<a href={'mailto:'+settings.site_email}><Mail size={15}/> {settings.site_email}</a>}</div><div className="h-footer-bottom"><span>© {new Date().getFullYear()} {t('brand')} · {t('footer.copyright')}</span></div></footer>
      <div className="h-floating-socials" aria-label={isAr?'روابط سريعة':'Quick links'}>
        <button className="h-floating-cart" type="button" onClick={()=>{setOrderResult(null);setCartOpen(true)}} aria-label={t('nav.cart')} title={t('nav.cart')}><ShoppingCart/><span>{cart.reduce((sum,item)=>sum+item.qty,0)}</span></button>
        <a className="h-floating-wa" href={whatsappUrl+'?text='+encodeURIComponent(whatsappGreeting)} target="_blank" rel="noreferrer" aria-label={t('contact.whatsapp')} title="WhatsApp"><img src="https://cdn.simpleicons.org/whatsapp/ffffff" alt="" width="24" height="24"/></a>
        {isExternalUrl(settings.social_instagram_url)&&<a className="h-floating-instagram" href={settings.social_instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><img src="https://cdn.simpleicons.org/instagram/ffffff" alt="" width="22" height="22"/></a>}
        {isExternalUrl(settings.social_tiktok_url)&&<a className="h-floating-tiktok" href={settings.social_tiktok_url} target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok"><img src="https://cdn.simpleicons.org/tiktok/ffffff" alt="" width="21" height="21"/></a>}
      </div>
      {cartOpen&&<motion.div className="h-overlay" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.2}} onClick={()=>setCartOpen(false)}><motion.aside className="h-drawer" initial={{x:isAr?36:-36,opacity:.8}} animate={{x:0,opacity:1}} transition={{type:"spring",stiffness:320,damping:30}} role="dialog" aria-modal="true" aria-label={t('cart.title')} onClick={e=>e.stopPropagation()}><div className="h-drawer-head"><h2>{t('cart.title')}</h2><button onClick={()=>{setCartOpen(false);setOrderResult(null)}} aria-label={t('common.close')}><X/></button></div>
        {orderResult?<div className="h-order-success"><Check/><h3>{t('cart.success')}</h3><b>{orderResult.order_number}</b><p>{t('cart.successBody')}</p>{Number(orderResult.discount_amount)>0&&<p className="h-order-discount">{t('cart.discount')}: <b>{displayMoney(orderResult.discount_amount)}</b></p>}<strong>{displayMoney(orderResult.total)}</strong>{orderWhatsAppHref&&<a className="h-button h-button-primary" href={orderWhatsAppHref} target="_blank" rel="noreferrer">{t('cart.whatsappFollow')}<MessageCircle/></a>}<button className="h-button h-button-outline" onClick={()=>{setOrderResult(null);setCartOpen(false)}}>{t('common.close')}</button></div>:cart.length===0?<EmptyState title={t('cart.empty')} body={t('cart.emptyBody')}/>:<><div className="h-cart-lines">{cart.map(line=><article key={line.product.id+'-'+line.personalization} className="h-cart-line"><div className="h-cart-thumb">{productImage(line.product)?<img src={productImage(line.product)} alt={isAr?line.product.name_ar:line.product.name_en||line.product.name_ar}/>:<Gem/>}</div><div className="h-cart-line-copy"><b>{isAr?line.product.name_ar:line.product.name_en||line.product.name_ar}</b><small>{displayMoney(line.product.discount_price||line.product.price)}</small>{line.personalization&&<small>{line.personalization}</small>}<div className="h-qty"><button onClick={()=>setCart(rows=>rows.map(x=>x===line?{...x,qty:Math.max(1,x.qty-1)}:x))} aria-label="minus"><Minus/></button><span>{line.qty}</span><button disabled={line.qty>=((line.product.availability_mode||'in_stock')==='made_to_order'?30:Math.max(1,Math.min(30,Number(line.product.stock_quantity||0))))} onClick={()=>setCart(rows=>rows.map(x=>x===line?{...x,qty:Math.min((x.product.availability_mode||'in_stock')==='made_to_order'?30:Math.max(1,Math.min(30,Number(x.product.stock_quantity||0))),x.qty+1)}:x))} aria-label="plus"><Plus/></button><button className="h-remove" onClick={()=>setCart(rows=>rows.filter(x=>x!==line))}>{t('cart.remove')}</button></div></div></article>)}</div>
          <form className="h-checkout-form" onSubmit={placeOrder}><div className="h-order-summary"><span>{t('cart.subtotal')} <b>{displayMoney(cartSubtotal)}</b></span><span>{t('cart.delivery')} <b>{displayMoney(cartDelivery)}</b></span><span className="h-total"><b>{t('cart.total')}</b><strong>{displayMoney(cartTotal)}</strong></span></div>
            <h3>{t('cart.checkoutTitle')}</h3><div className="h-form-grid"><label>{t('cart.name')}<input required value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})}/></label><label>{t('cart.phone')}<input required type="tel" value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})}/></label><label>{t('cart.email')}<input type="email" value={customer.email} onChange={e=>setCustomer({...customer,email:e.target.value})}/></label><label>{t('cart.city')}<input required={deliveryType==='delivery'} value={customer.city} onChange={e=>setCustomer({...customer,city:e.target.value})}/></label><label className="h-form-full">{t('cart.address')}<input required={deliveryType==='delivery'} value={customer.address} onChange={e=>setCustomer({...customer,address:e.target.value})}/></label><label className="h-form-full">{t('cart.notes')}<textarea rows="2" value={customer.notes} onChange={e=>setCustomer({...customer,notes:e.target.value})}/></label></div>
            <fieldset><legend>{t('cart.deliveryMethod')}</legend><label><input type="radio" disabled={activeZones.length===0} checked={deliveryType==='delivery'} onChange={()=>setDeliveryType('delivery')}/> {t('cart.delivery')}</label><label><input type="radio" checked={deliveryType==='pickup'} onChange={()=>setDeliveryType('pickup')}/> {t('cart.pickup')}</label></fieldset>{deliveryType==='delivery'&&activeZones.length>0&&<label>{t('cart.zone')}<select required value={deliveryZone} onChange={e=>setDeliveryZone(e.target.value)}><option value="">{t('cart.chooseZone')}</option>{activeZones.map(z=><option key={z.id} value={z.zone_code}>{isAr?z.name_ar:z.name_en} — {money(z.fee)}</option>)}</select></label>}{deliveryType==='delivery'&&activeZones.length===0&&<p className="h-payment-note">{isAr?'التوصيل غير مفعّل حالياً. اختاري الاستلام من الاستوديو أو تواصلي معنا.':'Delivery areas are not configured yet. Choose pickup or contact the studio.'}</p>}
            <label>{t('cart.promo')}<input value={promoCode} onChange={e=>setPromoCode(e.target.value)} placeholder={t('cart.promoPlaceholder')}/><small className="h-coupon-note">{t('cart.couponPending')}</small></label><label className="h-inline-check"><input type="checkbox" checked={giftWrap} onChange={e=>setGiftWrap(e.target.checked)}/>{t('cart.giftWrap')}</label>{giftWrap&&<label>{t('cart.giftNote')}<textarea rows="2" value={giftNote} onChange={e=>setGiftNote(e.target.value)}/></label>}
            <fieldset><legend>{t('cart.payment')}</legend>{enabledPayments.map(([flag,key])=><label key={flag}><input type="radio" name="h-payment" value={paymentMethodValues[key]||key} checked={paymentMethod===(paymentMethodValues[key]||key)} onChange={e=>setPaymentMethod(e.target.value)}/>{t('cart.'+key)}</label>)}</fieldset>
            {paymentKeys.filter(([flag])=>settings[flag]==='true').map(([flag,key,instructionKey])=>paymentMethod===(paymentMethodValues[key]||key)&&settings[instructionKey]&&<p key={flag} className="h-payment-note">{settings[instructionKey]}</p>)}
            <button type="submit" className="h-button h-button-primary h-wide" disabled={placingOrder}>{placingOrder?t('cart.submitting'):t('cart.submit')}<ArrowLeft/></button>
          </form></>}
      </motion.aside></motion.div>}
      {selectedProduct?.gallery&&<GalleryLightbox item={selectedProduct.gallery} lang={lang} onClose={()=>setSelectedProduct(null)}/>}
      {selectedProduct?.article&&<ArticleLightbox article={selectedProduct.article} lang={lang} t={t} onClose={()=>setSelectedProduct(null)}/>}
      {selectedProduct&&!selectedProduct.gallery&&!selectedProduct.article&&<ProductModal product={selectedProduct} lang={lang} t={t} money={money} onClose={()=>setSelectedProduct(null)} onAdd={addToCart} onWhatsApp={productWhatsApp}/>}
      {bookingTarget&&<div className="h-overlay" onClick={()=>setBookingTarget(null)}><section className="h-modal" onClick={e=>e.stopPropagation()}><button className="h-modal-close" onClick={()=>setBookingTarget(null)}><X/></button><h2>{isAr?bookingTarget.title_ar:bookingTarget.title_en||bookingTarget.title_ar}</h2><p>{isAr?bookingTarget.description_ar:bookingTarget.description_en}</p><form className="h-form" onSubmit={requestWorkshopBooking}><div className="h-form-grid"><label>{t('cart.name')}<input required value={bookingDraft.name} onChange={e=>setBookingDraft({...bookingDraft,name:e.target.value})}/></label><label>{t('cart.phone')}<input required value={bookingDraft.phone} onChange={e=>setBookingDraft({...bookingDraft,phone:e.target.value})}/></label><label>{t('cart.email')}<input type="email" value={bookingDraft.email} onChange={e=>setBookingDraft({...bookingDraft,email:e.target.value})}/></label><label>{t('workshops.seatsCount')}<input type="number" min="1" max="6" value={bookingDraft.seats} onChange={e=>setBookingDraft({...bookingDraft,seats:e.target.value})}/></label></div><button className="h-button h-button-primary" disabled={bookingBusy}>{bookingBusy?t('common.sending'):t('workshops.book')}</button>{bookingNotice&&<p className="h-form-notice" role="status">{bookingNotice}</p>}</form></section></div>}
      {courseTarget&&<div className="h-overlay" onClick={()=>setCourseTarget(null)}><section className="h-modal" onClick={e=>e.stopPropagation()}><button className="h-modal-close" onClick={()=>setCourseTarget(null)}><X/></button><h2>{isAr?courseTarget.title_ar:courseTarget.title_en||courseTarget.title_ar}</h2><form className="h-form" onSubmit={enrollCourse}><div className="h-form-grid"><label>{t('cart.name')}<input required value={bookingDraft.name} onChange={e=>setBookingDraft({...bookingDraft,name:e.target.value})}/></label><label>{t('cart.phone')}<input required value={bookingDraft.phone} onChange={e=>setBookingDraft({...bookingDraft,phone:e.target.value})}/></label><label>{t('cart.email')}<input type="email" value={bookingDraft.email} onChange={e=>setBookingDraft({...bookingDraft,email:e.target.value})}/></label></div><button className="h-button h-button-primary" disabled={courseBusy}>{courseBusy?t('common.sending'):t('workshops.enroll')}</button>{courseNotice&&<p>{courseNotice}</p>}</form></section></div>}
      {trackOpen&&<div className="h-overlay" onClick={()=>setTrackOpen(false)}><section className="h-modal" onClick={e=>e.stopPropagation()}><button className="h-modal-close" onClick={()=>setTrackOpen(false)}><X/></button><h2>{isAr?'تتبّع طلبك':'Track your order'}</h2><form className="h-form" onSubmit={trackOrder}><label>{isAr?'رقم الطلب':'Order reference'}<input required value={trackDraft.order} onChange={e=>setTrackDraft({...trackDraft,order:e.target.value})}/></label><label>{t('cart.phone')}<input required value={trackDraft.phone} onChange={e=>setTrackDraft({...trackDraft,phone:e.target.value})}/></label><button className="h-button h-button-primary" disabled={trackBusy}>{trackBusy?t('common.loading'):(isAr?'عرض الحالة':'View status')}</button>{trackError&&<p role="alert">{trackError}</p>}{trackResult&&<div className="h-track-result"><b>{trackResult.order_number}</b><strong>{trackResult.status}</strong><span>{money(trackResult.total)}</span></div>}</form></section></div>}
      {notice&&<div className={'h-toast '+noticeType} role="status">{notice}<button onClick={()=>setNotice('')} aria-label={t('common.close')}><X size={15}/></button></div>}
      {!consent&&<div className="h-cookie"><span>{isAr?'نستخدم التخزين المحلي لحفظ السلة واللغة على جهازك.':'We use local storage to remember your bag and language on this device.'}</span><button onClick={()=>{setConsent('accepted');localStorage.setItem('hadeel-cookie-choice','accepted')}}>{isAr?'موافق':'Okay'}</button><button onClick={()=>{setConsent('dismissed');localStorage.setItem('hadeel-cookie-choice','dismissed')}}>{isAr?'إغلاق':'Dismiss'}</button></div>}
    </div>
  );
}

function PageIntro({eyebrow,title,body}){return <div className="h-page-intro"><span className="h-eyebrow">{eyebrow}</span><h1>{title}</h1>{body&&<p>{body}</p>}</div>}
function LoadingState({t}){return <div className="h-state" role="status"><LoaderCircle className="h-spin"/><p>{t('common.loading')}</p></div>}
function ErrorState({t,onRetry}){return <div className="h-state h-state-error"><p>{t('common.error')}</p><button className="h-button h-button-outline" onClick={onRetry}>{t('common.retry')}</button></div>}
function EmptyState({title,body}){return <div className="h-state"><Sparkles/><h3>{title}</h3>{body&&<p>{body}</p>}</div>}
function ProductDetail({product,lang,t,money,onAdd,onWhatsApp,onCustomRequest,onBack,isFavorite,onToggleFavorite}){
  const arLang=lang==='ar';
  const [activeImage,setActiveImage]=useState(product.images?.find(image=>image.is_main)?.url||product.image_url||'');
  const [color,setColor]=useState('');
  const [size,setSize]=useState('');
  const [finish,setFinish]=useState('');
  const [personal,setPersonal]=useState('');
  const [giftWrap,setGiftWrap]=useState(false);
  const [giftNote,setGiftNote]=useState('');
  const [qty,setQty]=useState(1);
  const [referenceFile,setReferenceFile]=useState(null);
  const [fileError,setFileError]=useState('');
  const [inquiryName,setInquiryName]=useState('');
  const [inquiryPhone,setInquiryPhone]=useState('');
  const [inquiryEmail,setInquiryEmail]=useState('');
  const [inquiryBusy,setInquiryBusy]=useState(false);
  const [inquiryNotice,setInquiryNotice]=useState('');
  const [shareNotice,setShareNotice]=useState('');
  const images=[...(product.images||[]).map(image=>image.url).filter(Boolean)];
  if(product.image_url&&!images.includes(product.image_url))images.unshift(product.image_url);
  const name=arLang?product.name_ar:product.name_en||product.name_ar;
  const description=arLang?product.description_ar:product.description_en||product.description_ar;
  const material=arLang?(product.material_ar||product.material_en):(product.material_en||product.material_ar);
  const dimensions=arLang?(product.dimensions_ar||product.dimensions_en):(product.dimensions_en||product.dimensions_ar);
  const care=arLang?(product.care_ar||product.care_en):(product.care_en||product.care_ar);
  const mode=product.availability_mode||'in_stock';
  const price=Number(product.discount_price||product.price||0);
  const maxStock=Number(product.stock_quantity||0);
  const leadMin=Number(product.lead_days_min??3);
  const leadMax=Number(product.lead_days_max??10);
  const variants=[color&&((arLang?'اللون: ':'Colour: ')+color),size&&((arLang?'المقاس: ':'Size: ')+size),finish&&((arLang?'التشطيب: ':'Finish: ')+finish),personal&&((arLang?'التخصيص: ':'Personalization: ')+personal)].filter(Boolean);
  function chooseReference(file){
    setFileError('');
    if(!file){setReferenceFile(null);return;}
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setFileError(arLang?'صيغة الصورة يجب أن تكون JPG أو PNG أو WebP.':'Use JPG, PNG or WebP images.');return;}
    if(file.size>5*1024*1024){setFileError(arLang?'حجم الصورة يجب ألا يتجاوز 5MB.':'Image size must be 5MB or less.');return;}
    setReferenceFile(file);
  }
  function add(){
    if(mode!=='made_to_order'&&qty>maxStock)return;
    onAdd(product,qty,variants.join(' · '));
  }
  async function submitInquiry(event){
    event.preventDefault();
    if(!inquiryName.trim()||!inquiryPhone.trim())return;
    setInquiryBusy(true);setInquiryNotice('');
    try{
      const result=await onCustomRequest(product,{
        name:inquiryName.trim(),phone:inquiryPhone.trim(),email:inquiryEmail.trim(),
        size,colors:color,style:finish,wording:personal,
        notes:[giftWrap? (arLang?'يرجى تغليفها كهدية':'Please gift wrap'):null,giftNote||null].filter(Boolean).join(' · '),
        idea:[name,color,size,finish,personal].filter(Boolean).join(' — ')
      },referenceFile);
      setInquiryNotice(t('product.requestSuccess')+(result?.reference?' · '+(arLang?'رقم الطلب: ':'Reference: ')+result.reference:''));
      setReferenceFile(null);
    }catch(error){setInquiryNotice(error.message||t('product.requestError'))}
    finally{setInquiryBusy(false)}
  }
  async function copyLink(){
    try{
      if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(window.location.href);setShareNotice(t('product.linkCopied'));}
      else setShareNotice(window.location.href);
    }catch{setShareNotice(window.location.href);}
  }
  return <article className="h-product-detail">
    <div className="h-product-detail-top"><button className="h-text-link" onClick={onBack}><ArrowLeft/>{arLang?'العودة إلى المتجر':'Back to shop'}</button><span>{arLang?'تفاصيل القطعة':'Piece details'}</span></div>
    <div className="h-product-detail-grid">
      <div className="h-product-detail-gallery">
        <div className="h-product-detail-main-image">
          {activeImage?<img src={activeImage} alt={arLang?(product.alt_ar||name):(product.alt_en||name)} />:<div className="h-product-placeholder"><Gem/><small>HADEEL</small></div>}
          {product.is_featured&&<span className="h-product-ribbon">{t('shop.badges.handmade')}</span>}
        </div>
        {images.length>1&&<div className="h-product-detail-thumbs">{images.map((url,index)=><button type="button" className={activeImage===url?'active':''} key={url} onClick={()=>setActiveImage(url)}><img src={url} alt={name+' '+(index+1)}/></button>)}</div>}
        {product.video_url&&isExternalUrl(product.video_url)&&<a className="h-text-link" href={product.video_url} target="_blank" rel="noreferrer">{arLang?'مشاهدة فيديو القطعة':'Watch product video'}<ArrowUpRight/></a>}
      </div>
      <div className="h-product-detail-copy">
        <span className="h-eyebrow">{arLang?(product.category_ar||product.material_ar):(product.category_en||product.material_en||product.category_ar)}</span>
        <h1>{name}</h1>
        <div className="h-product-detail-price"><b>{money(price)}</b>{product.discount_price&&Number(product.discount_price)<Number(product.price)&&<del>{money(product.price)}</del>}</div>
        <p className="h-product-detail-description">{description}</p>
        <div className="h-product-detail-status">
          <span>{mode==='made_to_order'?t('shop.madeToOrder'):mode==='one_of_a_kind'?t('shop.oneOfAKind'):maxStock>0?t('shop.inStock'):(arLang?'غير متوفر حالياً':'Currently unavailable')}</span>
          {mode==='made_to_order'?<small>{leadMin}–{leadMax} {t('common.days')}</small>:mode==='one_of_a_kind'?<small>{arLang?'قطعة واحدة':'One piece'}</small>:<small>{maxStock>0?(arLang?'المتوفر: ':'Available: ')+maxStock:(arLang?'نفد المخزون':'Out of stock')}</small>}
        </div>
        {material&&<p><b>{t('product.material')}: </b>{material}</p>}
        {dimensions&&<p><b>{t('product.dimensions')}: </b>{dimensions}</p>}
        {Array.isArray(product.color_options)&&product.color_options.length>0&&<label className="h-product-choice">{t('product.color')}<select value={color} onChange={event=>setColor(event.target.value)}><option value="">—</option>{product.color_options.map(option=><option key={option}>{option}</option>)}</select></label>}
        {Array.isArray(product.size_options)&&product.size_options.length>0&&<label className="h-product-choice">{t('product.size')}<select value={size} onChange={event=>setSize(event.target.value)}><option value="">—</option>{product.size_options.map(option=><option key={option}>{option}</option>)}</select></label>}
        {Array.isArray(product.finish_options)&&product.finish_options.length>0&&<label className="h-product-choice">{t('product.finish')}<select value={finish} onChange={event=>setFinish(event.target.value)}><option value="">—</option>{product.finish_options.map(option=><option key={option}>{option}</option>)}</select></label>}
        {product.allow_personalization&&<label className="h-product-choice">{t('product.personalize')}<input value={personal} onChange={event=>setPersonal(event.target.value)} placeholder={t('product.personalizePlaceholder')}/></label>}
        <form className="h-product-inquiry" onSubmit={submitInquiry}>
          <h3>{t('product.requestTitle')}</h3>
          <p>{t('product.requestBody')}</p>
          <div className="h-product-inquiry-fields">
            <label>{t('cart.name')}<input required value={inquiryName} onChange={event=>setInquiryName(event.target.value)}/></label>
            <label>{t('cart.phone')}<input required type="tel" value={inquiryPhone} onChange={event=>setInquiryPhone(event.target.value)}/></label>
            <label>{t('cart.email')}<input type="email" value={inquiryEmail} onChange={event=>setInquiryEmail(event.target.value)}/></label>
            <label>{t('product.upload')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>chooseReference(event.target.files?.[0]||null)}/></label>
          </div>
          {fileError&&<small role="alert">{fileError}</small>}
          {referenceFile&&<small>{referenceFile.name}</small>}
          <label className="h-product-choice h-product-check"><input type="checkbox" checked={giftWrap} onChange={event=>setGiftWrap(event.target.checked)}/>{t('product.giftWrap')}</label>
          {giftWrap&&<label className="h-product-choice">{t('product.giftNote')}<textarea rows="2" value={giftNote} onChange={event=>setGiftNote(event.target.value)}/></label>}
          <button className="h-button h-button-outline" disabled={inquiryBusy}>{inquiryBusy?t('common.sending'):t('product.sendRequest')}<Send/></button>
          {inquiryNotice&&<p className="h-form-notice" role="status">{inquiryNotice}</p>}
        </form>
        <div className="h-product-detail-qty"><span>{t('cart.quantity')}</span><div><button disabled={qty<=1} onClick={()=>setQty(value=>Math.max(1,value-1))} aria-label="Decrease quantity"><Minus/></button><b>{qty}</b><button disabled={mode!=='made_to_order'&&qty>=maxStock} onClick={()=>setQty(value=>Math.min(mode==='made_to_order'?30:maxStock,value+1))} aria-label="Increase quantity"><Plus/></button></div></div>
        <div className="h-product-detail-actions">
          <button className="h-button h-button-primary" disabled={mode!=='made_to_order'&&maxStock<1} onClick={add}>{t('product.add')}<ShoppingBag/></button>
          <button className="h-button h-button-outline" onClick={()=>onWhatsApp(product)}>{t('product.whatsapp')}<MessageCircle/></button>
        </div>
        <button className="h-product-share" onClick={copyLink}>{arLang?'نسخ رابط القطعة':'Copy product link'}<ExternalLink size={15}/></button>{shareNotice&&<small className="h-share-notice">{shareNotice}</small>}
        {care&&<div className="h-care-note"><b>{t('product.care')}</b><p>{care}</p></div>}
        {product.food_safe_verified===true&&<p className="h-food-safe"><ShieldCheck/>{t('product.foodSafe')}</p>}
      </div>
    </div>
  </article>;
}

function ProductGrid({products,lang,t,favorites,toggleFavorite,onOpen,onAdd}){
  const arLang=lang==='ar';
  const shouldReduceMotion=useReducedMotion();
  if(!products.length)return <EmptyState title={t('shop.noProducts')} body={t('shop.noProductsBody')}/>;
  return <div className="h-product-grid">{products.map((product,index)=>{
    const name=arLang?product.name_ar:product.name_en||product.name_ar;
    const mode=product.availability_mode||'in_stock';
    return <motion.article className="h-product-card will-change-transform" key={product.id} initial={shouldReduceMotion?false:{opacity:0,y:24,scale:.985}} whileInView={{opacity:1,y:0,scale:1}} viewport={{once:true,amount:.12}} transition={{duration:shouldReduceMotion?0:.55,delay:shouldReduceMotion?0:Math.min(index%4,3)*.075,ease:revealEase}} whileHover={shouldReduceMotion?undefined:{y:-7,transition:{duration:.22}}} whileTap={shouldReduceMotion?undefined:{scale:.985}}>
      <button className="h-product-photo" onClick={()=>onOpen(product)} aria-label={t('product.details')}>
        {product.image_url?<img src={product.image_url} alt={arLang?(product.alt_ar||name):(product.alt_en||name)} loading="lazy"/>:<div className="h-product-placeholder"><Gem/><small>HADEEL</small></div>}
        {product.is_featured&&<span className="h-product-ribbon">{t('shop.badges.handmade')}</span>}
      </button>
      <button className={'h-product-fav'+(favorites.includes(product.id)?' active':'')} onClick={()=>toggleFavorite(product.id)} aria-label={t('shop.wishlist')}><Heart size={17}/></button>
      <div className="h-product-info"><small>{arLang?(product.category_ar||product.material_ar):(product.category_en||product.material_en||product.category_ar)}</small><h3><button onClick={()=>onOpen(product)}>{name}</button></h3>
        <div className="h-product-price"><b>{money(product.discount_price||product.price)}</b>{product.discount_price&&Number(product.discount_price)<Number(product.price)&&<del>{money(product.price)}</del>}</div>
        <span className="h-product-mode">{mode==='made_to_order'?t('shop.madeToOrder'):mode==='one_of_a_kind'?t('shop.oneOfAKind'):t('shop.inStock')}</span>
        <button className="h-product-add" onClick={()=>onAdd(product)}>{t('product.add')}<Plus size={16}/></button>
      </div>
    </motion.article>
  })}</div>;
}
function ProductModal({product,lang,t,money,onClose,onAdd,onWhatsApp}){
  const arLang=lang==='ar';
  const [image,setImage]=useState(product.images?.find(i=>i.is_main)?.url||product.image_url||'');
  const [personal,setPersonal]=useState('');
  const [color,setColor]=useState('');
  const [size,setSize]=useState('');
  const [finish,setFinish]=useState('');
  const [qty,setQty]=useState(1);
  const imgs=(product.images||[]).map(i=>i.url).filter(Boolean);
  const name=arLang?product.name_ar:product.name_en||product.name_ar;
  const care=arLang?product.care_ar:product.care_en;
  return <motion.div className="h-overlay" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.18}} onClick={onClose}><motion.section className="h-product-modal" initial={{opacity:0,y:24,scale:.97}} animate={{opacity:1,y:0,scale:1}} transition={{type:"spring",stiffness:300,damping:28}} role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
    <button className="h-modal-close" onClick={onClose} aria-label={t('common.close')}><X/></button>
    <div className="h-modal-media">{image?<img src={image} alt={name}/>:<div className="h-product-placeholder"><Gem/><small>HADEEL</small></div>}{imgs.length>1&&<div className="h-thumbs">{imgs.map((url,i)=><button className={image===url?'active':''} key={url} onClick={()=>setImage(url)}><img src={url} alt={name+' '+(i+1)}/></button>)}</div>}</div>
    <div className="h-modal-copy"><span className="h-eyebrow">{arLang?(product.category_ar||product.material_ar):(product.category_en||product.material_en||product.category_ar)}</span><h2>{name}</h2><div className="h-modal-price">{money(product.discount_price||product.price)}</div><p>{arLang?product.description_ar:product.description_en||product.description_ar}</p>
      {(product.material_ar||product.material_en)&&<p><b>{t('product.material')}: </b>{arLang?product.material_ar:product.material_en}</p>}
      {(product.dimensions_ar||product.dimensions_en)&&<p><b>{t('product.dimensions')}: </b>{arLang?product.dimensions_ar:product.dimensions_en}</p>}
      <p><b>{t('product.lead')}: </b>{arLang?(product.production_time_ar||product.lead_days_min+'–'+product.lead_days_max+' أيام'):(product.production_time_en||product.lead_days_min+'–'+product.lead_days_max+' days')}</p>
      {Array.isArray(product.color_options)&&product.color_options.length>0&&<label>{t('product.color')}<select value={color} onChange={e=>setColor(e.target.value)}><option value="">—</option>{product.color_options.map(v=><option key={v}>{v}</option>)}</select></label>}
      {Array.isArray(product.size_options)&&product.size_options.length>0&&<label>{t('product.size')}<select value={size} onChange={e=>setSize(e.target.value)}><option value="">—</option>{product.size_options.map(v=><option key={v}>{v}</option>)}</select></label>}
      {Array.isArray(product.finish_options)&&product.finish_options.length>0&&<label>{t('product.finish')}<select value={finish} onChange={e=>setFinish(e.target.value)}><option value="">—</option>{product.finish_options.map(v=><option key={v}>{v}</option>)}</select></label>}
      {product.allow_personalization&&<label>{t('product.personalize')}<input value={personal} onChange={e=>setPersonal(e.target.value)} placeholder={t('product.personalizePlaceholder')}/></label>}
      {care&&<div className="h-care-note"><b>{t('product.care')}</b><p>{care}</p></div>}
      <div className="h-modal-actions"><button className="h-button h-button-primary" onClick={()=>onAdd(product,qty,[personal,color,size,finish].filter(Boolean).join(' · '))}>{t('product.add')}</button><button className="h-button h-button-outline" onClick={()=>onWhatsApp(product)}>{t('product.whatsapp')}<MessageCircle/></button></div>
    </div>
  </motion.section></motion.div>;
}
function WorkshopCards({workshops,lang,t,onBook,emptyText}){
  const arLang=lang==='ar';
  if(!workshops.length)return <EmptyState title={emptyText||t('workshops.empty')} body={t('workshops.body')}/>;
  return <div className="h-workshop-grid">{workshops.map((item,index)=><motion.article className="h-workshop-card transform-gpu" key={item.id} initial={{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.5,delay:index*.07,ease:revealEase}} whileHover={{y:-6}}>
    {item.cover_image_url&&<img src={item.cover_image_url} alt={arLang?(item.title_ar):(item.title_en||item.title_ar)} loading="lazy"/>}
    <div><span className="h-chip">{item.format==='online'?t('workshops.online'):arLang?item.location_ar:item.location_en}</span><h3>{arLang?item.title_ar:item.title_en||item.title_ar}</h3><p>{arLang?item.description_ar:item.description_en||item.description_ar}</p><div className="h-card-meta"><span><CalendarDays/> {item.starts_at?new Date(item.starts_at).toLocaleDateString(arLang?'ar-LB':'en-US'):'—'}</span><span>{money(item.price)}</span></div>{item.seats_left!==null&&item.seats_left!==undefined&&<small className="h-workshop-seats">{t('workshops.seats')}: {item.seats_left}</small>}<button className="h-button h-button-primary" disabled={!item.booking_open} onClick={()=>onBook(item)}>{!item.booking_open?t('workshops.empty'):item.seats_left===0?t('workshops.waitlist'):t('workshops.book')}</button></div>
  </motion.article>)}</div>;
}
function GalleryGrid({items,lang,onOpen,emptyText}){
  if(!items.length)return <EmptyState title={emptyText||'لا توجد صور منشورة حالياً'} body="تُعرض الصور الحقيقية التي تختارها هديل وتوافق على نشرها."/>;
  return <div className="h-gallery-grid">{items.map((item,index)=><motion.button className="h-gallery-item transform-gpu" key={item.id} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.1}} transition={{duration:.48,delay:index%3*.07,ease:revealEase}} whileHover={{y:-5}} onClick={()=>onOpen(item)}>{item.image_url?<img src={item.image_url} alt={lang==='ar'?item.alt_ar||item.title_ar:item.alt_en||item.title_en||item.title_ar} loading="lazy"/>:<div className="h-gallery-placeholder"><ImageIcon/></div>}<span>{lang==='ar'?item.title_ar:item.title_en||item.title_ar}</span></motion.button>)}</div>;
}
function ArticleCards({articles,lang,t,onOpen,emptyText}){
  if(!articles.length)return <EmptyState title={emptyText||'لا توجد مقالات منشورة حالياً'} body={t?.('learn.body')||'ستظهر المقالات بعد مراجعتها ونشرها.'}/>;
  return <div className="h-article-grid">{articles.map((article,index)=><motion.article className="h-article-card transform-gpu" key={article.id} initial={{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.1}} transition={{duration:.5,delay:index*.07,ease:revealEase}} whileHover={{y:-5}}>{article.cover_image_url&&<img src={article.cover_image_url} alt={lang==='ar'?article.alt_ar||article.title_ar:article.alt_en||article.title_en||article.title_ar} loading="lazy"/>}<div><small>{lang==='ar'?article.category_ar:article.category_en||article.category_ar} · {article.read_minutes} {lang==='ar'?'دقائق':'min'}</small><h3>{lang==='ar'?article.title_ar:article.title_en||article.title_ar}</h3><p>{lang==='ar'?article.excerpt_ar:article.excerpt_en||article.excerpt_ar}</p><button className="h-text-link" onClick={()=>onOpen(article)}>{lang==='ar'?'اقرئي المقال':'Read article'}<ArrowLeft/></button></div></motion.article>)}</div>;
}
function GalleryLightbox({item,lang,onClose}){
  return <motion.div className="h-overlay" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.18}} onClick={onClose}><motion.section className="h-lightbox" initial={{opacity:0,y:20,scale:.97}} animate={{opacity:1,y:0,scale:1}} transition={{type:"spring",stiffness:300,damping:28}} onClick={e=>e.stopPropagation()}><button className="h-modal-close" onClick={onClose}><X/></button>{item.image_url?<img src={item.image_url} alt={lang==='ar'?item.alt_ar||item.title_ar:item.alt_en||item.title_en||item.title_ar}/>:<div className="h-gallery-placeholder"><ImageIcon/></div>}<h2>{lang==='ar'?item.title_ar:item.title_en||item.title_ar}</h2><p>{lang==='ar'?item.description_ar:item.description_en||item.description_ar}</p>{isExternalUrl(item.instagram_post_url)&&<a className="h-button h-button-outline" href={item.instagram_post_url} target="_blank" rel="noreferrer">Instagram <ExternalLink/></a>}</motion.section></motion.div>;
}
function ArticleLightbox({article,lang,t,onClose}){
  const body=lang==='ar'?article.body_ar:article.body_en||article.body_ar;
  return <motion.div className="h-overlay" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.18}} onClick={onClose}><motion.article className="h-article-lightbox" initial={{opacity:0,y:20,scale:.98}} animate={{opacity:1,y:0,scale:1}} transition={{type:"spring",stiffness:300,damping:28}} onClick={e=>e.stopPropagation()}><button className="h-modal-close" onClick={onClose}><X/></button><small>{lang==='ar'?article.category_ar:article.category_en} · {article.read_minutes} min</small><h1>{lang==='ar'?article.title_ar:article.title_en||article.title_ar}</h1>{article.cover_image_url&&<img src={article.cover_image_url} alt={article.alt_ar||article.title_ar}/>}<p className="h-safety-note"><b>{t('learn.safetyTitle')}</b>{t('learn.safetyText')}</p><div className="h-article-body">{body}</div></motion.article></motion.div>;
}
function Newsletter({t,email,setEmail,busy,notice,onSubmit}){
  return <section className="h-newsletter"><div><span className="h-eyebrow">{t('home.newsletterTitle')}</span><h2>{t('home.newsletterTitle')}</h2><p>{t('home.newsletterBody')}</p></div><form onSubmit={onSubmit}><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder={t('home.newsletterPlaceholder')}/><button className="h-button h-button-primary" disabled={busy}>{busy?t('common.sending'):t('common.send')}<ArrowLeft/></button>{notice&&<small role="status">{notice}</small>}</form></section>;
}

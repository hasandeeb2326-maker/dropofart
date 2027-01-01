import React, { useEffect, useMemo, useRef, useState } from 'react';
import HadeelAdminStudio from './HadeelAdminStudio.jsx';
import CloudAgent from './CloudAgent.jsx';
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Plus, Search,
  Pencil, Trash2, X, Menu, Image as ImageIcon, MessageCircle, RefreshCw,
  CheckCircle2, Clock3, Truck, CircleDollarSign, LockKeyhole, Eye, EyeOff, Upload, ImagePlus, XCircle, PackageCheck, BadgePercent, Tag, AlertTriangle, Star, FileDown, ExternalLink, FolderOpen, CalendarDays, ChartNoAxesCombined, Mail, ClipboardList, Bot, Sparkles, Palette, Video, Cloud
} from 'lucide-react';

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(value || 0));
const categoriesFallback = ['فن الجفصين','عالم الريزن','إبداعات الكونكريت','الشموع الفنية','ديكورات المنزل','الهدايا المخصصة','توزيعات الأعراس والخطوبة','تنسيقات وتجفيف الورد','ديكورات ولوحات جدارية','بوكسات الأنشطة والإبداع'];
const occasionOptions = [{id:'birthday',ar:'عيد ميلاد',en:'Birthday'},{id:'engagement',ar:'خطوبة',en:'Engagement'},{id:'wedding',ar:'زواج',en:'Wedding'},{id:'newborn',ar:'مولود جديد',en:'New baby'},{id:'new-home',ar:'بيت جديد',en:'New home'},{id:'loved-one',ar:'لشخص عزيز',en:'Someone special'},{id:'religious',ar:'مناسبات دينية',en:'Religious occasions'},{id:'personal',ar:'هدية شخصية',en:'Personal gift'}];
const statusLabels = { new: 'جديد', confirmed: 'تم التأكيد', preparing: 'قيد التجهيز', shipped: 'تم الشحن', completed: 'مكتمل', cancelled: 'ملغي' };

async function prepareProductImage(file) {
  if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('الصور المقبولة فقط JPG أو PNG أو WebP.');
  if (file.size > 25 * 1024 * 1024) throw new Error('حجم الصورة الأصلية أكبر من 25MB.');
  if (typeof createImageBitmap !== 'function') {
    if (file.size > 10 * 1024 * 1024) throw new Error('هذا المتصفح لا يدعم ضغط الصور تلقائياً. اختاري صورة أصغر من 10MB.');
    return file;
  }
  let bitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error('تعذّر قراءة إحدى الصور. جرّبي حفظها بصيغة JPG أو PNG ثم رفعها مجدداً.'); }
  try {
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('تعذّر تجهيز الصورة على هذا الجهاز.');
    context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const encode = (type, quality) => new Promise(resolve => canvas.toBlob(resolve, type, quality));
    let type = 'image/webp', blob = await encode(type, 0.88);
    if (!blob || blob.type !== 'image/webp') { type = 'image/jpeg'; blob = await encode(type, 0.86); }
    if (!blob) throw new Error('تعذّر ضغط إحدى الصور.');
    if (blob.size > 10 * 1024 * 1024) blob = await encode(type, 0.72);
    if (!blob || blob.size > 10 * 1024 * 1024) throw new Error('إحدى الصور بقيت أكبر من 10MB بعد الضغط. اختاري صورة أصغر.');
    const base = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 55) || 'drop-of-art';
    const extension = type === 'image/webp' ? 'webp' : 'jpg';
    return new File([blob], base + '.' + extension, { type, lastModified: Date.now() });
  } finally { bitmap.close?.(); }
}


function base64Utf8(value) {
  const bytes = new TextEncoder().encode(String(value));
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
function productImageStoragePath(productId, file, index) {
  const source = [file.name, file.size, file.lastModified].join('|');
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) { hash ^= source.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').slice(-64) || 'product-image';
  return productId + '/' + (hash >>> 0).toString(16) + '-' + safeName;
}
async function uploadProductImageResumable({ supabase, file, path, onProgress }) {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !session?.access_token) throw new Error('انتهت جلسة الإدارة. سجّلي الدخول مجدداً ثم أعيدي المحاولة.');
  const projectRef = new URL(supabase.supabaseUrl).hostname.split('.')[0];
  const endpoint = 'https://' + projectRef + '.storage.supabase.co/storage/v1/upload/resumable';
  const resumeKey = 'doa-tus:' + path + ':' + file.size;
  const headers = { authorization: 'Bearer ' + session.access_token, apikey: supabase.supabaseKey, 'Tus-Resumable': '1.0.0' };
  const metadata = [['bucketName','product-images'],['objectName',path],['contentType',file.type || 'image/jpeg'],['cacheControl','31536000']]
    .map(([key,value]) => key + ' ' + base64Utf8(value)).join(',');
  const wait = ms => new Promise(resolve => window.setTimeout(resolve,ms));
  const createUpload = async () => {
    const response = await fetch(endpoint,{method:'POST',headers:{...headers,'Upload-Length':String(file.size),'Upload-Metadata':metadata,'x-upsert':'true'}});
    if(!response.ok) throw new Error('تعذّر بدء رفع الصورة ('+response.status+'): '+(await response.text()).slice(0,160));
    const location=response.headers.get('Location');
    if(!location) throw new Error('لم يُرجع التخزين رابط جلسة الرفع.');
    const url=new URL(location,endpoint).toString();
    try{sessionStorage.setItem(resumeKey,url);}catch{}
    return url;
  };
  const getOffset=async url=>{
    const response=await fetch(url,{method:'HEAD',headers});
    if(!response.ok)return {invalid:true,status:response.status};
    return {offset:Number(response.headers.get('Upload-Offset')||0)};
  };
  let uploadUrl=null;
  try{uploadUrl=sessionStorage.getItem(resumeKey);}catch{}
  if(uploadUrl){
    const head=await getOffset(uploadUrl);
    if(head.invalid){try{sessionStorage.removeItem(resumeKey);}catch{} uploadUrl=null;}
    else onProgress(Math.min(file.size,head.offset),file.size);
  }
  if(!uploadUrl)uploadUrl=await createUpload();
  let offset=0, failures=0;
  const chunkSize=6*1024*1024;
  while(offset<file.size){
    const head=await getOffset(uploadUrl);
    if(head.invalid){
      if(head.status===404||head.status===410){try{sessionStorage.removeItem(resumeKey);}catch{} uploadUrl=await createUpload();offset=0;}
      else throw new Error('تعذّر استكمال جلسة رفع الصورة ('+head.status+').');
    }else offset=head.offset;
    if(offset>=file.size)break;
    try{
      const chunk=file.slice(offset,Math.min(offset+chunkSize,file.size));
      const response=await fetch(uploadUrl,{method:'PATCH',headers:{...headers,'Upload-Offset':String(offset),'Content-Type':'application/offset+octet-stream'},body:chunk});
      if(response.status===204){offset=Number(response.headers.get('Upload-Offset')||(offset+chunk.size));failures=0;onProgress(Math.min(file.size,offset),file.size);}
      else if(response.status===409){
        const latest=await getOffset(uploadUrl);
        if(latest.invalid)throw new Error('انتهت جلسة الرفع. أعيدي المحاولة لبدء جلسة جديدة.');
        if(latest.offset<=offset){
          failures++;
          if(failures>5)throw new Error('تعذّر مزامنة جزء الصورة. أعيدي المحاولة.');
          await wait([1000,2000,4000,8000,12000][failures-1]);
        }else{
          offset=latest.offset;
          failures=0;
          onProgress(Math.min(file.size,offset),file.size);
        }
      }
      else throw new Error('فشل رفع جزء من الصورة ('+response.status+'): '+(await response.text()).slice(0,160));
    }catch(error){
      failures++;
      if(failures>5)throw new Error(error?.message||'انقطع الاتصال بعد عدة محاولات. أعيدي المحاولة لاستكمال الرفع.');
      await wait([1000,2000,4000,8000,12000][failures-1]);
    }
  }
  onProgress(file.size,file.size);
  try{sessionStorage.removeItem(resumeKey);}catch{}
  return path;
}

function readableAdminNotice(value) {
  const fallback = 'حدث خطأ غير متوقع. تحققي من الاتصال وحاولي مرة أخرى.';
  if (typeof value === 'string') {
    const message = value.trim();
    if (!message) return '';
    if (message === '{}' || message === '[]' || message === '[object Object]') return fallback;
    if (message.startsWith('{') || message.startsWith('[')) {
      try { return readableAdminNotice(JSON.parse(message)); } catch { return message; }
    }
    return message;
  }
  if (value instanceof Error && value.message) return value.message;
  if (value && typeof value === 'object') {
    const candidate = value.message || value.error_description || value.msg || value.details || value.hint;
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
    if (typeof value.error === 'string' && value.error.trim()) return value.error.trim();
    return fallback;
  }
  return value ? fallback : '';
}


export default function AdminDashboard({ supabase, session, isOwner, isPrimaryOwner = false, email, setEmail, otpSent, resetLogin, notice, setNotice, busy, setBusy, signInWithGoogle, signInWithEmail, verifyOwnerOtp, signInWithPassword, setOwnerPassword, beginOwnerPasswordReauth, needsPasswordSetup, accessRequestStatus = '', refreshAccess, lang = 'ar', setLang, signOut, loadProducts, storePath = '/', brandLogoUrl = `${import.meta.env.BASE_URL}drop-of-art-logo-v2.webp` }) {
  const en = lang === 'en';
  const fallbackBrandLogoUrl = `${import.meta.env.BASE_URL}drop-of-art-logo-v2.webp`;
  const tx = (ar, english) => en ? english : ar;
  const [section, setSection] = useState('overview');
  const [ownerOtp, setOwnerOtp] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [usePasswordLogin, setUsePasswordLogin] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarDragX, setSidebarDragX] = useState(0);
  const [sidebarDragging, setSidebarDragging] = useState(false);
  const sidebarDragRef = useRef(null);
  const handleSidebarPointerDown = event => {
    if (!mobileNav || window.matchMedia('(min-width: 761px)').matches || event.button > 0) return;
    sidebarDragRef.current = { startX: event.clientX, lastX: event.clientX, dragging: false, pointerId: event.pointerId };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch {}
  };
  const handleSidebarPointerMove = event => {
    const drag = sidebarDragRef.current;
    if (!drag || !mobileNav || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 7) drag.dragging = true;
    if (drag.dragging) {
      if (event.cancelable) event.preventDefault();
      drag.lastX = event.clientX;
      setSidebarDragging(true);
      setSidebarDragX(Math.max(-18, Math.min(320, delta)));
    }
  };
  const finishSidebarPointer = event => {
    const drag = sidebarDragRef.current;
    if (!drag || (event?.pointerId != null && drag.pointerId !== event.pointerId)) return;
    const delta = drag.lastX - drag.startX;
    if (drag.dragging && delta > 70) setMobileNav(false);
    setSidebarDragX(0);
    setSidebarDragging(false);
    sidebarDragRef.current = null;
  };
  const [adminProducts, setAdminProducts] = useState([]);
  const productNameSuggestions = [...new Set(adminProducts.map(product => product.name_ar).filter(Boolean))];
  const productNameEnSuggestions = [...new Set(adminProducts.map(product => product.name_en).filter(Boolean))];
  const materialSuggestionsAr = [...new Set([...adminProducts.map(product => product.material_ar), 'جبس', 'ريزن', 'كونكريت', 'إيبوكسي', 'خشب', 'زجاج', 'شموع'].filter(Boolean))];
  const materialSuggestionsEn = [...new Set([...adminProducts.map(product => product.material_en), 'Gypsum', 'Resin', 'Concrete', 'Epoxy', 'Wood', 'Glass', 'Wax'].filter(Boolean))];
  const dimensionSuggestions = [...new Set(adminProducts.map(product => product.dimensions_ar).filter(Boolean))];
  const productionSuggestions = [...new Set(adminProducts.map(product => product.production_time_ar).filter(Boolean))];
  const colorSuggestions = [...new Set([...adminProducts.flatMap(product => Array.isArray(product.color_options) ? product.color_options : String(product.color_options || '').split(',')), 'عاجي', 'بيج', 'زيتي', 'ذهبي'].map(value => String(value || '').trim()).filter(Boolean))];
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [bulkGroups, setBulkGroups] = useState([]);
  const [bulkPreviewMap, setBulkPreviewMap] = useState({});
  const [bulkAnalyzing, setBulkAnalyzing] = useState(false);
  const [activeBulkGroup, setActiveBulkGroup] = useState(null);
  const [selectedMainIndex, setSelectedMainIndex] = useState(-1);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [editingImages, setEditingImages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [directSales, setDirectSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [reviews,setReviews]=useState([]);
  const [accessRequests,setAccessRequests]=useState([]);
  const [gallery,setGallery]=useState([]);
  const [craftStories,setCraftStories]=useState([]);
  const [craftDraft,setCraftDraft]=useState({id:null,title_ar:'',title_en:'',description_ar:'',description_en:'',material_ar:'',material_en:'',media_type:'image',sort_order:'0',is_published:false,media_url:'',media_path:''});
  const [craftFile,setCraftFile]=useState(null);
  const [financeMonth, setFinanceMonth] = useState(new Date().toISOString().slice(0,7));
  const [saleDraft, setSaleDraft] = useState({product_id:'',product_name:'',quantity:'1',unit_price:'',unit_cost:'0',payment_method:'cash'});
  const [expenseDraft, setExpenseDraft] = useState({description:'',category:'materials',amount:''});
  const [messageSearch, setMessageSearch] = useState('');
  const [requestSearch, setRequestSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [whatsapp, setWhatsapp] = useState('+961 78 785 644');
  const [deliveryFee, setDeliveryFee] = useState('0');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [whatsappChannelUrl,setWhatsappChannelUrl] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const [deliveryPolicy, setDeliveryPolicy] = useState('');
  const [paymentPolicy, setPaymentPolicy] = useState('');
  const [returnsPolicy, setReturnsPolicy] = useState('');
  const [heroImages,setHeroImages] = useState(['','','']);
  const [heroFiles,setHeroFiles] = useState([null,null,null]);
  const [heroPreviews,setHeroPreviews] = useState(['','','']);
  const [ownerEmailDraft, setOwnerEmailDraft] = useState(session?.user?.email || email || '');
  const [ownerPasswordDraft, setOwnerPasswordDraft] = useState('');
  const [ownerPasswordConfirm, setOwnerPasswordConfirm] = useState('');
  const [ownerPasswordNonce, setOwnerPasswordNonce] = useState('');
  const [ownerReauthBusy, setOwnerReauthBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [categoryDraft, setCategoryDraft] = useState({ id: null, name_ar: '', name_en: '', image_url: '', sort_order: '0', is_active: true });
  const [editing, setEditing] = useState(null);
  const blankForm = () => ({ name_ar: '', name_en: '', description_ar: '', description_en: '', material_ar: '', material_en: '', dimensions_ar: '', dimensions_en: '', care_ar: '', care_en: '', handmade_note_ar: '', handmade_note_en: '', production_time_ar: '', production_time_en: '', color_options: '', is_featured: false, occasions: [], price: '', discount_price: '', stock_quantity: '0', category: categoriesFallback[0], image_url: '', allow_personalization: false, personalization_label: '', is_available: true, status: 'published' });
  const [form, setForm] = useState(blankForm);
  const [agentQuestion,setAgentQuestion] = useState('');
  const [agentReport,setAgentReport] = useState(null);

  useEffect(() => { setOwnerEmailDraft(session?.user?.email || email || ''); }, [session?.user?.email, email]);

  useEffect(() => {
    if (!mobileNav) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = event => {
      if (event.key === 'Escape') setMobileNav(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileNav]);

  async function refresh() {
    if (!supabase || !isOwner) return;
    setBusy(true);
    try {
      const [p, o, c, w, m, q, ds, ex, rv, g, cs] = await Promise.all([
        supabase.from('products').select('*, product_images(id,url,storage_path,is_main,sort_order), categories(name_ar,name_en)').order('created_at', { ascending: false }),
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
        supabase.from('categories').select('id,name_ar,name_en,image_url,sort_order,is_active').order('sort_order'),
        supabase.from('store_settings').select('key,value'),
        supabase.from('customer_messages').select('*').order('created_at',{ascending:false}).limit(200),
        supabase.from('custom_requests').select('*').order('created_at',{ascending:false}).limit(200),
        supabase.from('direct_sales').select('*').order('created_at',{ascending:false}).limit(1000),
        supabase.from('store_expenses').select('*').order('created_at',{ascending:false}).limit(1000),
        supabase.from('customer_reviews').select('id,product_id,customer_name,title,comment,rating,image_path,status,admin_reply,created_at').order('created_at',{ascending:false}).limit(300),
        supabase.from('customer_gallery').select('id,review_id,customer_name,caption,image_path,status,created_at').order('created_at',{ascending:false}).limit(300),
        supabase.from('craft_stories').select('*').order('sort_order').order('created_at',{ascending:false}).limit(100)
      ]);
      if (p.error) setNotice('تعذّر تحميل المنتجات: ' + p.error.message);
      else setAdminProducts((p.data || []).map(x => ({ ...x, product_images: [...(x.product_images || [])].sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)), image_url: x.product_images?.find(i => i.is_main)?.url || x.product_images?.[0]?.url || '', category: x.categories?.name_ar || '', category_en: x.categories?.name_en || '' })));
      if (o.error) setNotice('تعذّر تحميل الطلبات: ' + o.error.message);
      else setOrders(o.data || []);
      if (!c.error) setCategories(c.data || []);
      if (!w.error) {
        const values = Object.fromEntries((w.data || []).map(row => [row.key, row.value]));
        if (values.whatsapp_number) setWhatsapp(values.whatsapp_number);
        setDeliveryFee(String(Math.max(0, Number(values.delivery_fee) || 0)));
        setInstagramUrl(values.instagram_url || '');
        setTiktokUrl(values.tiktok_url || '');
        setWhatsappChannelUrl(values.whatsapp_channel_url || '');
        setWorkingHours(values.working_hours || '');
        setDeliveryPolicy(values.delivery_policy || '');
        setPaymentPolicy(values.payment_policy || '');
        setReturnsPolicy(values.returns_policy || '');
        setHeroImages([values.hero_image_1 || '', values.hero_image_2 || '', values.hero_image_3 || '']);
        setHeroFiles([null,null,null]);
      }
      if (m.error) setNotice('تعذّر تحميل الرسائل: '+m.error.message); else setMessages(m.data||[]);
      if (q.error) setNotice('تعذّر تحميل الطلبات المخصصة: '+q.error.message); else setCustomRequests(q.data||[]);
      if (ds.error) setNotice('تعذّر تحميل المبيعات: '+ds.error.message); else setDirectSales(ds.data||[]);
      if (ex.error) setNotice('تعذّر تحميل المصاريف: '+ex.error.message); else setExpenses(ex.data||[]);
      const signCustomerMedia=async rows=>Promise.all((rows||[]).map(async row=>{
        if(!row.image_path)return {...row,image_url:''};
        const {data,error}=await supabase.storage.from('customer-gallery').createSignedUrl(row.image_path,3600);
        return {...row,image_url:error?'':(data?.signedUrl||'')};
      }));
      if (!rv.error) setReviews(await signCustomerMedia(rv.data)); else setNotice('تعذّر تحميل التقييمات: '+rv.error.message);
      if (!g.error) setGallery(await signCustomerMedia(g.data)); else setNotice('تعذّر تحميل صور الزبائن: '+g.error.message);
      if (!cs.error) setCraftStories(cs.data||[]); else setNotice('تعذّر تحميل مراحل الصناعة: '+cs.error.message);
      if (isPrimaryOwner) {
        const accessResult = await supabase.from('admin_access_requests').select('user_id,email,status,requested_at,reviewed_at,is_primary').order('requested_at',{ascending:false}).limit(200);
        if (!accessResult.error) setAccessRequests(accessResult.data||[]); else setNotice('تعذّر تحميل طلبات الدخول: '+accessResult.error.message);
      } else {
        setAccessRequests([]);
      }
    } catch (error) {
      setNotice('تعذّر تحديث لوحة التحكم. تحققي من الاتصال ثم حاولي مجدداً.');
    } finally {
      setBusy(false);
    }
  }

  async function setCustomerMessageStatus(message,status){
    const {error}=await supabase.from('customer_messages').update({status}).eq('id',message.id);
    if(error){setNotice('تعذّر تحديث حالة الرسالة: '+error.message);return;}
    setMessages(rows=>rows.map(row=>row.id===message.id?{...row,status}:row));
  }
  async function setCustomRequestStatus(request,status){
    const {error}=await supabase.from('custom_requests').update({status}).eq('id',request.id);
    if(error){setNotice('تعذّر تحديث حالة الطلب: '+error.message);return;}
    setCustomRequests(rows=>rows.map(row=>row.id===request.id?{...row,status}:row));
  }
  async function reviewAdminAccess(userId,action){
    if (!isPrimaryOwner) {
      setNotice('هذا الإجراء متاح للمالك الأساسي فقط.');
      return;
    }
    const rpcName=action==='approve'?'approve_admin_access_request':action==='reject'?'reject_admin_access_request':'revoke_admin_access';
    setBusy(true);setNotice('');
    try{
      const {error}=await supabase.rpc(rpcName,{p_user_id:userId});
      if(error)throw error;
      setNotice(action==='approve'?'تمت الموافقة على البريد ومنحه صلاحية الإدارة.':action==='reject'?'تم رفض طلب الدخول.':'تم سحب صلاحية الإدارة.');
      await refresh();
    }catch(error){
      setNotice('تعذّر تنفيذ الإجراء: '+(error?.message||'حاولي مجدداً.'));
    }finally{setBusy(false);}
  }
  function replyCustomer(phone,message){
    const digits=String(phone||'').replace(/\D/g,'');
    if(!digits){setNotice('لا يوجد رقم هاتف صالح لهذه الرسالة.');return;}
    window.open('https://wa.me/'+digits+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');
  }
  async function openCustomerAttachment(path){
    if(!path)return;
    const {data,error}=await supabase.storage.from('customer-attachments').createSignedUrl(path,300);
    if(error||!data?.signedUrl){setNotice('تعذّر فتح الصورة المرفقة.');return;}
    window.open(data.signedUrl,'_blank','noopener,noreferrer');
  }
  useEffect(() => {
    if (!isOwner || !session?.user) return;
    const onAgentMessage = (event) => {
      const frame = document.getElementById('dropofart-ai-agent');
      if (event.origin !== window.location.origin || event.source !== frame?.contentWindow) return;
      const message = event.data || {};
      if (message.type !== 'DOA_STORE_AGENT_REQUEST' || !message.requestId) return;
      const reply = (result, error = null) => {
        try { event.source.postMessage({ type: 'DOA_STORE_AGENT_RESULT', requestId: message.requestId, result, error }, event.origin); } catch {}
      };
      try {
        if (message.action === 'get_store_overview') {
          const published = adminProducts.filter(p => p.status === 'published');
          const statusKeys = ['new','confirmed','preparing','shipped','completed','cancelled'];
          const orderCounts = Object.fromEntries(statusKeys.map(key => [key, orders.filter(o => o.status === key).length]));
          reply({
            products: { total: adminProducts.length, published: published.length, drafts: adminProducts.filter(p => p.status === 'draft').length, unavailable: adminProducts.filter(p => !p.is_available).length, lowStock: published.filter(p => Number(p.stock_quantity) > 0 && Number(p.stock_quantity) <= 3).length, outOfStock: published.filter(p => Number(p.stock_quantity) <= 0).length },
            categories: { total: categories.length, active: categories.filter(c => c.is_active).length },
            orders: { loadedCount: orders.length, scope: 'آخر 100 طلب كحد أقصى تم تحميلها في لوحة الإدارة', byStatus: orderCounts },
            catalogHealth: {
              publishedCount: published.length,
              missingImages: published.filter(p => !(p.image_url || p.product_images?.length)).length,
              missingDescriptions: published.filter(p => !String(p.description_ar || p.description_en || '').trim()).length,
              missingDimensions: published.filter(p => !String(p.dimensions_ar || p.dimensions_en || '').trim()).length,
              missingPrices: published.filter(p => !(Number(p.price) > 0)).length
            },
            customerService: {
              unreadMessages: messages.filter(m => m.status === 'unread').length,
              newCustomRequests: customRequests.filter(r => r.status === 'new').length,
              pendingReviews: reviews.filter(r => r.status === 'pending').length,
              pendingGallerySubmissions: gallery.filter(g => g.status === 'pending').length
            },
            policies: { deliveryConfigured: Boolean(deliveryPolicy.trim()), paymentConfigured: Boolean(paymentPolicy.trim()), returnsConfigured: Boolean(returnsPolicy.trim()), deliveryFee: Number(deliveryFee) || 0, paymentPolicy: paymentPolicy.trim(), deliveryPolicy: deliveryPolicy.trim() }
          });
          return;
        }
        if (message.action === 'search_products') {
          const query = String(message.args?.query || '').trim().toLocaleLowerCase();
          if (!query) { reply({ error: 'أدخلي كلمة بحث.' }); return; }
          const matches = adminProducts.filter(p => [p.name_ar,p.name_en,p.category,p.category_en,p.description_ar,p.description_en,p.material_ar,p.material_en].some(value => String(value || '').toLocaleLowerCase().includes(query))).slice(0,10);
          reply({ query, count: matches.length, products: matches.map(p => ({ id: p.id, name_ar: p.name_ar, name_en: p.name_en, category: p.category, category_en: p.category_en, price: Number(p.price) || 0, discount_price: p.discount_price == null ? null : Number(p.discount_price), stock_quantity: Number(p.stock_quantity) || 0, is_available: Boolean(p.is_available), status: p.status, description_ar: p.description_ar || '', description_en: p.description_en || '', material_ar: p.material_ar || '', dimensions_ar: p.dimensions_ar || '' })) });
          return;
        }
        if (message.action === 'get_orders_summary') {
          const completed = orders.filter(o => o.status === 'completed');
          const totalRevenue = completed.reduce((sum,o) => sum + (Number(o.total) || 0), 0);
          const now = new Date();
          const monthRevenue = completed.filter(o => { const d = new Date(o.created_at); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); }).reduce((sum,o) => sum + (Number(o.total) || 0), 0);
          const byStatus = Object.fromEntries(['new','confirmed','preparing','shipped','completed','cancelled'].map(key => [key, orders.filter(o => o.status === key).length]));
          reply({
            totalOrdersLoaded: orders.length,
            byStatus,
            completedOrdersLoaded: completed.length,
            completedRevenueInLoadedOrders: Number(totalRevenue.toFixed(2)),
            completedRevenueThisMonthInLoadedOrders: Number(monthRevenue.toFixed(2)),
            currency: 'USD',
            coverage: 'هذه الإحصاءات محسوبة من أحدث 100 طلب كحد أقصى المحمّلة في لوحة الإدارة، وليست إجمالي العمر الكامل للمتجر.',
            note: 'لا تتضمن بيانات تعريف العملاء أو أرقامهم أو عناوينهم.'
          });
          return;
        }
        reply(null, 'هذه الأداة غير متاحة.');
      } catch (error) { reply(null, error?.message || 'تعذّر قراءة بيانات المتجر.'); }
    };
    window.addEventListener('message', onAgentMessage);
    return () => window.removeEventListener('message', onAgentMessage);
  }, [isOwner, session?.user?.id, adminProducts, orders, categories, messages, customRequests, reviews, gallery, deliveryPolicy, paymentPolicy, returnsPolicy, deliveryFee]);

  useEffect(() => { refresh(); }, [isOwner]);
  useEffect(() => {
    const urls = heroFiles.map(file => file ? URL.createObjectURL(file) : '');
    setHeroPreviews(urls);
    return () => urls.filter(Boolean).forEach(url => URL.revokeObjectURL(url));
  }, [heroFiles]);
  useEffect(() => {
    const urls = selectedFiles.slice(0,24).map(file => URL.createObjectURL(file));
    setFilePreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [selectedFiles]);

  useEffect(() => {
    const entries = bulkGroups.map(group => [group.id, group.files.slice(0,3).map(file => URL.createObjectURL(file))]);
    setBulkPreviewMap(Object.fromEntries(entries));
    return () => entries.forEach(([,urls]) => urls.forEach(url => URL.revokeObjectURL(url)));
  }, [bulkGroups]);

  const visibleProducts = useMemo(() => adminProducts.filter(p => {
    const needle = search.trim().toLocaleLowerCase();
    const matches = [p.name_ar,p.name_en,p.category,p.category_en].some(value => String(value || '').toLocaleLowerCase().includes(needle));
    const status = filter === 'all' || (filter === 'published' && p.status === 'published') || (filter === 'draft' && p.status === 'draft') || (filter === 'unavailable' && !p.is_available) || (filter === 'low' && Number(p.stock_quantity) > 0 && Number(p.stock_quantity) <= 3) || (filter === 'out' && Number(p.stock_quantity) === 0);
    return matches && status;
  }), [adminProducts, search, filter]);

  const activeCategories = categories.filter(category => category.is_active);
  const lowStockProducts = adminProducts.filter(product => product.status === 'published' && product.is_available && Number(product.stock_quantity) <= 3);
  const filteredOrders = orders.filter(order => {
    const needle = orderSearch.trim().toLocaleLowerCase();
    const searchable = [order.order_number,order.customer_name,order.phone,order.city,order.address].some(value => String(value || '').toLocaleLowerCase().includes(needle));
    return searchable && (orderFilter === 'all' || order.status === orderFilter);
  });

  function downloadCsv(filename, rows) {
    const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = String.fromCharCode(0xFEFF) + rows.map(row => row.map(quote).join(',')).join(String.fromCharCode(13, 10));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportOrders() {
    const rows = [['رقم الطلب','اسم العميل','الهاتف','المدينة','العنوان','الإجمالي','العملة','الحالة','التاريخ','الملاحظات'], ...filteredOrders.map(order => [order.order_number,order.customer_name,order.phone,order.city,order.address,order.total,order.currency,statusLabels[order.status] || order.status,new Date(order.created_at).toLocaleString(en ? 'en-US' : 'ar-LB'),order.notes])];
    downloadCsv('drop-of-art-orders.csv', rows);
  }

  function exportProducts() {
    const rows = [['اسم المنتج','Product name','الفئة','السعر','سعر العرض','الكمية','الحالة','متاح'], ...visibleProducts.map(product => [product.name_ar,product.name_en,product.category,product.price,product.discount_price,product.stock_quantity,product.status,product.is_available ? 'نعم' : 'لا'])];
    downloadCsv('drop-of-art-products.csv', rows);
  }

  function exportFinance() {
    const rows = [['النوع','التاريخ','المنتج / الوصف','الكمية','سعر الوحدة','تكلفة الوحدة','الإجمالي','طريقة الدفع','ملاحظات']];
    monthSales.forEach(row => rows.push(['بيع مباشر',new Date(row.created_at).toLocaleString('en-CA'),row.product_name,row.quantity,row.unit_price,row.unit_cost,row.total,row.payment_method,row.notes||'']));
    monthExpenses.forEach(row => rows.push(['مصروف',new Date(row.created_at).toLocaleString('en-CA'),row.description,'','','',row.amount,row.category,row.notes||'']));
    monthCompleted.filter(inFinanceMonth).forEach(row => rows.push(['طلب موقع مكتمل',new Date(row.created_at).toLocaleString('en-CA'),row.order_number||row.id,'','','',row.total,row.payment_method,'']));
    downloadCsv('drop-of-art-finance-'+financeMonth+'.csv', rows);
  }

  async function exportStoreBackup(){
    setBusy(true);
    try{
      const {data:settingsRows,error}=await supabase.from('store_settings').select('*');
      if(error)throw error;
      const backup={
        exported_at:new Date().toISOString(),
        format_version:1,
        warning:'Contains private customer and order details. Store this file securely.',
        products:adminProducts,orders,categories,messages,custom_requests:customRequests,
        direct_sales:directSales,expenses,reviews,gallery,craft_stories:craftStories,
        store_settings:settingsRows||[]
      };
      const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=url;link.download='drop-of-art-backup-'+new Date().toISOString().slice(0,10)+'.json';
      document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url);
      setNotice('تم تنزيل نسخة احتياطية من بيانات المتجر.');
    }catch(error){setNotice('تعذّر إنشاء النسخة الاحتياطية: '+(error.message||'خطأ غير معروف'));}
    finally{setBusy(false);}
  }

  async function setMainImage(productId, imageId) {
    setBusy(true);
    const clear = await supabase.from('product_images').update({ is_main: false }).eq('product_id', productId);
    const set = clear.error ? clear : await supabase.from('product_images').update({ is_main: true }).eq('id', imageId);
    setBusy(false);
    if (set.error) setNotice('تعذّر تغيير الصورة الرئيسية: ' + set.error.message);
    else { setEditingImages(rows => rows.map(row => ({ ...row, is_main: row.id === imageId }))); setNotice('تم تحديث الصورة الرئيسية.'); await refresh(); await loadProducts?.(); }
  }

  async function deleteImage(image) {
    if (!window.confirm('هل تريد حذف هذه الصورة؟')) return;
    setBusy(true);
    if (image.storage_path) {
      const stored = await supabase.storage.from('product-images').remove([image.storage_path]);
      if (stored.error) { setBusy(false); setNotice('تعذّر حذف ملف الصورة: ' + stored.error.message); return; }
    }
    const { error } = await supabase.from('product_images').delete().eq('id', image.id);
    if (!error && image.is_main) {
      const remaining = (adminProducts.find(product => product.id === image.product_id)?.product_images || []).filter(item => item.id !== image.id);
      if (remaining[0]) await supabase.from('product_images').update({ is_main: true }).eq('id', remaining[0].id);
    }
    setBusy(false);
    if (error) setNotice('تعذّر حذف الصورة: ' + error.message);
    else { setEditingImages(rows => { const next = rows.filter(row => row.id !== image.id); if (image.is_main && next[0]) next[0] = { ...next[0], is_main: true }; return next.map((row, index) => ({ ...row, sort_order: index })); }); setNotice('تم حذف الصورة.'); await refresh(); await loadProducts?.(); }
  }

  async function saveDirectSale(e) {
    e.preventDefault(); const product=adminProducts.find(p=>p.id===saleDraft.product_id);
    const name=product?.name_ar||saleDraft.product_name.trim(), qty=Number(saleDraft.quantity), price=Number(saleDraft.unit_price), cost=Number(saleDraft.unit_cost||0);
    if(!name||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0||!Number.isFinite(cost)||cost<0){setNotice('أدخلي اسم المنتج والكمية والسعر والتكلفة بشكل صحيح.');return;}
    if(product&&Number(product.stock_quantity)<qty){setNotice('المخزون المتوفر أقل من الكمية المباعة.');return;}
    setBusy(true); const result=await supabase.from('direct_sales').insert({product_id:product?.id||null,product_name:name,quantity:qty,unit_price:price,unit_cost:cost,payment_method:saleDraft.payment_method});
    let stockWarning='';
    if(!result.error&&product){const stock=await supabase.from('products').update({stock_quantity:Number(product.stock_quantity)-qty}).eq('id',product.id);if(stock.error)stockWarning='تم تسجيل البيع، لكن تعذّر تحديث المخزون: '+stock.error.message;}
    setBusy(false); if(result.error){setNotice('تعذّر تسجيل البيع: '+result.error.message);return;}
    setSaleDraft({product_id:'',product_name:'',quantity:'1',unit_price:'',unit_cost:'0',payment_method:'cash'});setNotice(stockWarning||'تم تسجيل البيع وتحديث المخزون.');await refresh();await loadProducts?.();
  }
  async function saveExpense(e){e.preventDefault();const amount=Number(expenseDraft.amount);if(!expenseDraft.description.trim()||!Number.isFinite(amount)||amount<=0){setNotice('أدخلي وصف المصروف ومبلغاً صحيحاً.');return;}setBusy(true);const r=await supabase.from('store_expenses').insert({description:expenseDraft.description.trim(),category:expenseDraft.category,amount});setBusy(false);if(r.error){setNotice('تعذّر حفظ المصروف: '+r.error.message);return;}setExpenseDraft({description:'',category:'materials',amount:''});setNotice('تم تسجيل المصروف.');await refresh();}
  async function deleteFinanceRow(table,id){if(!window.confirm('تأكيد حذف السجل؟'))return;const r=await supabase.from(table).delete().eq('id',id);if(r.error){setNotice(r.error.message);return;}await refresh();}
  async function moderateReview(review,status){
    const {error}=await supabase.from('customer_reviews').update({status}).eq('id',review.id);
    if(error){setNotice('تعذّر تحديث التقييم: '+error.message);return;}
    setReviews(rows=>rows.map(row=>row.id===review.id?{...row,status}:row));
    setNotice(status==='approved'?'تمت الموافقة على التقييم ونشره.':'تم تحديث حالة التقييم.');
  }
  async function replyToReview(review){
    const reply=window.prompt('اكتبي رد قطرة فن على التقييم:',review.admin_reply||'');
    if(reply===null)return;
    const {error}=await supabase.from('customer_reviews').update({admin_reply:reply.trim()||null}).eq('id',review.id);
    if(error){setNotice('تعذّر حفظ الرد: '+error.message);return;}
    setReviews(rows=>rows.map(row=>row.id===review.id?{...row,admin_reply:reply.trim()||null}:row));
  }
  async function deleteReview(review){
    if(!window.confirm('تأكيد حذف هذا التقييم؟'))return;
    const {error}=await supabase.from('customer_reviews').delete().eq('id',review.id);
    if(error){setNotice('تعذّر حذف التقييم: '+error.message);return;}
    setReviews(rows=>rows.filter(row=>row.id!==review.id));setNotice('تم حذف التقييم.');
  }
  async function moderateGallery(item,status){
    const {error}=await supabase.from('customer_gallery').update({status}).eq('id',item.id);
    if(error){setNotice('تعذّر تحديث الصورة: '+error.message);return;}
    setGallery(rows=>rows.map(row=>row.id===item.id?{...row,status}:row));
  }
  async function deleteGalleryItem(item){
    if(!window.confirm('تأكيد حذف صورة الزبون من المعرض؟'))return;
    const {error}=await supabase.from('customer_gallery').delete().eq('id',item.id);
    if(error){setNotice('تعذّر حذف الصورة: '+error.message);return;}
    setGallery(rows=>rows.filter(row=>row.id!==item.id));setNotice('تم حذف سجل الصورة.');
  }
  async function saveCraftStory(e){
    e.preventDefault();
    if(!craftDraft.title_ar.trim()){setNotice('أدخلي عنوان مرحلة الصناعة.');return;}
    if(!craftDraft.media_url&&!craftFile){setNotice('أضيفي صورة أو فيديو للمرحلة.');return;}
    setBusy(true);
    try{
      let mediaUrl=craftDraft.media_url||null,mediaPath=craftDraft.media_path||null,mediaType=craftDraft.media_type;
      if(craftFile){
        const allowed=['image/jpeg','image/png','image/webp','video/mp4','video/webm'];
        if(!allowed.includes(craftFile.type)||craftFile.size>25*1024*1024)throw new Error('الصورة أو الفيديو غير مدعوم، أو يتجاوز 25MB.');
        mediaType=craftFile.type.startsWith('video/')?'video':'image';
        const safe=craftFile.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-').slice(-70)||'craft-media';
        mediaPath='process/'+Date.now()+'-'+safe;
        const uploaded=await supabase.storage.from('craft-process').upload(mediaPath,craftFile,{cacheControl:'3600',upsert:false,contentType:craftFile.type});
        if(uploaded.error)throw uploaded.error;
        mediaUrl=supabase.storage.from('craft-process').getPublicUrl(uploaded.data.path).data.publicUrl;
      }
      const payload={title_ar:craftDraft.title_ar.trim(),title_en:craftDraft.title_en.trim()||null,description_ar:craftDraft.description_ar.trim()||null,description_en:craftDraft.description_en.trim()||null,material_ar:craftDraft.material_ar.trim()||null,material_en:craftDraft.material_en.trim()||null,media_url:mediaUrl,media_path:mediaPath,media_type:mediaType,sort_order:Number(craftDraft.sort_order)||0,is_published:Boolean(craftDraft.is_published)};
      const result=craftDraft.id?await supabase.from('craft_stories').update(payload).eq('id',craftDraft.id):await supabase.from('craft_stories').insert(payload);
      if(result.error)throw result.error;
      setCraftDraft({id:null,title_ar:'',title_en:'',description_ar:'',description_en:'',material_ar:'',material_en:'',media_type:'image',sort_order:'0',is_published:false,media_url:'',media_path:''});setCraftFile(null);
      setNotice('تم حفظ مرحلة الصناعة.');await refresh();
    }catch(error){setNotice('تعذّر حفظ مرحلة الصناعة: '+(error.message||'خطأ غير معروف'));}
    finally{setBusy(false);}
  }
  async function deleteCraftStory(item){
    if(!window.confirm('تأكيد حذف مرحلة الصناعة؟'))return;
    if(item.media_path){const removed=await supabase.storage.from('craft-process').remove([item.media_path]);if(removed.error){setNotice('تعذّر حذف ملف الوسائط: '+removed.error.message);return;}}
    const {error}=await supabase.from('craft_stories').delete().eq('id',item.id);
    if(error){setNotice('تعذّر حذف المرحلة: '+error.message);return;}
    setCraftStories(rows=>rows.filter(row=>row.id!==item.id));setNotice('تم حذف المرحلة.');
  }
  async function saveCategory(e) {
    e.preventDefault();
    if (!categoryDraft.name_ar.trim()) { setNotice('يرجى إدخال اسم التصنيف باللغة العربية.'); return; }
    setBusy(true);
    const payload = { name_ar: categoryDraft.name_ar.trim(), name_en: categoryDraft.name_en.trim() || null, image_url: categoryDraft.image_url.trim() || null, sort_order: Number(categoryDraft.sort_order) || 0, is_active: Boolean(categoryDraft.is_active) };
    const result = categoryDraft.id ? await supabase.from('categories').update(payload).eq('id', categoryDraft.id) : await supabase.from('categories').insert(payload);
    setBusy(false);
    if (result.error) setNotice('تعذّر حفظ التصنيف: ' + result.error.message);
    else { setNotice(categoryDraft.id ? 'تم تحديث التصنيف.' : 'تمت إضافة التصنيف.'); setCategoryDraft({ id: null, name_ar: '', name_en: '', image_url: '', sort_order: '0', is_active: true }); await refresh(); }
  }

  async function toggleCategory(category) {
    const { error } = await supabase.from('categories').update({ is_active: !category.is_active }).eq('id', category.id);
    if (error) setNotice('تعذّر تحديث التصنيف: ' + error.message);
    else { setNotice(category.is_active ? 'تم إخفاء التصنيف من المتجر.' : 'تم تفعيل التصنيف.'); await refresh(); }
  }

  function openAIDescriptionHelper() {
    const facts = [
      ['اسم القطعة', form.name_ar],
      ['Product name', form.name_en],
      ['التصنيف', form.category],
      ['الخامة', form.material_ar],
      ['Material', form.material_en],
      ['الأبعاد', form.dimensions_ar],
      ['Dimensions', form.dimensions_en],
      ['العناية', form.care_ar],
      ['Care', form.care_en],
      ['التخصيص', form.allow_personalization ? (form.personalization_label || 'متاح، التفاصيل غير محددة') : 'غير متاح']
    ].filter(([, value]) => String(value || '').trim());
    const prompt = [
      'أنت كاتب محتوى لمتجر قطرة فن اللبناني للحرف اليدوية والهدايا.',
      'اكتب محتوى منتج أنيقاً ودقيقاً بالعربية الفصحى والإنجليزية.',
      'اعتمد حصراً على المعلومات التالية. لا تخترع خامات أو ألواناً أو قياسات أو فوائد أو بلد صنع أو تفاصيل غير مذكورة.',
      'إذا كانت المعلومات غير كافية، اتركها عامة ولا تفترضها.',
      'قدّم ثلاثة اقتراحات لاسم القطعة بالعربية والإنجليزية، ثم وصفاً قصيراً بالعربية الفصحى ووصفاً مطابقاً بالإنجليزية.',
      'استخدم العربية الفصحى حصراً، بنبرة دافئة وراقية وطبيعية، من دون مبالغة أو ادعاءات تسويقية غير صحيحة.',
      '',
      ...facts.map(([label, value]) => label + ': ' + value),
      '',
      'أعد النتيجة بعناوين واضحة حتى أستطيع نسخ الاسم والوصف إلى لوحة التحكم.'
    ].join('\n');
    window.open('https://chatgpt.com/?q=' + encodeURIComponent(prompt), '_blank', 'noopener,noreferrer');
  }

  function runStoreAgent(question = agentQuestion) {
    const submitted=String(question||'').trim();
    if (!submitted) return;
    setAgentQuestion(submitted);
    const q=submitted.toLocaleLowerCase();
    const topic=/طلب|طلبات|رسائل|واتساب|order|message|customer/.test(q)?'orders'
      :/توصيل|دفع|شراء|سلة|checkout|payment|delivery/.test(q)?'purchase'
      :/تقييم|ثقة|زبائن|عملاء|معرض|review|gallery|trust/.test(q)?'trust'
      :/منتج|منتجات|صور|صورة|سعر|مخزون|تصنيف|product|catalog|image|stock/.test(q)?'catalog':'overview';
    const published=adminProducts.filter(p=>p.status==='published');
    const missingImages=published.filter(p=>!(p.image_url||p.product_images?.length));
    const missingDescriptions=published.filter(p=>!String(p.description_ar||p.description_en||'').trim());
    const missingDimensions=published.filter(p=>!String(p.dimensions_ar||p.dimensions_en||'').trim());
    const missingPrices=published.filter(p=>!(Number(p.price)>0));
    const featured=published.filter(p=>p.is_featured);
    const pending=orders.filter(o=>['new','confirmed','preparing'].includes(o.status)).length;
    const approvedReviews=reviews.filter(r=>r.status==='approved').length;
    const approvedGallery=gallery.filter(g=>g.status==='approved').length;
    const findings=[];
    const add=(tone,title,detail,section,action)=>findings.push({tone,title,detail,section,action});
    if(topic==='overview'||topic==='catalog'){
      if(!published.length)add('warning','لا توجد منتجات منشورة','أضيفي أول قطعة حقيقية مع صورتها وسعرها ومعلوماتها، ثم تحققي من ظهورها في واجهة المتجر.','products','إدارة المنتجات');
      else {
        add(missingImages.length?'warning':'good','صور المنتجات',missingImages.length?missingImages.length+' من المنتجات المنشورة بلا صورة رئيسية واضحة. ارفعي صوراً حقيقية لكل قطعة.':'كل المنتجات المنشورة لديها صورة محفوظة.','products','مراجعة الصور');
        if(missingDescriptions.length)add('warning','وصف المنتجات','هناك '+missingDescriptions.length+' منتجات تحتاج إلى وصف. اكتبي وصفاً يعتمد على تفاصيل القطعة الفعلية.','products','إكمال الأوصاف');
        if(missingDimensions.length)add('info','المقاسات والأبعاد','أضيفي الأبعاد أو الحجم للمنتجات التي تحتاج إلى توضيح قبل الشراء. عددها: '+missingDimensions.length+'.','products','إضافة الأبعاد');
        if(missingPrices.length)add('warning','الأسعار','هناك '+missingPrices.length+' منتجات منشورة بسعر غير مكتمل. راجعيها قبل استقبال الطلبات.','products','مراجعة الأسعار');
        add('info','القطع المختارة',featured.length?('حددتِ '+featured.length+' منتجات كقطع مختارة. هذه علامة تحريرية وليست إحصاءً للمبيعات.'):'لم يتم تحديد قطع مختارة بعد. اختاري المنتجات التي تريدين إبرازها من محرر المنتج.','products','اختيار قطع مميزة');
      }
    }
    if(topic==='overview'||topic==='purchase'){
      add(deliveryPolicy.trim()&&paymentPolicy.trim()?'good':'warning','معلومات الشراء',
        (deliveryPolicy.trim()?'سياسة التوصيل مضافة.':'سياسة التوصيل غير مكتملة. أضيفي المناطق والمدة المتوقعة إن كانت مؤكدة. ')+' '+(paymentPolicy.trim()?'طرق الدفع موضحة.':'طرق الدفع غير موضحة في إعدادات المتجر. ')+' رسوم التوصيل الحالية: '+money(deliveryFee)+'.',
        'settings','إعدادات التوصيل والدفع');
      if(!returnsPolicy.trim())add('info','سياسة التعديل والاستبدال','أضيفي سياسة واضحة للتعديل أو الإلغاء أو الاستبدال حتى يعرف العميل ما المتوقع.','settings','إعداد السياسة');
      if(!workingHours.trim())add('info','ساعات العمل','ساعات العمل غير محددة. إضافتها تساعد العملاء على معرفة وقت الرد.','settings','إضافة ساعات العمل');
    }
    if(topic==='overview'||topic==='trust'){
      add(approvedReviews?'good':'info','تقييمات العملاء',approvedReviews?('يوجد '+approvedReviews+' تقييم منشور فعلياً. استمري بطلب تقييمات بعد استلام الطلبات.'):'لا توجد تقييمات منشورة حالياً. اطلبي آراء حقيقية بعد التسليم، ولا تضيفي تقييمات تجريبية.','reviews','إدارة التقييمات');
      add(approvedGallery?'good':'info','معرض العملاء',approvedGallery?('يوجد '+approvedGallery+' صور معتمدة من العملاء.'):'لا توجد صور عملاء معتمدة بعد. شجعي العملاء على مشاركة صور قطعهم بعد الاستلام.','gallery','معرض العملاء');
      const waiting=reviews.filter(r=>r.status==='pending').length+gallery.filter(g=>g.status==='pending').length;
      if(waiting)add('warning','محتوى ينتظر المراجعة','هناك '+waiting+' مشاركة أو تقييم ينتظر موافقتك.','reviews','مراجعة المشاركات');
    }
    if(topic==='overview'||topic==='orders'){
      add(pending?'warning':'good','متابعة الطلبات',pending?('هناك '+pending+' طلبات جديدة أو قيد التأكيد أو التجهيز. تابعي حالتها وتواصلي مع أصحابها.'):'لا توجد طلبات مفتوحة حالياً.','orders','فتح الطلبات');
      const unread=messages.filter(m=>m.status==='unread').length;
      if(unread)add('warning','رسائل العملاء','هناك '+unread+' رسائل غير مقروءة. راجعيها وردّي عبر القنوات المناسبة.','messages','فتح الرسائل');
      const requests=customRequests.filter(r=>r.status==='new').length;
      if(requests)add('warning','طلبات التصميم المخصص','هناك '+requests+' طلبات مخصصة جديدة تنتظر المراجعة.','custom','مراجعة الطلبات المخصصة');
    }
    if(!findings.length)add('good','الوضع جيد','لم تظهر ملاحظات ضمن هذا الفحص. راجعي الموقع من الهاتف للتأكد من تجربة التصفح الفعلية.','overview','العودة إلى الرئيسية');
    const titles={overview:'تقرير شامل عن المتجر',catalog:'فحص المنتجات والكتالوج',purchase:'تحسين تجربة الشراء',trust:'الثقة وتجارب العملاء',orders:'الطلبات وخدمة العملاء'};
    setAgentReport({
      topic,
      title:titles[topic],
      question:submitted,
      createdAt:new Date().toLocaleString(en?'en-US':'ar-LB'),
      coverage:orders.length>=100?'الطلبات: أحدث 100 سجل محمّل فقط.':'الطلبات: '+orders.length+' سجل محمّل حالياً.',
      findings
    });
  }

  function openAdvancedStoreAI() {
    const published=adminProducts.filter(p=>p.status==='published');
    const snapshot={
      publishedProducts:published.length,
      productsMissingImages:published.filter(p=>!(p.image_url||p.product_images?.length)).length,
      productsMissingDescriptions:published.filter(p=>!String(p.description_ar||p.description_en||'').trim()).length,
      newOrders:orders.filter(o=>o.status==='new').length,
      openOrders:orders.filter(o=>['new','confirmed','preparing'].includes(o.status)).length,
      unreadMessages:messages.filter(m=>m.status==='unread').length,
      approvedReviews:reviews.filter(r=>r.status==='approved').length,
      approvedCustomerPhotos:gallery.filter(g=>g.status==='approved').length,
      deliveryPolicyConfigured:Boolean(deliveryPolicy.trim()),
      paymentPolicyConfigured:Boolean(paymentPolicy.trim()),
      returnsPolicyConfigured:Boolean(returnsPolicy.trim()),
      deliveryFee:Number(deliveryFee)||0
    };
    const prompt=[
      'أنت وكيل استشاري لإدارة متجر قطرة فن اللبناني للحرف اليدوية والهدايا.',
      'استخدم البيانات المجمعة التالية فقط. لا تخترع أرقاماً أو تقييمات أو مبيعات أو تفاصيل منتجات.',
      'أريد خطة عملية مرتبة بالأولوية لتحسين الصفحة الرئيسية والمنتجات والثقة وتجربة الشراء والمحتوى التقني.',
      'اكتب بالعربية الفصحى حصراً، وميّز بين المشاكل المؤكدة والاقتراحات.',
      'لا تقترح نشر مراجعات أو صور غير حقيقية، ولا تعدّل أو تحذف أي بيانات.',
      'ملخص غير حساس للمتجر: '+JSON.stringify(snapshot)
    ].join('\n');
    window.open('https://chatgpt.com/?q='+encodeURIComponent(prompt),'_blank','noopener,noreferrer');
  }

  async function analyzeBulkImages(event) {
    const incoming = Array.from(event.target.files || []);
    event.target.value = '';
    if (!incoming.length) return;
    const files = incoming.slice(0, 100);
    if (incoming.length > 100) setNotice('تم اختيار أول 100 صورة فقط. يمكنك إضافة دفعة أخرى لاحقاً.');
    if (files.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 25 * 1024 * 1024)) {
      setNotice('اختاري صور JPG أو PNG أو WebP، وبحجم لا يتجاوز 25MB للصورة الواحدة.');
      return;
    }
    setBulkAnalyzing(true);
    setBulkGroups([]);
    try {
      const rows = [];
      for (const file of files) {
        const stem = file.name.replace(/\\.[^.]+$/, '').replace(/\\s*\\(\\d+\\)$/, '').replace(/[_-]\\d+$/, '').replace(/[_-]+/g, ' ').trim();
        const generic = /^(img|dsc|pxl|image|photo|whatsapp image|screenshot)\\s*[-_ ]*\\d*$/i.test(stem) || !stem;
        let hash = '';
        if (typeof createImageBitmap === 'function') {
          try {
            const bitmap = await createImageBitmap(file);
            const canvas = document.createElement('canvas');
            canvas.width = 8; canvas.height = 8;
            const context = canvas.getContext('2d', { willReadFrequently: true });
            context.drawImage(bitmap, 0, 0, 8, 8);
            const pixels = context.getImageData(0, 0, 8, 8).data;
            let total = 0;
            const gray = [];
            for (let i = 0; i < pixels.length; i += 4) {
              const value = Math.round((pixels[i] * 0.299 + pixels[i+1] * 0.587 + pixels[i+2] * 0.114));
              gray.push(value); total += value;
            }
            const average = total / gray.length;
            hash = gray.map(value => value >= average ? '1' : '0').join('');
            bitmap.close?.();
          } catch { hash = ''; }
        }
        rows.push({ file, stem, generic, hash });
      }
      const groups = [];
      const distance = (a,b) => {
        if (!a || !b || a.length !== b.length) return 99;
        let count = 0;
        for (let i=0;i<a.length;i++) if (a[i] !== b[i]) count++;
        return count;
      };
      rows.forEach((row,index) => {
        let group = groups.find(item =>
          (!row.generic && !item.generic && item.key === row.stem.toLocaleLowerCase()) ||
          (row.hash && item.hashes.some(hash => distance(row.hash,hash) <= 11))
        );
        if (!group) {
          group = { id: crypto.randomUUID(), key: row.stem.toLocaleLowerCase(), generic: row.generic, label: row.generic ? 'مجموعة مقترحة ' + (groups.length+1) : row.stem, files: [], hashes: [], suggestedCategory: '', suggestedNameAr: '', suggestedNameEn: '' };
          groups.push(group);
        }
        group.files.push(row.file);
        if (row.hash) group.hashes.push(row.hash);
      });
      groups.forEach(group => {
        const label = group.label;
        if (/[\\u0600-\\u06FF]/.test(label)) group.suggestedNameAr = label;
        else if (/[a-z]/i.test(label) && !group.generic) group.suggestedNameEn = label;
        const key = label.toLocaleLowerCase();
        group.suggestedCategory = /ريزن|resin/i.test(key) ? 'عالم الريزن'
          : /جبس|جفصين|gypsum/i.test(key) ? 'فن الجفصين'
          : /كونكريت|خرسانة|concrete/i.test(key) ? 'إبداعات الكونكريت'
          : /شمعة|شموع|candle/i.test(key) ? 'الشموع الفنية'
          : /هدية|هدايا|gift/i.test(key) ? 'الهدايا المخصصة'
          : activeCategories[0]?.name_ar || categoriesFallback[0];
      });
      setBulkGroups(groups);
      setNotice('اكتمل تحليل الصور. راجعي المجموعات قبل إضافة المنتجات؛ الاقتراحات تعتمد على أسماء الملفات والتشابه البصري وليست حكماً نهائياً.');
    } catch (error) {
      setNotice('تعذّر تحليل الصور: ' + (error?.message || 'حاولي اختيار الصور مجدداً.'));
    } finally {
      setBulkAnalyzing(false);
    }
  }

  function useBulkGroup(group) {
    const categoryNames = {'عالم الريزن':'قطعة فنية من الريزن','فن الجفصين':'قطعة فنية من الجبس','إبداعات الكونكريت':'قطعة ديكورية من الكونكريت','الشموع الفنية':'شمعة فنية','الهدايا المخصصة':'هدية مخصصة'};
    const suggestedName = group.suggestedNameAr || categoryNames[group.suggestedCategory] || 'قطعة فنية جديدة';
    setEditing(null);
    setForm({ ...blankForm(), name_ar: suggestedName, name_en: group.suggestedNameEn || '', category: group.suggestedCategory || activeCategories[0]?.name_ar || categoriesFallback[0], stock_quantity: '1', status: 'published' });
    setSelectedFiles(group.files);
    setSelectedMainIndex(0);
    setEditingImages([]);
    setUploadQueue(group.files.map(file=>({id:crypto.randomUUID(),file,name:file.name,status:'waiting',progress:0,error:''})));
    setActiveBulkGroup(group.id);
    setSection('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setNotice('تم تجهيز المنتج من المجموعة. راجعي الاسم والتصنيف، ثم أدخلي السعر والكمية قبل الحفظ.');
  }

  function addProductFiles(event) {
    const incoming = Array.from(event.target.files || []);
    event.target.value = '';
    if (!incoming.length) return;
    if (incoming.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 25 * 1024 * 1024)) {
      setNotice('اختاري صور JPG أو PNG أو WebP، وحجم الصورة الواحدة حتى 25MB قبل الضغط.'); return;
    }
    const accepted = incoming.slice(0, Math.max(0, 200 - editingImages.length - selectedFiles.length));
    if (accepted.length < incoming.length) setNotice('الحد الأقصى 200 صورة للقطعة الواحدة. أضيفي الباقي بعد حفظ هذه الدفعة.');
    const startIndex = selectedFiles.length;
    if (startIndex === 0 && editingImages.length === 0 && accepted.length) setSelectedMainIndex(0);
    setUploadQueue(queue => [...queue, ...accepted.map(file=>({id:crypto.randomUUID(),file,name:file.name,status:'waiting',progress:0,error:''}))]);
    setSelectedFiles([...selectedFiles, ...accepted]);
  }

  function moveSelectedImage(index, direction) {
    setSelectedFiles(current => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current]; [next[index], next[target]] = [next[target], next[index]];
      setSelectedMainIndex(main => main === index ? target : main === target ? index : main);
      return next;
    });
  }

  function removeSelectedImage(index) {
    const removed = selectedFiles[index];
    setSelectedFiles(current => current.filter((_, i) => i !== index));
    setUploadQueue(queue => queue.filter(item => item.file !== removed));
    setSelectedMainIndex(main => main === index ? (selectedFiles.length > 1 ? 0 : -1) : main > index ? main - 1 : main);
  }

  function moveSavedImage(index, direction) {
    setEditingImages(current => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current]; [next[index], next[target]] = [next[target], next[index]];
      return next.map((image, order) => ({ ...image, sort_order: order }));
    });
  }

  function resetForm() {
    setEditing(null);
    setForm({ ...blankForm(), category: activeCategories[0]?.name_ar || categoriesFallback[0] });
    setSelectedFiles([]);setSelectedMainIndex(-1);setEditingImages([]);setUploadQueue([]);
    setActiveBulkGroup(null);
  }

  function editProduct(p) {
    setEditing(p.id);
    setForm({ name_ar: p.name_ar || '', name_en: p.name_en || '', description_ar: p.description_ar || '', description_en: p.description_en || '', material_ar: p.material_ar || '', material_en: p.material_en || '', dimensions_ar: p.dimensions_ar || '', dimensions_en: p.dimensions_en || '', care_ar: p.care_ar || '', care_en: p.care_en || '', handmade_note_ar: p.handmade_note_ar || '', handmade_note_en: p.handmade_note_en || '', production_time_ar: p.production_time_ar || '', production_time_en: p.production_time_en || '', color_options: Array.isArray(p.color_options)?p.color_options.join(', '):'', is_featured: Boolean(p.is_featured), occasions: Array.isArray(p.occasions)?p.occasions:[], price: String(p.price ?? ''), discount_price: String(p.discount_price ?? ''), stock_quantity: String(p.stock_quantity ?? 0), category: p.category || categoriesFallback[0], image_url: '', allow_personalization: Boolean(p.allow_personalization), personalization_label: p.personalization_label || '', is_available: p.is_available !== false, status: p.status || 'draft' });
    setSelectedFiles([]);setSelectedMainIndex(-1);setEditingImages(p.product_images || []);setUploadQueue([]);
    setSection('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!supabase || !isOwner) return;
    if (!form.name_ar.trim() || Number(form.price) < 0 || Number(form.stock_quantity) < 0) {
      setNotice('يرجى إدخال اسم المنتج والسعر والكمية بصورة صحيحة.'); return;
    }
    if (editingImages.length + selectedFiles.length > 200) { setNotice('الحد الأقصى 200 صورة للقطعة الواحدة.'); return; }
    const validFiles = selectedFiles.filter(file => ['image/jpeg','image/png','image/webp'].includes(file.type) && file.size <= 25 * 1024 * 1024);
    if (validFiles.length !== selectedFiles.length) {
      setNotice('الصور المقبولة JPG أو PNG أو WebP، وبحد أقصى 25MB قبل الضغط.'); return;
    }
    setBusy(true);
    try {
      if (form.discount_price && (Number(form.discount_price) < 0 || Number(form.discount_price) >= Number(form.price))) { setNotice('يجب أن يكون سعر العرض أقل من السعر الأساسي.'); return; }
    const category = activeCategories.find(c => c.name_ar === form.category);
      const payload = {
        name_ar: form.name_ar.trim(),
        name_en: form.name_en.trim() || null,
        description_ar: form.description_ar.trim() || null,
        description_en: form.description_en.trim() || null,
        material_ar: form.material_ar.trim() || null,
        material_en: form.material_en.trim() || null,
        dimensions_ar: form.dimensions_ar.trim() || null,
        dimensions_en: form.dimensions_en.trim() || null,
        care_ar: form.care_ar.trim() || null,
        care_en: form.care_en.trim() || null,
        handmade_note_ar: form.handmade_note_ar.trim() || null,
        handmade_note_en: form.handmade_note_en.trim() || null,
        production_time_ar: form.production_time_ar.trim() || null,
        production_time_en: form.production_time_en.trim() || null,
        color_options: String(form.color_options||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,20),
        is_featured: Boolean(form.is_featured),
        occasions: Array.isArray(form.occasions)?form.occasions:[],
        price: Number(form.price),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        stock_quantity: Number(form.stock_quantity),
        category_id: category?.id || null,
        allow_personalization: Boolean(form.allow_personalization),
        personalization_label: form.allow_personalization ? (form.personalization_label.trim() || null) : null,
        is_available: Boolean(form.is_available),
        status: form.status
      };
      const result = editing
        ? await supabase.from('products').update(payload).eq('id', editing).select('id').single()
        : await supabase.from('products').insert(payload).select('id').single();
      if (result.error) throw new Error('لم يتم حفظ المنتج: ' + result.error.message);

      setEditing(result.data.id);
      if (editingImages.length) {
        const orderResults = await Promise.all(editingImages.map((image,index)=>supabase.from('product_images').update({sort_order:index}).eq('id',image.id)));
        const orderError=orderResults.find(item=>item.error)?.error;
        if(orderError)throw new Error('تم حفظ بيانات القطعة لكن تعذّر حفظ ترتيب الصور: '+orderError.message);
      }
      if(selectedMainIndex>=0&&editingImages.length){
        const {error:clearMainError}=await supabase.from('product_images').update({is_main:false}).eq('product_id',result.data.id);
        if(clearMainError)throw new Error('تعذّر تحديث الصورة الرئيسية: '+clearMainError.message);
      }
      const jobs=validFiles.map((file,index)=>({file,index,id:uploadQueue.find(item=>item.file===file)?.id||[file.name,file.size,file.lastModified,index].join('|')}));
      let nextJob=0;
      const failures=[];
      const updateQueueItem=(id,patch)=>setUploadQueue(queue=>queue.map(item=>item.id===id?{...item,...patch}:item));
      const uploadWorker=async()=>{
        while(true){
          const jobIndex=nextJob++;
          if(jobIndex>=jobs.length)return;
          const {file,index,id}=jobs[jobIndex];
          updateQueueItem(id,{status:'preparing',progress:0,error:''});
          try{
            const prepared=await prepareProductImage(file);
            const path=productImageStoragePath(result.data.id,file,index);
            const {data:existingImage,error:existingError}=await supabase.from('product_images').select('id').eq('storage_path',path).maybeSingle();
            if(existingError)throw existingError;
            const isMain=selectedMainIndex>=0?index===selectedMainIndex:editingImages.length===0&&index===0;
            if(existingImage){
              const {error}=await supabase.from('product_images').update({is_main:isMain,sort_order:editingImages.length+index}).eq('id',existingImage.id);
              if(error)throw error;
              updateQueueItem(id,{status:'done',progress:100,error:''});
              continue;
            }
            updateQueueItem(id,{status:'uploading',progress:0});
            await uploadProductImageResumable({supabase,file:prepared,path,onProgress:(sent,total)=>updateQueueItem(id,{status:'uploading',progress:total?Math.round(sent/total*100):0})});
            const publicUrl=supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
            const {data:insertedImage,error:insertError}=await supabase.from('product_images').insert({
              product_id:result.data.id,url:publicUrl,storage_path:path,is_main:isMain,sort_order:editingImages.length+index
            }).select('id,url,storage_path,is_main,sort_order').single();
            if(insertError)throw new Error('اكتمل رفع الصورة لكن تعذّر ربطها بالمنتج: '+insertError.message);
            setEditingImages(rows=>[...rows,insertedImage]);
            updateQueueItem(id,{status:'done',progress:100,error:''});
          }catch(error){
            failures.push(error);
            updateQueueItem(id,{status:'failed',error:error?.message||'فشل رفع الصورة.'});
          }
        }
      };
      if(jobs.length)await Promise.all(Array.from({length:Math.min(2,jobs.length)},()=>uploadWorker()));
      if(failures.length)throw new Error('تم رفع '+(jobs.length-failures.length)+' من '+jobs.length+' صورة. بقيت '+failures.length+' صور فاشلة؛ اضغطي «إعادة محاولة الصور الفاشلة» لاستكمالها من دون إعادة رفع الصور المكتملة.');
      if(form.image_url.trim()&&!validFiles.length&&editingImages.length===0){
        const {error:imageError}=await supabase.from('product_images').insert({product_id:result.data.id,url:form.image_url.trim(),storage_path:null,is_main:true,sort_order:0});
        if(imageError)throw new Error('حُفظ المنتج لكن تعذّر ربط رابط الصورة: '+imageError.message);
      }

      setNotice(editing ? 'تم تحديث القطعة وصورها بنجاح.' : 'تمت إضافة القطعة بنجاح.');
      if (activeBulkGroup) { const finishedGroup = activeBulkGroup; setBulkGroups(groups => groups.filter(group => group.id !== finishedGroup)); setActiveBulkGroup(null); }
      resetForm();
      await refresh();
      await loadProducts?.();
    } catch (error) {
      setNotice(error?.message || 'حدث خطأ أثناء حفظ القطعة.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm('هل تريد حذف هذا المنتج نهائياً؟')) return;
    setBusy(true);
    const product = adminProducts.find(item => item.id === id);
    const paths = (product?.product_images || []).map(image => image.storage_path).filter(Boolean);
    if (paths.length) {
      const stored = await supabase.storage.from('product-images').remove(paths);
      if (stored.error) { setBusy(false); setNotice('تعذّر حذف صور المنتج: ' + stored.error.message); return; }
    }
    const { error } = await supabase.from('products').delete().eq('id', id);
    setBusy(false);
    setNotice(error ? 'تعذّر حذف المنتج: ' + error.message : 'تم حذف المنتج وصوره.');
    if (!error) { await refresh(); await loadProducts?.(); }
  }

  async function updateOrder(id, status) {
    setBusy(true);
    const { error } = await supabase.rpc('set_store_order_status', { p_order_id: id, p_status: status });
    setBusy(false);
    if (error) setNotice('تعذّر تحديث الطلب: ' + (error.message || 'حدث خطأ غير متوقع.'));
    else { setOrders(old => old.map(o => o.id === id ? { ...o, status } : o)); await refresh(); setNotice(status === 'cancelled' ? 'أُلغي الطلب وأُعيدت كمياته إلى المخزون.' : 'تم تحديث حالة الطلب.'); }
  }

  async function saveOwnerEmail(e) {
    e.preventDefault();
    const nextEmail = String(ownerEmailDraft || '').trim().toLowerCase();
    const currentEmail = String(session?.user?.email || '').trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!session?.user || !isOwner) {
      setNotice('يجب تسجيل الدخول بحساب المالكة أولاً.');
      return;
    }
    if (!emailPattern.test(nextEmail)) {
      setNotice('أدخلي بريداً إلكترونياً صحيحاً، مثل name@example.com.');
      return;
    }
    if (nextEmail === currentEmail) {
      setNotice('هذا هو البريد الحالي بالفعل.');
      return;
    }

    setBusy(true);
    setNotice('');
    try {
      const { error } = await supabase.auth.updateUser({ email: nextEmail });
      if (error) throw error;
      setNotice('تم إرسال طلب تغيير البريد. افتحي رسالة التأكيد المرسلة إلى البريد الجديد، وقد يطلب Supabase تأكيد البريد الحالي أيضاً. يبقى البريد القديم فعالاً حتى اكتمال التأكيد.');
    } catch (error) {
      const message = String(error?.message || '');
      if (/already registered|already been registered|user already exists/i.test(message)) {
        setNotice('هذا البريد مستخدم مسبقاً في حساب آخر. جرّبي بريداً مختلفاً.');
      } else {
        setNotice('تعذّر طلب تغيير البريد: ' + (message || 'تحققي من الاتصال وحاولي مجدداً.'));
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveOwnerPassword(e) {
    e.preventDefault();
    if(ownerPasswordDraft.length<10){setNotice('اختاري كلمة مرور من 10 أحرف أو أكثر.');return;}
    if(ownerPasswordDraft!==ownerPasswordConfirm){setNotice('تأكيد كلمة المرور غير مطابق.');return;}
    if(!ownerPasswordNonce.trim()){setNotice('أدخلي رمز التحقق المرسل إلى بريد المالكة أولاً.');return;}
    const saved=await setOwnerPassword(ownerPasswordDraft,ownerPasswordNonce.trim());
    if(saved){setOwnerPasswordDraft('');setOwnerPasswordConfirm('');setOwnerPasswordNonce('');}
  }

  async function saveSettings(e) {
    e.preventDefault();
    const fee = Number(deliveryFee);
    if (!Number.isFinite(fee) || fee < 0) { setNotice('يرجى إدخال رسوم توصيل صحيحة، أو صفر للتوصيل المجاني.'); return; }
    const values = [
      { key: 'whatsapp_number', value: whatsapp.replace(/[^0-9+]/g, '').trim() },
      { key: 'delivery_fee', value: String(Number(fee.toFixed(2))) },
      { key: 'instagram_url', value: instagramUrl.trim() },
      { key: 'tiktok_url', value: tiktokUrl.trim() },
      { key: 'whatsapp_channel_url', value: whatsappChannelUrl.trim() },
      { key: 'working_hours', value: workingHours.trim() },
      { key: 'delivery_policy', value: deliveryPolicy.trim() },
      { key: 'payment_policy', value: paymentPolicy.trim() },
      { key: 'returns_policy', value: returnsPolicy.trim() }
    ];
    setBusy(true);
    try {
      const heroKeys = ['hero_image_1','hero_image_2','hero_image_3'];
      for (let index = 0; index < heroFiles.length; index++) {
        const file = heroFiles[index];
        if (!file) continue;
        const prepared = await prepareProductImage(file);
        const path = 'homepage/hero-' + (index + 1) + '-' + Date.now() + '.' + (prepared.type === 'image/webp' ? 'webp' : 'jpg');
        const { error: uploadError } = await supabase.storage.from('product-images').upload(path, prepared, { upsert: true, contentType: prepared.type, cacheControl: '31536000' });
        if (uploadError) throw new Error('تعذّر رفع صورة الواجهة رقم ' + (index + 1) + ': ' + uploadError.message);
        const publicUrl = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
        heroImages[index] = publicUrl;
      }
      heroKeys.forEach((key,index)=>values.push({ key, value: heroImages[index] || '' }));
      const { error } = await supabase.from('store_settings').upsert(values, { onConflict: 'key' });
      if (error) throw error;
      setHeroImages([...heroImages]);
      setHeroFiles([null,null,null]);
      setNotice('تم حفظ إعدادات المتجر وصور الواجهة الرئيسية.');
    } catch (error) {
      setNotice('تعذّر حفظ الإعدادات: ' + (error?.message || 'حدث خطأ غير متوقع.'));
    } finally {
      setBusy(false);
    }
  }

  if (!session || !isOwner) return (
    <main className="admin-login-page" dir={en ? "ltr" : "rtl"} lang={lang}>
      <div className="admin-login-card">
        <a className="admin-login-back" href={storePath}>← العودة إلى المتجر</a>
        <img className="h-admin-login-logo" src={brandLogoUrl} alt="قطرة فن | DROP OF ART by Hadeel" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src=fallbackBrandLogoUrl;}} />
        <span className="admin-kicker">HADEEL · PRIVATE STUDIO</span>
        <h1>{session && !isOwner ? (accessRequestStatus==='rejected'?'لم تتم الموافقة على طلبك':'طلب صلاحية الإدارة') : 'دخول لوحة الإدارة'}</h1>
        <p className="admin-login-intro">{session && !isOwner ? (accessRequestStatus==='rejected'?'تم رفض طلب هذا البريد. تواصلي مع مالك المتجر إذا كنتِ بحاجة إلى صلاحية.':accessRequestStatus==='unavailable'?'تعذّر تسجيل طلب الموافقة حالياً. حاولي لاحقاً أو تواصلي مع المالك.':'تم تأكيد بريدك بنجاح. طلب صلاحية الإدارة بانتظار موافقة المالك. لن تتمكني من فتح لوحة التحكم قبل الموافقة.') : 'أي شخص يستطيع التسجيل ببريده هنا. سنرسل رابط تحقق، وبعد تأكيد البريد سيصل طلبه إليك للموافقة. لن يدخل لوحة الإدارة قبل موافقتك.'}</p>
        {!session && <form className="admin-email-login" onSubmit={e=>{e.preventDefault();usePasswordLogin?signInWithPassword(loginPassword):signInWithEmail();}}>
          <label htmlFor="owner-email-login">البريد الإلكتروني</label>
          <input id="owner-email-login" name="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="البريد الإلكتروني" required />
          {!otpSent && !usePasswordLogin && <button className="admin-google-login" type="submit" disabled={busy}><span>{busy?'جارٍ إرسال رمز التحقق…':'التسجيل وطلب الموافقة'}</span></button>}
          {!otpSent && usePasswordLogin && <><label htmlFor="owner-password-login">كلمة المرور</label><input id="owner-password-login" name="password" type="password" autoComplete="current-password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="كلمة المرور" required/><button className="admin-google-login" type="submit" disabled={busy||!loginPassword}><span>{busy?'جارٍ تسجيل الدخول…':'الدخول بكلمة المرور'}</span></button></>}
          {!otpSent && <button type="button" className="admin-text-button" onClick={()=>{setUsePasswordLogin(v=>!v);setLoginPassword('');setNotice('');}}>{usePasswordLogin?'العودة لتسجيل الدخول برمز البريد':'لدي كلمة مرور — الدخول بها'}</button>}
          {otpSent && <><label htmlFor="owner-otp">رمز التحقق من البريد</label><input id="owner-otp" name="token" inputMode="numeric" autoComplete="one-time-code" value={ownerOtp} onChange={e=>setOwnerOtp(e.target.value)} placeholder="أدخلي الرمز" required/><button className="admin-google-login" type="button" disabled={busy||!ownerOtp.trim()} onClick={()=>verifyOwnerOtp(ownerOtp)}><span>{busy?'جارٍ التحقق…':'تأكيد الرمز والدخول'}</span></button><button type="button" className="admin-text-button" onClick={()=>{setOwnerOtp('');resetLogin();}}>إعادة إرسال الرمز</button></>}
        </form>}
        {session && !isOwner && <div className="admin-auth-guidance" role="status" aria-live="polite"><span className="admin-auth-guidance-mark" aria-hidden="true">✓</span><p className="admin-notice">{accessRequestStatus==='rejected'?'حالة الطلب: مرفوض.':accessRequestStatus==='revoked'?'تم سحب صلاحية هذا البريد. لا يمكنه دخول لوحة التحكم.':accessRequestStatus==='unavailable'?'حالة الطلب غير متاحة حالياً.':'حالة الطلب: بانتظار موافقة المالك.'}</p><button type="button" className="admin-text-button" onClick={refreshAccess} disabled={busy}>{tx('تحديث حالة الموافقة','Refresh approval status')}</button><button type="button" className="admin-text-button" onClick={signOut}>{tx('تسجيل الخروج','Sign out')}</button></div>}
        {notice && <div className="admin-auth-guidance" role="status" aria-live="polite"><span className="admin-auth-guidance-mark" aria-hidden="true">!</span><p className="admin-notice">{readableAdminNotice(notice)}</p></div>}
        <small className="admin-login-foot"><LockKeyhole size={13}/> يتطلب تأكيد البريد وموافقة المالك · لا تمنح كتابة الإيميل وحدها أي صلاحية</small>
      </div>
    </main>
  );

  const nav = [
    { id: 'overview', label: tx('الرئيسية','Overview'), icon: LayoutDashboard },
    { id: 'agent', label: tx('وكيل الذكاء الاصطناعي','AI Store Agent'), icon: Sparkles },
    { id: 'products', label: tx('المنتجات','Products'), icon: Package },
    { id: 'studio', label: tx('استوديو هديل','Hadeel studio'), icon: Palette },
    { id: 'orders', label: tx('الطلبات','Orders'), icon: ShoppingCart },
    { id: 'finance', label: tx('المبيعات والحسابات','Sales & Finance'), icon: CircleDollarSign },
    { id: 'messages', label: tx('رسائل الزبائن','Customer Messages'), icon: Mail },
    { id: 'custom', label: tx('الطلبات المخصصة','Custom Requests'), icon: ClipboardList },
    { id: 'reviews', label: tx('تقييمات الزبائن','Customer reviews'), icon: Star },
    { id: 'gallery', label: tx('معرض العملاء','Customer gallery'), icon: ImagePlus },
    { id: 'craft', label: tx('فيديوهات لماذا هديل','Why Hadeel videos'), icon: Video },
    { id: 'categories', label: tx('التصنيفات','Categories'), icon: Tag },
    { id: 'settings', label: tx('الإعدادات','Settings'), icon: Settings },
    ...(isPrimaryOwner ? [{ id: 'access', label: tx('طلبات دخول الإدارة','Admin access'), icon: LockKeyhole }] : [])
  ];
  const newOrders = orders.filter(o => o.status === 'new').length;
  const unreadMessages = messages.filter(m => m.status === 'unread').length;
  const newCustomRequests = customRequests.filter(r => r.status === 'new').length;
  const pendingReviews = reviews.filter(r => r.status === 'pending').length;
  const pendingGallery = gallery.filter(item => item.status === 'pending').length;
  const pendingAccessCount = accessRequests.filter(item => item.status === 'pending').length;
  const pendingOrders = orders.filter(o => ['new','confirmed','preparing'].includes(o.status)).length;
  const unavailableProducts = adminProducts.filter(p => p.is_available === false).length;
  const publishedProducts = adminProducts.filter(p => p.status === 'published' && p.is_available).length;
  const revenue = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + Number(o.total || 0), 0);
  const now = new Date();
  const todayOrders = orders.filter(order => {
    const date = new Date(order.created_at);
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
  }).length;
  const monthCompleted = orders.filter(order => {
    const date = new Date(order.created_at);
    return order.status === 'completed' && date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  });
  const monthRevenue = monthCompleted.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const averageOrderValue = monthCompleted.length ? monthRevenue / monthCompleted.length : 0;
  const financeStart = new Date(financeMonth + '-01T00:00:00');
  const financeEnd = new Date(financeStart.getFullYear(), financeStart.getMonth()+1, 1);
  const inFinanceMonth = row => { const d=new Date(row.created_at); return d>=financeStart && d<financeEnd; };
  const monthSales = directSales.filter(inFinanceMonth);
  const monthExpenses = expenses.filter(inFinanceMonth);
  const manualIncome = monthSales.reduce((sum,row)=>sum+Number(row.total||0),0);
  const webIncome = monthCompleted.filter(inFinanceMonth).reduce((sum,row)=>sum+Number(row.total||0),0);
  const goodsCost = monthSales.reduce((sum,row)=>sum+Number(row.unit_cost||0)*Number(row.quantity||0),0);
  const expenseAmount = monthExpenses.reduce((sum,row)=>sum+Number(row.amount||0),0);
  const netResult = manualIncome + webIncome - goodsCost - expenseAmount;

  const weeklyActivity = Array.from({length:7},(_,index)=>{
    const date=new Date(now);
    date.setHours(0,0,0,0);
    date.setDate(date.getDate()-(6-index));
    const next=new Date(date);next.setDate(next.getDate()+1);
    const count=orders.filter(order=>{const created=new Date(order.created_at);return created>=date&&created<next;}).length;
    return {key:date.toISOString().slice(0,10),label:date.toLocaleDateString(en?'en-US':'ar-LB',{weekday:'short'}),count};
  });
  const weeklyMax=Math.max(1,...weeklyActivity.map(day=>day.count));
  weeklyActivity.forEach(day=>{day.max=weeklyMax;});
  
  const pipeline = [
    { key: 'new', label: 'جديد', count: orders.filter(o=>o.status==='new').length, tone: 'new' },
    { key: 'confirmed', label: 'مؤكد', count: orders.filter(o=>o.status==='confirmed').length, tone: 'confirmed' },
    { key: 'preparing', label: 'قيد التجهيز', count: orders.filter(o=>o.status==='preparing').length, tone: 'preparing' },
    { key: 'shipped', label: 'تم الشحن', count: orders.filter(o=>o.status==='shipped').length, tone: 'shipped' },
    { key: 'completed', label: 'مكتمل', count: orders.filter(o=>o.status==='completed').length, tone: 'completed' }
  ];

  return (
    <div className="admin-app" dir={en ? "ltr" : "rtl"} lang={lang}>
      {mobileNav && <button type="button" className="admin-sidebar-backdrop" aria-label={tx('إغلاق القائمة','Close navigation')} onClick={() => setMobileNav(false)} />}
      <aside className={'admin-sidebar ' + (mobileNav ? 'is-open' : '') + (sidebarDragging ? ' is-dragging' : '')} style={{ '--admin-drawer-drag': `${sidebarDragX}px` }} onPointerDown={handleSidebarPointerDown} onPointerMove={handleSidebarPointerMove} onPointerUp={finishSidebarPointer} onPointerCancel={finishSidebarPointer}>
        <div className="admin-side-brand h-admin-side-wordmark"><img className="h-admin-side-logo" src={`${import.meta.env.BASE_URL}hadeel-icon.svg`} alt="" aria-hidden="true" /><div><b>قطرة فن</b><small>DROP OF ART · by Hadeel</small></div></div>
        <div className="admin-side-label">{tx("مساحة الإدارة","ADMIN WORKSPACE")}</div>
        <nav className="admin-side-nav">
          {nav.map(item => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => { setSection(item.id); setMobileNav(false); }}><item.icon size={18}/><span>{item.label}</span>{item.id === 'orders' && newOrders > 0 && <i>{newOrders}</i>}{item.id === 'messages' && unreadMessages > 0 && <i>{unreadMessages}</i>}{item.id === 'custom' && newCustomRequests > 0 && <i>{newCustomRequests}</i>}{item.id === 'reviews' && pendingReviews > 0 && <i>{pendingReviews}</i>}{item.id === 'gallery' && pendingGallery > 0 && <i>{pendingGallery}</i>}{item.id === 'access' && pendingAccessCount > 0 && <i>{pendingAccessCount}</i>}</button>)}
        </nav>
        <div className="admin-side-bottom">
          <div className="admin-owner"><span>هـ</span><div><b>{tx("المالكة","Owner")}</b><small>{session.user?.email}</small></div></div>
          <button className="admin-logout" onClick={signOut}><LogOut size={17}/> {tx("تسجيل الخروج","Sign out")}</button>
          <a href={storePath} className="admin-view-store">{tx("← عرض المتجر","View storefront →")}</a>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-toolbar">
          <button className="admin-mobile-toggle" onClick={() => setMobileNav(v => !v)}><Menu/></button>
          <div><span>HADEEL / ADMIN</span><b>{nav.find(n => n.id === section)?.label}</b></div>
          <div className="admin-toolbar-actions"><button type="button" className="admin-language-toggle" onClick={()=>setLang?.(en ? "ar" : "en")}>{en ? "العربية" : "English"}</button><button className="admin-refresh" onClick={refresh} disabled={busy}><RefreshCw size={16}/> {tx("تحديث البيانات","Refresh data")}</button></div>
        </header>

        {notice && <div className="admin-banner" role="status">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}

        {section === 'overview' && <section className="admin-content">
          <div className="admin-welcome"><div><span className="admin-kicker">{tx("مساحة الإبداع","CREATIVE WORKSPACE")}</span><h1>{tx("مرحباً بعودتك، هديل","Welcome back, Hadeel")} <span>✦</span></h1><p>{tx("إليكِ ملخص حالة المتجر والمهام التي تحتاج إلى متابعة.","Here is your store overview and the tasks that need attention.")}</p></div><button className="admin-primary" onClick={() => { resetForm(); setSection('products'); }}><Plus size={17}/> إضافة منتج</button></div>
          <div className="admin-metrics">
            <article className="metric-products"><span className="metric-icon sage"><Package/></span><small>المنتجات المنشورة</small><b>{publishedProducts}</b><em>{adminProducts.length} قطعة محفوظة بالمجموع</em></article>
            <article className="metric-orders"><span className="metric-icon gold"><ShoppingCart/></span><small>كل الطلبات</small><b>{orders.length}</b><em>{newOrders} طلب جديد</em></article>
            <article className="metric-pending"><span className="metric-icon rose"><Clock3/></span><small>تحتاج متابعة</small><b>{pendingOrders}</b><em>جديد أو مؤكد أو قيد التجهيز</em></article>
            <article className="metric-sales"><span className="metric-icon dark"><CircleDollarSign/></span><small>مبيعات مكتملة</small><b>{money(revenue)}</b><em>من الطلبات المكتملة فقط</em></article>
          </div>
          <div className="admin-insights">
            <article><span><CalendarDays size={17}/></span><div><small>طلبات اليوم</small><b>{todayOrders}</b><em>وفق تاريخ تسجيل الطلب</em></div></article>
            <article><span><ChartNoAxesCombined size={17}/></span><div><small>{tx("مبيعات الشهر","Sales this month")}</small><b>{money(monthRevenue)}</b><em>{monthCompleted.length} طلباً مكتملًا هذا الشهر</em></div></article>
            <article><span><CircleDollarSign size={17}/></span><div><small>متوسط الطلب المكتمل</small><b>{money(averageOrderValue)}</b><em>هذا الشهر، من الطلبات المكتملة فقط</em></div></article>
          </div>
          <div className="admin-action-center">
            <div className="admin-panel-head"><div><span className="admin-kicker">متابعة المتجر</span><h2>المهام التي تنتظر متابعتك</h2><p>الأرقام مأخوذة مباشرة من سجلات المتجر، وليست بيانات تجريبية.</p></div><span className="admin-action-total">{newOrders + unreadMessages + newCustomRequests + pendingReviews + pendingGallery}</span></div>
            <div className="admin-action-grid">
              <button onClick={()=>setSection('orders')}><span className="admin-action-icon"><ShoppingCart size={18}/></span><span><b>طلبات جديدة</b><small>طلبات تنتظر التأكيد</small></span><strong>{newOrders}</strong><i>←</i></button>
              <button onClick={()=>setSection('messages')}><span className="admin-action-icon"><Mail size={18}/></span><span><b>رسائل غير مقروءة</b><small>رسائل العملاء الواردة</small></span><strong>{unreadMessages}</strong><i>←</i></button>
              <button onClick={()=>setSection('custom')}><span className="admin-action-icon"><ClipboardList size={18}/></span><span><b>طلبات مخصصة جديدة</b><small>أفكار وتفاصيل حسب الطلب</small></span><strong>{newCustomRequests}</strong><i>←</i></button>
              <button onClick={()=>setSection('reviews')}><span className="admin-action-icon"><Star size={18}/></span><span><b>تقييمات بانتظار الموافقة</b><small>لا تظهر قبل مراجعتها</small></span><strong>{pendingReviews}</strong><i>←</i></button>
              <button onClick={()=>setSection('gallery')}><span className="admin-action-icon"><ImagePlus size={18}/></span><span><b>صور بانتظار الموافقة</b><small>صور الزبائن الخاصة</small></span><strong>{pendingGallery}</strong><i>←</i></button>
            </div>
          </div>
          <div className="admin-panel admin-weekly-activity">
            <div className="admin-panel-head"><div><span className="admin-kicker">نظرة سريعة</span><h2>حركة الطلبات خلال آخر 7 أيام</h2><p>عدد الطلبات المسجّلة يومياً، حسب تاريخ إنشائها.</p></div><button className="admin-text-button" onClick={()=>setSection('orders')}>كل الطلبات ←</button></div>
            <div className="admin-week-bars">{weeklyActivity.map(day=><div className="admin-week-day" key={day.key}><b>{day.count}</b><span className="admin-week-track"><i style={{height:day.max ? Math.max(7,day.count/day.max*100)+'%' : '7%'}}/></span><small>{day.label}</small></div>)}</div>
            {orders.length===0&&<p className="admin-week-empty">سيظهر النشاط هنا عند تسجيل أول طلب حقيقي.</p>}
          </div>
          <div className="admin-panel admin-pipeline">
            <div className="admin-panel-head"><div><h2>مسار الطلبات</h2><p>عدد الطلبات الفعلي في كل مرحلة.</p></div><button className="admin-text-button" onClick={()=>setSection('orders')}>إدارة الطلبات ←</button></div>
            <div className="pipeline-grid">{pipeline.map(item=><button className={`pipeline-step ${item.tone}`} key={item.key} onClick={()=>{setOrderFilter(item.key);setSection('orders');setMobileNav(false);}}><span>{item.label}</span><b>{item.count}</b><i style={{'--pipeline-value':orders.length?(`${item.count/orders.length*100}%`):'0%'}}/></button>)}</div>
          </div>
          <div className="admin-panel admin-stock-panel">
            <div className="admin-panel-head"><div><h2><AlertTriangle size={18}/> تنبيهات المخزون</h2><p>المنتجات المنشورة التي وصل مخزونها إلى 3 قطع أو أقل.</p></div><button className="admin-text-button" onClick={()=>{setFilter('low');setSection('products');}}>مراجعة المخزون ←</button></div>
            {lowStockProducts.length === 0 ? <div className="admin-stock-clear"><CheckCircle2 size={18}/> لا توجد تنبيهات مخزون حالياً.</div> : lowStockProducts.slice(0,5).map(product=><div className="admin-stock-row" key={product.id}><span>{product.name_ar}</span><b className={Number(product.stock_quantity)===0?'stock-zero':'stock-low'}>{Number(product.stock_quantity)===0?'نفد المخزون':`متبقي ${product.stock_quantity}`}</b><button className="admin-text-button" onClick={()=>editProduct(product)}>تعديل</button></div>)}
          </div>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>أحدث الطلبات</h2><p>تابعي الطلبات الواردة من العملاء.</p></div><button className="admin-text-button" onClick={() => setSection('orders')}>عرض الكل ←</button></div>
            {orders.length === 0 ? <div className="admin-empty"><ShoppingCart/><b>لا توجد طلبات بعد</b><span>ستظهر الطلبات هنا عند وصولها.</span></div> : orders.slice(0, 5).map(o => <div className="admin-order-line" key={o.id}><div><b>{o.customer_name || 'عميل'}</b><small>{o.order_number || o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleDateString(en ? 'en-US' : 'ar-LB')}</small></div><strong>{money(o.total)}</strong><span className={'order-status status-' + o.status}>{statusLabels[o.status] || o.status}</span></div>)}
          </div>
          <div className="admin-shortcuts"><button onClick={() => setSection('products')}><Package/> إدارة المنتجات <span>←</span></button><button onClick={() => setSection('settings')}><MessageCircle/> إعدادات التواصل <span>←</span></button></div>
           <button type="button" className="admin-agent-teaser" onClick={()=>{setSection('agent');runStoreAgent('فحص شامل للمتجر');}}><Sparkles size={18}/><span><b>مساعد قطرة فن الذكي</b><small>فحص المنتجات والطلبات وسياسات الشراء والموثوقية</small></span><strong>افتحي المساعد ←</strong></button>
        </section>}

        {section === 'agent' && <section className="admin-content admin-agent-page">
          <div className="admin-page-title">
            <div><span className="admin-kicker">DROP OF ART · CLOUD AI</span><h1><Sparkles size={28}/> وكيل قطرة فن الذكي</h1><p>مساعد سحابي داخل لوحة الإدارة، يعمل دون تنزيل نموذج على هاتفك.</p></div>
            <span className="admin-count"><Cloud size={14}/> Cloud Agent</span>
          </div>
          <div className="admin-agent-intro admin-panel">
            <div className="admin-agent-orb"><Bot size={30}/></div>
            <div><h2>مساعد خاص للاستوديو</h2><p>محادثة ذكاء اصطناعي عبر السحابة لمساعدتك في التخطيط وتحليل المتجر وكتابة المحتوى.</p><small>لا يملك صلاحية تعديل المنتجات أو الطلبات. لا نرسل أسماء العملاء أو أرقامهم أو عناوينهم إلى مزوّد الذكاء الاصطناعي.</small></div>
          </div>
          <section className="admin-panel admin-agent-local-audit">
            <div className="admin-panel-head"><div><span className="admin-kicker">STORE HEALTH CHECK</span><h2><Sparkles size={18}/> فحص المتجر السريع</h2><p>فحص محلي فوري لقواعد المتجر والبيانات المحمّلة، من دون تنزيل نموذج.</p></div></div>
            <div className="admin-agent-shortcuts">
              <button type="button" onClick={()=>runStoreAgent(en?'full store audit':'فحص شامل للمتجر')}><LayoutDashboard size={17}/> {tx('فحص شامل','Full audit')}</button>
              <button type="button" onClick={()=>runStoreAgent(en?'product catalog':'فحص المنتجات')}><Package size={17}/> {tx('المنتجات','Products')}</button>
              <button type="button" onClick={()=>runStoreAgent(en?'orders and messages':'فحص الطلبات')}><ShoppingCart size={17}/> {tx('الطلبات','Orders')}</button>
              <button type="button" onClick={()=>runStoreAgent(en?'delivery and payment':'فحص الشراء')}><Settings size={17}/> {tx('الدفع والتوصيل','Checkout')}</button>
              <button type="button" onClick={()=>runStoreAgent(en?'reviews and customer trust':'فحص التقييمات')}><Star size={17}/> {tx('ثقة العملاء','Customer trust')}</button>
            </div>
            <form className="admin-agent-question" onSubmit={event=>{event.preventDefault();runStoreAgent(agentQuestion);}}>
              <label htmlFor="doa-agent-audit-question">{tx('فحص سريع حسب الموضوع','Quick store audit')}</label>
              <div><input id="doa-agent-audit-question" value={agentQuestion} onChange={event=>setAgentQuestion(event.target.value)} placeholder={tx('مثلاً: ما الذي يحتاج إلى تحسين في المنتجات؟','For example: what needs improvement in the catalog?')} /><button type="submit" className="admin-primary"><Search size={16}/> {tx('حلّل','Analyze')}</button></div>
              <small>{tx('هذا الفحص يعتمد على قواعد واضحة وأرقام المتجر المحمّلة.','This transparent check uses loaded store data.')}</small>
            </form>
            {agentReport && <div className="admin-agent-report" aria-live="polite">
              <div className="admin-panel-head"><div><span className="admin-kicker">REPORT · {agentReport.createdAt}</span><h2>{agentReport.title}</h2><p>{agentReport.question}</p></div><button type="button" className="admin-text-button" onClick={()=>setAgentReport(null)}>{tx('إخفاء التقرير','Hide report')}</button></div>
              <div className="admin-agent-findings">
                {agentReport.findings.map((finding,index)=><article className={'admin-agent-finding '+finding.tone} key={finding.title+'-'+index}>
                  <span className="agent-finding-icon">{finding.tone==='warning'?<AlertTriangle size={17}/>:finding.tone==='good'?<CheckCircle2 size={17}/>:<Sparkles size={17}/>}</span>
                  <div><b>{finding.title}</b><p>{finding.detail}</p></div>
                  <button type="button" onClick={()=>{setSection(finding.section);setAgentReport(null);}}>{finding.action} ←</button>
                </article>)}
              </div>
              <div className="admin-agent-footer"><span>{agentReport.coverage} · التقرير إرشادي ولا يغيّر أي بيانات.</span><button type="button" className="admin-text-button" onClick={refresh}><RefreshCw size={15}/> {tx('تحديث البيانات','Refresh data')}</button></div>
            </div>}
          </section>
          <CloudAgent supabase={supabase} lang={lang} context={{
            publishedProducts:adminProducts.filter(p=>p.status==='published'&&p.is_available).length,
            totalProducts:adminProducts.length,
            productsMissingImages:adminProducts.filter(p=>p.status==='published'&&!(p.image_url||p.product_images?.length)).length,
            productsMissingDescriptions:adminProducts.filter(p=>p.status==='published'&&!String(p.description_ar||p.description_en||'').trim()).length,
            openOrders:orders.filter(o=>['new','confirmed','preparing'].includes(o.status)).length,
            loadedOrders:orders.length,
            unreadMessages:messages.filter(m=>m.status==='unread').length,
            newCustomRequests:customRequests.filter(r=>r.status==='new').length,
            approvedReviews:reviews.filter(r=>r.status==='approved').length,
            approvedCustomerPhotos:gallery.filter(g=>g.status==='approved').length,
            deliveryPolicyConfigured:Boolean(deliveryPolicy.trim()),
            paymentPolicyConfigured:Boolean(paymentPolicy.trim()),
            returnsPolicyConfigured:Boolean(returnsPolicy.trim()),
            deliveryFee:Number(deliveryFee)||0,
            currency:'USD'
          }}/>
          <div className="admin-agent-privacy-note"><LockKeyhole size={16}/><span>المحادثة السحابية تحتاج إلى إعداد مفتاح Gemini داخل أسرار Supabase. لا تضعي المفتاح في ملفات الموقع أو GitHub. الوكيل للمالكة فقط، ويعمل بصلاحيات قراءة واستشارة.</span></div>
        </section>}
        {section === 'products' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx("كتالوج قطرة فن","DROP OF ART CATALOG")}</span><h1>{tx("إدارة المنتجات","Product management")}</h1><p>{tx("أضيفي المنتجات الفنية وعدّلي تفاصيلها وحالة توفرها.","Add handmade pieces, edit their details and manage availability.")}</p></div></div>
          <section className="admin-panel admin-bulk-assistant">
            <div className="admin-panel-head"><div><span className="admin-kicker">SMART PHOTO ORGANIZER</span><h2>إضافة منتجات من مجموعة صور</h2><p>اختاري حتى 100 صورة دفعة واحدة. سيقترح المنظّم مجموعات بناءً على تشابه الصور وأسماء الملفات، ثم تراجعين كل مجموعة قبل إنشاء المنتج.</p></div></div>
            <label className="admin-upload-button admin-bulk-pick"><FolderOpen size={18}/> اختيار حتى 100 صورة<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={analyzeBulkImages}/></label>
            <p className="admin-image-help">يتم التحليل داخل المتصفح دون إرسال الصور إلى خدمة ذكاء اصطناعي خارجية. قد تحتاج المجموعات إلى تعديل يدوي، خصوصاً إذا كانت أسماء الصور عامة مثل IMG_1234.</p>
            {bulkAnalyzing && <div className="admin-bulk-progress">جارٍ تحليل الصور وتجميع المتشابه منها…</div>}
            {bulkGroups.length > 0 && <div className="admin-bulk-groups">
              <div className="admin-bulk-summary"><b>{bulkGroups.length} مجموعات مقترحة</b><span>{bulkGroups.reduce((sum,group)=>sum+group.files.length,0)} صورة</span></div>
              {bulkGroups.map((group,index)=><article className={'admin-bulk-group'+(activeBulkGroup===group.id?' is-active':'')} key={group.id}>
                <div className="admin-bulk-group-top"><b>المجموعة {index+1}: {group.label}</b><span>{group.files.length} صور</span></div>
                <p>اقتراح التصنيف: {group.suggestedCategory} · الصور المقترحة للمنتج: {group.files.length}</p>
                <div className="admin-bulk-thumbs">{(bulkPreviewMap[group.id]||[]).map((url,thumbIndex)=><img key={url} src={url} alt={'معاينة الصورة '+(thumbIndex+1)}/>)}</div>
                <div className="admin-bulk-file-list">{group.files.slice(0,5).map(file=><small key={file.name+file.lastModified}>{file.name}</small>)}{group.files.length>5&&<small>و {group.files.length-5} صور أخرى</small>}</div>
                <button type="button" className="admin-primary" onClick={()=>useBulkGroup(group)}>استخدام هذه المجموعة لإضافة منتج</button>
              </article>)}
            </div>}
          </section>
          <form className="admin-panel admin-product-editor" onSubmit={saveProduct}>
            <div className="admin-panel-head"><div><h2>{editing ? tx('تعديل بيانات المنتج','Edit product') : tx('إضافة قطعة جديدة','Add a new piece')}</h2><p>{tx('الحقول الأساسية مطلوبة، ويمكن ترك الصور فارغة.','Required fields are marked. Product photos are optional.')}</p></div><div className="admin-inline-actions"><button type="button" className="admin-text-button" onClick={openAIDescriptionHelper}>{tx('✨ مساعدة الذكاء الاصطناعي للوصف','✨ AI writing helper')}</button>{editing && <button type="button" className="admin-text-button" onClick={resetForm}>إلغاء التعديل</button>}</div></div>
            <p className="admin-ai-helper-note">يفتح ChatGPT في تبويب جديد باستخدام المعلومات التي أدخلتِها. راجعي النص قبل نشره، ثم انسخيه إلى حقول الاسم والوصف. لا تُرسل صور المنتجات تلقائياً.</p>
            <div className="admin-form-grid admin-modern-form-grid">
            <datalist id="doa-product-name-suggestions">{productNameSuggestions.map(value=><option key={value} value={value}/>)}</datalist>
            <datalist id="doa-product-name-en-suggestions">{productNameEnSuggestions.map(value=><option key={value} value={value}/>)}</datalist>
            <datalist id="doa-material-ar-suggestions">{materialSuggestionsAr.map(value=><option key={value} value={value}/>)}</datalist>
            <datalist id="doa-material-en-suggestions">{materialSuggestionsEn.map(value=><option key={value} value={value}/>)}</datalist>
            <datalist id="doa-dimension-suggestions">{dimensionSuggestions.map(value=><option key={value} value={value}/>)}</datalist>
            <datalist id="doa-production-suggestions">{productionSuggestions.map(value=><option key={value} value={value}/>)}</datalist>
            <datalist id="doa-color-suggestions">{colorSuggestions.map(value=><option key={value} value={value}/>)}</datalist>
            <p className="admin-ai-helper-note">ابدئي بالكتابة في الحقول التي عليها اقتراحات، وستظهر خيارات من بيانات منتجاتك السابقة. يمكنك اختيار اقتراح أو متابعة الكتابة بحرية.</p>
              <label>اسم القطعة بالعربية<input required list="doa-product-name-suggestions" autoComplete="off" value={form.name_ar} onChange={e => setForm({ ...form, name_ar: e.target.value })} placeholder="اكتبي بداية الاسم لتظهر الاقتراحات"/></label>
              <label>اسم القطعة بالإنجليزية<input dir="ltr" list="doa-product-name-en-suggestions" autoComplete="off" value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })} placeholder="Start typing to see suggestions"/></label>
              <label>السعر بالدولار<input type="number" min="0" step="0.01" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00"/></label>
              <label>سعر العرض (اختياري)<input type="number" min="0" step="0.01" value={form.discount_price} onChange={e => setForm({ ...form, discount_price: e.target.value })} placeholder="—"/></label>
              <label>الكمية المتوفرة<input type="number" min="0" step="1" required value={form.stock_quantity} onChange={e => setForm({ ...form, stock_quantity: e.target.value })}/></label>
              <label>التصنيف<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{(activeCategories.length ? activeCategories.map(c => c.name_ar) : categoriesFallback).map(c => <option key={c}>{c}</option>)}</select></label>
              <div className="admin-full admin-occasion-picker"><b>المناسبات المناسبة لهذه القطعة</b><small>اختاري المناسبات التي يمكن أن تظهر فيها القطعة ضمن اقتراحات الهدايا.</small><div>{occasionOptions.map(option=><label key={option.id}><input type="checkbox" checked={(form.occasions||[]).includes(option.id)} onChange={e=>setForm(f=>({...f,occasions:e.target.checked?[...(f.occasions||[]),option.id]:(f.occasions||[]).filter(x=>x!==option.id)}))}/>{en?option.en:option.ar}</label>)}</div></div>
               <label className="admin-full">وصف القطعة بالعربية<textarea rows="3" value={form.description_ar} onChange={e => setForm({ ...form, description_ar: e.target.value })} placeholder="اكتبي وصفاً للخامات والتفاصيل وإرشادات العناية…"/></label>
              <label className="admin-full" dir="ltr">Product description<textarea rows="3" value={form.description_en} onChange={e => setForm({ ...form, description_en: e.target.value })} placeholder="Describe the materials, details and care…"/></label>
              <label>الخامة بالعربية<input list="doa-material-ar-suggestions" autoComplete="off" value={form.material_ar} onChange={e=>setForm({...form,material_ar:e.target.value})} placeholder="ابدئي بكتابة الخامة لاختيار اقتراح"/></label>
              <label dir="ltr">Material (English)<input dir="ltr" list="doa-material-en-suggestions" autoComplete="off" value={form.material_en} onChange={e=>setForm({...form,material_en:e.target.value})} placeholder="Start typing to see suggestions"/></label>
              <label>الحجم / الأبعاد بالعربية<input list="doa-dimension-suggestions" autoComplete="off" value={form.dimensions_ar} onChange={e=>setForm({...form,dimensions_ar:e.target.value})} placeholder="مثال: ارتفاع 18 سم"/></label>
              <label dir="ltr">Size / dimensions<input value={form.dimensions_en} onChange={e=>setForm({...form,dimensions_en:e.target.value})} placeholder="e.g. 18 cm height"/></label>
              <label className="admin-full">إرشادات العناية بالعربية<textarea rows="2" value={form.care_ar} onChange={e=>setForm({...form,care_ar:e.target.value})} placeholder="طريقة تنظيف القطعة والمحافظة عليها…"/></label>
              <label className="admin-full" dir="ltr">Care instructions<textarea rows="2" value={form.care_en} onChange={e=>setForm({...form,care_en:e.target.value})} placeholder="How to care for this piece…"/></label>
              <label>مدة التجهيز بالعربية<input list="doa-production-suggestions" autoComplete="off" value={form.production_time_ar} onChange={e=>setForm({...form,production_time_ar:e.target.value})} placeholder="مثال: 3 إلى 5 أيام عمل"/></label>
               <label dir="ltr">Preparation time (English)<input value={form.production_time_en} onChange={e=>setForm({...form,production_time_en:e.target.value})} placeholder="e.g. 3–5 working days"/></label>
               <label className="admin-full">الألوان المتاحة (افصلي بينها بفاصلة)<input list="doa-color-suggestions" autoComplete="off" value={form.color_options} onChange={e=>setForm({...form,color_options:e.target.value})} placeholder="عاجي، زيتي، بيج، ذهبي"/></label>
               <label className="admin-full">ملاحظة الصناعة اليدوية بالعربية<textarea rows="2" value={form.handmade_note_ar} onChange={e=>setForm({...form,handmade_note_ar:e.target.value})} placeholder="تفاصيل تميّز هذه القطعة المصنوعة يدوياً…"/></label>
              <label className="admin-full" dir="ltr">Handmade note<textarea rows="2" value={form.handmade_note_en} onChange={e=>setForm({...form,handmade_note_en:e.target.value})} placeholder="A note about the handmade process…"/></label>
              <label className="admin-full" dir="ltr">Image URL (optional)<input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://…"/></label>
            </div>
            <div className="admin-upload-panel">
              <div className="admin-image-manager-heading"><div><b><ImagePlus size={17}/> تجهيز صور القطعة</b><small>اختاري الصور من الهاتف أو الكاميرا. نضغطها تلقائياً إلى WebP ونخفّض أبعادها قبل الحفظ.</small></div><span className="admin-image-total">{editingImages.length + selectedFiles.length} صورة</span></div>
              <div className="admin-image-source-actions">
                <label className="admin-upload-button"><FolderOpen size={18}/> معرض الهاتف<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addProductFiles}/></label>
                <label className="admin-upload-button admin-camera-button"><ImagePlus size={18}/> الكاميرا<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={addProductFiles}/></label>
              </div>
              <p className="admin-image-help">حتى 200 صورة للقطعة الواحدة · 25MB للصورة قبل الضغط · ضغط تلقائي إلى 10MB كحد أقصى · رفع قابل للاستكمال على أجزاء 6MB · صورتان بالتوازي لتخفيف الضغط على الهاتف.</p>
              {uploadQueue.length>0&&<div className="admin-upload-queue"><div className="admin-upload-queue-head"><b>حالة رفع الصور</b><span>{uploadQueue.filter(item=>item.status==='done').length} / {uploadQueue.length} مكتملة</span></div>{uploadQueue.slice(0,40).map(item=><div className="admin-upload-queue-item" key={item.id}><div className="admin-upload-queue-meta"><span title={item.name}>{item.name}</span><small>{item.status==='done'?'اكتملت':item.status==='failed'?'فشل الرفع':item.status==='preparing'?'تجهيز وضغط الصورة…':item.status==='uploading'?'جارٍ الرفع '+item.progress+'%':'بانتظار الرفع'}</small></div><div className="admin-upload-progress"><i style={{width:(item.status==='done'?100:item.progress)+'%'}}/></div>{item.status==='failed'&&<small className="admin-upload-error">{item.error}</small>}</div>)}{uploadQueue.length>40&&<small>يتم عرض أول 40 حالة؛ مجموع الصور المحددة {uploadQueue.length}.</small>}{uploadQueue.some(item=>item.status==='failed')&&<button type="button" className="admin-export-button" onClick={()=>saveProduct({preventDefault(){}})} disabled={busy}>إعادة محاولة الصور الفاشلة</button>}</div>}
              {editingImages.length>0&&<div className="admin-image-preview-grid">{editingImages.map((image,index)=><div className={'admin-image-preview ' +(image.is_main?'is-main':'')} key={image.id}><img src={image.url} alt=""/><span>{image.is_main?'الصورة الرئيسية':'صورة محفوظة'}</span><div className="admin-image-actions"><button type="button" title="تحريك للأعلى" onClick={()=>moveSavedImage(index,-1)} disabled={busy||index===0}><b>↑</b></button><button type="button" title="تحريك للأسفل" onClick={()=>moveSavedImage(index,1)} disabled={busy||index===editingImages.length-1}><b>↓</b></button><button type="button" title="تعيين كصورة رئيسية" onClick={()=>setMainImage(editing,image.id)} disabled={busy||image.is_main}><Star size={13}/></button><button type="button" title="حذف الصورة" onClick={()=>deleteImage(image)} disabled={busy}><Trash2 size={13}/></button></div></div>)}</div>}
              {selectedFiles.length>0&&<><div className="admin-image-preview-grid">{selectedFiles.slice(0,24).map((file,index)=><div className={'admin-image-preview '+(selectedMainIndex===index?'is-main':'')} key={file.name+index}><img src={filePreviews[index]} alt="معاينة الصورة" loading="lazy"/><span>{selectedMainIndex===index?'الصورة الرئيسية':'صورة جديدة'}</span><div className="admin-image-actions"><button type="button" title="تحريك للأعلى" onClick={()=>moveSelectedImage(index,-1)} disabled={busy||uploadQueue.some(item=>item.status!=='waiting')||index===0}><b>↑</b></button><button type="button" title="تحريك للأسفل" onClick={()=>moveSelectedImage(index,1)} disabled={busy||uploadQueue.some(item=>item.status!=='waiting')||index===selectedFiles.length-1}><b>↓</b></button><button type="button" title="تعيين كصورة رئيسية" onClick={()=>setSelectedMainIndex(index)}><Star size={13}/></button><button type="button" title="إزالة الصورة" onClick={()=>removeSelectedImage(index)} disabled={busy||uploadQueue.some(item=>item.status!=='waiting')}><Trash2 size={13}/></button></div></div>)}</div>{selectedFiles.length>24&&<p className="admin-image-help">تظهر معاينة أول 24 صورة فقط لتخفيف ذاكرة الهاتف؛ سيتم رفع كل الصور المحددة ({selectedFiles.length}).</p>}</>}
            </div>
            <div className="admin-personalization-row">
              <label className="admin-check"><input type="checkbox" checked={form.allow_personalization} onChange={e=>setForm({...form,allow_personalization:e.target.checked})}/> المنتج قابل للتخصيص</label>
              {form.allow_personalization&&<input value={form.personalization_label} onChange={e=>setForm({...form,personalization_label:e.target.value})} placeholder="مثال: الاسم المطلوب على المنتج"/>}
            </div>
            <div className="admin-editor-footer"><label className="admin-check"><input type="checkbox" checked={form.is_featured} onChange={e=>setForm({...form,is_featured:e.target.checked})}/> إظهار ضمن مختارات الواجهة الرئيسية</label><label className="admin-check"><input type="checkbox" checked={form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked })}/> متاح للطلب</label><label className="admin-check"><input type="checkbox" checked={form.status === 'published'} onChange={e => setForm({ ...form, status: e.target.checked ? 'published' : 'draft' })}/> نشر المنتج في المتجر</label><button className="admin-primary" disabled={busy}><Plus size={17}/>{busy ? 'جارٍ الحفظ…' : editing ? 'حفظ التعديلات' : 'حفظ المنتج'}</button></div>
          </form>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>قائمة المنتجات <span className="admin-count">{adminProducts.length}</span></h2><p>ابحثي وراجعي النشر وحالة المخزون.</p></div><button className="admin-export-button" onClick={exportProducts}><FileDown size={16}/> تصدير CSV</button></div>
            <div className="admin-product-tools"><label className="admin-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحثي بالاسم أو التصنيف…"/></label><select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">كل المنتجات</option><option value="published">منشور</option><option value="draft">مسودة</option><option value="unavailable">غير متاح</option><option value="low">مخزون منخفض (1–3)</option><option value="out">نفد المخزون</option></select></div>
            {visibleProducts.length === 0 ? <div className="admin-empty"><ImageIcon/><b>لا توجد منتجات مطابقة</b><span>أضيفي المنتج الأول باستخدام النموذج أعلاه.</span></div> : visibleProducts.map(p => <div className="admin-product-row" key={p.id}><div className="admin-product-thumb">{p.image_url ? <img src={p.image_url} alt=""/> : <ImageIcon/>}</div><div className="admin-product-data"><b>{p.name_ar}</b><small>{p.category || 'بدون تصنيف'} · {p.product_images?.length || 0} صور · الكمية: {p.stock_quantity}</small><span className={Number(p.stock_quantity)===0?'stock-zero':Number(p.stock_quantity)<=3?'stock-low':p.status === 'published' ? 'product-published' : 'product-draft'}>{p.status === 'published' ? 'منشور' : 'مسودة'} · {p.is_available ? 'متوفر' : 'غير متوفر'}</span></div><strong>{money(p.price)}</strong><button className="admin-icon-button" onClick={() => window.open(storePath + '#product-' + p.id, '_blank', 'noopener,noreferrer')} aria-label="معاينة المنتج في المتجر" title="معاينة المنتج في المتجر"><Eye size={17}/></button><button className="admin-icon-button" onClick={() => editProduct(p)} aria-label="تعديل"><Pencil size={17}/></button><button className="admin-icon-button delete" onClick={() => deleteProduct(p.id)} aria-label="حذف"><Trash2 size={17}/></button></div>)}
          </div>
        </section>}

        {section === 'finance' && <section className="admin-content finance-page">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx("إدارة الأموال","FINANCIAL MANAGEMENT")}</span><h1>{tx("المبيعات والحسابات","Sales & Finance")}</h1><p>{tx("سجّلي البيع والمصاريف وتابعي نتيجة كل شهر.","Record sales and expenses, then review each month's results.")}</p></div><div className="finance-toolbar"><label>{tx("اختيار الشهر","Select month")} <input type="month" value={financeMonth} onChange={e=>setFinanceMonth(e.target.value)}/></label><button type="button" className="admin-export-button" onClick={exportFinance}><FileDown size={16}/>{tx("تصدير كشف الشهر","Export monthly report")}</button></div></div>
          <div className="finance-metrics">
            <article><small>{tx("إجمالي المبيعات","Total sales")}</small><b>{money(manualIncome+webIncome)}</b><span>{tx("المبيعات المباشرة والطلبات المكتملة","Direct sales and completed orders")}</span></article>
            <article><small>{tx("تكلفة المنتجات المباعة","Cost of goods sold")}</small><b>{money(goodsCost)}</b><span>{tx("من تكلفة القطعة المدخلة عند البيع","Based on the unit cost entered for each sale")}</span></article>
            <article><small>{tx("المصاريف","Expenses")}</small><b>{money(expenseAmount)}</b><span>{monthExpenses.length} مصروف</span></article>
            <article><small>{tx("صافي النتيجة التقديرية","Estimated net result")}</small><b>{money(netResult)}</b><span>{tx("بعد خصم التكلفة والمصاريف","After product costs and expenses")}</span></article>
          </div>
          <div className="finance-note">{tx("الطلبات المكتملة من الموقع تُحتسب تلقائياً. لا تسجّليها مرة ثانية ضمن البيع المباشر. تكلفة تصنيع طلبات الموقع غير متوفرة تلقائياً، لذلك النتيجة تقديرية.","Completed online orders are included automatically. Do not enter them again as direct sales. Product costs for online orders are not recorded automatically, so the net result is an estimate.")}</div>
          <div className="finance-columns">
            <form className="admin-panel finance-form" onSubmit={saveDirectSale}>
              <div className="admin-panel-head"><div><h2>{tx("＋ تسجيل عملية بيع","+ Record a sale")}</h2><p>{tx("اختاري منتجاً من المخزون أو أدخلي اسمه يدوياً.","Choose a product from inventory or enter its name manually.")}</p></div></div>
              <label>{tx("المنتج من المتجر","Store product")}<select value={saleDraft.product_id} onChange={e=>{const p=adminProducts.find(x=>x.id===e.target.value);setSaleDraft(d=>({...d,product_id:e.target.value,product_name:p?.name_ar||d.product_name,unit_price:p?String(p.discount_price||p.price):d.unit_price}));}}><option value="">{tx("بيع منتج غير مرتبط بالمخزون","Sale not linked to inventory")}</option>{adminProducts.map(p=><option key={p.id} value={p.id}>{p.name_ar} · المتوفر {p.stock_quantity}</option>)}</select></label>
              {!saleDraft.product_id&&<label>{tx("اسم المنتج","Product name")}<input value={saleDraft.product_name} onChange={e=>setSaleDraft(d=>({...d,product_name:e.target.value}))}/></label>}
              <label>{tx("الكمية","Quantity")}<input type="number" min="1" step="1" value={saleDraft.quantity} onChange={e=>setSaleDraft(d=>({...d,quantity:e.target.value}))}/></label>
              <label>سعر بيع القطعة ($)<input type="number" min="0" step="0.01" value={saleDraft.unit_price} onChange={e=>setSaleDraft(d=>({...d,unit_price:e.target.value}))}/></label>
              <label>{tx("تكلفة تصنيع القطعة ($)","Unit production cost ($)")}<input type="number" min="0" step="0.01" value={saleDraft.unit_cost} onChange={e=>setSaleDraft(d=>({...d,unit_cost:e.target.value}))}/></label>
              <label>{tx("طريقة الدفع","Payment method")}<select value={saleDraft.payment_method} onChange={e=>setSaleDraft(d=>({...d,payment_method:e.target.value}))}><option value="cash">{tx("نقداً","Cash")}</option><option value="transfer">{tx("تحويل","Bank transfer")}</option><option value="other">{tx("أخرى","Other")}</option></select></label>
              <b>الإجمالي: {money(Number(saleDraft.quantity||0)*Number(saleDraft.unit_price||0))}</b><button className="admin-primary" disabled={busy}>{tx("حفظ عملية البيع","Save sale")}</button>
            </form>
            <form className="admin-panel finance-form" onSubmit={saveExpense}>
              <div className="admin-panel-head"><div><h2>{tx("＋ تسجيل مصروف","+ Record an expense")}</h2><p>{tx("مواد خام، توصيل، تغليف، تسويق وغيرها.","Raw materials, delivery, packaging, marketing, and more.")}</p></div></div>
              <label>{tx("وصف المصروف","Expense description")}<input required value={expenseDraft.description} onChange={e=>setExpenseDraft(d=>({...d,description:e.target.value}))} placeholder="مثلاً: شراء مواد خام"/></label>
              <label>التصنيف<select value={expenseDraft.category} onChange={e=>setExpenseDraft(d=>({...d,category:e.target.value}))}><option value="materials">مواد خام</option><option value="delivery">توصيل</option><option value="packaging">تغليف</option><option value="marketing">تسويق</option><option value="tools">أدوات</option><option value="other">{tx("أخرى","Other")}</option></select></label>
              <label>{tx("المبلغ ($)","Amount ($)")}<input required type="number" min="0.01" step="0.01" value={expenseDraft.amount} onChange={e=>setExpenseDraft(d=>({...d,amount:e.target.value}))}/></label><button className="admin-primary" disabled={busy}>{tx("حفظ المصروف","Save expense")}</button>
            </form>
          </div>
          <div className="finance-columns"><div className="admin-panel"><div className="admin-panel-head"><h2>مبيعات الشهر ({monthSales.length})</h2></div>{monthSales.length===0?<div className="admin-empty">{tx("لا توجد مبيعات مسجلة.","No sales recorded.")}</div>:monthSales.map(row=><div className="finance-row" key={row.id}><div><b>{row.product_name} × {row.quantity}</b><small>{new Date(row.created_at).toLocaleDateString('ar-LB')} · تكلفة القطعة {money(row.unit_cost)}</small></div><strong>{money(row.total)}</strong><button className="admin-icon-button delete" onClick={()=>deleteFinanceRow('direct_sales',row.id)}><Trash2 size={15}/></button></div>)}</div>
          <div className="admin-panel"><div className="admin-panel-head"><h2>مصاريف الشهر ({monthExpenses.length})</h2></div>{monthExpenses.length===0?<div className="admin-empty">{tx("لا توجد مصاريف مسجلة.","No expenses recorded.")}</div>:monthExpenses.map(row=><div className="finance-row" key={row.id}><div><b>{row.description}</b><small>{new Date(row.created_at).toLocaleDateString('ar-LB')}</small></div><strong>{money(row.amount)}</strong><button className="admin-icon-button delete" onClick={()=>deleteFinanceRow('store_expenses',row.id)}><Trash2 size={15}/></button></div>)}</div></div>
          <div className="finance-note">مبيعات طلبات الموقع المكتملة لهذا الشهر: <b>{money(webIncome)}</b> — تُحتسب تلقائياً عند تحويل حالة الطلب إلى «مكتمل».</div>
        </section>}
        {section === 'orders' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx('طلبات العملاء','CUSTOMER ORDERS')}</span><h1>{tx('إدارة الطلبات','Order management')}</h1><p>{tx('ابحثي عن الطلبات، راجعي بيانات التوصيل، وحدّثي حالة كل طلب.','Search orders, review delivery details and update each order status.')}</p></div><button className="admin-export-button" onClick={exportOrders}><FileDown size={16}/> تصدير الطلبات CSV</button></div>
          <div className="admin-order-filters"><label className="admin-search"><Search size={17}/><input value={orderSearch} onChange={e=>setOrderSearch(e.target.value)} placeholder="رقم الطلب أو اسم العميل أو الهاتف…"/></label><select value={orderFilter} onChange={e=>setOrderFilter(e.target.value)}><option value="all">كل الحالات</option>{Object.entries(statusLabels).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select><span>{filteredOrders.length} من {orders.length} طلب</span></div>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>جميع الطلبات <span className="admin-count">{filteredOrders.length}</span></h2></div></div>
            {filteredOrders.length === 0 ? <div className="admin-empty"><ShoppingCart/><b>لا توجد طلبات بعد</b><span>الطلبات المسجلة ستظهر هنا.</span></div> : filteredOrders.map(o => <article className="admin-order-card" key={o.id}><div className="admin-order-card-head"><div><b>{o.customer_name || 'عميل'}</b><small>{o.order_number || o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString('ar-LB')}</small></div><strong>{money(o.total)}</strong></div><div className="admin-order-details"><a dir="ltr" href={`https://wa.me/${String(o.phone||'').replaceAll('+','').replaceAll(' ','').replaceAll('-','').replaceAll('(','').replaceAll(')','')}`} target="_blank" rel="noreferrer">{o.phone || 'رقم الهاتف غير متوفر'} <ExternalLink size={12}/></a><span>{[o.city,o.address].filter(Boolean).join(' · ') || 'العنوان غير متوفر'}</span></div>{o.notes&&<p className="admin-order-note">ملاحظات العميل: {o.notes}</p>}{Array.isArray(o.items)&&o.items.length>0&&<div className="admin-order-items">{o.items.map((item,index)=><span key={item.product_id||index}>{item.name||item.name_ar||'قطعة'} × {item.quantity||item.qty||1}</span>)}</div>}<div className="admin-order-bottom"><span className={'order-status status-' + o.status}>{statusLabels[o.status] || o.status}</span><select aria-label="تغيير حالة الطلب" value={o.status} onChange={e => updateOrder(o.id, e.target.value)}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></article>)}
          </div>
        </section>}


        {section === 'categories' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx('تنظيم الكتالوج','CATALOG ORGANIZATION')}</span><h1>{tx('إدارة التصنيفات','Category management')}</h1><p>{tx('أضيفي التصنيفات وعدّلي أسماءها أو أخفي التصنيفات غير المستخدمة.','Add categories, edit their names or hide categories you no longer use.')}</p></div></div>
          <form className="admin-panel admin-category-form" onSubmit={saveCategory}>
            <div className="admin-panel-head"><div><h2>{categoryDraft.id?'تعديل التصنيف':'إضافة تصنيف جديد'}</h2><p>اسم التصنيف بالعربية مطلوب، والإنجليزية اختيارية.</p></div>{categoryDraft.id&&<button type="button" className="admin-text-button" onClick={()=>setCategoryDraft({id:null,name_ar:'',name_en:'',image_url:'',sort_order:'0',is_active:true})}>إلغاء التعديل</button>}</div>
            <div className="admin-form-grid"><label>الاسم بالعربية<input required value={categoryDraft.name_ar} onChange={e=>setCategoryDraft({...categoryDraft,name_ar:e.target.value})}/></label><label>الاسم بالإنجليزية<input dir="ltr" value={categoryDraft.name_en} onChange={e=>setCategoryDraft({...categoryDraft,name_en:e.target.value})}/></label><label className="admin-full">رابط صورة التصنيف (اختياري)<input dir="ltr" type="url" value={categoryDraft.image_url} onChange={e=>setCategoryDraft({...categoryDraft,image_url:e.target.value})} placeholder="https://…"/></label><label>ترتيب الظهور<input type="number" step="1" value={categoryDraft.sort_order} onChange={e=>setCategoryDraft({...categoryDraft,sort_order:e.target.value})}/></label><label className="admin-check"><input type="checkbox" checked={categoryDraft.is_active} onChange={e=>setCategoryDraft({...categoryDraft,is_active:e.target.checked})}/> ظاهر في المتجر</label></div>
            <button className="admin-primary" disabled={busy}><Plus size={16}/>{categoryDraft.id?'حفظ التعديلات':'إضافة التصنيف'}</button>
          </form>
          <div className="admin-panel"><div className="admin-panel-head"><div><h2>التصنيفات الحالية <span className="admin-count">{categories.length}</span></h2><p>إخفاء التصنيف لا يحذف المنتجات المرتبطة به.</p></div></div>
            {categories.map(category=><div className="admin-category-row" key={category.id}><div className="admin-category-symbol">{category.image_url?<img src={category.image_url} alt=""/>:<FolderOpen size={18}/>}</div><div className="admin-category-data"><b>{category.name_ar}</b><small dir="ltr">{category.name_en||'—'} · ترتيب العرض: {category.sort_order}</small></div><span className={category.is_active?'category-active':'category-hidden'}>{category.is_active?'ظاهر في المتجر':'مخفي'}</span><button className="admin-icon-button" onClick={()=>setCategoryDraft({id:category.id,name_ar:category.name_ar,name_en:category.name_en||'',image_url:category.image_url||'',sort_order:String(category.sort_order??0),is_active:category.is_active})} aria-label="تعديل التصنيف"><Pencil size={16}/></button><button className="admin-text-button" onClick={()=>toggleCategory(category)}>{category.is_active?'إخفاء':'تفعيل'}</button></div>)}
          </div>
        </section>}
        {section === 'messages' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx('تواصل العملاء','CUSTOMER CONTACT')}</span><h1>{tx('رسائل الزبائن','Customer messages')}</h1><p>{tx('الرسائل الحقيقية المرسلة من نموذج التواصل في المتجر.','Messages submitted through the storefront contact form.')}</p></div><span className="admin-count">{unreadMessages} غير مقروءة</span></div>
          <label className="admin-search inbox-search"><Search size={17}/><input value={messageSearch} onChange={e=>setMessageSearch(e.target.value)} placeholder="ابحثي بالاسم أو الهاتف أو الموضوع…"/></label>
          <div className="customer-inbox-list">
            {messages.filter(m=>[m.customer_name,m.phone,m.email,m.subject,m.message].some(v=>String(v||'').toLowerCase().includes(messageSearch.toLowerCase()))).map(message=><article className={'customer-inbox-card '+(message.status==='unread'?'is-unread':'')} key={message.id}>
              <div className="customer-inbox-top"><div><b>{message.subject}</b><small>{message.customer_name} · {message.phone}{message.email?' · '+message.email:''}</small></div><span className="inbox-status">{message.status==='unread'?'غير مقروءة':'مقروءة'}</span></div>
              <p>{message.message}</p><small className="inbox-date">{new Date(message.created_at).toLocaleString('ar-LB')}</small>
              <div className="customer-inbox-actions">{message.attachment_path&&<button className="admin-text-button" onClick={()=>openCustomerAttachment(message.attachment_path)}><ImageIcon size={15}/> عرض الصورة</button>}<button className="admin-text-button" onClick={()=>setCustomerMessageStatus(message,message.status==='unread'?'read':'unread')}>{message.status==='unread'?'تحديد كمقروءة':'إعادة كغير مقروءة'}</button><button className="admin-primary" onClick={()=>replyCustomer(message.phone,'مرحباً '+message.customer_name+'، شكراً لتواصلك مع قطرة فن بخصوص: '+message.subject)}>الرد عبر واتساب <MessageCircle size={15}/></button></div>
            </article>)}
            {messages.length===0&&<div className="admin-empty-state"><Mail/><b>لا توجد رسائل بعد</b><p>ستظهر هنا رسائل العملاء عند إرسالها من الموقع.</p></div>}
          </div>
        </section>}
        {section === 'custom' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx('تصاميم حسب الطلب','CUSTOM DESIGNS')}</span><h1>{tx('الطلبات المخصصة','Custom requests')}</h1><p>{tx('راجعي أفكار الزبائن وتابعي حالة كل طلب.','Review customer ideas and track each request.')}</p></div><span className="admin-count">{newCustomRequests} جديدة</span></div>
          <label className="admin-search inbox-search"><Search size={17}/><input value={requestSearch} onChange={e=>setRequestSearch(e.target.value)} placeholder="ابحثي بالاسم أو الهاتف أو الفكرة…"/></label>
          <div className="customer-inbox-list">
            {customRequests.filter(r=>[r.customer_name,r.phone,r.email,r.idea,r.size,r.colors].some(v=>String(v||'').toLowerCase().includes(requestSearch.toLowerCase()))).map(request=><article className="customer-inbox-card" key={request.id}>
              <div className="customer-inbox-top"><div><b>{request.customer_name}</b><small>{request.phone}{request.email?' · '+request.email:''}</small></div><span className="inbox-status">{({new:'جديد',in_progress:'قيد المتابعة',completed:'مكتمل',cancelled:'ملغي'})[request.status]||request.status}</span></div>
              <p>{request.idea}</p><div className="custom-request-details">{request.size&&<span>المقاس: {request.size}</span>}{request.colors&&<span>الألوان: {request.colors}</span>}{request.budget&&<span>الميزانية: {request.budget}</span>}</div>
              <small className="inbox-date">{new Date(request.created_at).toLocaleString('ar-LB')}</small>
              <div className="customer-inbox-actions">{request.reference_path&&<button className="admin-text-button" onClick={()=>openCustomerAttachment(request.reference_path)}><ImageIcon size={15}/> عرض الصورة المرجعية</button>}<select aria-label="حالة الطلب المخصص" value={request.status} onChange={e=>setCustomRequestStatus(request,e.target.value)}><option value="new">جديد</option><option value="in_progress">قيد المتابعة</option><option value="completed">مكتمل</option><option value="cancelled">ملغي</option></select><button className="admin-primary" onClick={()=>replyCustomer(request.phone,'مرحباً '+request.customer_name+'، شكراً لطلبك المخصص من قطرة فن. نود متابعة تفاصيل فكرتك.')}>متابعة عبر واتساب <MessageCircle size={15}/></button></div>
            </article>)}
            {customRequests.length===0&&<div className="admin-empty-state"><ClipboardList/><b>لا توجد طلبات مخصصة بعد</b><p>ستظهر الطلبات هنا فور إرسالها من المتجر.</p></div>}
          </div>
        </section>}
        {section === 'reviews' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">CUSTOMER VOICES</span><h1>تقييمات الزبائن</h1><p>كل تقييم جديد يبقى بانتظار موافقتك قبل ظهوره في المتجر.</p></div><span className="admin-count">{reviews.filter(r=>r.status==='pending').length} بانتظار المراجعة</span></div>
          <div className="customer-inbox-list">{reviews.map(review=><article className="customer-inbox-card" key={review.id}>
            <div className="customer-inbox-top"><div><b>{review.customer_name} · {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</b><small>{review.title||'من دون عنوان'} · {new Date(review.created_at).toLocaleString('ar-LB')}</small></div><span className={'inbox-status review-status-'+review.status}>{({pending:'بانتظار الموافقة',approved:'منشور',rejected:'مرفوض',hidden:'مخفي'})[review.status]||review.status}</span></div>
            <p>{review.comment}</p>{review.image_path&&<img className="admin-customer-photo" src={review.image_url} alt="صورة التقييم"/>}
            {review.product_id&&<small>منتج مرتبط: {adminProducts.find(p=>p.id===review.product_id)?.name_ar||'منتج'}</small>}
            {review.admin_reply&&<p className="review-owner-reply">رد قطرة فن: {review.admin_reply}</p>}
            <div className="customer-inbox-actions"><button className="admin-primary" onClick={()=>moderateReview(review,'approved')}><CheckCircle2 size={15}/> موافقة ونشر</button><button className="admin-text-button" onClick={()=>moderateReview(review,'hidden')}>إخفاء</button><button className="admin-text-button" onClick={()=>moderateReview(review,'rejected')}>رفض</button><button className="admin-text-button" onClick={()=>replyToReview(review)}>رد على التقييم</button><button className="admin-text-button danger" onClick={()=>deleteReview(review)}>حذف</button></div>
          </article>)}{reviews.length===0&&<div className="admin-empty-state"><Star/><b>لا توجد تقييمات بعد</b><p>ستظهر هنا التقييمات التي يرسلها الزبائن.</p></div>}</div>
        </section>}
        {section === 'gallery' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">CUSTOMER GALLERY</span><h1>قطرة فن في منازلكم</h1><p>راجعي صور الزبائن ووافقي عليها قبل عرضها في المعرض.</p></div><span className="admin-count">{gallery.filter(g=>g.status==='pending').length} صور بانتظار المراجعة</span></div>
          <div className="admin-customer-gallery-grid">{gallery.map(item=><article className="admin-customer-gallery-card" key={item.id}><img src={item.image_url} alt="صورة من زبون"/><div><b>{item.customer_name||'زبون قطرة فن'}</b><p>{item.caption||'من دون تعليق'}</p><small>{new Date(item.created_at).toLocaleString('ar-LB')}</small><span className={'inbox-status review-status-'+item.status}>{({pending:'بانتظار الموافقة',approved:'منشورة',rejected:'مرفوضة',hidden:'مخفية'})[item.status]||item.status}</span><div className="customer-inbox-actions"><button className="admin-primary" onClick={()=>moderateGallery(item,'approved')}>موافقة ونشر</button><button className="admin-text-button" onClick={()=>moderateGallery(item,'hidden')}>إخفاء</button><button className="admin-text-button" onClick={()=>moderateGallery(item,'rejected')}>رفض</button><button className="admin-text-button danger" onClick={()=>deleteGalleryItem(item)}>حذف</button></div></div></article>)}{gallery.length===0&&<div className="admin-empty-state"><ImagePlus/><b>لا توجد صور من الزبائن بعد</b><p>ستظهر الصور هنا بعد إرسالها من المتجر.</p></div>}</div>
        </section>}
        {section === 'craft' && <section className="admin-content">
          <div className="admin-page-title admin-video-studio-head"><div><span className="admin-kicker">DROP OF ART · VIDEO STUDIO</span><h1>استوديو الفيديوهات والمحتوى</h1><p>ارفعي فيديوهاتك وصورك من الهاتف، عاينيها، عدّليها، انشريها أو أخفيها واحذفيها من هنا. المحتوى المنشور فقط يظهر على واجهة المتجر.</p><div className="admin-video-stats"><span><b>{craftStories.filter(item=>item.media_type==='video').length}</b> فيديو</span><span><b>{craftStories.filter(item=>item.is_published).length}</b> منشور</span><span><b>{craftStories.filter(item=>!item.is_published).length}</b> مسودة / مخفي</span></div></div></div>
          <form className="admin-panel admin-product-editor" onSubmit={saveCraftStory}>
            <div className="admin-panel-head"><div><h2>{craftDraft.id?'تعديل الفيديو أو الصورة':'إضافة فيديو أو صورة'}</h2><p>اختاري فيديو أو صورة من هاتفك، اكتبي عنواناً ووصفاً، ثم فعّلي النشر ليظهر المحتوى على واجهة المتجر.</p></div></div>
            <div className="admin-form-grid">
              <label>العنوان بالعربية<input required value={craftDraft.title_ar} onChange={e=>setCraftDraft(d=>({...d,title_ar:e.target.value}))}/></label>
              <label>Title in English<input dir="ltr" value={craftDraft.title_en} onChange={e=>setCraftDraft(d=>({...d,title_en:e.target.value}))}/></label>
              <label className="admin-full">الوصف بالعربية<textarea rows="3" value={craftDraft.description_ar} onChange={e=>setCraftDraft(d=>({...d,description_ar:e.target.value}))}/></label>
              <label className="admin-full" dir="ltr">Description in English<textarea rows="3" value={craftDraft.description_en} onChange={e=>setCraftDraft(d=>({...d,description_en:e.target.value}))}/></label>
              <label>الخامات بالعربية<input value={craftDraft.material_ar} onChange={e=>setCraftDraft(d=>({...d,material_ar:e.target.value}))}/></label>
              <label>Materials in English<input dir="ltr" value={craftDraft.material_en} onChange={e=>setCraftDraft(d=>({...d,material_en:e.target.value}))}/></label>
              <label>نوع الوسائط<select value={craftDraft.media_type} onChange={e=>setCraftDraft(d=>({...d,media_type:e.target.value}))}><option value="image">صورة</option><option value="video">فيديو</option></select></label>
              <label>ترتيب العرض<input type="number" value={craftDraft.sort_order} onChange={e=>setCraftDraft(d=>({...d,sort_order:e.target.value}))}/></label>
              <label className="admin-full">رفع صورة أو فيديو<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={e=>setCraftFile(e.target.files?.[0]||null)}/><small>الحد الأقصى 25MB. للفيديو استخدمي MP4 أو WebM.</small></label>
              <label className="admin-check"><input type="checkbox" checked={craftDraft.is_published} onChange={e=>setCraftDraft(d=>({...d,is_published:e.target.checked}))}/> نشر في واجهة المتجر</label>
            </div>
            {craftDraft.media_url&&!craftFile&&<p>الوسائط الحالية محفوظة. ارفعي ملفاً جديداً لاستبدالها.</p>}
            <div className="admin-editor-footer"><button className="admin-primary" disabled={busy}>حفظ مرحلة الصناعة</button><button type="button" className="admin-text-button" onClick={()=>{setCraftDraft({id:null,title_ar:'',title_en:'',description_ar:'',description_en:'',material_ar:'',material_en:'',media_type:'image',sort_order:'0',is_published:false,media_url:'',media_path:''});setCraftFile(null);}}>إلغاء</button></div>
          </form>
          <div className="admin-craft-list admin-video-library">{craftStories.map(item=><article className="admin-panel admin-craft-row admin-video-library-card" key={item.id}>{item.media_url&&(item.media_type==='video'?<video src={item.media_url} controls playsInline preload="metadata"/>:<img src={item.media_url} alt="معاينة المحتوى"/>)}<div className="admin-video-library-copy"><b>{item.title_ar}</b><small><span className={item.is_published?'admin-video-status-live':'admin-video-status-draft'}>{item.is_published?'منشور على الموقع':'مسودة / مخفي'}</span> · {item.media_type==='video'?'فيديو':'صورة'} · ترتيب {item.sort_order??0}</small></div><button className="admin-icon-button" aria-label="تعديل المحتوى" title="تعديل المحتوى" onClick={()=>{setCraftDraft({...item,sort_order:String(item.sort_order??0)});setCraftFile(null);window.scrollTo({top:0,behavior:'smooth'});}}><Pencil size={15}/></button><button className="admin-icon-button delete" aria-label="حذف المحتوى" title="حذف المحتوى" onClick={()=>deleteCraftStory(item)}><Trash2 size={15}/></button></article>)}{craftStories.length===0&&<div className="admin-empty-state">لا يوجد محتوى بعد. ارفعي أول فيديو أو صورة من النموذج أعلاه.</div>}</div>
        </section>}
        {section === 'studio' && <HadeelAdminStudio supabase={supabase} lang={lang} />}

        {section === 'access' && isPrimaryOwner && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">PRIVATE ADMIN ACCESS</span><h1>{tx('طلبات صلاحية الإدارة','Admin access requests')}</h1><p>{tx('راجعي البريد بعد تأكيد ملكيته، ثم وافقي أو ارفضي. يمكنك سحب صلاحية الحسابات التي وافقتِ عليها سابقاً.','Review verified email requests, approve or reject them, and revoke access later.')}</p></div><span className="admin-count">{pendingAccessCount} {tx('طلبات معلّقة','pending')}</span></div>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>{tx('كل طلبات وصلاحيات الدخول','Requests and approved accounts')}</h2><p>{tx('لا يحصل أي بريد على صلاحية الإدارة قبل موافقتك. الحساب الأساسي محمي من السحب.','No email gets admin access until you approve it. The primary owner is protected from revocation.')}</p></div><button type="button" className="admin-export-button" onClick={refresh} disabled={busy}><RefreshCw size={15}/>{tx('تحديث','Refresh')}</button></div>
            {accessRequests.length===0 ? <div className="admin-empty"><LockKeyhole/><b>{tx('لا توجد طلبات دخول بعد','No access requests yet')}</b><span>{tx('ستظهر الطلبات هنا بعد أن يؤكد صاحب البريد عنوانه.','Requests appear here after the email owner verifies their address.')}</span></div> : accessRequests.map(request=>{
              const statusText={pending:tx('بانتظار موافقتك','Awaiting approval'),approved:tx('مسموح بالدخول','Approved'),rejected:tx('مرفوض','Rejected'),revoked:tx('تم سحب الصلاحية','Revoked')}[request.status]||request.status;
              return <article className="admin-order-line" key={request.user_id}>
                <div><b dir="ltr">{request.email}</b><small>{new Date(request.requested_at).toLocaleString(en?'en-US':'ar-LB')}</small><span className={'inbox-status '+(request.status==='approved'?'review-status-approved':request.status==='pending'?'review-status-pending':'review-status-rejected')}>{statusText}{request.is_primary?' · '+tx('المالك الأساسي','Primary owner'):''}</span></div>
                <div className="customer-inbox-actions">
                  {request.status==='pending'&&<><button type="button" className="admin-primary" onClick={()=>reviewAdminAccess(request.user_id,'approve')} disabled={busy}>{tx('موافقة','Approve')}</button><button type="button" className="admin-text-button danger" onClick={()=>reviewAdminAccess(request.user_id,'reject')} disabled={busy}>{tx('رفض','Reject')}</button></>}
                  {request.status==='approved'&&!request.is_primary&&<button type="button" className="admin-text-button danger" onClick={()=>{if(window.confirm(tx('سحب صلاحية الإدارة من هذا البريد؟','Revoke admin access for this email?')))reviewAdminAccess(request.user_id,'revoke')}} disabled={busy}>{tx('سحب الصلاحية','Revoke access')}</button>}
                </div>
              </article>;
            })}
          </div>
        </section>}
        {section === 'settings' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">{tx('إعدادات المتجر','STORE SETTINGS')}</span><h1>{tx('التواصل والإعدادات','Contact & settings')}</h1><p>{tx('عدّلي بيانات التواصل التي تظهر للزبائن.','Manage the contact details shown to customers.')}</p></div></div>
          <form className="admin-panel admin-settings-form" onSubmit={saveSettings}>
            <div className="admin-panel-head"><div><h2><MessageCircle size={19}/> {tx('قنوات التواصل','Contact channels')}</h2><p>{tx('تُستخدم هذه الروابط على واجهة المتجر وأزرار التواصل.','These details appear on the storefront and contact buttons.')}</p></div></div>
            <div className="admin-panel-head hero-settings-heading"><div><h2><ImageIcon size={19}/> صور الواجهة الرئيسية</h2><p>اختاري الصور الثلاث التي تظهر أعلى الموقع. إذا تركتِ خانة فارغة، سيستخدم الموقع صورة منتج منشور ومتاح تلقائياً عند توفرها.</p></div></div>
            <div className="admin-hero-image-settings">
              {heroImages.map((image,index)=><label className="admin-hero-image-slot" key={index}>
                <span>الصورة الرئيسية {index+1}</span>
                <div className="admin-hero-image-preview">{(heroPreviews[index] || image) ? <img src={heroPreviews[index] || image} alt={'معاينة الصورة '+(index+1)}/> : <ImageIcon/>}</div>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setHeroFiles(current=>current.map((file,i)=>i===index?(e.target.files?.[0]||null):file))}/>
                <small>{heroFiles[index]?.name || (image ? 'الصورة الحالية محفوظة' : 'لم تُحدّد صورة بعد')}</small>
                {(image || heroFiles[index]) && <button type="button" className="admin-text-button" onClick={()=>{setHeroFiles(current=>current.map((file,i)=>i===index?null:file));setHeroImages(current=>current.map((url,i)=>i===index?'':url));}}>إزالة هذه الصورة</button>}
              </label>)}
            </div>
            <p className="admin-image-help">للتحكم الكامل، ارفعي الصور الثلاث هنا. الصور الاحتياطية من المنتجات تُستخدم فقط للخانات الفارغة.</p>
                        <label>رقم واتساب مع رمز البلد<input dir="ltr" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+961 78 785 644"/></label>
            <label>رسوم التوصيل بالدولار الأمريكي<input dir="ltr" type="number" min="0" step="0.25" value={deliveryFee} onChange={e=>setDeliveryFee(e.target.value)} placeholder="0"/><small>أدخلي 0 عند تقديم توصيل مجاني. ستُضاف الرسوم إلى إجمالي الطلب.</small></label>
            <label>رابط إنستغرام<input dir="ltr" type="url" value={instagramUrl} onChange={e=>setInstagramUrl(e.target.value)} placeholder="https://instagram.com/your-account"/></label>
            <label>رابط تيك توك<input dir="ltr" type="url" value={tiktokUrl} onChange={e=>setTiktokUrl(e.target.value)} placeholder="https://tiktok.com/@your-account"/></label>
            <label>رابط قناة واتساب<input dir="ltr" type="url" value={whatsappChannelUrl} onChange={e=>setWhatsappChannelUrl(e.target.value)} placeholder="https://whatsapp.com/channel/…"/><small>الصقي رابط قناتك هنا، وسيظهر زر القناة في تذييل الموقع أسفل أيقونات التواصل الاجتماعي.</small></label>
            <label>ساعات العمل (اختياري)<input value={workingHours} onChange={e=>setWorkingHours(e.target.value)} placeholder="مثال: يومياً 10 صباحاً – 6 مساءً"/></label>
            <label>سياسة التوصيل (اختياري)<textarea rows="3" value={deliveryPolicy} onChange={e=>setDeliveryPolicy(e.target.value)} placeholder="اكتبي تفاصيل التوصيل الفعلية هنا…"/></label>
            <label>سياسة الدفع (اختياري)<textarea rows="3" value={paymentPolicy} onChange={e=>setPaymentPolicy(e.target.value)} placeholder="اكتبي طرق الدفع المتاحة…"/></label>
            <label>سياسة التعديل والإرجاع (اختياري)<textarea rows="3" value={returnsPolicy} onChange={e=>setReturnsPolicy(e.target.value)} placeholder="اكتبي الشروط التي تعتمدينها…"/></label>
            <button className="admin-primary" disabled={busy}>{tx('حفظ بيانات التواصل','Save contact settings')}</button>
          </form>
          <div className="admin-panel admin-account-panel">
            <div className="admin-panel-head"><div><h2><LockKeyhole size={18}/> {tx("أمان حساب المالكة","Owner account security")}</h2><p>{tx("حدّثي البريد أو كلمة المرور من داخل الجلسة الآمنة.","Update the owner email or password from this secure signed-in session.")}</p></div></div>
            <form className="admin-account-form" onSubmit={saveOwnerEmail}>
              <label>{tx("البريد الحالي","Current email")}<input type="email" value={session?.user?.email||''} readOnly dir="ltr"/></label>
              <label>{tx("البريد الجديد","New email address")}<input type="email" required value={ownerEmailDraft} onChange={e=>setOwnerEmailDraft(e.target.value)} placeholder="name@example.com" dir="ltr" autoComplete="email" autoCapitalize="none" spellCheck={false}/></label>
              <button className="admin-primary" type="submit" disabled={busy}>{tx("طلب تغيير البريد","Request email change")}</button>
            </form>
            <div className="admin-account-form">
              <button className="admin-secondary" type="button" disabled={ownerReauthBusy||busy} onClick={async()=>{setOwnerReauthBusy(true);try{await beginOwnerPasswordReauth?.();}finally{setOwnerReauthBusy(false);}}}>{ownerReauthBusy?tx("جارٍ إرسال الرمز…","Sending code…"):tx("إرسال رمز تحقق إلى بريد المالكة","Send verification code to owner email")}</button>
              <form onSubmit={saveOwnerPassword}>
                <label>{tx("رمز إعادة التحقق","Reauthentication code")}<input inputMode="numeric" autoComplete="one-time-code" required value={ownerPasswordNonce} onChange={e=>setOwnerPasswordNonce(e.target.value)} placeholder={tx("أدخلي الرمز المرسل بالبريد","Enter the code sent by email")}/></label>
                <label>{needsPasswordSetup?tx("إنشاء كلمة مرور للدخول لاحقاً","Create a password for future sign-ins"):tx("كلمة مرور جديدة","New password")}<input type="password" minLength="10" required value={ownerPasswordDraft} onChange={e=>setOwnerPasswordDraft(e.target.value)} autoComplete="new-password" placeholder={tx("10 أحرف على الأقل","At least 10 characters")}/></label>
                <label>{tx("تأكيد كلمة المرور","Confirm password")}<input type="password" minLength="10" required value={ownerPasswordConfirm} onChange={e=>setOwnerPasswordConfirm(e.target.value)} autoComplete="new-password"/></label>
                <button className="admin-primary" type="submit" disabled={busy||!ownerPasswordDraft||!ownerPasswordConfirm||!ownerPasswordNonce.trim()}>{tx("حفظ كلمة المرور","Save password")}</button>
              </form>
            </div>
            <p className="admin-account-help">{tx("لن تتغير صلاحيات المالكة، ولا يمكن لأي حساب آخر فتح لوحة الإدارة.","Owner permissions remain protected. Other accounts cannot access the dashboard.")}</p>
          </div>
          <div className="admin-panel admin-backup-panel">
            <div className="admin-panel-head"><div><h2><FileDown size={18}/> نسخة احتياطية للمتجر</h2><p>نزّلي ملف بيانات يشمل المنتجات والطلبات والتقييمات والمبيعات والإعدادات ومسارات الصور المرتبطة.</p></div></div>
            <button type="button" className="admin-primary" onClick={exportStoreBackup} disabled={busy}><FileDown size={16}/> تنزيل نسخة JSON</button>
            <p className="admin-account-help">الملف لا يحتوي على ملفات الصور والفيديو نفسها؛ تبقى محفوظة في التخزين. ويحتوي على بيانات زبائن وطلبات خاصة، فاحتفظي به في مكان آمن ولا تشاركيه علناً.</p>
          </div>
          <div className="admin-security-note"><LockKeyhole/><div><b>الموافقة اليدوية محمية</b><p>يمكن لأي شخص التسجيل وتأكيد بريده، لكن لا يحصل على صلاحية الإدارة إلا بعد موافقة المالك الأساسي من قسم طلبات دخول الإدارة.</p></div></div>
        </section>}
      </main>
    </div>
  );
}

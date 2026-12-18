import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell, BookOpen, CalendarDays, CheckCircle2, ClipboardList, FileText, Image as ImageIcon,
  LoaderCircle, MapPin, Package, Pencil, Plus, Save, Settings, Tag, Trash2, Users, X
} from 'lucide-react';

const tableConfig = {
  catalog: {
    table:'products', title:'تفاصيل المنتجات', titleEn:'Product details',
    fields:[
      ['id','id','ID','text',true],
      ['availability_mode','حالة التوفر','Availability mode','select',false,[['in_stock','متوفر بالمخزون'],['made_to_order','يُصنع حسب الطلب'],['one_of_a_kind','قطعة واحدة']]],
      ['lead_days_min','أقل مدة تجهيز (أيام)','Minimum lead days','number'],
      ['lead_days_max','أقصى مدة تجهيز (أيام)','Maximum lead days','number'],
      ['color_options','خيارات الألوان (كل خيار بسطر)','Colour options (one per line)','lines'],
      ['size_options','خيارات المقاسات (كل خيار بسطر)','Size options (one per line)','lines'],
      ['finish_options','خيارات التشطيب (كل خيار بسطر)','Finish options (one per line)','lines'],
      ['variants','خيارات إضافية بصيغة JSON','Additional variants (JSON)','textarea'],
      ['shipping_note_ar','ملاحظة التوصيل بالعربية','Shipping note Arabic','textarea'],
      ['shipping_note_en','Shipping note in English','Shipping note English','textarea'],
      ['food_safe_verified','تم التحقق من ملاءمة ملامسة الطعام','Verified food-contact suitability','checkbox'],
      ['is_sample','محتوى تجريبي','Sample content','checkbox'],
      ['slug','الرابط المختصر للمنتج','Product slug','text'],
      ['seo_title_ar','عنوان SEO بالعربية','SEO title Arabic','text'],
      ['seo_title_en','SEO title in English','SEO title English','text'],
      ['seo_description_ar','وصف SEO بالعربية','SEO description Arabic','textarea'],
      ['seo_description_en','SEO description in English','SEO description English','textarea'],
      ['status','حالة النشر','Publishing status','select',false,[['draft','مسودة'],['published','منشور']]]
    ]
  },
  workshops: {
    table:'workshops', title:'الورش', titleEn:'Workshops',
    defaults:{title_ar:'',title_en:'',slug:'',description_ar:'',description_en:'',starts_at:'',ends_at:'',format:'in_person',location_ar:'',location_en:'',capacity:8,price:0,currency:'USD',includes_ar:'',includes_en:'',cover_image_url:'',booking_open:false,age_min:16,status:'draft',is_sample:false},
    fields:[
      ['title_ar','العنوان بالعربية','Arabic title','text',true],['title_en','Title in English','English title','text'],
      ['slug','الرابط المختصر (بالإنجليزية)','Slug','text',true],['description_ar','الوصف بالعربية','Arabic description','textarea'],
      ['description_en','Description in English','English description','textarea'],['starts_at','تاريخ ووقت البداية','Start date and time','datetime'],
      ['ends_at','تاريخ ووقت النهاية','End date and time','datetime'],['format','نوع الورشة','Format','select',false,[['in_person','حضوري'],['online','أونلاين'],['private','خاص']]],
      ['location_ar','المكان بالعربية','Arabic location','text'],['location_en','Location in English','English location','text'],
      ['capacity','عدد المقاعد','Capacity','number'],['price','السعر بالدولار','Price (USD)','number'],
      ['includes_ar','ما الذي تتضمنه الورشة؟','What is included?','textarea'],['includes_en','Includes (English)','Includes','textarea'],
      ['cover_image_url','رابط صورة الغلاف','Cover image URL','image'],['booking_open','فتح طلبات الحجز','Open booking','checkbox'],
      ['age_min','الحد الأدنى للعمر','Minimum age','number'],['status','حالة النشر','Status','select',false,[['draft','مسودة'],['published','منشور'],['cancelled','ملغي']]],
      ['is_sample','محتوى تجريبي','Sample content','checkbox']
    ]
  },
  courses: {
    table:'courses', title:'الدورات', titleEn:'Courses',
    defaults:{title_ar:'',title_en:'',slug:'',excerpt_ar:'',excerpt_en:'',description_ar:'',description_en:'',course_type:'recorded',price:0,duration_ar:'',duration_en:'',lesson_list_ar:'',lesson_list_en:'',preview_url:'',cover_image_url:'',age_min:16,status:'draft',is_sample:false},
    fields:[
      ['title_ar','عنوان الدورة بالعربية','Arabic title','text',true],['title_en','Course title in English','English title','text'],
      ['slug','الرابط المختصر','Slug','text',true],['excerpt_ar','نبذة بالعربية','Arabic excerpt','textarea'],
      ['excerpt_en','Excerpt in English','English excerpt','textarea'],['description_ar','الوصف بالعربية','Arabic description','textarea'],
      ['description_en','Description in English','English description','textarea'],['course_type','نوع الدورة','Course type','select',false,[['recorded','مسجّلة'],['live','مباشرة']]],
      ['price','السعر بالدولار','Price (USD)','number'],['duration_ar','المدة بالعربية','Duration in Arabic','text'],
      ['duration_en','Duration in English','Duration in English','text'],['lesson_list_ar','قائمة الدروس (سطر لكل درس)','Lessons (one per line)','lines'],
      ['lesson_list_en','Lessons in English','Lessons (one per line)','lines'],['preview_url','رابط المعاينة','Preview URL','text'],
      ['cover_image_url','رابط صورة الغلاف','Cover image URL','image'],['age_min','الحد الأدنى للعمر','Minimum age','number'],
      ['status','حالة النشر','Status','select',false,[['draft','مسودة'],['published','منشور'],['archived','مؤرشف']]],
      ['is_sample','محتوى تجريبي','Sample content','checkbox']
    ]
  },
  blog_posts: {
    table:'blog_posts', title:'المقالات', titleEn:'Articles',
    defaults:{title_ar:'',title_en:'',slug:'',category_ar:'',category_en:'',excerpt_ar:'',excerpt_en:'',body_ar:'',body_en:'',cover_image_url:'',alt_ar:'',alt_en:'',read_minutes:3,status:'draft',is_sample:false},
    fields:[
      ['title_ar','العنوان بالعربية','Arabic title','text',true],['title_en','Title in English','English title','text'],
      ['slug','الرابط المختصر','Slug','text',true],['category_ar','التصنيف بالعربية','Arabic category','text'],
      ['category_en','Category in English','English category','text'],['excerpt_ar','مقدمة بالعربية','Arabic excerpt','textarea'],
      ['excerpt_en','Excerpt in English','English excerpt','textarea'],['body_ar','نص المقال بالعربية','Arabic article body','textarea'],
      ['body_en','Article body in English','English article body','textarea'],['cover_image_url','رابط صورة الغلاف','Cover image URL','image'],
      ['alt_ar','وصف الصورة بالعربية','Arabic image alt text','text'],['alt_en','Image alt text (English)','English image alt text','text'],
      ['read_minutes','مدة القراءة بالدقائق','Reading time (minutes)','number'],['status','حالة النشر','Status','select',false,[['draft','مسودة'],['published','منشور'],['archived','مؤرشف']]],
      ['is_sample','محتوى تجريبي','Sample content','checkbox']
    ]
  },
  gallery_items: {
    table:'gallery_items', title:'المعرض','titleEn':'Gallery',
    defaults:{title_ar:'',title_en:'',description_ar:'',description_en:'',category:'handmade',image_url:'',video_url:'',alt_ar:'',alt_en:'',material_ar:'',material_en:'',project_time_ar:'',project_time_en:'',instagram_post_url:'',sort_order:0,status:'draft',is_sample:false},
    fields:[
      ['title_ar','العنوان بالعربية','Arabic title','text',true],['title_en','Title in English','English title','text'],
      ['description_ar','الوصف بالعربية','Arabic description','textarea'],['description_en','Description in English','English description','textarea'],
      ['category','التصنيف','Category','select',false,[['gypsum','جفصين'],['resin','ريزين'],['handmade','أشغال يدوية'],['projects','مشاريع']]],
      ['image_url','الصورة','Image','image'],['video_url','رابط الفيديو','Video URL','text'],
      ['alt_ar','وصف الصورة بالعربية','Arabic image alt text','text'],['alt_en','Image alt text in English','English image alt text','text'],
      ['material_ar','الخامة بالعربية','Arabic material','text'],['material_en','Material in English','English material','text'],
      ['project_time_ar','الوقت بالعربية','Project time in Arabic','text'],['project_time_en','Project time in English','Project time in English','text'],
      ['instagram_post_url','رابط منشور إنستغرام','Instagram post URL','text'],['sort_order','ترتيب العرض','Sort order','number'],
      ['status','حالة النشر','Status','select',false,[['draft','مسودة'],['published','منشور'],['archived','مؤرشف']]],
      ['is_sample','محتوى تجريبي','Sample content','checkbox']
    ]
  },
  faqs: {
    table:'faqs', title:'الأسئلة الشائعة', titleEn:'FAQs',
    defaults:{question_ar:'',question_en:'',answer_ar:'',answer_en:'',sort_order:0,is_published:true,is_sample:false},
    fields:[
      ['question_ar','السؤال بالعربية','Arabic question','text',true],['question_en','Question in English','English question','text'],
      ['answer_ar','الإجابة بالعربية','Arabic answer','textarea',true],['answer_en','Answer in English','English answer','textarea'],
      ['sort_order','ترتيب العرض','Sort order','number'],['is_published','إظهار السؤال','Publish question','checkbox'],
      ['is_sample','سؤال تجريبي','Sample question','checkbox']
    ]
  },
  delivery_zones: {
    table:'delivery_zones', title:'مناطق التوصيل','titleEn':'Delivery zones',
    defaults:{zone_code:'',name_ar:'',name_en:'',fee:0,is_active:false,sort_order:0,estimated_days_ar:'',estimated_days_en:''},
    fields:[
      ['zone_code','رمز المنطقة','Zone code','text',true],['name_ar','اسم المنطقة بالعربية','Arabic name','text',true],
      ['name_en','Zone name in English','English name','text'],['fee','رسوم التوصيل بالدولار','Delivery fee (USD)','number'],
      ['estimated_days_ar','المدة بالعربية','Estimated delivery in Arabic','text'],['estimated_days_en','Estimated delivery in English','Estimated delivery in English','text'],
      ['sort_order','ترتيب العرض','Sort order','number'],['is_active','تفعيل المنطقة عند الدفع','Enable for checkout','checkbox']
    ]
  },
  coupons: {
    table:'coupons', title:'رموز الخصم','titleEn':'Coupons',
    defaults:{code:'',discount_type:'percent',value:0,minimum_order:0,max_uses:'',starts_at:'',expires_at:'',is_active:false},
    fields:[
      ['code','رمز الخصم','Coupon code','text',true],['discount_type','نوع الخصم','Discount type','select',false,[['percent','نسبة مئوية'],['fixed','مبلغ ثابت']]],
      ['value','قيمة الخصم','Discount value','number'],['minimum_order','الحد الأدنى للطلب','Minimum order (USD)','number'],
      ['max_uses','الحد الأقصى للاستخدام','Maximum uses','number'],['starts_at','يبدأ في','Starts at','datetime'],
      ['expires_at','ينتهي في','Expires at','datetime'],['is_active','تفعيل الرمز','Enable coupon','checkbox']
    ]
  }
};

const inboxConfig = {
  workshop_bookings:{title:'طلبات حجز الورش',table:'workshop_bookings',reference:'booking_ref',customer:'customer_name',phone:'phone',statuses:[['new','جديد'],['confirmed','مؤكد'],['waitlist','قائمة انتظار'],['completed','مكتمل'],['cancelled','ملغي']]},
  course_enrollments:{title:'طلبات الدورات',table:'course_enrollments',reference:'enrollment_ref',customer:'customer_name',phone:'phone',statuses:[['new','جديد'],['confirmed','مؤكد'],['completed','مكتمل'],['cancelled','ملغي']]},
  bulk_quotes:{title:'طلبات عروض الأسعار',table:'bulk_quotes',reference:'quote_ref',customer:'customer_name',phone:'phone',statuses:[['new','جديد'],['reviewing','قيد المراجعة'],['quoted','تم إرسال السعر'],['confirmed','مؤكد'],['completed','مكتمل'],['cancelled','ملغي']]}
};
const settingsFields = [
  ['brand_logo_url','شعار قطرة فن','Drop of Art logo','image'],
  ['hero_image_1','صورة الواجهة الرئيسية الأولى','Homepage image 1','image'],
  ['hero_image_2','صورة الواجهة الرئيسية الثانية','Homepage image 2','image'],
  ['hero_image_3','صورة الواجهة الرئيسية الثالثة','Homepage image 3','image'],
  ['whatsapp_number','رقم واتساب مع رمز البلد','WhatsApp phone','text'],
  ['whatsapp_greeting_ar','رسالة واتساب الافتراضية','WhatsApp greeting','textarea'],
  ['site_email','البريد الإلكتروني','Email','email'],
  ['site_address_ar','العنوان بالعربية','Address in Arabic','textarea'],
  ['site_address_en','Address in English','Address in English','textarea'],
  ['map_url','رابط الخريطة','Map URL','url'],
  ['studio_working_hours_ar','ساعات العمل بالعربية','Hours in Arabic','text'],
  ['studio_working_hours_en','Opening hours in English','Hours in English','text'],
  ['social_instagram_url','رابط Instagram','Instagram URL','url'],
  ['social_instagram_visible','إظهار أيقونة Instagram','Show Instagram icon','checkbox'],
  ['social_tiktok_url','رابط TikTok','TikTok URL','url'],
  ['social_tiktok_visible','إظهار أيقونة TikTok','Show TikTok icon','checkbox'],
  ['social_facebook_url','رابط Facebook','Facebook URL','url'],
  ['social_facebook_visible','إظهار أيقونة Facebook','Show Facebook icon','checkbox'],
  ['social_youtube_url','رابط YouTube','YouTube URL','url'],
  ['social_youtube_visible','إظهار أيقونة YouTube','Show YouTube icon','checkbox'],
  ['social_pinterest_url','رابط Pinterest','Pinterest URL','url'],
  ['social_pinterest_visible','إظهار أيقونة Pinterest','Show Pinterest icon','checkbox'],
  ['announcement_ar','شريط الإعلان بالعربية','Announcement in Arabic','text'],
  ['announcement_en','Announcement in English','Announcement in English','text'],
  ['about_title_ar','عنوان صفحة القصة بالعربية','About title Arabic','text'],
  ['about_title_en','About title English','About title English','text'],
  ['about_body_ar','قصة هديل بالعربية (نص قابل للتحرير)','About story Arabic','textarea'],
  ['about_body_en','About story in English','About story English','textarea'],
  ['about_values_ar','قيم الاستوديو بالعربية','Values Arabic','textarea'],
  ['about_values_en','Values in English','Values English','textarea'],
  ['about_process_ar','طريقة العمل بالعربية','Process Arabic','textarea'],
  ['about_process_en','Process in English','Process English','textarea'],
  ['delivery_policy_ar','سياسة التوصيل بالعربية','Delivery policy Arabic','textarea'],
  ['delivery_policy_en','Delivery policy in English','Delivery policy English','textarea'],
  ['returns_policy_ar','سياسة الاستبدال والتلف بالعربية','Returns and damage Arabic','textarea'],
  ['returns_policy_en','Returns and damage policy English','Returns policy English','textarea'],
  ['made_to_order_terms_ar','شروط الطلبات المصنوعة حسب الطلب بالعربية','Made-to-order terms Arabic','textarea'],
  ['made_to_order_terms_en','Made-to-order terms in English','Made-to-order terms English','textarea'],
  ['care_policy_ar','دليل العناية بالعربية','Care guide Arabic','textarea'],
  ['care_policy_en','Care guide English','Care guide English','textarea'],
  ['privacy_policy_ar','سياسة الخصوصية بالعربية','Privacy policy Arabic','textarea'],
  ['privacy_policy_en','Privacy policy English','Privacy policy English','textarea'],
  ['terms_ar','الشروط والأحكام بالعربية','Terms Arabic','textarea'],
  ['terms_en','Terms in English','Terms English','textarea'],
  ['lbp_exchange_rate','سعر صرف الدولار إلى الليرة (اختياري)','USD to LBP exchange rate (optional)','number'],
  ['free_shipping_threshold','حد التوصيل المجاني (0 لتعطيله)','Free shipping threshold (0 to disable)','number'],
  ['payment_cash_on_delivery_enabled','تفعيل الدفع عند الاستلام','Enable cash on delivery','checkbox'],
  ['payment_whish_manual_enabled','تفعيل Whish Money','Enable Whish Money','checkbox'],
  ['payment_bank_transfer_enabled','تفعيل التحويل المصرفي','Enable bank transfer','checkbox'],
  ['payment_omt_enabled','تفعيل OMT','Enable OMT','checkbox'],
  ['payment_cash_instructions','تعليمات الدفع نقداً','Cash payment instructions','textarea'],
  ['payment_whish_instructions','تعليمات Whish Money','Whish Money instructions','textarea'],
  ['payment_bank_instructions','تعليمات التحويل المصرفي','Bank transfer instructions','textarea'],
  ['payment_omt_instructions','تعليمات OMT','OMT instructions','textarea']
];

const emptyValue = field => {
  if(field[3]==='checkbox')return false;
  if(field[3]==='number')return 0;
  return '';
};
const toInputValue = (field,value) => {
  if(field[3]==='checkbox')return Boolean(value);
  if(field[3]==='datetime'&&value)return String(value).slice(0,16);
  if(field[3]==='lines'&&Array.isArray(value))return value.join('\n');
  return value??emptyValue(field);
};
const renderField = (field, draft, setDraft, extra={}) => {
  const [key,label,labelEn,type,required,options]=field;
  const value=draft[key]??emptyValue(field);
  if(type==='checkbox')return <label className="hadeel-admin-check" key={key}><input type="checkbox" checked={Boolean(value)} onChange={e=>setDraft(v=>({...v,[key]:e.target.checked}))}/><span>{label}</span></label>;
  if(type==='select')return <label key={key}>{extra.en?labelEn:label}<select required={Boolean(required)} value={value} onChange={e=>setDraft(v=>({...v,[key]:e.target.value}))}>{(options||[]).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>;
  const common={required:Boolean(required),value:value??'',onChange:e=>setDraft(v=>({...v,[key]:e.target.value})),dir:extra.dir||undefined};
  if(type==='textarea'||type==='lines')return <label className="hadeel-admin-full" key={key}>{extra.en?labelEn:label}<textarea rows={type==='lines'?4:3} {...common}/></label>;
  if(type==='image')return <label key={key}>{extra.en?labelEn:label}<input type="url" {...common} placeholder="https://…"/><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>extra.onFile?.(e.target.files?.[0]||null)}/></label>;
  return <label key={key}>{extra.en?labelEn:label}<input type={type==='datetime'?'datetime-local':type==='number'?'number':type==='email'?'email':type==='url'?'url':'text'} {...common}/></label>;
};

export default function HadeelAdminStudio({supabase,lang='ar'}){
  const en=lang==='en';
  const [tab,setTab]=useState('catalog');
  const [rows,setRows]=useState([]);
  const [loading,setLoading]=useState(false);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [editing,setEditing]=useState(null);
  const [draft,setDraft]=useState({});
  const [settings,setSettings]=useState({});
  const [imageFile,setImageFile]=useState(null);
  const [logoFile,setLogoFile]=useState(null);
  const [heroFiles,setHeroFiles]=useState({});
  const [search,setSearch]=useState('');

  const config=tableConfig[tab];
  const inbox=inboxConfig[tab];
  const currentFields=config?.fields||[];
  const counts=useMemo(()=>Object.fromEntries(Object.entries(inboxConfig).map(([key,cfg])=>[key,rows.filter(r=>r.status==='new').length])),[rows]);

  async function loadTab(next=tab){
    setLoading(true);setNotice('');
    try{
      if(next==='settings'){
        const {data,error}=await supabase.from('store_settings').select('key,value');
        if(error)throw error;setSettings(Object.fromEntries((data||[]).map(r=>[r.key,r.value])));
      }else if(next==='notifications'){
        const {data,error}=await supabase.from('admin_notifications').select('*').order('created_at',{ascending:false}).limit(200);
        if(error)throw error;setRows(data||[]);
      }else{
        const table=tableConfig[next]?.table||inboxConfig[next]?.table;
        if(!table)throw new Error('Unknown section');
        const {data,error}=await supabase.from(table).select('*').order('created_at',{ascending:false}).limit(300);
        if(error)throw error;setRows(data||[]);
      }
    }catch(error){setNotice('تعذّر تحميل البيانات: '+(error?.message||''));}
    finally{setLoading(false);}
  }
  useEffect(()=>{setEditing(null);setImageFile(null);if(tab==='catalog')setDraft({});else setDraft({...tableConfig[tab]?.defaults});loadTab(tab)},[tab]);
  function newRecord(){
    setEditing(null);setImageFile(null);
    const values={...(config?.defaults||{})};
    currentFields.forEach(field=>{if(values[field[0]]===undefined)values[field[0]]=emptyValue(field)});
    setDraft(values);
  }
  function editRecord(row){
    const values={...row};
    currentFields.forEach(field=>{values[field[0]]=toInputValue(field,row[field[0]])});
    setEditing(row.id);setImageFile(null);setDraft(values);
  }
  async function uploadImage(){
    if(!imageFile)return draft.cover_image_url||draft.image_url||'';
    if(!['image/jpeg','image/png','image/webp'].includes(imageFile.type))throw new Error('الصور المقبولة JPG أو PNG أو WebP فقط.');
    if(imageFile.size>5*1024*1024)throw new Error('حجم الصورة يجب ألا يتجاوز 5MB.');
    const ext=imageFile.type==='image/jpeg'?'jpg':imageFile.type==='image/png'?'png':'webp';
    const path='hadeel-studio/'+tab+'/'+crypto.randomUUID()+'.'+ext;
    const {error}=await supabase.storage.from('product-images').upload(path,imageFile,{contentType:imageFile.type,upsert:false});
    if(error)throw error;
    return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
  }
  async function saveRecord(e){
    e.preventDefault();if(!config||busy)return;setBusy(true);setNotice('');
    try{
      const payload={...draft};delete payload.id;
      for(const field of currentFields){
        const [key,, ,type]=field;
        if(type==='number')payload[key]=payload[key]===''?null:Number(payload[key]);
        if(type==='lines')payload[key]=String(payload[key]||'').split('\n').map(x=>x.trim()).filter(Boolean);
        if(type==='datetime')payload[key]=payload[key]?new Date(payload[key]).toISOString():null;
      }
      if(currentFields.some(f=>f[0]==='cover_image_url')&&imageFile)payload.cover_image_url=await uploadImage();
      if(currentFields.some(f=>f[0]==='image_url')&&imageFile)payload.image_url=await uploadImage();
      payload.updated_at=new Date().toISOString();
      const result=editing
        ?await supabase.from(config.table).update(payload).eq('id',editing)
        :await supabase.from(config.table).insert(payload);
      if(result.error)throw result.error;
      setNotice(en?'Saved successfully.':'تم الحفظ بنجاح.');newRecord();await loadTab(tab);
    }catch(error){setNotice('تعذّر الحفظ: '+(error?.message||''));}
    finally{setBusy(false);}
  }
  async function deleteRecord(row){
    if(!window.confirm(en?'Delete this record?':'هل تريدين حذف هذا السجل؟'))return;
    setBusy(true);const {error}=await supabase.from(config.table).delete().eq('id',row.id);setBusy(false);
    if(error){setNotice('تعذّر الحذف: '+error.message);return;}
    setRows(current=>current.filter(item=>item.id!==row.id));if(editing===row.id)newRecord();
  }
  async function setInboxStatus(row,status){
    setBusy(true);const {error}=await supabase.from(inbox.table).update({status}).eq('id',row.id);setBusy(false);
    if(error){setNotice('تعذّر تحديث الحالة: '+error.message);return;}
    setRows(current=>current.map(item=>item.id===row.id?{...item,status}:item));
  }
  async function markAllNotificationsRead(){
    const unread=rows.filter(row=>!row.is_read);
    if(!unread.length)return;
    setBusy(true);
    const {error}=await supabase.from('admin_notifications').update({is_read:true}).in('id',unread.map(row=>row.id));
    setBusy(false);
    if(error){setNotice('تعذّر تحديث التنبيهات: '+error.message);return;}
    setRows(current=>current.map(row=>({...row,is_read:true})));
  }
  async function saveSettings(e){
    e.preventDefault();setBusy(true);setNotice('');
    try{
      const next={...settings};
      if(logoFile){
        if(!['image/jpeg','image/png','image/webp'].includes(logoFile.type))throw new Error('صيغة الشعار يجب أن تكون JPG أو PNG أو WebP.');
        if(logoFile.size>5*1024*1024)throw new Error('حجم الشعار يجب ألا يتجاوز 5MB.');
        const ext=logoFile.type==='image/jpeg'?'jpg':logoFile.type==='image/png'?'png':'webp';
        const path='hadeel-studio/brand/'+crypto.randomUUID()+'.'+ext;
        const {error:uploadError}=await supabase.storage.from('product-images').upload(path,logoFile,{contentType:logoFile.type,upsert:false});
        if(uploadError)throw uploadError;
        next.brand_logo_url=supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
      }
      for(const [key,file] of Object.entries(heroFiles)){
        if(!file)continue;
        if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('صيغة صور الواجهة يجب أن تكون JPG أو PNG أو WebP.');
        if(file.size>5*1024*1024)throw new Error('حجم كل صورة يجب ألا يتجاوز 5MB.');
        const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
        const path='hadeel-studio/hero/'+key+'-'+crypto.randomUUID()+'.'+ext;
        const {error:uploadError}=await supabase.storage.from('product-images').upload(path,file,{contentType:file.type,upsert:false});
        if(uploadError)throw uploadError;
        next[key]=supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
      }
      const values=settingsFields.map(([key,,,type])=>({key,value:type==='checkbox'?(next[key]===true||next[key]==='true'?'true':'false'):String(next[key]??'')}));
      const {error}=await supabase.from('store_settings').upsert(values,{onConflict:'key'});
      if(error)throw error;
      setSettings(next);setLogoFile(null);setHeroFiles({});setNotice(en?'Settings saved.':'تم حفظ إعدادات الموقع.');
    }catch(error){setNotice('تعذّر حفظ الإعدادات: '+error.message);}
    finally{setBusy(false);}
  }
  const filtered=rows.filter(row=>!search||JSON.stringify(row).toLowerCase().includes(search.toLowerCase()));
  const tabs=[
    ['catalog','تفاصيل المنتجات','Product details',Package],
    ['workshops','الورش','Workshops',CalendarDays],
    ['workshop_bookings','حجوزات الورش','Workshop bookings',Users],
    ['courses','الدورات','Courses',BookOpen],
    ['course_enrollments','تسجيلات الدورات','Course enrolments',Users],
    ['blog_posts','المقالات','Articles',FileText],
    ['gallery_items','المعرض','Gallery',ImageIcon],
    ['faqs','الأسئلة الشائعة','FAQs',ClipboardList],
    ['delivery_zones','مناطق التوصيل','Delivery zones',MapPin],
    ['coupons','رموز الخصم','Coupons',Tag],
    ['bulk_quotes','عروض الأسعار','Quote requests',ClipboardList],
    ['notifications','التنبيهات','Notifications',Bell],
    ['settings','إعدادات هديل','Hadeel settings',Settings]
  ];
  const inboxStatus=(key,status)=>{
    const map=inboxConfig[key];return map?.statuses.find(x=>x[0]===status)?.[1]||status;
  };
  return <section className="admin-content hadeel-admin-studio">
    <div className="hadeel-admin-title"><div><span className="admin-kicker">HADEEL · CONTENT & STORE</span><h1>{en?'Hadeel studio manager':'إدارة استوديو هديل'}</h1><p>{en?'Manage workshops, articles, gallery, delivery, booking requests and bilingual settings.':'إدارة الورش والمقالات والمعرض ومناطق التوصيل والحجوزات والإعدادات بالعربية والإنجليزية.'}</p></div><button type="button" className="admin-refresh" onClick={()=>loadTab(tab)}><LoaderCircle size={15}/> {en?'Refresh':'تحديث'}</button></div>
    <div className="hadeel-admin-tabs">{tabs.map(([key,label,labelEn,Icon])=><button key={key} type="button" className={tab===key?'active':''} onClick={()=>{setTab(key);setSearch('');setEditing(null);setImageFile(null);}}><Icon size={16}/><span>{en?labelEn:label}{key==='notifications'&&rows.filter(row=>!row.is_read).length>0?' · '+rows.filter(row=>!row.is_read).length:''}</span></button>)}</div>
    {notice&&<div className="admin-banner" role="status">{notice}<button type="button" onClick={()=>setNotice('')}><X size={15}/></button></div>}
    {tab==='settings'?<form className="admin-panel hadeel-admin-settings" onSubmit={saveSettings}><div className="admin-panel-head"><div><h2>{en?'Contact, brand and policies':'التواصل والهوية والسياسات'}</h2><p>{en?'Only filled social URLs are shown on the public site.':'لا تظهر أيقونة اجتماعية إلا عند إدخال رابطها هنا.'}</p></div></div><div className="hadeel-admin-form-grid">{settingsFields.map(([key,label,labelEn,type])=>{
      const value=settings[key]??(type==='checkbox'?false:'');
      if(type==='checkbox')return <label className="hadeel-admin-check" key={key}><input type="checkbox" checked={value===true||value==='true'} onChange={e=>setSettings(s=>({...s,[key]:e.target.checked?'true':'false'}))}/><span>{en?labelEn:label}</span></label>;
      if(type==='image'){const file=key==='brand_logo_url'?logoFile:heroFiles[key];return <label className="hadeel-admin-full" key={key}>{en?labelEn:label}<input type="url" dir="ltr" placeholder="https://…" value={value} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))}/><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const selected=e.target.files?.[0]||null;if(key==='brand_logo_url')setLogoFile(selected);else setHeroFiles(s=>({...s,[key]:selected}));}}/>{file&&<small>{file.name}</small>}</label>;}
      return <label className={type==='textarea'?'hadeel-admin-full':''} key={key}>{en?labelEn:label}{type==='textarea'?<textarea rows="3" value={value} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))}/>:<input type={type==='number'?'number':type==='email'?'email':type==='url'?'url':'text'} dir={type==='url'||type==='email'?'ltr':undefined} value={value} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))}/>}</label>;
    })}</div><button className="admin-primary" disabled={busy||(tab==='catalog'&&!editing)}><Save size={16}/>{busy?(en?'Saving…':'جارٍ الحفظ…'):(en?'Save settings':'حفظ الإعدادات')}</button></form>
    :tab==='notifications'?<div className="admin-panel"><div className="hadeel-admin-list-head"><div><h2>{en?'Studio notifications':'تنبيهات الاستوديو'}</h2><p>{en?rows.filter(row=>!row.is_read).length+' unread':'لديك '+rows.filter(row=>!row.is_read).length+' تنبيهات غير مقروءة'}</p></div><button className="admin-primary" type="button" onClick={markAllNotificationsRead} disabled={busy||rows.every(row=>row.is_read)}>{en?'Mark all read':'تحديد الكل كمقروء'}</button></div>{loading?<p>{en?'Loading…':'جارٍ التحميل…'}</p>:filtered.length===0?<div className="admin-empty-state">{en?'No notifications yet.':'لا توجد تنبيهات بعد.'}</div>:<div className="hadeel-admin-records">{filtered.map(row=><article className={row.is_read?'':'hadeel-notification-unread'} key={row.id}><div><b>{en?row.title_en:row.title_ar}</b><p>{en?row.detail_en:row.detail_ar}</p><small>{new Date(row.created_at).toLocaleString(en?'en-US':'ar-LB')}</small></div><div className="hadeel-admin-record-actions">{!row.is_read&&<button type="button" className="admin-text-button" onClick={async()=>{const {error}=await supabase.from('admin_notifications').update({is_read:true}).eq('id',row.id);if(error)setNotice(error.message);else setRows(current=>current.map(item=>item.id===row.id?{...item,is_read:true}:item));}}>{en?'Mark read':'تحديد كمقروء'}</button>}</div></article>)}</div>}</div>
    :inbox?<div className="admin-panel"><div className="hadeel-admin-list-head"><h2>{en?inbox.title:inbox.title}</h2><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={en?'Search name, phone or reference':'بحث بالاسم أو الهاتف أو المرجع'}/></div>{loading?<p>{en?'Loading…':'جارٍ التحميل…'}</p>:filtered.length===0?<div className="admin-empty-state">{en?'No requests yet.':'لا توجد طلبات بعد.'}</div>:<div className="hadeel-admin-records">{filtered.map(row=><article key={row.id}><div><b>{row[inbox.customer]} · {row[inbox.reference]}</b><p dir="ltr">{row[inbox.phone]}</p><small>{new Date(row.created_at).toLocaleString(en?'en-US':'ar-LB')}</small>{row.notes&&<p>{row.notes}</p>}{row.details&&<p>{row.details}</p>}</div><div className="hadeel-admin-record-actions"><select value={row.status} onChange={e=>setInboxStatus(row,e.target.value)}>{inbox.statuses.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><a href={'https://wa.me/'+String(row.phone||'').replace(/[^0-9]/g,'')} target="_blank" rel="noreferrer">WhatsApp</a></div></article>)}</div>}</div>
    :<div className="hadeel-admin-module">
      <form className="admin-panel" onSubmit={saveRecord}><div className="admin-panel-head"><div><h2>{editing?(en?'Edit record':'تعديل سجل'):(en?'Create a record':'إضافة سجل جديد')}</h2><p>{tab==='catalog'?(en?'Select a product from the list to edit stock mode, lead time, variants and verification. Create products in the Products section.':'اختاري منتجاً من القائمة لتعديل طريقة التوفر ومدة التجهيز والخيارات والتحقق. أضيفي المنتج الأساسي من قسم المنتجات.'):(en?'Drafts and sample content stay hidden until you publish them.':'المسودات والمحتوى التجريبي لا يظهران للزوار حتى نشرهما.')}</p></div></div><div className="hadeel-admin-form-grid">{currentFields.filter(f=>f[0]!=='id').map(field=>renderField(field,draft,setDraft,{en,onFile:setImageFile}))}</div><div className="hadeel-admin-form-actions"><button type="submit" className="admin-primary" disabled={busy}><Save size={16}/>{busy?(en?'Saving…':'جارٍ الحفظ…'):(en?'Save record':'حفظ السجل')}</button><button type="button" className="admin-text-button" onClick={newRecord}>{en?'Clear form':'مسح النموذج'}</button></div></form>
      <div className="admin-panel"><div className="hadeel-admin-list-head"><h2>{en?'Saved records':'السجلات المحفوظة'}</h2><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={en?'Search records':'بحث في السجلات'}/></div>{loading?<p>{en?'Loading…':'جارٍ التحميل…'}</p>:filtered.length===0?<div className="admin-empty-state">{en?'No records saved yet.':'لا توجد سجلات محفوظة بعد.'}</div>:<div className="hadeel-admin-records">{filtered.map(row=><article key={row.id}><div><b>{row.title_ar||row.name_ar||row.question_ar||row.code||row.zone_code||row.name_en||row.id}</b><p>{row.title_en||row.name_en||row.question_en||row.slug||row.category||row.zone_code||''}</p><small>{row.is_sample?'نموذج تجريبي · ':''}{row.status|| (row.is_active?'مفعّل':'')}{row.status==='published'?' · منشور':''}</small></div><div className="hadeel-admin-record-actions"><button type="button" className="admin-text-button" onClick={()=>editRecord(row)}><Pencil size={15}/> {en?'Edit':'تعديل'}</button>{tab!=='catalog'&&<button type="button" className="admin-text-button danger" onClick={()=>deleteRecord(row)}><Trash2 size={15}/> {en?'Delete':'حذف'}</button>}</div></article>)}</div>}</div>
    </div>}
  </section>;
}

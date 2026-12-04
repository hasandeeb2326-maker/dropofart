import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Plus, Search,
  Pencil, Trash2, X, Menu, Image as ImageIcon, MessageCircle, RefreshCw,
  CheckCircle2, Clock3, Truck, CircleDollarSign, LockKeyhole, Eye, EyeOff
} from 'lucide-react';

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(value || 0));
const categoriesFallback = ['فن الجفصين','عالم الريزن','إبداعات الكونكريت','الشموع الفنية','ديكورات المنزل','الهدايا المخصصة','توزيعات الأعراس والخطوبة','تنسيقات وتجفيف الورد','ديكورات ولوحات جدارية','بوكسات الأنشطة والإبداع'];
const statusLabels = { new: 'جديد', confirmed: 'تم التأكيد', preparing: 'قيد التجهيز', shipped: 'تم الشحن', completed: 'مكتمل', cancelled: 'ملغي' };

export default function AdminDashboard({ supabase, session, isOwner, email, setEmail, password, setPassword, notice, setNotice, busy, setBusy, signIn, signOut, loadProducts }) {
  const [section, setSection] = useState('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [adminProducts, setAdminProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [whatsapp, setWhatsapp] = useState('+961 78 785 644');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name_ar: '', description_ar: '', price: '', stock_quantity: '0', category: categoriesFallback[0], image_url: '', is_available: true, status: 'published' });

  async function refresh() {
    if (!supabase || !isOwner) return;
    setBusy(true);
    const [p, o, c, w] = await Promise.all([
      supabase.from('products').select('*, product_images(url,is_main), categories(name_ar)').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('categories').select('id,name_ar').eq('is_active', true).order('sort_order'),
      supabase.from('store_settings').select('value').eq('key', 'whatsapp_number').maybeSingle()
    ]);
    if (p.error) setNotice('تعذّر تحميل المنتجات: ' + p.error.message);
    else setAdminProducts((p.data || []).map(x => ({ ...x, image_url: x.product_images?.find(i => i.is_main)?.url || x.product_images?.[0]?.url || '', category: x.categories?.name_ar || '' })));
    if (o.error) setNotice('تعذّر تحميل الطلبات: ' + o.error.message);
    else setOrders(o.data || []);
    if (!c.error) setCategories(c.data || []);
    if (!w.error && w.data?.value) setWhatsapp(w.data.value);
    setBusy(false);
  }

  useEffect(() => { refresh(); }, [isOwner]);

  const visibleProducts = useMemo(() => adminProducts.filter(p => {
    const matches = (p.name_ar || '').toLowerCase().includes(search.toLowerCase());
    const status = filter === 'all' || (filter === 'published' && p.status === 'published') || (filter === 'draft' && p.status === 'draft') || (filter === 'unavailable' && !p.is_available);
    return matches && status;
  }), [adminProducts, search, filter]);

  function resetForm() {
    setEditing(null);
    setForm({ name_ar: '', description_ar: '', price: '', stock_quantity: '0', category: categories[0]?.name_ar || categoriesFallback[0], image_url: '', is_available: true, status: 'published' });
  }

  function editProduct(p) {
    setEditing(p.id);
    setForm({ name_ar: p.name_ar || '', description_ar: p.description_ar || '', price: String(p.price ?? ''), stock_quantity: String(p.stock_quantity ?? 0), category: p.category || categoriesFallback[0], image_url: p.image_url || '', is_available: p.is_available !== false, status: p.status || 'draft' });
    setSection('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const category = categories.find(c => c.name_ar === form.category);
    const payload = {
      name_ar: form.name_ar.trim(),
      description_ar: form.description_ar.trim(),
      price: Number(form.price),
      stock_quantity: Number(form.stock_quantity),
      category_id: category?.id || null,
      is_available: Boolean(form.is_available),
      status: form.status
    };
    const result = editing
      ? await supabase.from('products').update(payload).eq('id', editing).select('id').single()
      : await supabase.from('products').insert(payload).select('id').single();
    if (result.error) {
      setNotice('لم يتم حفظ المنتج: ' + result.error.message);
      setBusy(false);
      return;
    }
    if (form.image_url.trim()) {
      const del = await supabase.from('product_images').delete().eq('product_id', result.data.id);
      const img = await supabase.from('product_images').insert({ product_id: result.data.id, url: form.image_url.trim(), is_main: true, sort_order: 0 });
      if (img.error) setNotice('حُفظ المنتج لكن الصورة لم تُحفظ: ' + img.error.message);
    } else if (editing) {
      await supabase.from('product_images').delete().eq('product_id', result.data.id);
    }
    setNotice(editing ? 'تم تحديث المنتج بنجاح.' : 'تمت إضافة المنتج بنجاح.');
    resetForm();
    await refresh();
    await loadProducts?.();
    setBusy(false);
  }

  async function deleteProduct(id) {
    if (!window.confirm('هل تريد حذف هذا المنتج نهائياً؟')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    setNotice(error ? 'تعذّر حذف المنتج: ' + error.message : 'تم حذف المنتج.');
    if (!error) { await refresh(); await loadProducts?.(); }
  }

  async function updateOrder(id, status) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id);
    if (error) setNotice('تعذّر تحديث الطلب: ' + error.message);
    else setOrders(old => old.map(o => o.id === id ? { ...o, status } : o));
  }

  async function saveSettings(e) {
    e.preventDefault();
    const { error } = await supabase.from('store_settings').upsert({ key: 'whatsapp_number', value: whatsapp.trim() }, { onConflict: 'key' });
    setNotice(error ? 'تعذّر حفظ الإعدادات: ' + error.message : 'تم حفظ رقم واتساب.');
  }

  async function resetPassword() {
    if (!email.trim()) { setNotice('اكتب البريد الإلكتروني أولاً لإرسال رابط الاستعادة.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + '/admin' });
    setBusy(false);
    setNotice(error ? 'تعذّر إرسال رابط الاستعادة: ' + error.message : 'إذا كان البريد مسجلاً، سيصلك رابط إعادة تعيين كلمة المرور.');
  }

  if (!session || !isOwner) return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <a className="admin-login-back" href="/">← العودة إلى المتجر</a>
        <div className="admin-logo">ق</div>
        <span className="admin-kicker">DROP OF ART · PRIVATE SPACE</span>
        <h1>أهلاً هاديل</h1>
        <p className="admin-login-intro">سجّلي الدخول إلى مساحة إدارة قطرة فن.</p>
        <form onSubmit={signIn}>
          <label>البريد الإلكتروني<input type="email" autoComplete="username" required placeholder="name@example.com" value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>كلمة المرور<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /><button type="button" onClick={() => setShowPassword(v => !v)} aria-label="إظهار كلمة المرور">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
          <button className="admin-primary admin-login-submit" disabled={busy}>{busy ? 'جارٍ التحقق…' : 'تسجيل الدخول'}</button>
        </form>
        <button className="admin-forgot" type="button" onClick={resetPassword} disabled={busy}>نسيت كلمة المرور؟ إرسال رابط استعادة</button>
        {notice && <p className="admin-notice" role="status">{notice}</p>}
        <small className="admin-login-foot"><LockKeyhole size={13}/> دخول خاص بالمالكة فقط · لا يوجد تسجيل عام</small>
      </div>
    </main>
  );

  const nav = [
    { id: 'overview', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'products', label: 'المنتجات', icon: Package },
    { id: 'orders', label: 'الطلبات', icon: ShoppingCart },
    { id: 'settings', label: 'الإعدادات', icon: Settings }
  ];
  const newOrders = orders.filter(o => o.status === 'new').length;
  const revenue = orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + Number(o.total || 0), 0);

  return (
    <div className="admin-app" dir="rtl">
      <aside className={'admin-sidebar ' + (mobileNav ? 'is-open' : '')}>
        <div className="admin-side-brand"><span className="admin-side-mark">ق</span><div><b>قطرة فن</b><small>DROP OF ART</small></div></div>
        <div className="admin-side-label">مساحة الإدارة</div>
        <nav className="admin-side-nav">
          {nav.map(item => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => { setSection(item.id); setMobileNav(false); }}><item.icon size={18}/><span>{item.label}</span>{item.id === 'orders' && newOrders > 0 && <i>{newOrders}</i>}</button>)}
        </nav>
        <div className="admin-side-bottom">
          <div className="admin-owner"><span>هـ</span><div><b>المالكة</b><small>{session.user?.email}</small></div></div>
          <button className="admin-logout" onClick={signOut}><LogOut size={17}/> تسجيل الخروج</button>
          <a href="/" className="admin-view-store">← عرض المتجر</a>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-toolbar">
          <button className="admin-mobile-toggle" onClick={() => setMobileNav(v => !v)}><Menu/></button>
          <div><span>DROP OF ART / ADMIN</span><b>{nav.find(n => n.id === section)?.label}</b></div>
          <button className="admin-refresh" onClick={refresh} disabled={busy}><RefreshCw size={16}/> تحديث البيانات</button>
        </header>

        {notice && <div className="admin-banner" role="status">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}

        {section === 'overview' && <section className="admin-content">
          <div className="admin-welcome"><div><span className="admin-kicker">مساء الإبداع</span><h1>مرحباً بعودتك، هاديل <span>✦</span></h1><p>هذه نظرة سريعة على حركة متجرك اليوم.</p></div><button className="admin-primary" onClick={() => { resetForm(); setSection('products'); }}><Plus size={17}/> إضافة منتج</button></div>
          <div className="admin-metrics">
            <article><span className="metric-icon sage"><Package/></span><small>كل المنتجات</small><b>{adminProducts.length}</b><em>منتجات محفوظة في المتجر</em></article>
            <article><span className="metric-icon gold"><ShoppingCart/></span><small>كل الطلبات</small><b>{orders.length}</b><em>{newOrders} طلبات جديدة</em></article>
            <article><span className="metric-icon rose"><Clock3/></span><small>بانتظار المتابعة</small><b>{newOrders}</b><em>تحتاج إلى مراجعة</em></article>
            <article><span className="metric-icon dark"><CircleDollarSign/></span><small>مبيعات مكتملة</small><b>{money(revenue)}</b><em>من الطلبات المكتملة فقط</em></article>
          </div>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>أحدث الطلبات</h2><p>تابعي الطلبات الواردة من الزبائن.</p></div><button className="admin-text-button" onClick={() => setSection('orders')}>عرض الكل ←</button></div>
            {orders.length === 0 ? <div className="admin-empty"><ShoppingCart/><b>لا توجد طلبات بعد</b><span>ستظهر الطلبات هنا عند وصولها.</span></div> : orders.slice(0, 5).map(o => <div className="admin-order-line" key={o.id}><div><b>{o.customer_name || 'زبون'}</b><small>{o.order_number || o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleDateString('ar-LB')}</small></div><strong>{money(o.total)}</strong><span className={'order-status status-' + o.status}>{statusLabels[o.status] || o.status}</span></div>)}
          </div>
          <div className="admin-shortcuts"><button onClick={() => setSection('products')}><Package/> إدارة المنتجات <span>←</span></button><button onClick={() => setSection('settings')}><MessageCircle/> إعدادات التواصل <span>←</span></button></div>
        </section>}

        {section === 'products' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">كتالوج قطرة فن</span><h1>إدارة المنتجات</h1><p>أضيفي القطع الفنية وعدّلي تفاصيلها وتوفّرها.</p></div></div>
          <form className="admin-panel admin-product-editor" onSubmit={saveProduct}>
            <div className="admin-panel-head"><div><h2>{editing ? 'تعديل بيانات المنتج' : 'إضافة قطعة جديدة'}</h2><p>الحقول الأساسية مطلوبة، ويمكن ترك الصورة فارغة.</p></div>{editing && <button type="button" className="admin-text-button" onClick={resetForm}>إلغاء التعديل</button>}</div>
            <div className="admin-form-grid">
              <label>اسم القطعة<input required value={form.name_ar} onChange={e => setForm({ ...form, name_ar: e.target.value })} placeholder="مثلاً: مزهرية ريزن يدوية"/></label>
              <label>السعر بالدولار<input type="number" min="0" step="0.01" required value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00"/></label>
              <label>الكمية المتوفرة<input type="number" min="0" step="1" required value={form.stock_quantity} onChange={e => setForm({ ...form, stock_quantity: e.target.value })}/></label>
              <label>التصنيف<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{(categories.length ? categories.map(c => c.name_ar) : categoriesFallback).map(c => <option key={c}>{c}</option>)}</select></label>
              <label className="admin-full">رابط صورة المنتج<input type="url" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://…"/></label>
              <label className="admin-full">وصف القطعة<textarea rows="3" value={form.description_ar} onChange={e => setForm({ ...form, description_ar: e.target.value })} placeholder="اكتبي وصفاً قصيراً للقطعة…"/></label>
            </div>
            <div className="admin-editor-footer"><label className="admin-check"><input type="checkbox" checked={form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked })}/> متوفر للطلب</label><label className="admin-check"><input type="checkbox" checked={form.status === 'published'} onChange={e => setForm({ ...form, status: e.target.checked ? 'published' : 'draft' })}/> نشر المنتج في المتجر</label><button className="admin-primary" disabled={busy}><Plus size={17}/>{busy ? 'جارٍ الحفظ…' : editing ? 'حفظ التعديلات' : 'حفظ المنتج'}</button></div>
          </form>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>قائمة المنتجات <span className="admin-count">{adminProducts.length}</span></h2><p>كل المنتجات، بما فيها المسودات وغير المتوفرة.</p></div></div>
            <div className="admin-product-tools"><label className="admin-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحثي عن منتج…"/></label><select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">كل الحالات</option><option value="published">منشور</option><option value="draft">مسودة</option><option value="unavailable">غير متوفر</option></select></div>
            {visibleProducts.length === 0 ? <div className="admin-empty"><ImageIcon/><b>لا توجد منتجات مطابقة</b><span>أضيفي أول قطعة من النموذج أعلاه.</span></div> : visibleProducts.map(p => <div className="admin-product-row" key={p.id}><div className="admin-product-thumb">{p.image_url ? <img src={p.image_url} alt=""/> : <ImageIcon/>}</div><div className="admin-product-data"><b>{p.name_ar}</b><small>{p.category || 'بدون تصنيف'} · الكمية: {p.stock_quantity}</small><span className={p.status === 'published' ? 'product-published' : 'product-draft'}>{p.status === 'published' ? 'منشور' : 'مسودة'} · {p.is_available ? 'متوفر' : 'غير متوفر'}</span></div><strong>{money(p.price)}</strong><button className="admin-icon-button" onClick={() => editProduct(p)} aria-label="تعديل"><Pencil size={17}/></button><button className="admin-icon-button delete" onClick={() => deleteProduct(p.id)} aria-label="حذف"><Trash2 size={17}/></button></div>)}
          </div>
        </section>}

        {section === 'orders' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">طلبات الزبائن</span><h1>إدارة الطلبات</h1><p>راجعي الطلبات وحدثي حالتها مع كل خطوة.</p></div></div>
          <div className="admin-panel">
            <div className="admin-panel-head"><div><h2>جميع الطلبات <span className="admin-count">{orders.length}</span></h2></div></div>
            {orders.length === 0 ? <div className="admin-empty"><ShoppingCart/><b>لا توجد طلبات بعد</b><span>الطلبات المسجلة ستظهر هنا.</span></div> : orders.map(o => <article className="admin-order-card" key={o.id}><div className="admin-order-card-head"><div><b>{o.customer_name || 'زبون'}</b><small>{o.order_number || o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString('ar-LB')}</small></div><strong>{money(o.total)}</strong></div><div className="admin-order-details"><span>{o.phone || 'لا يوجد رقم هاتف'}</span><span>{o.city || o.address || 'لا يوجد عنوان'}</span></div><div className="admin-order-bottom"><span className={'order-status status-' + o.status}>{statusLabels[o.status] || o.status}</span><select aria-label="تغيير حالة الطلب" value={o.status} onChange={e => updateOrder(o.id, e.target.value)}>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></article>)}
          </div>
        </section>}

        {section === 'settings' && <section className="admin-content">
          <div className="admin-page-title"><div><span className="admin-kicker">إعدادات المتجر</span><h1>التواصل والإعدادات</h1><p>عدّلي بيانات التواصل التي تظهر للزبائن.</p></div></div>
          <form className="admin-panel admin-settings-form" onSubmit={saveSettings}>
            <div className="admin-panel-head"><div><h2><MessageCircle size={19}/> رقم واتساب المتجر</h2><p>يُستخدم في أزرار التواصل وإتمام الطلب عبر واتساب.</p></div></div>
            <label>رقم واتساب مع رمز البلد<input dir="ltr" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+961 78 785 644"/></label>
            <button className="admin-primary" disabled={busy}>حفظ الإعدادات</button>
          </form>
          <div className="admin-security-note"><LockKeyhole/><div><b>حساب المالكة محمي</b><p>الدخول متاح للحساب المضاف إلى قائمة المالكين في قاعدة البيانات فقط.</p></div></div>
        </section>}
      </main>
    </div>
  );
}

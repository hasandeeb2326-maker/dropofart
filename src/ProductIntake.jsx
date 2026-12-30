import React, { useEffect, useMemo, useState } from 'react';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 20;

function ProductIntake({
  supabase, session, isOwner, email, setEmail, otpSent, notice, busy,
  signInWithEmail, verifyOwnerOtp, signOut, lang = 'ar'
}) {
  const isAr = lang !== 'en';
  const [otp, setOtp] = useState('');
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const previews = useMemo(() => files.map(file => ({
    file,
    url: URL.createObjectURL(file),
    key: [file.name, file.size, file.lastModified].join('-')
  })), [files]);

  useEffect(() => () => previews.forEach(item => URL.revokeObjectURL(item.url)), [previews]);

  const t = (ar, en) => isAr ? ar : en;

  function addFiles(event) {
    const incoming = Array.from(event.target.files || []);
    event.target.value = '';
    setError('');
    setMessage('');
    const combined = [...files, ...incoming];
    if (combined.length > MAX_FILES) {
      setError(t('الحد الأقصى 20 صورة لكل منتج.', 'Choose up to 20 photos per product.'));
      return;
    }
    const invalid = incoming.find(file => !ALLOWED_TYPES.has(file.type) || file.size > MAX_FILE_BYTES);
    if (invalid) {
      setError(t('الصور المقبولة JPG أو PNG أو WebP، وحجم الصورة الواحدة حتى 15MB.', 'Use JPG, PNG or WebP images up to 15MB each.'));
      return;
    }
    setFiles(combined);
  }

  function removeFile(key) {
    setFiles(current => current.filter(file => [file.name, file.size, file.lastModified].join('-') !== key));
  }

  async function submitPhotos(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!supabase || !isOwner || !session?.user?.id) {
      setError(t('يجب تسجيل الدخول بحساب المالكة أولاً.', 'Sign in with the store owner account first.'));
      return;
    }
    if (!files.length) {
      setError(t('اختاري صور المنتج أولاً.', 'Choose product photos first.'));
      return;
    }

    setUploading(true);
    setProgress(0);
    const productId = crypto.randomUUID();
    const uploadedPaths = [];
    let productCreated = false;
    try {
      const productResult = await supabase.from('products').insert({
        id: productId,
        name_ar: 'بانتظار تجهيز الوصف',
        name_en: 'Awaiting product description',
        description_ar: null,
        description_en: null,
        slug: 'intake-' + productId.slice(0, 12),
        price: 0,
        stock_quantity: 0,
        is_available: false,
        status: 'draft',
        is_sample: false,
        handmade_note_ar: note.trim() || null
      }).select('id').single();
      if (productResult.error) throw productResult.error;
      productCreated = true;

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const safeName = file.name.replace(/[^a-z0-9._-]/gi, '-').slice(-72) || 'photo';
        const path = 'owner-intake/' + session.user.id + '/' + productId + '/' +
          String(index + 1).padStart(2, '0') + '-' + crypto.randomUUID() + '-' + safeName;
        const upload = await supabase.storage.from('product-images').upload(path, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type
        });
        if (upload.error) throw upload.error;
        uploadedPaths.push(path);
        const publicUrl = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
        const imageRow = await supabase.from('product_images').insert({
          product_id: productId,
          url: publicUrl,
          storage_path: path,
          sort_order: index,
          is_main: index === 0
        });
        if (imageRow.error) throw imageRow.error;
        setProgress(Math.round(((index + 1) / files.length) * 100));
      }

      setMessage(t(
        'وصلت الصور وحُفظ المنتج كمسودة خاصة بالمتجر. لن يظهر للزبائن قبل تجهيز الوصف وإضافة السعر والنشر.',
        'Photos received. The item is saved as a store draft and will not appear to customers until its description and price are ready and it is published.'
      ));
      setFiles([]);
      setNote('');
      setProgress(100);
    } catch (uploadError) {
      if (uploadedPaths.length) {
        await supabase.storage.from('product-images').remove(uploadedPaths);
        await supabase.from('product_images').delete().eq('product_id', productId);
      }
      if (productCreated) await supabase.from('products').delete().eq('id', productId);
      setError(uploadError?.message || t('تعذّر رفع الصور. حاولي مرة أخرى.', 'Could not upload the photos. Please try again.'));
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="doa-intake" dir={isAr ? 'rtl' : 'ltr'} lang={isAr ? 'ar' : 'en'}>
      <style>{`
        .doa-intake{min-height:100vh;background:#faf5ec;color:#4a3b2f;padding:26px 16px 56px;font-family:inherit}
        .doa-intake *{box-sizing:border-box}
        .doa-intake-shell{width:min(760px,100%);margin:0 auto}
        .doa-intake-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:32px}
        .doa-intake-brand{font-weight:700;letter-spacing:.04em;font-size:14px;color:#4a3b2f;text-decoration:none}
        .doa-intake-link{border:1px solid rgba(74,59,47,.25);border-radius:3px;background:transparent;color:inherit;padding:9px 12px;text-decoration:none;font:inherit;font-size:12px;cursor:pointer}
        .doa-intake-panel{background:#fffdf9;border:1px solid rgba(74,59,47,.14);padding:clamp(22px,5vw,42px);box-shadow:0 16px 40px rgba(56,43,32,.06)}
        .doa-intake-kicker{color:#8e5b3f;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
        .doa-intake h1{font-size:clamp(28px,5vw,42px);line-height:1.2;margin:12px 0}
        .doa-intake-lead{color:#75685a;line-height:1.9;font-size:14px;margin:0 0 24px}
        .doa-intake-help{background:#f1e8dc;border-inline-start:3px solid #8e5b3f;padding:13px 15px;color:#594a3d;font-size:13px;line-height:1.8;margin:22px 0}
        .doa-intake-label{display:block;font-size:13px;font-weight:700;margin:18px 0 8px}
        .doa-intake-input,.doa-intake-textarea{display:block;width:100%;min-height:48px;border:1px solid rgba(74,59,47,.22);border-radius:3px;background:#fff;padding:12px 14px;color:#4a3b2f;font:inherit}
        .doa-intake-textarea{min-height:78px;resize:vertical}
        .doa-intake-button{display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;border:1px solid #4a3b2f;background:#4a3b2f;color:#fff;padding:0 20px;border-radius:3px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
        .doa-intake-button:disabled{opacity:.48;cursor:not-allowed}
        .doa-intake-secondary{border:1px solid rgba(74,59,47,.25);background:transparent;color:#4a3b2f}
        .doa-intake-file{display:block;border:1.5px dashed rgba(74,59,47,.35);padding:24px 16px;text-align:center;background:#faf5ec;cursor:pointer}
        .doa-intake-file input{width:1px;height:1px;opacity:0;position:absolute}
        .doa-intake-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin-top:16px}
        .doa-intake-photo{position:relative;aspect-ratio:1;background:#efe3cf;overflow:hidden}
        .doa-intake-photo img{width:100%;height:100%;object-fit:cover}
        .doa-intake-photo button{position:absolute;top:5px;inset-inline-end:5px;border:0;border-radius:50%;width:28px;height:28px;background:#fff;color:#4a3b2f;cursor:pointer;font-size:16px}
        .doa-intake-note{font-size:12px;color:#75685a;margin-top:8px}
        .doa-intake-alert{padding:12px 14px;margin:15px 0;font-size:13px;line-height:1.7;border:1px solid}
        .doa-intake-error{color:#8a302c;background:#fbefed;border-color:#e7c2bc}
        .doa-intake-success{color:#32624b;background:#edf5ef;border-color:#bfd8c6}
        .doa-intake-progress{height:5px;background:#e8dfd3;margin-top:16px;overflow:hidden}
        .doa-intake-progress i{display:block;height:100%;background:#62776d;transition:width .2s}
        .doa-intake-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:22px}
        @media(max-width:520px){.doa-intake{padding-inline:12px}.doa-intake-top{margin-bottom:20px}.doa-intake-panel{padding:22px 17px}.doa-intake-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
      `}</style>

      <div className="doa-intake-shell">
        <header className="doa-intake-top">
          <a className="doa-intake-brand" href="#/">قطرة فن · DROP OF ART</a>
          {isOwner
            ? <button className="doa-intake-link" type="button" onClick={signOut}>{t('تسجيل الخروج', 'Sign out')}</button>
            : <a className="doa-intake-link" href="#/">{t('العودة للمتجر', 'Back to store')}</a>}
        </header>

        <section className="doa-intake-panel">
          <span className="doa-intake-kicker">HADEEL · PRODUCT INTAKE</span>
          <h1>{t('رفع صور المنتجات', 'Upload product photos')}</h1>

          {!session && (
            <>
              <p className="doa-intake-lead">{t('هذا الرابط مخصص لصاحبة المتجر. سجّلي الدخول ببريد المالكة، وسنرسل رمز تحقق إلى بريدك.', 'This private page is for the store owner. Enter the owner email and we will send a sign-in code.')}</p>
              <form onSubmit={event => { event.preventDefault(); if (otpSent) verifyOwnerOtp(otp); else signInWithEmail(); }}>
                <label className="doa-intake-label" htmlFor="doa-owner-email">{t('بريد المالكة الإلكتروني', 'Owner email')}</label>
                <input id="doa-owner-email" className="doa-intake-input" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required/>
                {otpSent && (
                  <>
                    <label className="doa-intake-label" htmlFor="doa-owner-otp">{t('رمز التحقق المرسل إلى البريد', 'Verification code sent by email')}</label>
                    <input id="doa-owner-otp" className="doa-intake-input" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={otp} onChange={event => setOtp(event.target.value)} required/>
                  </>
                )}
                {notice && <div className="doa-intake-alert doa-intake-error" role="status">{notice}</div>}
                <div className="doa-intake-actions">
                  <button className="doa-intake-button" type="submit" disabled={busy}>{busy ? t('جارٍ الإرسال...', 'Sending...') : otpSent ? t('تأكيد رمز الدخول', 'Verify code') : t('إرسال رمز الدخول', 'Send sign-in code')}</button>
                  {otpSent && <button className="doa-intake-link" type="button" onClick={signInWithEmail} disabled={busy}>{t('إعادة إرسال الرمز', 'Resend code')}</button>}
                </div>
              </form>
            </>
          )}

          {session && !isOwner && (
            <div className="doa-intake-alert doa-intake-error" role="status">
              {t('هذا الحساب غير مخوّل لرفع منتجات المتجر. سجّلي الخروج واستخدمي بريد المالكة.', 'This account is not authorized to upload store products. Sign out and use the owner email.')}
              <div className="doa-intake-actions"><button className="doa-intake-button doa-intake-secondary" type="button" onClick={signOut}>{t('تسجيل الخروج', 'Sign out')}</button></div>
            </div>
          )}

          {session && isOwner && (
            <>
              <p className="doa-intake-lead">{t('ارفعي صور القطعة الواحدة معًا. كل مرة ترسلين مجموعة صور، تُحفظ كمنتج مستقل في لوحة التحكم. لا تحتاجين إلى كتابة الاسم أو الوصف أو السعر الآن.', 'Upload all photos of one item together. Each batch is saved as its own draft product in the admin dashboard. You do not need to enter its name, description or price now.')}</p>
              <div className="doa-intake-help">{t('مهم: اختاري صور منتج واحد فقط في كل دفعة. بعد الإرسال، افتحي دفعة جديدة للمنتج التالي. سأجهّز الاسم والوصف والتصنيف، وتبقى هديل مسؤولة عن إضافة السعر قبل النشر.', 'Important: select photos of one product per batch. After submitting, start a new batch for the next item. I will prepare the title, description and category; Hadeel adds the price before publishing.')}</div>

              <form onSubmit={submitPhotos}>
                <label className="doa-intake-file">
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addFiles}/>
                  <strong>{t('اضغطي لاختيار صور المنتج', 'Tap to choose product photos')}</strong>
                  <div className="doa-intake-note">{t('JPG أو PNG أو WebP · حتى 20 صورة · 15MB للصورة الواحدة', 'JPG, PNG or WebP · up to 20 photos · 15MB each')}</div>
                </label>

                <label className="doa-intake-label" htmlFor="doa-intake-note">{t('ملاحظة اختيارية لتمييز المنتج', 'Optional note to identify this item')}</label>
                <textarea id="doa-intake-note" className="doa-intake-textarea" value={note} onChange={event => setNote(event.target.value)} placeholder={t('مثلاً: الطقم المكوّن من 3 قطع أو اللون البيج', 'For example: a 3-piece set or beige colour')}/>

                {!!previews.length && (
                  <div className="doa-intake-grid">
                    {previews.map(item => (
                      <div className="doa-intake-photo" key={item.key}>
                        <img src={item.url} alt={item.file.name}/>
                        <button type="button" aria-label={t('إزالة الصورة', 'Remove photo')} onClick={() => removeFile(item.key)}>×</button>
                      </div>
                    ))}
                  </div>
                )}

                {error && <div className="doa-intake-alert doa-intake-error" role="alert">{error}</div>}
                {message && <div className="doa-intake-alert doa-intake-success" role="status">{message}</div>}
                {uploading && <div className="doa-intake-progress" aria-label={t('تقدم الرفع', 'Upload progress')}><i style={{width:progress+'%'}}/></div>}
                <div className="doa-intake-actions">
                  <button className="doa-intake-button" type="submit" disabled={uploading || files.length===0}>{uploading ? t('جارٍ رفع الصور...', 'Uploading photos...') : t('إرسال صور هذا المنتج', 'Submit this product')}</button>
                  <span className="doa-intake-note">{files.length} / {MAX_FILES} {t('صور محددة', 'photos selected')}</span>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProductIntake;

import React, { useMemo, useState } from 'react';
import './cloud-agent.css';
import { Bot, Send, Sparkles, ShieldCheck, Cloud, LoaderCircle, AlertCircle, RefreshCw, Package, ShoppingCart, ChartNoAxesCombined, MessageCircle, Lightbulb, LockKeyhole } from 'lucide-react';

const starters = [
  { icon: Package, ar: 'كيف أحسّن عرض المنتجات؟', en: 'How can I improve product listings?' },
  { icon: ShoppingCart, ar: 'حلّل وضع الطلبات الحالي', en: 'Analyze current order status' },
  { icon: ChartNoAxesCombined, ar: 'اقترح خطة لتطوير المتجر', en: 'Suggest a store improvement plan' },
  { icon: Lightbulb, ar: 'أعطني أفكار محتوى لقطرة فن', en: 'Give me content ideas for Drop Of Art' }
];

export default function CloudAgent({ supabase, context, lang = 'ar' }) {
  const en = lang === 'en';
  const tx = (ar, english) => en ? english : ar;
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canSend = Boolean(draft.trim()) && !busy;
  const greeting = useMemo(() => ({ role: 'assistant', content: tx('أهلاً! أنا مساعد قطرة فن السحابي. اسأليني عن المتجر أو المنتجات أو الطلبات أو أفكار التطوير. لا أستطيع تعديل البيانات أو حذفها.','Hello! I am Drop Of Art’s cloud assistant. Ask me about the store, products, orders, or improvement ideas. I cannot edit or delete store data.') }), [en]);
  const visibleMessages = messages.length ? messages : [greeting];

  async function sendMessage(value = draft) {
    const content = String(value || '').trim();
    if (!content || busy) return;
    if (!supabase?.functions?.invoke) {
      setError(tx('اتصال Supabase غير جاهز. أعيدي تحميل لوحة التحكم.','Supabase connection is unavailable. Reload the admin dashboard.'));
      return;
    }
    const next = [...messages, { role: 'user', content }].slice(-12);
    setMessages(next);
    setDraft('');
    setBusy(true);
    setError('');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('store-ai-agent', {
        body: { messages: next, storeContext: context }
      });
      if (invokeError) throw invokeError;
      if (!data?.reply || typeof data.reply !== 'string') {
        throw new Error(data?.error || tx('لم تصل إجابة صالحة من الوكيل.','The agent returned an invalid response.'));
      }
      setMessages([...next, { role: 'assistant', content: data.reply }].slice(-12));
    } catch (err) {
      let serverMessage = '';
      try {
        const response = err?.context;
        if (response?.clone) {
          const payload = await response.clone().json();
          serverMessage = String(payload?.error || '');
        }
      } catch {}
      const message = serverMessage || String(err?.message || '');
      if (/GEMINI_API_KEY|not configured|missing secret/i.test(message)) {
        setError(tx('الوكيل السحابي جاهز برمجياً، لكن لم يُضف مفتاح Gemini إلى أسرار Supabase بعد. أضيفي GEMINI_API_KEY وDROP_OF_ART_OWNER_EMAIL في إعدادات Edge Function.','The cloud agent is integrated, but Gemini is not configured in Supabase yet. Add GEMINI_API_KEY and DROP_OF_ART_OWNER_EMAIL to Edge Function secrets.'));
      } else if (/401|403|unauthorized|forbidden/i.test(message)) {
        setError(tx('الجلسة غير صالحة أو أن هذا الحساب غير مخوّل للوكيل. سجّلي الدخول بحساب المالكة.','Your session is invalid or this account is not authorized. Sign in with the owner account.'));
      } else {
        setError(message || tx('تعذّر الاتصال بالوكيل. تحققي من الإنترنت ثم أعيدي المحاولة.','Could not reach the agent. Check your connection and try again.'));
      }
    } finally {
      setBusy(false);
    }
  }

  return <section className="cloud-agent">
    <header className="cloud-agent-head">
      <div className="cloud-agent-mark"><Bot size={26}/><span><i/></span></div>
      <div className="cloud-agent-title"><strong>{tx('وكيل قطرة فن السحابي','Drop Of Art Cloud Agent')}</strong><small><Cloud size={13}/> {tx('يعمل على السحابة · دون تنزيل نماذج','Cloud-powered · no model downloads')}</small></div>
      <span className="cloud-agent-secure"><ShieldCheck size={15}/> {tx('خاص','Private')}</span>
    </header>
    <div className="cloud-agent-messages" aria-live="polite">
      {visibleMessages.map((message, index) => <article key={index} className={'cloud-agent-message '+message.role}>
        <span className="cloud-agent-avatar">{message.role === 'assistant' ? <Sparkles size={15}/> : <MessageCircle size={15}/>}</span>
        <div className="cloud-agent-bubble"><small>{message.role === 'assistant' ? tx('مساعد قطرة فن','Drop Of Art assistant') : tx('أنتِ','You')}</small><p>{message.content}</p></div>
      </article>)}
      {busy && <article className="cloud-agent-message assistant"><span className="cloud-agent-avatar"><Sparkles size={15}/></span><div className="cloud-agent-bubble"><small>{tx('مساعد قطرة فن','Drop Of Art assistant')}</small><p className="cloud-agent-thinking"><LoaderCircle size={15}/> {tx('يفكر ويجهّز الإجابة…','Thinking…')}</p></div></article>}
    </div>
    {!messages.length && <div className="cloud-agent-starters">{starters.map(item => { const Icon = item.icon; return <button key={item.ar} type="button" onClick={() => sendMessage(tx(item.ar,item.en))} disabled={busy}><Icon size={16}/>{tx(item.ar,item.en)}</button>; })}</div>}
    {error && <div className="cloud-agent-error" role="alert"><AlertCircle size={17}/><span>{error}</span><button type="button" onClick={() => setError('')} aria-label={tx('إغلاق','Dismiss')}>×</button></div>}
    <form className="cloud-agent-composer" onSubmit={event => { event.preventDefault(); sendMessage(); }}>
      <textarea value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} rows={2} maxLength={2500} placeholder={tx('اكتبي سؤالك عن قطرة فن…','Ask something about Drop Of Art…')} aria-label={tx('رسالة إلى الوكيل','Message the agent')} />
      <button type="submit" disabled={!canSend} aria-label={tx('إرسال','Send')}>{busy ? <LoaderCircle size={18}/> : <Send size={18}/>}</button>
    </form>
    <footer className="cloud-agent-foot"><LockKeyhole size={13}/>{tx('تُرسل ملخصات غير شخصية فقط. لا يملك الوكيل صلاحية تعديل المنتجات أو الطلبات.','Only non-personal store summaries are sent. The agent cannot edit products or orders.') }<button type="button" onClick={() => { setMessages([]); setError(''); }} disabled={busy}><RefreshCw size={13}/>{tx('محادثة جديدة','New chat')}</button></footer>
  </section>;
}

import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './storefront-refresh.css';
import './storefront-brand-refresh.css';
import './storefront-experience.css';
import './storefront-redesign.css';
import './storefront-marketplace.css';
import './admin-quality.css';
import './storefront-premium.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error('Drop Of Art render error:', error);
  }
  render() {
    if (this.state.error) {
      return (
        <main dir="rtl" style={{minHeight:'100vh',display:'grid',placeContent:'center',padding:24,background:'#f8f5ef',color:'#51483e',fontFamily:'Arial,sans-serif',textAlign:'center'}}>
          <h1>صار خطأ أثناء تشغيل المتجر</h1>
          <p style={{maxWidth:520,lineHeight:1.8}}>وصلت الصفحة، لكن واجهة المتجر واجهت خطأ أثناء العرض. هذه رسالة التشخيص:</p>
          <pre dir="ltr" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',padding:16,background:'#fffdf9',border:'1px solid #e5ddd1',borderRadius:12,textAlign:'left'}}>{String(this.state.error?.message || this.state.error)}</pre>
          <button onClick={() => window.location.reload()} style={{padding:'12px 18px',border:0,borderRadius:10,background:'#68745b',color:'#fff'}}>إعادة تحميل المتجر</button>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>
  );
}

import React from 'react';
import { createRoot } from 'react-dom/client';
import HadeelApp from './HadeelApp.jsx';
import './styles.css';
import './admin-quality.css';
import './hadeel.css';
import './tailwind.css';
import './hadeel-editorial.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.error('Hadeel render error:', error);
  }
  render() {
    if (this.state.error) {
      return (
        <main dir="rtl" style={{minHeight:'100vh',display:'grid',placeContent:'center',padding:24,background:'#FAF7F2',color:'#2A2623',fontFamily:'Arial,sans-serif',textAlign:'center'}}>
          <h1>حدث خطأ أثناء تشغيل موقع هديل</h1>
          <p style={{maxWidth:520,lineHeight:1.8}}>تعذّر عرض الصفحة. يمكنك إعادة تحميل الموقع، وإذا تكرر الخطأ شاركينا رسالة التشخيص.</p>
          <pre dir="ltr" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',padding:16,background:'#FFFEFC',border:'1px solid #E8DFD3',borderRadius:12,textAlign:'left'}}>{String(this.state.error?.message || this.state.error)}</pre>
          <button onClick={() => window.location.reload()} style={{padding:'12px 18px',border:0,borderRadius:10,background:'#A8532F',color:'#fff'}}>إعادة تحميل الموقع</button>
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
        <HadeelApp />
      </AppErrorBoundary>
    </React.StrictMode>
  );
}

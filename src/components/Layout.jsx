import { Suspense, useEffect, useRef } from 'react';
import { Outlet } from 'react-router-dom';
import ChatDock from '../chat/ChatDock';
import { ChatProvider } from '../chat/ChatContext';
import { startBackdrop } from '../scene/backdrop';
import Footer from './Footer';
import ScrollManager from './ScrollManager';
import Header from './Header';
import Seo from './Seo';

function Layout() {
  const canvas = useRef(null);
  useEffect(() => startBackdrop(canvas.current), []);

  return (
    <ChatProvider>
      <canvas ref={canvas} className="field" aria-hidden="true" />
      <div className="glass" aria-hidden="true" />
      <Seo />
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="page-loading" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ChatDock />
    </ChatProvider>
  );
}

export default Layout;

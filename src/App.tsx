// App root — replaces the legacy index.html shell: icon sprite, header,
// drawer, the five pages (kept mounted and toggled via the hidden attribute,
// exactly like the legacy, so in-page state survives navigation), the
// floating join button, lightbox, footer and bottom nav.

import { AppProvider, useApp } from './state/app';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IconSprite } from './components/IconSprite';
import { Header } from './components/Header';
import { Drawer } from './components/Drawer';
import { BottomNav } from './components/BottomNav';
import { Footer } from './components/Footer';
import { JoinFloat } from './components/JoinFloat';
import { Lightbox } from './components/Lightbox';
import { Home } from './pages/Home';
import { Guide } from './pages/Guide';
import { Directory } from './pages/Directory';
import { Join } from './pages/Join';
import { Extra } from './pages/Extra';

function Shell() {
  const { view } = useApp();
  return (
    <>
      <IconSprite />
      <Header />
      <Drawer />
      <Home hidden={view !== 'home'} />
      <Guide hidden={view !== 'guide'} />
      <Directory hidden={view !== 'directory'} />
      <Join hidden={view !== 'join'} />
      <Extra hidden={view !== 'extra'} />
      <JoinFloat />
      <Lightbox />
      <Footer />
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Shell />
      </AppProvider>
    </ErrorBoundary>
  );
}
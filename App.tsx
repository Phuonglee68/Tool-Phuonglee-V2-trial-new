import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { AdComposer } from './pages/AdComposer';
import { RemoveBackground } from './pages/RemoveBackground';
import { ProductShot } from './pages/ProductShot';
import { Travel } from './pages/Travel';
import { Avatar } from './pages/Avatar';
import { TextToImage } from './pages/TextToImage';
import { EditImage } from './pages/EditImage';
import { ImagePrompt } from './pages/ImagePrompt';
import { TTS } from './pages/TTS';
import { Placeholder } from './pages/Placeholder';
import { AppRoute } from './types';
import { LicenseProvider } from './contexts/LicenseContext';
import { ActivationModal } from './components/ActivationModal';

const App: React.FC = () => {
  return (
    <LicenseProvider>
      <HashRouter>
        <div className="flex flex-col h-screen bg-[#050b14]">
          <Header />
          <main className="flex-1 flex overflow-hidden relative">
            <Routes>
              {/* Main Feature */}
              <Route path={AppRoute.AD_COMPOSE} element={<AdComposer />} />
              
              {/* Implemented Features */}
              <Route path={AppRoute.REMOVE_BG} element={<RemoveBackground />} />
              <Route path={AppRoute.PRODUCT_SHOT} element={<ProductShot />} />
              <Route path={AppRoute.TRAVEL} element={<Travel />} />
              <Route path={AppRoute.AVATAR} element={<Avatar />} />
              <Route path={AppRoute.TEXT_TO_IMG} element={<TextToImage />} />
              <Route path={AppRoute.EDIT_IMG} element={<EditImage />} />
              <Route path={AppRoute.IMG_PROMPT} element={<ImagePrompt />} />
              <Route path={AppRoute.TTS} element={<TTS />} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to={AppRoute.AD_COMPOSE} replace />} />
            </Routes>
          </main>
          <ActivationModal />
        </div>
      </HashRouter>
    </LicenseProvider>
  );
};

export default App;
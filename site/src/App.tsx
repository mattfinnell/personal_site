import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { WorkSection } from './components/WorkSection';
import { SnowSection } from './components/SnowSection';
import { MusicSection } from './components/MusicSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { Lightbox } from './components/Lightbox';
import { useLightbox } from './hooks/useLightbox';
import { photos } from './data/photos';

export function App() {
  const lightbox = useLightbox(photos.length);

  return (
    <>
      <Nav />
      <div className="wrap" id="top">
        <Hero />
        <WorkSection />
        <SnowSection onOpenPhoto={lightbox.open} />
        <MusicSection />
        <AboutSection />
        <Footer />
      </div>
      <Lightbox photos={photos} index={lightbox.index} onClose={lightbox.close} onShift={lightbox.shift} />
    </>
  );
}

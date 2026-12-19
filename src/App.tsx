import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CustomCursor } from './components/motion/CustomCursor';
import { Preloader } from './components/motion/Preloader';
import { ScrollProgressNav } from './components/motion/ScrollProgressNav';
import { AboutSection } from './components/sections/AboutSection';
import { CertificationsSection } from './components/sections/CertificationsSection';
import { ContactSection } from './components/sections/ContactSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { HeroSection } from './components/sections/HeroSection';
import { JourneySection } from './components/sections/JourneySection';
import { ProjectShowcaseSection } from './components/sections/ProjectShowcaseSection';
import { TechnicalUniverseSection } from './components/sections/TechnicalUniverseSection';
import { useReducedMotionPreference } from './hooks/useReducedMotionPreference';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const reducedMotion = useReducedMotionPreference();
  const lenisRef = useRef<Lenis | null>(null);
  const [, setReady] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setReady(true);
    window.setTimeout(() => ScrollTrigger.refresh(), 100);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -76 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      <Preloader onComplete={handlePreloaderComplete} />
      <CustomCursor />
      <ScrollProgressNav onNavigate={handleNavigate} />

      <main>
        <HeroSection onNavigate={handleNavigate} />
        <AboutSection />
        <TechnicalUniverseSection />
        <ProjectShowcaseSection />
        <JourneySection />
        <CertificationsSection />
        <ExperienceSection />
        <ContactSection />
      </main>
    </div>
  );
}

export default App;

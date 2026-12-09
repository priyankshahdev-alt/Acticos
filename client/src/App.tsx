import { motion, MotionConfig } from 'motion/react';
import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { DivisionCard } from './components/DivisionCard';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { DIVISIONS } from './data/divisions';
import type { InquiryDivision } from './utils/inquiry';

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [contactDivision, setContactDivision] = useState<InquiryDivision>('group');

  useEffect(() => {
    const sectionIds = ['home', 'about', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleGetInTouch = () => {
    setContactDivision('group');
    scrollToSection('contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#0A0A0A]">
        <Header
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onGetInTouch={handleGetInTouch}
        />

        <main className="flex-1">
          <section id="home" className="mx-auto max-w-[1200px] px-5 pb-20 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl"
            >
              <h1 className="text-[clamp(2.65rem,5.2vw,4.25rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
                <span className="block text-[#0A0A0A]">One group</span>
                <span className="mt-2 block text-[#C8FF63]">Multiple possibilities</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
                Three specialized operating companies delivering championship sporting events,
                enterprise software platforms, and global chemical supply chains.
              </p>
            </motion.div>

            <div
              id="divisions"
              aria-label="Acticos Group operating divisions"
              className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-3 lg:gap-7"
            >
              {DIVISIONS.map((division, idx) => (
                <DivisionCard
                  key={division.id}
                  division={division}
                  cardIndex={idx}
                />
              ))}
            </div>
          </section>

          <AboutSection />

          <ContactSection
            selectedDivision={contactDivision}
            onChangeDivision={setContactDivision}
          />
        </main>

        <Footer onNavigate={scrollToSection} />
      </div>
    </MotionConfig>
  );
}

import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import VerticalsSection from './components/VerticalsSection';
import ProcessSection from './components/ProcessSection';
import WhyAndTeamSection from './components/WhyAndTeamSection';
import VerticalDetailPage from './components/VerticalDetailPage';
import CompanyPages from './components/CompanyPages';
import BookDemoPage from './components/BookDemoPage';
import AdminPanel from './components/AdminPanel';
import CtaAndFooter from './components/CtaAndFooter';
import { LegalModal } from './components/BookingModal';
import Preloader from './components/Preloader';
import { PageRoute, ServiceId } from './data/acticosData';
import { useCms } from './cms/CmsProvider';

gsap.registerPlugin(ScrollTrigger);

const BASE_PATH = '/infotech';

const LEGACY_PLATFORM_SLUGS: Record<string, ServiceId> = {
  development: 'software-development',
  creative: 'social-media-creative',
  marketing: 'digital-marketing',
  events: 'media-production',
};

function routeToPath(route: PageRoute): string {
  if (route.type === 'home') return `${BASE_PATH}/`;
  if (route.type === 'newsroom') return `${BASE_PATH}/newsroom`;
  if (route.type === 'demo') return `${BASE_PATH}/book-a-demo`;
  if (route.type === 'admin') return `${BASE_PATH}/admin`;
  if (route.type === 'vertical') return `${BASE_PATH}/platform/${route.id}`;
  return `${BASE_PATH}/company/${route.id}`;
}

function pathToRoute(pathname: string, hash = ''): PageRoute {
  const localPath = pathname.startsWith(BASE_PATH)
    ? pathname.slice(BASE_PATH.length) || '/'
    : pathname;
  const source = localPath && localPath !== '/' ? localPath : hash.replace(/^#\/?/, '/');
  const clean = source.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!clean) return { type: 'home' };
  if (clean === 'newsroom') return { type: 'newsroom' };
  if (clean === 'book-a-demo') return { type: 'demo' };
  if (clean === 'admin') return { type: 'admin' };

  const [section, slug] = clean.split('/');
  if (section === 'platform' && LEGACY_PLATFORM_SLUGS[slug]) {
    return { type: 'vertical', id: LEGACY_PLATFORM_SLUGS[slug] };
  }
  if (section === 'platform' && slug) {
    return { type: 'vertical', id: slug };
  }
  if (
    section === 'company' &&
    (slug === 'about' ||
      slug === 'certificates' ||
      slug === 'contact' ||
      slug === 'team' ||
      slug === 'careers')
  ) {
    return { type: 'company', id: slug };
  }
  return { type: 'home' };
}

export default function App() {
  const { seo } = useCms();
  const [route, setRoute] = useState<PageRoute>(() =>
    pathToRoute(window.location.pathname, window.location.hash)
  );
  const [bookingTopic, setBookingTopic] = useState('Platform Demo');
  const [legalDocKey, setLegalDocKey] = useState<'privacy' | 'terms' | 'cookies' | null>(
    null
  );

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(pathToRoute(window.location.pathname, window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const pageKey =
      route.type === 'home'
        ? 'home'
        : route.type === 'demo'
        ? 'book-a-demo'
        : route.type === 'company'
        ? route.id
        : route.type;

    const match = seo.find((s) => s.pageKey === pageKey);
    if (!match) return;
    if (match.title) document.title = match.title;
    if (match.description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', match.description);
    }
  }, [route, seo]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [route]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.page-transition',
        { y: 10 },
        { y: 0, duration: 0.42, ease: 'power2.out', clearProps: 'transform' }
      );
    });

    return () => ctx.revert();
  }, [route]);

  const handleNavigate = (nextRoute: PageRoute) => {
    const nextPath = routeToPath(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBooking = (presetTopic?: string) => {
    const nextTopic = presetTopic || 'Platform Demo';
    setBookingTopic(nextTopic);
    handleNavigate({ type: 'demo', topic: nextTopic });
  };

  const routeKey = JSON.stringify(route);
  const isDarkPage = true;

  return (
    <MotionConfig reducedMotion="never">
      <Preloader />
      <div className="min-h-screen flex flex-col justify-between bg-[#151818] text-white">
        {route.type !== 'admin' && (
          <Navbar
            currentRoute={route}
            onNavigate={handleNavigate}
            onOpenBooking={handleOpenBooking}
            dark={isDarkPage}
          />
        )}

        <main className="flex-1">
          <AnimatePresence mode="wait" initial={true}>
            <motion.div
              key={routeKey}
              initial={{ opacity: 0, y: 18, scale: 0.995, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, scale: 0.995, filter: 'blur(2px)' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              {route.type === 'home' && (
                <>
                  <HeroSection onOpenBooking={handleOpenBooking} />
                  <VerticalsSection
                    onOpenBooking={handleOpenBooking}
                    onNavigate={handleNavigate}
                  />
                  <ProcessSection onOpenBooking={handleOpenBooking} />
                  <WhyAndTeamSection />
                </>
              )}

              {route.type === 'vertical' && (
                <VerticalDetailPage
                  verticalId={route.id}
                  onNavigate={handleNavigate}
                  onOpenBooking={handleOpenBooking}
                />
              )}

              {(route.type === 'company' || route.type === 'newsroom') && (
                <CompanyPages
                  page={route}
                  onNavigate={handleNavigate}
                  onOpenBooking={handleOpenBooking}
                />
              )}

              {route.type === 'demo' && (
                <BookDemoPage
                  initialTopic={route.topic ?? bookingTopic}
                  onNavigate={handleNavigate}
                />
              )}

              {route.type === 'admin' && <AdminPanel />}

              {route.type !== 'admin' && (
                <CtaAndFooter
                  showCtaSection={route.type === 'home'}
                  onNavigate={handleNavigate}
                  onOpenBooking={handleOpenBooking}
                  onOpenLegal={(key) => setLegalDocKey(key)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <LegalModal docKey={legalDocKey} onClose={() => setLegalDocKey(null)} />
      </div>
    </MotionConfig>
  );
}

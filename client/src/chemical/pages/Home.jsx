import Seo from '@chemical/components/Seo';
import Hero from '@chemical/sections/Hero';
import TrustStrip from '@chemical/sections/TrustStrip';
import PortfolioSection from '@chemical/sections/PortfolioSection';
import ApplicationsSection from '@chemical/sections/ApplicationsSection';
import WhySection from '@chemical/sections/WhySection';
import FeaturedProducts from '@chemical/sections/FeaturedProducts';
import TechnicalSupport from '@chemical/sections/TechnicalSupport';
import ResourcesSection from '@chemical/sections/ResourcesSection';
import FinalCta from '@chemical/sections/FinalCta';
import { SITE } from '@chemical/config/site';

export default function Home() {
  return (
    <>
      <Seo path="/" jsonLd={{ '@context': 'https://schema.org', '@type': 'Organization', name: SITE.legalName, url: SITE.url }} />
      <Hero /><TrustStrip /><PortfolioSection /><ApplicationsSection /><WhySection />
      <FeaturedProducts /><TechnicalSupport /><ResourcesSection /><FinalCta />
    </>
  );
}

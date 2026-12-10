import { CommunityCta } from "@sports/components/home/community-cta";
import { Hero } from "@sports/components/home/hero";
import { PartnersSection } from "@sports/components/home/partners-section";
import { PlatformFeatures } from "@sports/components/home/platform-features";
import { WhatWeDeliver } from "@sports/components/home/what-we-deliver";
import { WhatWeDo } from "@sports/components/home/what-we-do";

export function HomePage() {
  return (
    <div>
      <Hero />
      <WhatWeDo />
      <WhatWeDeliver />
      <PlatformFeatures />
      <PartnersSection />
      <CommunityCta />
    </div>
  );
}

import { CatalogSection } from "@/components/landing/CatalogSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowToOrderSection } from "@/components/landing/HowToOrderSection";
import { MediaPartnersSection } from "@/components/landing/MediaPartnersSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { WhyNikahiyaSection } from "@/components/landing/WhyNikahiyaSection";
import { getLandingPageData } from "@/lib/services/landing";
import { getPublicMediaPartners } from "@/lib/services/media-partners";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, partners] = await Promise.all([
    getLandingPageData(),
    getPublicMediaPartners(),
  ]);

  return (
    <>
      <HeroSection
        copy={data.landingCopy}
        whatsappNumber={data.nomorWhatsAppOrder}
      />
      <MediaPartnersSection partners={partners} />
      <WhyNikahiyaSection hargaNormal={data.hargaNormal} />
      <CatalogSection
        templates={data.templates}
        hargaNormal={data.hargaNormal}
        activeCampaign={data.activeCampaign}
      />
      <HowToOrderSection whatsappNumber={data.nomorWhatsAppOrder} />
      <TestimonialsSection testimonials={data.testimonials} />
      <FaqSection items={data.faqItems} />
      <FinalCtaSection
        copy={data.landingCopy}
        whatsappNumber={data.nomorWhatsAppOrder}
      />
    </>
  );
}

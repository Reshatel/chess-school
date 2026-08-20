import ChessLab from '@/components/sections/ChessLab';
import Hero from '@/components/sections/Hero';
import Philosophy from '@/components/sections/Philosophy';
import Programs from '@/components/sections/Programs';
import WhyChess from '@/components/sections/WhyChess';
import CoachesSection from '@/components/ui/CoachesSection';
import PricingSection from '@/components/sections/Pricingsection';
import ContactSection from '@/components/sections/ContactSection';

export default function Home() {
  return (
    <main>
      <Hero />
      <Philosophy />
      <Programs />
      <WhyChess />
      <ChessLab />
      <CoachesSection />
      <PricingSection />
      <ContactSection />
    </main>
  );
}
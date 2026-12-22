import { AiPromo } from "@/components/home/ai-promo";
import { Departments } from "@/components/home/departments";
import { DoctorCta } from "@/components/home/doctor-cta";
import { FeaturedSpecialists } from "@/components/home/featured-specialists";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Trust } from "@/components/home/trust";

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedSpecialists />
      <Departments />
      <HowItWorks />
      <AiPromo />
      <Trust />
      <DoctorCta />
    </>
  );
}

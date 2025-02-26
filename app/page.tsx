// import Hero from "@/components/Hero";
// import HeroLight from "@/components/HeroLight";
// import Problem from "@/components/Problem";
// import FeaturesAccordion from "@/components/FeaturesAccordion";
// import Pricing from "@/components/Pricing";
// import Upload from "@/components/Upload";
// import FAQ from "@/components/FAQ";
// import CTA from "@/components/CTA";
// import DoubleSignin from "@/components/DoubleSignin";

import HeroLogin from "@/components/HeroLogin";
import Upload from "@/components/Upload";
import Whitepaper from "@/components/Whitepaper";

export default async function Home() {

  return (
    <>
      <main>
        <HeroLogin />
        <Upload />
        <Whitepaper />
      </main>
    </>
  );
}
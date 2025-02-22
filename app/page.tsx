// import Hero from "@/components/Hero";
// import HeroLight from "@/components/HeroLight";
// import Problem from "@/components/Problem";
// import FeaturesAccordion from "@/components/FeaturesAccordion";
// import Pricing from "@/components/Pricing";
// import Upload from "@/components/Upload";
// import FAQ from "@/components/FAQ";
// import CTA from "@/components/CTA";
// import DoubleSignin from "@/components/DoubleSignin";

import { Suspense } from 'react'
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroLogin from "@/components/HeroLogin";
import Upload from "@/components/Upload";

export default function Home() {
  return (
    <>
      <Suspense>
        <Header user={{}} />
      </Suspense>
      <main>
        <HeroLogin />
        <Upload />
      </main>
      <Footer />
    </>
  );
}
import { Suspense } from 'react'
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import HeroLight from "@/components/HeroLight";
import Footer from "@/components/Footer";
import HeroLogin from "@/components/HeroLogin";

import Problem from "@/components/Problem";
import FeaturesAccordion from "@/components/FeaturesAccordion";
import Pricing from "@/components/Pricing";
import Upload from "@/components/Upload";
import FAQ from "@/components/FAQ";
import CTA from "@/components/CTA";
import DoubleSignin from "@/components/DoubleSignin";


export default function Home() {
  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main>
        <HeroLogin />
      </main>
      <Footer />
    </>
  );
}
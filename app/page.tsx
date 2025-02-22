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
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = await createClient()

  const { data } = await supabase.auth.getUser()
  const user = data?.user ?? null; // ✅ Ensure user is either a valid object or null

  
  return (
    <>
      <Suspense>
        <Header user={user} /> {/* ✅ Pass actual user state */}
      </Suspense>
      <main>
        <HeroLogin />
        <Upload />
      </main>
      <Footer />
    </>
  );
}
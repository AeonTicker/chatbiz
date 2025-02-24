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
import { createClient } from "@/utils/supabase/server";

export default async function Home() {
  const supabase = await createClient()

  const { data } = await supabase.auth.getUser()
  const user = data?.user ?? null; // ✅ Ensure user is either a valid object or null

  
  return (
    <>
      <main>
        <HeroLogin />
        <Upload />
      </main>
    </>
  );
}
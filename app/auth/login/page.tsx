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
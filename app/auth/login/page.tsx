import { Suspense } from 'react'
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroLogin from "@/components/HeroLogin";
import DoubleSignin from '@/components/DoubleSignin';

export default function Home() {
  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main className="bg-white container mx-auto px-4 py-8">
        <DoubleSignin />
      </main>
      <Footer />
    </>
  );
}
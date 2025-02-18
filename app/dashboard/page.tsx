import { Suspense } from 'react'
import Header from "@/components/Header";
import Upload from "@/components/Upload";
import Footer from "@/components/Footer";


export default function Home() {
  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <main>
        <Upload />
      </main>
      <Footer />
    </>
  );
}
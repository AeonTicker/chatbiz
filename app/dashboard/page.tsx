import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Suspense } from 'react'
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Upload from "@/components/Upload";
import UserDisplay from "@/components/UserDisplay";


export default async function PrivatePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/')
  }
  
  
  return (
    <main className ="bg-white">
      <Suspense>
        <Header user={data.user} /> {/* ✅ Pass `user` to Header */}
      </Suspense>
      <main>
        <UserDisplay user={data.user} />
        <Upload />
      </main>
      <Footer />
    </main>
  );
}
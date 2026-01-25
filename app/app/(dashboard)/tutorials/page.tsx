import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TutorialsClient from './tutorials-client'

export default async function TutorialsPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <TutorialsClient />
}
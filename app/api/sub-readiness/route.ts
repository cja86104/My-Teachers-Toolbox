import { createClient } from '@/lib/supabase/server'
import { requireActiveSubscription } from '@/lib/supabase/subscription'
import { NextRequest, NextResponse } from 'next/server'

// GET - Load saved procedures and activities
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    // Try to get existing settings
    const { data, error } = await supabase
      .from('sub_readiness_settings')
      .select('procedures, activities')
      .eq('user_id', user.id)
      .single()

    if (error && error.code !== 'PGRST116') {
      // PGRST116 = no rows found, which is fine for new users
      console.error('Error fetching sub readiness settings:', error)
    }

    return NextResponse.json({
      procedures: data?.procedures || null,
      activities: data?.activities || null
    })
  } catch (error) {
    console.error('Sub readiness GET error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Save procedures and activities
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const subscriptionBlock = await requireActiveSubscription(supabase, user.id)
    if (subscriptionBlock) return subscriptionBlock

    const { procedures, activities } = await request.json()

    // Upsert the settings
    const { error } = await supabase
      .from('sub_readiness_settings')
      .upsert({
        user_id: user.id,
        procedures,
        activities,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      })

    if (error) {
      console.error('Error saving sub readiness settings:', error)
      return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Sub readiness POST error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

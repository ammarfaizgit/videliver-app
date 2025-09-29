import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data: activeDeliverers, error } = await supabase
      .from('users')
      .select('*')
      .eq('is_verified', true)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching active deliverers:', error)
      return NextResponse.json({ error: 'Failed to fetch active deliverers' }, { status: 500 })
    }

    return NextResponse.json({ deliverers: activeDeliverers || [] })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

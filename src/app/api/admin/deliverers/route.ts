import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data: pendingDeliverers, error } = await supabase
      .from('users')
      .select('*')
      .eq('is_verified', false)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching pending deliverers:', error)
      return NextResponse.json({ error: 'Failed to fetch pending deliverers' }, { status: 500 })
    }

    return NextResponse.json({ deliverers: pendingDeliverers || [] })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { action, delivererId } = await request.json()

    if (!action || !delivererId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (action === 'approve') {
      const { error } = await supabase
        .from('users')
        .update({ 
          is_verified: true,
          is_active: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', delivererId)

      if (error) {
        console.error('Error approving deliverer:', error)
        return NextResponse.json({ error: 'Failed to approve deliverer' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Deliverer approved successfully' })
    }

    if (action === 'reject') {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', delivererId)

      if (error) {
        console.error('Error rejecting deliverer:', error)
        return NextResponse.json({ error: 'Failed to reject deliverer' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Deliverer rejected successfully' })
    }

    if (action === 'remove') {
      const { error } = await supabase
        .from('users')
        .update({ 
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', delivererId)

      if (error) {
        console.error('Error removing deliverer:', error)
        return NextResponse.json({ error: 'Failed to remove deliverer' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Deliverer removed successfully' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}




import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data: activeOrders, error } = await supabase
      .from('orders')
      .select(`
        *,
        deliverer:users!orders_deliverer_id_fkey(name, contact, registration_number)
      `)
      .in('status', ['pending', 'accepted', 'in_transit'])
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching active orders:', error)
      return NextResponse.json({ error: 'Failed to fetch active orders' }, { status: 500 })
    }

    return NextResponse.json({ orders: activeOrders || [] })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { registrationNumber } = await request.json()

    if (!registrationNumber) {
      return NextResponse.json({ error: 'Registration number is required' }, { status: 400 })
    }

    const { data: deliverer, error } = await supabase
      .from('users')
      .select('*')
      .eq('registration_number', registrationNumber)
      .single()

    if (error || !deliverer) {
      return NextResponse.json({ error: 'Registration number not found' }, { status: 404 })
    }

    if (!deliverer.is_verified) {
      return NextResponse.json({ error: 'Your account is pending approval. Please wait for admin approval.' }, { status: 403 })
    }

    if (!deliverer.is_active) {
      return NextResponse.json({ error: 'Your account has been deactivated. Please contact admin.' }, { status: 403 })
    }

    return NextResponse.json({ deliverer })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}




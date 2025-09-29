import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const name = formData.get('name') as string
    const registrationNumber = formData.get('registrationNumber') as string
    const contact = formData.get('contact') as string
    const location = formData.get('location') as string
    const idCardFile = formData.get('idCardFile') as File

    // Validate required fields
    if (!name || !registrationNumber || !contact || !location || !idCardFile) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate registration number format
    if (registrationNumber.length < 6) {
      return NextResponse.json(
        { error: 'Registration number must be at least 6 characters' },
        { status: 400 }
      )
    }

    // Check if registration number already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('registration_number', registrationNumber)
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'Registration number already exists' },
        { status: 400 }
      )
    }

    // Handle ID card image upload
    let imageUrl = ''
    
    try {
      // Convert file to base64 for storage in database
      const arrayBuffer = await idCardFile.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')
      const mimeType = idCardFile.type
      imageUrl = `data:${mimeType};base64,${base64}`
    } catch (uploadError) {
      console.error('File upload error:', uploadError)
      return NextResponse.json(
        { error: 'Failed to process ID card image' },
        { status: 500 }
      )
    }

    // Create user record
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({
        registration_number: registrationNumber,
        name: name,
        contact: contact,
        location: location,
        id_card_image_url: imageUrl,
        is_verified: false,
        is_active: true
      })
      .select()
      .single()

    if (userError) {
      console.error('Database error:', userError)
      return NextResponse.json(
        { error: `Failed to create user account: ${userError.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Registration successful. Your account is pending verification.',
      user: {
        id: user.id,
        registrationNumber: user.registration_number,
        name: user.name,
        location: user.location
      }
    })

  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

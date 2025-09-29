import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      customerName, 
      contact, 
      productDetails, 
      deliveryLocation, 
      additionalInfo 
    } = body

    // Validate required fields
    if (!customerName || !contact || !productDetails || !deliveryLocation) {
      return NextResponse.json(
        { error: 'All required fields must be provided' },
        { status: 400 }
      )
    }

    // Validate delivery location
    const validLocations = ['Academic Block 1', 'Academic Block 2', 'Boys Block', 'Girls Block']
    if (!validLocations.includes(deliveryLocation)) {
      return NextResponse.json(
        { error: 'Invalid delivery location' },
        { status: 400 }
      )
    }

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        product_details: productDetails,
        delivery_location: deliveryLocation,
        customer_details: {
          name: customerName,
          contact: contact,
          additional_info: additionalInfo || ''
        },
        status: 'pending'
      })
      .select()
      .single()

    if (orderError) {
      console.error('Order creation error:', orderError)
      return NextResponse.json(
        { error: 'Failed to create order' },
        { status: 500 }
      )
    }

    // Notify deliverers in the same location
    // This would typically be done via real-time subscriptions
    // For now, we'll just return the order

    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      order: {
        id: order.id,
        status: order.status,
        deliveryLocation: order.delivery_location,
        createdAt: order.created_at
      }
    })

  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}




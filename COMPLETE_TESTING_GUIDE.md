# 🔧 ViDeliver Complete Setup & Testing Guide

## 📋 **Step 1: Database Setup**

### **Run this SQL in your Supabase SQL Editor:**

```sql
-- Simplified Database Schema for ViDeliver (without Supabase Auth)
-- Run this in your Supabase SQL Editor

-- Drop existing tables if they exist (be careful with this in production!)
DROP TABLE IF EXISTS public.chats CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Create users table (simplified)
CREATE TABLE public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  registration_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  location TEXT NOT NULL,
  id_card_image_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_details TEXT NOT NULL,
  delivery_location TEXT NOT NULL,
  customer_details JSONB NOT NULL,
  deliverer_id UUID REFERENCES public.users(id),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Create chats table
CREATE TABLE public.chats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.users(id),
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;

-- Create permissive RLS policies (for development - make more restrictive in production)
CREATE POLICY "Allow all operations on users" ON public.users FOR ALL USING (true);
CREATE POLICY "Allow all operations on orders" ON public.orders FOR ALL USING (true);
CREATE POLICY "Allow all operations on chats" ON public.chats FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX idx_users_registration_number ON public.users(registration_number);
CREATE INDEX idx_users_is_verified ON public.users(is_verified);
CREATE INDEX idx_users_is_active ON public.users(is_active);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_delivery_location ON public.orders(delivery_location);
CREATE INDEX idx_orders_deliverer_id ON public.orders(deliverer_id);
CREATE INDEX idx_chats_order_id ON public.chats(order_id);

-- Enable realtime for tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chats;
```

## 🚀 **Step 2: Start the Application**

```bash
cd videliver-app
npm run dev
```

Open: `http://localhost:3000`

## 🧪 **Step 3: Test All Functionality**

### **✅ Test 1: Order Creation**
1. Click "Order Something"
2. Select a location (e.g., "Academic Block 1")
3. Fill in the form:
   - Name: "Test Customer"
   - Contact: "9876543210"
   - Product Details: "2 Coffee from Starbucks"
   - Additional Info: "Please deliver to room 101"
4. Click "Place Order"
5. **Expected**: Success message with order confirmation

### **✅ Test 2: Deliverer Registration**
1. Click "Become a Deliverer"
2. Fill in the registration form:
   - Name: "Test Deliverer"
   - Registration Number: "21BCE1234"
   - Contact: "9876543211"
   - Location: "Academic Block 1"
   - Upload an ID card image (any image file)
3. Click "Start Delivering"
4. **Expected**: Success message and confirmation screen

### **✅ Test 3: Admin Dashboard**
1. Click "Admin Dashboard"
2. Enter password: `videliver2024`
3. **Expected**: Access to admin dashboard with pending deliverer

### **✅ Test 4: Admin Approve Deliverer**
1. In admin dashboard, go to "Pending Approvals"
2. You should see the deliverer you just registered
3. Click "Approve" on the deliverer
4. **Expected**: Deliverer moves to "Active Deliverers" tab

### **✅ Test 5: Deliverer Login**
1. Go back to landing page
2. Click "Become a Deliverer"
3. Click "Login as Deliverer"
4. Enter registration number: "21BCE1234"
5. **Expected**: Access to deliverer dashboard

### **✅ Test 6: Deliverer Dashboard**
1. In deliverer dashboard, you should see:
   - Available orders (including the one you created)
   - Location filter working
   - Accept/Reject buttons working
2. Click "Accept" on an order
3. **Expected**: Order moves to "My Orders" section

## 🔍 **Troubleshooting**

### **If Order Creation Fails:**
- Check browser console for errors
- Verify Supabase connection in `.env.local`
- Check if orders table exists in database

### **If Deliverer Registration Fails:**
- Check if image file is valid (JPG/PNG, <5MB)
- Verify users table exists in database
- Check browser console for detailed error messages

### **If Admin Dashboard Doesn't Work:**
- Verify password is correct: `videliver2024`
- Check if admin API routes are working
- Check browser console for errors

### **If Deliverer Login Fails:**
- Make sure deliverer was approved in admin dashboard
- Check if registration number exists in database
- Verify deliverer is marked as verified and active

## 📊 **Database Verification**

### **Check Users Table:**
```sql
SELECT * FROM public.users;
```

### **Check Orders Table:**
```sql
SELECT * FROM public.orders;
```

### **Check User Verification Status:**
```sql
SELECT registration_number, name, is_verified, is_active 
FROM public.users 
WHERE registration_number = '21BCE1234';
```

## 🎯 **Expected Results**

After completing all tests:
- ✅ Orders can be created successfully
- ✅ Deliverers can register with ID card upload
- ✅ Admin can approve/reject deliverers
- ✅ Approved deliverers can login
- ✅ Deliverers can see and accept orders
- ✅ All data persists in Supabase database
- ✅ Real-time updates work (orders refresh every 5-10 seconds)

## 🚨 **Common Issues & Solutions**

### **"Failed to create user account"**
- **Cause**: Database schema mismatch or RLS policies too restrictive
- **Solution**: Run the simplified database setup SQL above

### **"Registration number already exists"**
- **Cause**: Trying to register with same registration number twice
- **Solution**: Use a different registration number or delete existing user

### **"Your account is pending approval"**
- **Cause**: Deliverer not approved by admin yet
- **Solution**: Login to admin dashboard and approve the deliverer

### **"Invalid password"**
- **Cause**: Wrong admin password
- **Solution**: Use `videliver2024` as the password

### **Image Upload Issues**
- **Cause**: File too large or wrong format
- **Solution**: Use JPG/PNG files under 5MB

This comprehensive setup should resolve all functionality issues!




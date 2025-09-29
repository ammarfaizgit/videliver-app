# 🚀 ViDeliver Setup Guide

## Quick Start

Your ViDeliver platform is ready! Follow these steps to get it running:

### 1. Start the Development Server

The development server should already be running. If not, run:

```bash
cd videliver-app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Supabase Setup (Required for Full Functionality)

#### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up/Login with GitHub
4. Click "New Project"
5. Choose your organization
6. Enter project details:
   - Name: `videliver`
   - Database Password: uN68GxLfYepGVuMh
   - Region: Choose closest to your location
7. Click "Create new project"

#### Step 2: Get API Keys
1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (starts with `https://`)
   - **anon public** key (starts with `eyJ`)
   - **service_role** key (starts with `eyJ`)

#### Step 3: Update Environment Variables
1. Open `videliver-app/.env.local`
2. Replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

#### Step 4: Set Up Database
1. In Supabase dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy and paste the entire content from `src/lib/database-setup.sql`
4. Click "Run" to execute the SQL

#### Step 5: Create Storage Bucket
1. Go to **Storage** in your Supabase dashboard
2. Click "Create a new bucket"
3. Name: `id-cards`
4. Make it **Public**
5. Click "Create bucket"

#### Step 6: Set Storage Policies
1. In the `id-cards` bucket, go to **Policies**
2. Click "New Policy"
3. Choose "Give users access to upload files"
4. Policy name: `Allow authenticated uploads`
5. Click "Review" and "Save policy"

### 3. Test the Application

#### Test Order Flow:
1. Click "Place an Order"
2. Select a location (e.g., "Academic Block 1")
3. Fill in the order form
4. Submit the order

#### Test Deliverer Registration:
1. Click "Become a Deliverer"
2. Fill in the registration form
3. Upload an ID card image
4. Submit registration

#### Test Deliverer Dashboard:
1. After registration, click "Go to Dashboard"
2. You should see available orders
3. Try accepting an order to test the chat system

### 4. Deploy to Vercel (Optional)

#### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/videliver.git
git push -u origin main
```

#### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
6. Click "Deploy"

## 🎯 Features Available

### ✅ Working Features
- **Landing Page**: Beautiful animated interface
- **Order Placement**: Complete order flow with validation
- **Deliverer Registration**: ID verification system
- **Real-time Chat**: Live messaging system
- **Price Negotiation**: Built-in negotiation interface
- **Responsive Design**: Works on all devices

### 🔧 Technical Features
- **TypeScript**: Full type safety
- **Form Validation**: Zod schema validation
- **File Upload**: Secure ID card upload
- **Real-time Updates**: Supabase Realtime
- **Animations**: Framer Motion effects
- **Security**: Row Level Security policies

## 🐛 Troubleshooting

### Common Issues:

#### 1. "Cannot read properties of undefined"
- Make sure Supabase environment variables are set correctly
- Check that the database schema is properly set up

#### 2. File upload not working
- Verify the `id-cards` bucket exists and is public
- Check storage policies are set correctly

#### 3. Real-time features not working
- Ensure Supabase Realtime is enabled
- Check that RLS policies allow the operations

#### 4. Build errors
- Run `npm run build` to check for TypeScript errors
- Fix any linting issues with `npm run lint`

### Getting Help:
- Check the browser console for errors
- Verify all environment variables are set
- Ensure Supabase project is active
- Check the README.md for detailed documentation

## 🎉 You're All Set!

Your ViDeliver platform is now ready to use! The application provides:

- **Community-driven delivery** for campus environments
- **Real-time communication** between users
- **Secure verification** system for deliverers
- **Beautiful, responsive** user interface
- **Scalable architecture** for future growth

Start by testing the order flow and deliverer registration to see the platform in action!




# ViDeliver - Community Delivery Platform

A Next.js-based peer-to-peer delivery platform for academic campuses, built with Supabase for real-time functionality and secure data management.

## Features

- **Community-Based Delivery**: Connect students for peer-to-peer delivery services
- **Real-Time Chat**: Built-in messaging system with price negotiation
- **Location-Based Matching**: Deliverers receive orders from their specific campus zones
- **ID Verification**: Secure deliverer registration with ID card verification
- **Animated UI**: Beautiful, responsive interface with Framer Motion animations
- **Real-Time Updates**: Live order notifications and status updates

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, Framer Motion
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Deployment**: Vercel (recommended)

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Vercel account (for deployment)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd videliver-app
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Create a new storage bucket called `id-cards` for ID card uploads
4. Run the SQL script from `src/lib/database-setup.sql` in your Supabase SQL editor

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# File Upload Configuration
NEXT_PUBLIC_MAX_FILE_SIZE=5242880
NEXT_PUBLIC_ALLOWED_FILE_TYPES=image/jpeg,image/jpg,image/png
```

### 4. Storage Bucket Setup

In your Supabase dashboard:
1. Go to Storage
2. Create a new bucket called `id-cards`
3. Set the bucket to public
4. Configure RLS policies for the bucket

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Database Schema

The application uses three main tables:

### Users Table
- Stores deliverer and customer information
- Includes registration number, location, verification status
- Links to Supabase Auth users

### Orders Table
- Stores order details and customer information
- Tracks order status and delivery location
- Links to users for customer and deliverer

### Chats Table
- Stores real-time chat messages
- Includes price negotiation functionality
- Links to orders for context

## API Endpoints

- `POST /api/auth/register` - Register a new deliverer
- `POST /api/orders/create` - Create a new order
- `GET /api/orders/pending` - Get pending orders for a location

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add your environment variables in Vercel dashboard
4. Deploy!

### Environment Variables for Production

Make sure to set these in your Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_URL` (your production URL)

## Usage

### For Customers
1. Click "Place an Order" on the landing page
2. Select your delivery location
3. Fill in order details and contact information
4. Submit and wait for a deliverer to accept

### For Deliverers
1. Click "Become a Deliverer" on the landing page
2. Fill in registration form with ID card upload
3. Wait for verification (in production)
4. Access dashboard to view and accept orders
5. Chat with customers and negotiate prices

## Features in Detail

### Real-Time Functionality
- Order notifications for deliverers
- Live chat between customers and deliverers
- Real-time order status updates

### Security
- Row Level Security (RLS) policies
- File upload validation
- Input sanitization and validation

### UI/UX
- Responsive design for all devices
- Smooth animations with Framer Motion
- Glass morphism design elements
- Intuitive navigation flow

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, email support@videliver.com or create an issue on GitHub.
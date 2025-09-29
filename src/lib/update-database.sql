-- Update the users table to use id_card_image_url instead of id_card_image
-- Run this in your Supabase SQL Editor

-- First, add the new column if it doesn't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS id_card_image_url TEXT;

-- If you have existing data, you can copy from the old column
-- UPDATE users SET id_card_image_url = id_card_image WHERE id_card_image IS NOT NULL;

-- Drop the old column if it exists (optional)
-- ALTER TABLE users DROP COLUMN IF EXISTS id_card_image;


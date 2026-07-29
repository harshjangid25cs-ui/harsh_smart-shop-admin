-- Create storage bucket for products
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true);

-- Allow public to view images (read-only)
CREATE POLICY "Public can view products" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'products');

-- Only you can upload (authenticated)
CREATE POLICY "Admin can upload" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'products');

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL, -- paise (₹100 = 10000)
  compare_price INTEGER, -- Original price for "discount" display
  stock INTEGER DEFAULT 0,
  images TEXT[], -- Array of public URLs from Phase 1
  category TEXT,
  is_active BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false, -- Show on homepage
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy: Customers see only active, in-stock products
CREATE POLICY "Customer view active" 
ON products FOR SELECT 
USING (is_active = true AND stock > 0);

-- Policy: You (admin) can do everything
CREATE POLICY "Admin full control" 
ON products FOR ALL 
TO authenticated 
USING (true)
WITH CHECK (true);

-- Enable replication for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE products;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;

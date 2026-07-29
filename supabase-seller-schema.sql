-- ============================================
-- SELLERS
-- ============================================
create table sellers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null unique,
  store_name text not null,
  store_slug text unique not null,
  description text,
  logo_url text,
  banner_url text,
  status text not null default 'pending'
    check (status in ('pending','approved','active','suspended','rejected')),
  category text,
  address text,
  city text,
  phone text,
  bank_account_holder text,
  bank_account_number text,
  bank_name text,
  kyc_document_url text,
  commission_rate numeric default 10.0, -- platform fee %
  rating_avg numeric default 0,
  rating_count int default 0,
  created_at timestamptz default now(),
  approved_at timestamptz
);

-- ============================================
-- SELLER PRODUCTS
-- ============================================
create table seller_products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references sellers(id) not null,
  name text not null,
  description text,
  category text,
  price numeric not null,
  compare_at_price numeric,
  sku text,
  stock_quantity int not null default 0,
  low_stock_threshold int default 5,
  status text not null default 'draft'
    check (status in ('draft','active','out_of_stock','archived')),
  images jsonb default '[]',
  variants jsonb default '[]', -- [{size, color, stock}]
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- SELLER ORDER ITEMS (links orders → sellers)
-- ============================================
create table seller_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null, -- references orders(id) but keeping it simple for now if orders is different
  seller_id uuid references sellers(id) not null,
  product_id uuid references seller_products(id) not null,
  quantity int not null,
  unit_price numeric not null,
  fulfillment_status text not null default 'processing'
    check (fulfillment_status in ('processing','packed','shipped','delivered','issue')),
  commission_amount numeric not null,
  seller_payout_amount numeric not null,
  created_at timestamptz default now()
);

-- ============================================
-- PAYOUTS
-- ============================================
create table payouts (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references sellers(id) not null,
  amount numeric not null,
  status text not null default 'pending'
    check (status in ('pending','processing','paid','rejected')),
  requested_at timestamptz default now(),
  processed_at timestamptz,
  reference_id text
);

-- ============================================
-- PROMOTIONS
-- ============================================
create table seller_promotions (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references sellers(id) not null,
  code text not null,
  discount_type text check (discount_type in ('percentage','flat')),
  discount_value numeric not null,
  start_date timestamptz not null,
  end_date timestamptz not null,
  usage_limit int,
  used_count int default 0,
  status text default 'active' check (status in ('active','expired','disabled'))
);

-- ============================================
-- STAFF / TEAM SUB-ACCOUNTS
-- ============================================
create table seller_staff (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references sellers(id) not null,
  user_id uuid references auth.users(id) not null,
  role text not null check (role in ('order_manager','product_manager','full_access')),
  invited_at timestamptz default now(),
  status text default 'active' check (status in ('active','deactivated'))
);

-- ============================================
-- SUPPORT TICKETS
-- ============================================
create table seller_support_tickets (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references sellers(id) not null,
  subject text not null,
  message text not null,
  status text default 'open' check (status in ('open','in_progress','resolved')),
  created_at timestamptz default now()
);

-- ============================================
-- REVIEWS
-- ============================================
create table seller_reviews (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references sellers(id) not null,
  product_id uuid references seller_products(id) not null,
  customer_name text,
  rating int not null check (rating >= 1 and rating <= 5),
  comment text,
  reply text,
  status text default 'published' check (status in ('published', 'flagged', 'removed')),
  created_at timestamptz default now()
);

-- ============================================
-- RLS POLICIES
-- ============================================

-- Sellers
alter table sellers enable row level security;
create policy "Seller reads own profile" on sellers
  for select using (user_id = auth.uid());
create policy "Seller updates own profile" on sellers
  for update using (user_id = auth.uid());
create policy "Seller inserts own profile" on sellers
  for insert with check (user_id = auth.uid());

-- Products
alter table seller_products enable row level security;
create policy "Seller manages own products" on seller_products
  for all using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

-- Order Items
alter table seller_order_items enable row level security;
create policy "Seller sees own order items" on seller_order_items
  for select using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );
create policy "Seller updates own fulfillment status" on seller_order_items
  for update using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

-- Payouts
alter table payouts enable row level security;
create policy "Seller views own payouts" on payouts
  for select using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );
create policy "Seller creates payouts" on payouts
  for insert with check (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

-- Promotions
alter table seller_promotions enable row level security;
create policy "Seller manages own promotions" on seller_promotions
  for all using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

-- Staff
alter table seller_staff enable row level security;
create policy "Seller manages own staff" on seller_staff
  for all using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

-- Support Tickets
alter table seller_support_tickets enable row level security;
create policy "Seller manages own tickets" on seller_support_tickets
  for all using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

-- Reviews
alter table seller_reviews enable row level security;
create policy "Seller reads own reviews" on seller_reviews
  for select using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );
create policy "Seller updates own reviews" on seller_reviews
  for update using (
    seller_id in (select id from sellers where user_id = auth.uid())
  );

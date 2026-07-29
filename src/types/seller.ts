export type SellerStatus = 'pending' | 'approved' | 'active' | 'suspended' | 'rejected';

export interface Seller {
  id: string;
  user_id: string;
  store_name: string;
  store_slug: string;
  description?: string;
  logo_url?: string;
  banner_url?: string;
  status: SellerStatus;
  category?: string;
  address?: string;
  city?: string;
  phone?: string;
  bank_account_holder?: string;
  bank_account_number?: string;
  bank_name?: string;
  kyc_document_url?: string;
  commission_rate: number;
  rating_avg: number;
  rating_count: number;
  created_at: string;
  approved_at?: string;
}

export type ProductStatus = 'draft' | 'active' | 'out_of_stock' | 'archived';

export interface SellerProduct {
  id: string;
  seller_id: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  compare_at_price?: number;
  sku?: string;
  stock_quantity: number;
  low_stock_threshold: number;
  status: ProductStatus;
  images: string[];
  variants: any[];
  created_at: string;
  updated_at: string;
}

export interface SellerOrderItem {
  id: string;
  order_id: string;
  seller_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  fulfillment_status: 'processing' | 'packed' | 'shipped' | 'delivered' | 'issue';
  commission_amount: number;
  seller_payout_amount: number;
  created_at: string;
  // joined fields
  orders?: {
    customer_name: string;
    city: string;
    address: string;
    phone: string;
    email: string;
  };
  seller_products?: {
    name: string;
    images: string[];
  };
}

export interface Payout {
  id: string;
  seller_id: string;
  amount: number;
  status: 'pending' | 'processing' | 'paid' | 'rejected';
  requested_at: string;
  processed_at?: string;
  reference_id?: string;
}

export interface Promotion {
  id: string;
  seller_id: string;
  code: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  start_date: string;
  end_date: string;
  usage_limit?: number;
  used_count: number;
  status: 'active' | 'expired' | 'disabled';
}

export interface Staff {
  id: string;
  seller_id: string;
  user_id: string;
  role: 'order_manager' | 'product_manager' | 'full_access';
  invited_at: string;
  status: 'active' | 'deactivated';
}

export interface SupportTicket {
  id: string;
  seller_id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: string;
}

export interface Review {
  id: string;
  seller_id: string;
  product_id: string;
  customer_name?: string;
  rating: number;
  comment?: string;
  reply?: string;
  status: 'published' | 'flagged' | 'removed';
  created_at: string;
  // joined
  products?: {
    name: string;
  };
}

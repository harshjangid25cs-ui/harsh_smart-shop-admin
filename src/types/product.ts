export interface Category {
    id: string;
    name: string;
    slug: string;
    parent_id?: string;
    icon?: string;
    attribute_schema: AttributeField[];
    created_at: string;
}

export interface AttributeField {
    name: string;
    type: 'text' | 'number' | 'select' | 'textarea';
    label: string;
    options?: string[]; // For select type
    unit?: string; // e.g., "kg", "inches"
}

export interface ProductVariant {
    id?: string;
    product_id?: string;
    variant_sku?: string;
    variant_name: string;
    option_values: Record<string, string>; // {color: "Red", size: "M"}
    price: number;
    compare_at_price?: number;
    stock_quantity: number;
    is_active: boolean;
    created_at?: string;
}

export interface ProductImage {
    id?: string;
    product_id?: string;
    image_url: string;
    is_primary: boolean;
    sort_order: number;
}

export interface ProductFormData {
    // Existing
    id?: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    images?: string[]; // Legacy support

    // New
    product_type: 'simple' | 'variable' | 'digital';
    brand?: string;
    category_id?: string;
    subcategory_id?: string;
    seo_title?: string;
    seo_description?: string;
    slug?: string;
    sku?: string;
    barcode?: string;
    low_stock_threshold: number;
    track_inventory: boolean;
    status: 'draft' | 'published' | 'archived';
    is_featured: boolean;
    weight?: number;
    dimensions?: {
        length?: number;
        width?: number;
        height?: number;
    };

    // Relations
    variants: ProductVariant[];
    gallery: ProductImage[];
    attributes: Record<string, any>; // Dynamic category attributes
}
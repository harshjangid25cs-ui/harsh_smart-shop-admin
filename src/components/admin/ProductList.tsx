import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye, 
  Archive,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Package
} from 'lucide-react';
import { ProductFormData } from '../../types/product';

export interface ProductWithRelations extends ProductFormData {
  id: string;
  category_name?: string;
  variant_count?: number;
  primary_image?: string;
  created_at: string;
}

interface ProductListProps {
  onEditProduct?: (product: ProductWithRelations) => void;
}

export default function ProductList({ onEditProduct }: ProductListProps = {}) {
  const [products, setProducts] = useState<ProductWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  const itemsPerPage = 10;

  useEffect(() => {
    fetchProducts();
  }, [currentPage, filterStatus, filterCategory, searchQuery]);

  const fetchProducts = async () => {
    setLoading(true);
    
    let query = supabase
      .from('products')
      .select(`
        *,
        categories:category_id(name),
        product_images(image_url, is_primary),
        product_variants(id)
      `, { count: 'exact' })
      .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1)
      .order('created_at', { ascending: false });

    // Apply filters
    if (filterStatus !== 'all') {
      query = query.eq('status', filterStatus);
    }
    if (filterCategory !== 'all') {
      query = query.eq('category_id', filterCategory);
    }
    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,sku.ilike.%${searchQuery}%`);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error('Fetch error:', error);
      setLoading(false);
      return;
    }

    // Transform data
    const transformed = data?.map((p: any) => ({
      ...p,
      category_name: p.categories?.name,
      primary_image: p.product_images?.find((i: any) => i.is_primary)?.image_url 
        || p.product_images?.[0]?.image_url,
      variant_count: p.product_variants?.length || 0,
    }));

    setProducts(transformed || []);
    setTotalCount(count || 0);
    setLoading(false);
  };

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev => 
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const toggleAllSelection = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map(p => p.id!));
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedProducts.length} products?`)) return;
    
    await supabase
      .from('products')
      .delete()
      .in('id', selectedProducts);
    
    setSelectedProducts([]);
    fetchProducts();
  };

  const handleBulkStatusChange = async (status: string) => {
    await supabase
      .from('products')
      .update({ status })
      .in('id', selectedProducts);
    
    setSelectedProducts([]);
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage) || 1;

  return (
    <div className="space-y-4">
      {/* Header with Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-black outline-none"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="electronics">Electronics</option>
              <option value="fashion">Fashion</option>
              <option value="home">Home</option>
            </select>

            <button
              onClick={() => window.location.href = '/admin/add-product'}
              className="px-4 py-2 bg-black text-white rounded-lg text-sm font-bold"
            >
              + Add Product
            </button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedProducts.length > 0 && (
          <div className="mt-4 flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
            <span className="text-sm font-bold text-blue-900">
              {selectedProducts.length} selected
            </span>
            <div className="h-4 w-px bg-blue-200" />
            <button
              onClick={() => handleBulkStatusChange('published')}
              className="text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Publish
            </button>
            <button
              onClick={() => handleBulkStatusChange('draft')}
              className="text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Draft
            </button>
            <button
              onClick={() => handleBulkStatusChange('archived')}
              className="text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              Archive
            </button>
            <button
              onClick={handleBulkDelete}
              className="text-sm font-medium text-red-600 hover:text-red-800 ml-auto"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="w-10 px-4 py-3">
                <button
                  onClick={toggleAllSelection}
                  className="text-gray-600 hover:text-black"
                >
                  {selectedProducts.length === products.length && products.length > 0 ? (
                    <CheckSquare className="w-5 h-5" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                </button>
              </th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Product</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Status</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Price</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Stock</th>
              <th className="text-left px-4 py-3 text-xs font-bold text-gray-600 uppercase">Category</th>
              <th className="w-20 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-12">
                  <div className="animate-spin w-6 h-6 border-2 border-black border-t-transparent rounded-full mx-auto" />
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No products found</p>
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr 
                  key={product.id} 
                  className={`hover:bg-gray-50 ${selectedProducts.includes(product.id!) ? 'bg-blue-50' : ''}`}
                >
                  <td className="px-4 py-4">
                    <button
                      onClick={() => toggleProductSelection(product.id!)}
                      className="text-gray-600 hover:text-black"
                    >
                      {selectedProducts.includes(product.id!) ? (
                        <CheckSquare className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.primary_image || 'https://via.placeholder.com/150'}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                      />
                      <div>
                        <p className="font-medium text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">
                          {product.product_type === 'variable' 
                            ? `${product.variant_count} variants` 
                            : product.sku || 'No SKU'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      product.status === 'published' 
                        ? 'bg-green-100 text-green-800'
                        : product.status === 'draft'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-gray-900">
                      ₹{product.price?.toLocaleString('en-IN') || '-'}
                    </p>
                    {product.product_type === 'variable' && (
                      <p className="text-xs text-gray-500">From ₹{product.price}</p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <p className={`font-medium ${
                      product.stock && product.stock < (product.low_stock_threshold || 5)
                        ? 'text-red-600'
                        : 'text-gray-900'
                    }`}>
                      {product.stock || 0}
                    </p>
                    {product.track_inventory && product.stock && product.stock < (product.low_stock_threshold || 5) && (
                      <p className="text-xs text-red-500">Low stock</p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm text-gray-600">{product.category_name || '-'}</p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onEditProduct ? onEditProduct(product) : window.location.href = `/admin/edit-product/${product.id}`}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id!)}
                        className="p-2 hover:bg-red-50 rounded-lg text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-2 text-sm font-medium">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

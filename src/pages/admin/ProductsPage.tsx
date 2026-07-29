import { useState } from 'react';
import ProductList, { ProductWithRelations } from '../../components/admin/ProductList';
import QuickEditModal from '../../components/admin/QuickEditModal';

export default function ProductsPage() {
  const [editingProduct, setEditingProduct] = useState<ProductWithRelations | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-xl font-bold">Products</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500">Manage your inventory</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductList 
          key={refreshKey} 
          onEditProduct={(p) => setEditingProduct(p)} 
        />
      </div>

      {/* Quick Edit Modal */}
      <QuickEditModal
        product={editingProduct}
        isOpen={!!editingProduct}
        onClose={() => setEditingProduct(null)}
        onSave={() => setRefreshKey(k => k + 1)}
      />
    </div>
  );
}

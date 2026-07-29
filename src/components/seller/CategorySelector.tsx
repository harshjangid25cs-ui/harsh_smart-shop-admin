import { useState, useEffect } from 'react';
import { Category } from '../../types/product';
import { ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface CategorySelectorProps {
  selectedCategoryId: string | null;
  onSelect: (categoryId: string, schema: any[], categoryName: string) => void;
}

export default function CategorySelector({ selectedCategoryId, onSelect }: CategorySelectorProps) {
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [selectedParent, setSelectedParent] = useState<string>('');
  const [selectedChild, setSelectedChild] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParentCategories();
  }, []);

  // Pre-select existing category on edit
  useEffect(() => {
    if (selectedCategoryId && parentCategories.length > 0) {
      const childCat = subCategories.find(c => c.id === selectedCategoryId);
      const parentCat = parentCategories.find(c => c.id === selectedCategoryId);
      
      if (childCat?.parent_id) {
        setSelectedParent(childCat.parent_id);
        setSelectedChild(childCat.id);
      } else if (parentCat) {
        setSelectedParent(parentCat.id);
      }
    }
  }, [selectedCategoryId, parentCategories, subCategories]);

  const fetchParentCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .is('parent_id', null)
      .order('name');
    
    setParentCategories(data || []);
    setLoading(false);
  };

  const fetchSubCategories = async (parentId: string) => {
    setSelectedParent(parentId);
    setSelectedChild('');
    
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('parent_id', parentId)
      .order('name');
    
    const subs = data || [];
    setSubCategories(subs);
    
    // If no subcategories, auto-select parent
    if (subs.length === 0) {
      const parent = parentCategories.find(c => c.id === parentId);
      if (parent) {
        onSelect(parentId, parent.attribute_schema || [], parent.name);
      }
    }
  };

  const handleSubCategorySelect = (childId: string) => {
    setSelectedChild(childId);
    const child = subCategories.find(c => c.id === childId);
    if (child) {
      onSelect(childId, child.attribute_schema || [], child.name);
    }
  };

  // FIXED: Safe category name resolution with null checks
  const getSelectedCategoryName = (): string | null => {
    if (selectedChild) {
      const child = subCategories.find(c => c.id === selectedChild);
      return child?.name ?? null;
    }
    if (selectedParent) {
      const parent = parentCategories.find(c => c.id === selectedParent);
      return parent?.name ?? null;
    }
    return null;
  };

  const selectedCategoryName = getSelectedCategoryName();
  const selectedParentName = selectedParent 
    ? parentCategories.find(c => c.id === selectedParent)?.name 
    : null;

  if (loading) return <div className="text-sm text-gray-500">Loading categories...</div>;

  return (
    <div className="space-y-4">
      {/* Parent Category Dropdown */}
      <div>
        <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
          Main Category *
        </label>
        <div className="relative">
          <select
            value={selectedParent}
            onChange={(e) => fetchSubCategories(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-900 focus:bg-white focus:border-black outline-none appearance-none cursor-pointer"
          >
            <option value="">Select Category</option>
            {parentCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Sub Category Dropdown */}
      {subCategories.length > 0 && (
        <div>
          <label className="block text-xs font-bold uppercase text-gray-600 mb-1.5">
            Sub Category
          </label>
          <div className="relative">
            <select
              value={selectedChild}
              onChange={(e) => handleSubCategorySelect(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-900 focus:bg-white focus:border-black outline-none appearance-none cursor-pointer"
            >
              <option value="">Select Sub-category (Optional)</option>
              {subCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Selected Category Display */}
      {selectedCategoryName && selectedParentName && (
        <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded-lg">
          <span className="font-medium">Selected:</span>
          <span className="font-bold text-gray-900">
            {selectedParentName}
            {selectedChild && selectedCategoryName !== selectedParentName && (
              <> &gt; {selectedCategoryName}</>
            )}
          </span>
        </div>
      )}
    </div>
  );
}
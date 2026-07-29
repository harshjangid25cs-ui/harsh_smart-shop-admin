import { useState, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, X, Star, GripVertical } from 'lucide-react';
import { ProductImage } from '../../types/product';

interface ImageUploaderProps {
    images: ProductImage[];
    onChange: (images: ProductImage[]) => void;
}

export default function ImageUploader({ images, onChange }: ImageUploaderProps) {
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        setUploading(true);
        const newImages: ProductImage[] = [...images];

        for (const file of Array.from(files)) {
            // Validate
            if (file.size > 5 * 1024 * 1024) {
                alert(`${file.name} is too large. Max 5MB.`);
                continue;
            }

            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
            const filePath = `products/${fileName}`;

            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('product-images')
                .upload(filePath, file);

            if (uploadError) {
                console.error('Upload error:', uploadError);
                continue;
            }

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('product-images')
                .getPublicUrl(filePath);

            newImages.push({
                image_url: publicUrl,
                is_primary: newImages.length === 0, // First image is primary
                sort_order: newImages.length,
            });
        }

        onChange(newImages);
        setUploading(false);

        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const removeImage = (index: number) => {
        const newImages = images.filter((_, i) => i !== index);
        // Re-assign primary if removed image was primary
        if (images[index].is_primary && newImages.length > 0) {
            newImages[0].is_primary = true;
        }
        onChange(newImages);
    };

    const setPrimary = (index: number) => {
        const newImages = images.map((img, i) => ({
            ...img,
            is_primary: i === index,
        }));
        onChange(newImages);
    };

    const moveImage = (fromIndex: number, toIndex: number) => {
        if (toIndex < 0 || toIndex >= images.length) return;
        const newImages = [...images];
        const [moved] = newImages.splice(fromIndex, 1);
        newImages.splice(toIndex, 0, moved);
        // Update sort orders
        newImages.forEach((img, i) => (img.sort_order = i));
        onChange(newImages);
    };

    return (
        <div className="space-y-4">
            <label className="block text-xs font-bold uppercase text-gray-600">
                Product Images (Max 5)
            </label>

            {/* Upload Button */}
            {images.length < 5 && (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-black hover:bg-gray-50 transition-colors"
                >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-600">Click to upload images</p>
                    <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP up to 5MB</p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={handleFileSelect}
                        disabled={uploading}
                    />
                </div>
            )}

            {uploading && (
                <div className="text-sm text-gray-500 flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Uploading...
                </div>
            )}

            {/* Image Grid */}
            {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {images.map((image, index) => (
                        <div
                            key={index}
                            className={`relative aspect-square rounded-xl overflow-hidden border-2 ${image.is_primary ? 'border-black' : 'border-gray-200'
                                }`}
                        >
                            <img
                                src={image.image_url}
                                alt={`Product ${index + 1}`}
                                className="w-full h-full object-cover"
                            />

                            {/* Primary Badge */}
                            {image.is_primary && (
                                <div className="absolute top-2 left-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-current" />
                                    Primary
                                </div>
                            )}

                            {/* Actions Overlay */}
                            <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                {!image.is_primary && (
                                    <button
                                        onClick={() => setPrimary(index)}
                                        className="p-2 bg-white rounded-full hover:bg-gray-100"
                                        title="Set as primary"
                                    >
                                        <Star className="w-4 h-4" />
                                    </button>
                                )}
                                <button
                                    onClick={() => removeImage(index)}
                                    className="p-2 bg-white rounded-full hover:bg-red-50 text-red-600"
                                    title="Remove"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Drag Handle (Visual only - can add drag-sort later) */}
                            <div className="absolute bottom-2 right-2 p-1 bg-white/80 rounded cursor-move">
                                <GripVertical className="w-4 h-4 text-gray-600" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <p className="text-xs text-gray-500">
                {images.length}/5 images uploaded. First image is automatically set as primary.
            </p>
        </div>
    );
}
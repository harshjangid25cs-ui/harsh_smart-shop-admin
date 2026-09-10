import { useState } from 'react';
import { 
  X, 
  Phone, 
  MapPin, 
  Package, 
  Printer, 
  Send, 
  Tag, 
  Calendar, 
  CheckCircle2, 
  Truck, 
  Clock, 
  XCircle,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export interface OrderItem {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
  sku?: string;
}

export interface AdminOrder {
  id: string | number;
  customer_name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state?: string;
  pincode: string;
  amount: number;
  cod_amount?: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | string;
  items?: OrderItem[];
  order_items?: OrderItem[];
  quantity?: number;
  product_variant?: string;
  coupon_code?: string;
  discount_amount?: number;
  tracking_id?: string;
  created_at: string;
  phone_verified?: boolean;
}

interface AdminOrderDetailModalProps {
  order: AdminOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: () => void;
}

export default function AdminOrderDetailModal({ 
  order, 
  isOpen, 
  onClose, 
  onStatusChange 
}: AdminOrderDetailModalProps) {
  if (!isOpen || !order) return null;

  const [trackingId, setTrackingId] = useState(order.tracking_id || '');
  const [updating, setUpdating] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(order.status?.toLowerCase() || 'pending');

  // Standardize items list
  const itemList: OrderItem[] = order.items && order.items.length > 0 
    ? order.items 
    : order.order_items && order.order_items.length > 0 
    ? order.order_items 
    : [
        {
          name: order.product_variant || 'Standard Product Item',
          price: order.amount || 0,
          quantity: order.quantity || 1,
        }
      ];

  const subtotal = itemList.reduce((acc, item) => acc + (item.price * item.quantity), 0) || order.amount;
  const discount = order.discount_amount || 0;
  const totalCod = order.cod_amount ?? (subtotal - discount > 0 ? subtotal - discount : order.amount);

  const handleUpdateStatus = async (newStatus: string) => {
    setUpdating(true);
    setCurrentStatus(newStatus);
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', order.id);

    setUpdating(false);
    if (error) {
      alert('Failed to update order status: ' + error.message);
    } else {
      if (onStatusChange) onStatusChange();
    }
  };

  const handleSaveTracking = async () => {
    setUpdating(true);
    const { error } = await supabase
      .from('orders')
      .update({ tracking_id: trackingId })
      .eq('id', order.id);

    setUpdating(false);
    if (error) {
      alert('Error updating tracking ID: ' + error.message);
    } else {
      alert('Tracking ID updated successfully!');
      if (onStatusChange) onStatusChange();
    }
  };

  const sendWhatsAppUpdate = () => {
    const statusFormatted = currentStatus.toUpperCase();
    const trackingMsg = trackingId ? `\nTracking ID: ${trackingId}` : '';
    const message = `Hi ${order.customer_name},\n\nYour Order #${String(order.id).slice(0, 8)} status has been updated to: *${statusFormatted}*.${trackingMsg}\n\nTotal COD Amount: ₹${totalCod}\nThank you for shopping with us!`;
    const cleanPhone = order.phone.replace(/[^0-9]/g, '');
    const phoneWithCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    window.open(`https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const makeDirectCall = () => {
    window.location.href = `tel:${order.phone}`;
  };

  const printOrderInvoice = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-gray-100 overflow-hidden my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/70 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black text-white font-bold">
              <Package size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-gray-900">
                  Order #{String(order.id).slice(0, 8).toUpperCase()}
                </h2>
                <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  currentStatus === 'delivered' ? 'bg-green-100 text-green-800 border border-green-200' :
                  currentStatus === 'shipped' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                  currentStatus === 'confirmed' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                  currentStatus === 'cancelled' ? 'bg-red-100 text-red-800 border border-red-200' :
                  'bg-amber-100 text-amber-800 border border-amber-200'
                }`}>
                  {currentStatus}
                </span>
              </div>
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                <Calendar size={13} />
                Placed on {new Date(order.created_at || Date.now()).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={printOrderInvoice}
              className="p-2.5 text-gray-500 hover:text-gray-900 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200 shadow-sm"
              title="Print Order / Invoice"
            >
              <Printer size={18} />
            </button>
            <button
              onClick={onClose}
              className="p-2.5 text-gray-500 hover:text-gray-900 hover:bg-white rounded-xl transition-all border border-transparent hover:border-gray-200 shadow-sm"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Action Quick Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={makeDirectCall}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium text-sm transition-all border border-blue-100 shadow-sm"
            >
              <Phone size={18} />
              <span>Call Customer: {order.phone}</span>
            </button>

            <button
              onClick={sendWhatsAppUpdate}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium text-sm transition-all border border-emerald-100 shadow-sm"
            >
              <Send size={18} />
              <span>WhatsApp Order Status Update</span>
            </button>
          </div>

          {/* Customer & Address Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Info */}
            <div className="bg-gray-50/60 rounded-2xl p-5 border border-gray-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-gray-500" />
                Customer Contact
              </h3>
              <p className="text-base font-semibold text-gray-900">{order.customer_name}</p>
              <div className="mt-2 space-y-1.5 text-sm text-gray-600">
                <p className="flex items-center gap-2">
                  <Phone size={14} className="text-gray-400" />
                  <span className="font-mono">{order.phone}</span>
                  {order.phone_verified && (
                    <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      Verified
                    </span>
                  )}
                </p>
                {order.email && (
                  <p className="text-xs text-gray-500 truncate">{order.email}</p>
                )}
              </div>
            </div>

            {/* Address Info */}
            <div className="bg-gray-50/60 rounded-2xl p-5 border border-gray-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
                <MapPin size={14} className="text-gray-500" />
                Delivery Address Breakdown
              </h3>
              <p className="text-sm font-medium text-gray-800 leading-relaxed">
                {order.address}
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-gray-600">
                <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs">
                  City: <strong className="text-gray-900">{order.city}</strong>
                </span>
                {order.state && (
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs">
                    State: <strong className="text-gray-900">{order.state}</strong>
                  </span>
                )}
                <span className="bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs">
                  Pincode: <strong className="text-gray-900">{order.pincode}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Multi-product items list */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
              <Package size={14} className="text-gray-500" />
              Order Items ({itemList.length})
            </h3>
            <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-2xs">
              {itemList.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <Package size={24} className="text-gray-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        {item.size && <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700">Size: {item.size}</span>}
                        {item.color && <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700">Color: {item.color}</span>}
                        <span>Qty: <strong className="text-gray-900">{item.quantity}</strong></span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-400">₹{item.price} each</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Coupon & Financial Breakdown */}
          <div className="bg-gray-50/70 rounded-2xl p-5 border border-gray-100 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 flex items-center gap-1.5">
              <Tag size={14} className="text-gray-500" />
              Payment & Discount Breakdown
            </h3>
            
            <div className="flex justify-between text-sm text-gray-600">
              <span>Items Subtotal</span>
              <span className="font-medium text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            {order.coupon_code && (
              <div className="flex justify-between text-sm text-emerald-600 bg-emerald-50/80 px-3 py-1.5 rounded-xl border border-emerald-100">
                <span className="flex items-center gap-1 font-medium">
                  <Tag size={14} /> Coupon Code Applied ({order.coupon_code})
                </span>
                <span className="font-bold">- ₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="flex justify-between text-sm text-gray-600">
              <span>Shipping Fee</span>
              <span className="font-medium text-emerald-600">FREE (Cash on Delivery)</span>
            </div>

            <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline">
              <span className="text-base font-bold text-gray-900">Total COD Collectable</span>
              <span className="text-xl font-black text-gray-900">₹{totalCod.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Shipping & Tracking ID Input */}
          <div className="bg-gray-50/60 rounded-2xl p-5 border border-gray-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
              <Truck size={14} className="text-gray-500" />
              Courier Tracking Info
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter courier tracking number (e.g. AWB12938102)"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 outline-none focus:ring-2 focus:ring-black/10"
              />
              <button
                onClick={handleSaveTracking}
                disabled={updating}
                className="px-5 py-2.5 bg-black text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition-all disabled:opacity-50"
              >
                {updating ? 'Saving...' : 'Save Tracking'}
              </button>
            </div>
          </div>

          {/* Status Switcher Actions */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Quick Status Actions
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                onClick={() => handleUpdateStatus('pending')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
                  currentStatus === 'pending'
                    ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                    : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => handleUpdateStatus('confirmed')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
                  currentStatus === 'confirmed'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-sm'
                    : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-50'
                }`}
              >
                Confirmed
              </button>
              <button
                onClick={() => handleUpdateStatus('shipped')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
                  currentStatus === 'shipped'
                    ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
                    : 'bg-white text-purple-800 border-purple-200 hover:bg-purple-50'
                }`}
              >
                Shipped
              </button>
              <button
                onClick={() => handleUpdateStatus('delivered')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border ${
                  currentStatus === 'delivered'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                    : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                Delivered
              </button>
              <button
                onClick={() => handleUpdateStatus('cancelled')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border col-span-2 sm:col-span-1 ${
                  currentStatus === 'cancelled'
                    ? 'bg-red-600 text-white border-red-700 shadow-sm'
                    : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                }`}
              >
                Cancelled
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 bg-gray-50/70 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black transition-all shadow-sm"
          >
            Close Drawer
          </button>
        </div>

      </div>
    </div>
  );
}

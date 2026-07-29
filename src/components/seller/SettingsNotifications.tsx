import { useState } from 'react';
import { Save } from 'lucide-react';

export default function SettingsNotifications() {
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    new_order: true,
    low_stock: true,
    payout_processed: true,
    review_received: false,
    marketing_updates: false,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call to save preferences
    await new Promise(r => setTimeout(r, 600));
    alert('Notification preferences updated!');
    setLoading(false);
  };

  const Toggle = ({ checked, onChange }: { checked: boolean, onChange: (c: boolean) => void }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${checked ? 'bg-black' : 'bg-gray-200'}`}
    >
      <span aria-hidden="true" className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-in fade-in duration-300">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Notifications</h1>
        <p className="mt-2 text-sm text-gray-500">Choose what you want to be notified about via email.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">
            <div className="flex items-center justify-between px-6 py-5">
              <div>
                <h3 className="text-sm font-medium text-gray-900">New Orders</h3>
                <p className="text-sm text-gray-500">Get notified when a customer places a new order.</p>
              </div>
              <Toggle checked={preferences.new_order} onChange={c => setPreferences({...preferences, new_order: c})} />
            </div>
            <div className="flex items-center justify-between px-6 py-5">
              <div>
                <h3 className="text-sm font-medium text-gray-900">Low Stock Alerts</h3>
                <p className="text-sm text-gray-500">Get notified when a product falls below its threshold.</p>
              </div>
              <Toggle checked={preferences.low_stock} onChange={c => setPreferences({...preferences, low_stock: c})} />
            </div>
            <div className="flex items-center justify-between px-6 py-5">
              <div>
                <h3 className="text-sm font-medium text-gray-900">Payouts Processed</h3>
                <p className="text-sm text-gray-500">Get notified when your payout is sent to your bank.</p>
              </div>
              <Toggle checked={preferences.payout_processed} onChange={c => setPreferences({...preferences, payout_processed: c})} />
            </div>
            <div className="flex items-center justify-between px-6 py-5">
              <div>
                <h3 className="text-sm font-medium text-gray-900">New Reviews</h3>
                <p className="text-sm text-gray-500">Get notified when a customer leaves a product review.</p>
              </div>
              <Toggle checked={preferences.review_received} onChange={c => setPreferences({...preferences, review_received: c})} />
            </div>
            <div className="flex items-center justify-between px-6 py-5">
              <div>
                <h3 className="text-sm font-medium text-gray-900">Platform Updates</h3>
                <p className="text-sm text-gray-500">Receive announcements and marketing updates from the platform.</p>
              </div>
              <Toggle checked={preferences.marketing_updates} onChange={c => setPreferences({...preferences, marketing_updates: c})} />
            </div>
          </div>
        </div>
        
        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition-transform active:scale-95 hover:bg-gray-800 disabled:opacity-50">
            <Save size={18} />
            {loading ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Review } from '../../types/seller';
import { Star, MessageCircle, Flag } from 'lucide-react';
import { format } from 'date-fns';

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    setLoading(true);
    // In real app, RLS filters to only current seller's reviews
    const { data, error } = await supabase
      .from('seller_reviews')
      .select('*, products(name)')
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setReviews(data as unknown as Review[]);
    }
    setLoading(false);
  }

  const handleReply = async (id: string) => {
    if (!replyText.trim()) return;
    
    setReviews(prev => prev.map(r => r.id === id ? { ...r, reply: replyText } : r));
    await supabase.from('seller_reviews').update({ reply: replyText }).eq('id', id);
    
    setReplyingTo(null);
    setReplyText('');
  };

  const handleFlag = async (id: string) => {
    if (confirm('Flag this review for admin moderation?')) {
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'flagged' } : r));
      await supabase.from('seller_reviews').update({ status: 'flagged' }).eq('id', id);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} size={14} className={i < rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-200"} />
    ));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-in fade-in duration-300">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Reviews</h1>
        <p className="mt-2 text-sm text-gray-500">Manage customer feedback and respond to reviews.</p>
      </header>

      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm border border-gray-100">
            <Star size={40} className="mx-auto mb-3 opacity-20 text-gray-400" />
            <p className="text-gray-500">No reviews yet.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="rounded-2xl bg-white p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">{renderStars(review.rating)}</div>
                    <span className="text-sm font-medium text-gray-900">{review.customer_name || 'Anonymous Customer'}</span>
                    <span className="text-xs text-gray-400">• {format(new Date(review.created_at), 'MMM d, yyyy')}</span>
                  </div>
                  <p className="text-xs text-blue-600 font-medium">On: {review.products?.name || 'Unknown Product'}</p>
                </div>
                {review.status === 'flagged' ? (
                  <span className="inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 border border-red-100">
                    Flagged for review
                  </span>
                ) : (
                  <button onClick={() => handleFlag(review.id)} className="text-gray-400 hover:text-red-600 transition-colors" title="Flag inappropriate">
                    <Flag size={14} />
                  </button>
                )}
              </div>
              
              <p className="text-sm text-gray-700 mb-4">{review.comment || 'No comment provided.'}</p>
              
              {review.reply ? (
                <div className="mt-4 rounded-xl bg-gray-50 p-4 border border-gray-100 relative">
                  <p className="text-xs font-medium text-gray-900 mb-1">Your Reply</p>
                  <p className="text-sm text-gray-600">{review.reply}</p>
                </div>
              ) : replyingTo === review.id ? (
                <div className="mt-4 flex flex-col items-end gap-2">
                  <textarea 
                    autoFocus
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a public reply..."
                    className="w-full rounded-xl bg-gray-50 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-black/10 border border-gray-200"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button onClick={() => { setReplyingTo(null); setReplyText(''); }} className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900">Cancel</button>
                    <button onClick={() => handleReply(review.id)} className="rounded-full bg-black px-4 py-1.5 text-xs font-medium text-white hover:bg-gray-800">Post Reply</button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => { setReplyingTo(review.id); setReplyText(''); }}
                  className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  <MessageCircle size={14} /> Reply
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

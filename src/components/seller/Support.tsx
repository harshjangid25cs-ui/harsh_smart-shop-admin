import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { SupportTicket } from '../../types/seller';
import { Plus, MessageSquare, Headphones } from 'lucide-react';
import { format } from 'date-fns';

export default function Support() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, []);

  async function fetchTickets() {
    setLoading(true);
    const { data, error } = await supabase
      .from('seller_support_tickets')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (data && !error) {
      setTickets(data as SupportTicket[]);
    }
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-in fade-in duration-300">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">Support</h1>
          <p className="mt-2 text-sm text-gray-500">Need help? Contact platform administration.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition-transform active:scale-95 hover:bg-gray-800"
        >
          <Plus size={18} />
          New Ticket
        </button>
      </header>

      {showForm && (
        <CreateTicketForm onCreated={() => { setShowForm(false); fetchTickets(); }} onCancel={() => setShowForm(false)} />
      )}

      <div className="rounded-3xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="border-b border-gray-100 bg-gray-50/50 text-xs font-medium uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4">Ticket ID</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                    Loading tickets...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <Headphones size={40} className="mb-3 opacity-20" />
                      <p>You haven't opened any support tickets.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-gray-50/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-gray-400">
                      #{ticket.id.slice(0, 8)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{ticket.subject}</div>
                      <div className="mt-1 text-xs text-gray-500 line-clamp-1">{ticket.message}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize
                        ${ticket.status === 'resolved' ? 'bg-green-100 text-green-800' : 
                          ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                      {format(new Date(ticket.created_at), 'MMM d, yyyy')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CreateTicketForm({ onCreated, onCancel }: any) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data: user } = await supabase.auth.getUser();
    const { data: seller } = await supabase.from('sellers').select('id').eq('user_id', user?.user?.id || 'mock-id').single();

    const { error } = await supabase.from('seller_support_tickets').insert({
      seller_id: seller?.id || '00000000-0000-0000-0000-000000000000',
      subject,
      message,
      status: 'open'
    });
    
    setLoading(false);
    if (!error) onCreated();
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Open New Ticket</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
          <input required type="text" value={subject} onChange={e => setSubject(e.target.value)} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" placeholder="e.g. Issue with payout processing" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
          <textarea required rows={4} value={message} onChange={e => setMessage(e.target.value)} className="w-full rounded-xl bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-black/10" placeholder="Describe your problem in detail..." />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900">Cancel</button>
        <button type="submit" disabled={loading} className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50 flex items-center gap-2">
          <MessageSquare size={16} />
          Submit Ticket
        </button>
      </div>
    </form>
  );
}

import { useEffect, useState } from 'react';
import { getAllBookings, updateBookingStatus } from '../api/bookings';
import LoadingSpinner from '../components/LoadingSpinner';
import ChatPanel from '../components/ChatPanel';

const STATUS_OPTIONS = ['pending', 'confirmed', 'cancelled', 'completed'];
const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-600',
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [chatBookingId, setChatBookingId] = useState(null);

  function fetchBookings() {
    setLoading(true);
    const params = {};
    if (statusFilter) params.status = statusFilter;
    getAllBookings(params).then(setBookings).finally(() => setLoading(false));
  }

  useEffect(() => { fetchBookings(); }, [statusFilter]);

  async function handleStatusChange(bookingId, newStatus) {
    try {
      await updateBookingStatus(bookingId, newStatus);
      fetchBookings();
    } catch { /* ignore */ }
  }

  function toggleChat(bookingId) {
    setChatBookingId((prev) => (prev === bookingId ? null : bookingId));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Bookings</h1>

      {/* Filter */}
      <div className="mb-4">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="space-y-3">
          {bookings.length === 0 && <p className="text-stone-400 text-center py-8">No bookings found.</p>}

          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden">
              <div className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <span className="text-xs text-stone-400">#{b.id}</span>
                    <h3 className="font-semibold text-stone-800">{b.tour?.title || `Tour #${b.tour?.id}`}</h3>
                    <p className="text-sm text-stone-500">
                      {b.user?.username} &middot; {b.booking_date} &middot; {b.num_participants} people &middot; ${b.total_price}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b.id, e.target.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-amber-500 ${STATUS_STYLES[b.status] || 'bg-stone-100 text-stone-600'}`}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                    <button onClick={() => toggleChat(b.id)}
                      className="text-xs font-medium text-amber-600 hover:text-amber-700">
                      {chatBookingId === b.id ? 'Close Chat' : 'Chat'}
                    </button>
                  </div>
                </div>
              </div>

              {chatBookingId === b.id && (
                <div className="px-4 pb-4">
                  <ChatPanel bookingId={b.id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

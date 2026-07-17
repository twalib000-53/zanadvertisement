import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings } from '../api/bookings';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ChatPanel from '../components/ChatPanel';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-600',
};

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    getMyBookings().then(setBookings).finally(() => setLoading(false));
  }, []);

  function toggleChat(bookingId) {
    setExpandedId((prev) => (prev === bookingId ? null : bookingId));
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-stone-800 mb-2">My Bookings</h1>
      <p className="text-stone-500 mb-8">Welcome back, {user?.first_name || user?.username}.</p>

      {bookings.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-stone-500 text-lg mb-4">You haven&apos;t made any bookings yet.</p>
          <Link
            to="/tours"
            className="inline-block px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors"
          >
            Browse Tours
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden"
            >
              {/* Booking summary */}
              <div className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-stone-800">
                      {booking.tour_title}
                    </h2>
                    <p className="text-sm text-stone-500">{booking.place_name}</p>
                  </div>
                  <span
                    className={`inline-block text-xs font-semibold px-3 py-1 rounded-full self-start ${STATUS_STYLES[booking.status] || 'bg-stone-100 text-stone-600'}`}
                  >
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 text-sm text-stone-500">
                  <span>Date: {booking.booking_date}</span>
                  <span>Participants: {booking.num_participants}</span>
                  {booking.pickup_time && <span>Pickup: {booking.pickup_time.slice(0, 5)}</span>}
                  <span className="font-semibold text-amber-600">Total: ${booking.total_price}</span>
                </div>

                {booking.addons && booking.addons.length > 0 && (
                  <div className="mt-2 text-xs text-stone-400">
                    Add-ons: {booking.addons.map((a) => a.addon.name).join(', ')}
                  </div>
                )}
              </div>

              {/* Chat toggle */}
              <div className="border-t border-stone-100 px-5 py-3">
                <button
                  onClick={() => toggleChat(booking.id)}
                  className="text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors"
                >
                  {expandedId === booking.id ? 'Close Chat' : 'Open Chat'}
                </button>
              </div>

              {/* Chat panel */}
              {expandedId === booking.id && (
                <div className="px-5 pb-5">
                  <ChatPanel bookingId={booking.id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

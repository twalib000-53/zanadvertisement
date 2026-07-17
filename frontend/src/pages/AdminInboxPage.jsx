import { useEffect, useState } from 'react';
import { getChatInbox } from '../api/chat';
import LoadingSpinner from '../components/LoadingSpinner';
import ChatPanel from '../components/ChatPanel';

export default function AdminInboxPage() {
  const [inbox, setInbox] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBookingId, setActiveBookingId] = useState(null);

  useEffect(() => {
    getChatInbox().then(setInbox).finally(() => setLoading(false));
  }, []);

  function toggleChat(bookingId) {
    setActiveBookingId((prev) => (prev === bookingId ? null : bookingId));
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Chat Inbox</h1>

      {inbox.length === 0 ? (
        <p className="text-stone-400 text-center py-8">No conversations yet.</p>
      ) : (
        <div className="space-y-3">
          {inbox.map((item) => (
            <div key={item.booking_id} className="bg-white rounded-xl border border-stone-200 overflow-hidden">
              <button
                onClick={() => toggleChat(item.booking_id)}
                className="w-full text-left p-4 hover:bg-stone-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-stone-800">
                      Booking #{item.booking_id} — {item.tour_title}
                    </h3>
                    <p className="text-sm text-stone-500">
                      Tourist: {item.tourist_name} &middot; Status: {item.status}
                    </p>
                    {item.last_message && (
                      <p className="text-xs text-stone-400 mt-1 truncate max-w-md">
                        Last: {item.last_message}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    {item.unread_count > 0 && (
                      <span className="inline-flex items-center justify-center w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full">
                        {item.unread_count}
                      </span>
                    )}
                    {item.last_message_time && (
                      <p className="text-xs text-stone-400 mt-1">
                        {new Date(item.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </div>
              </button>

              {activeBookingId === item.booking_id && (
                <div className="px-4 pb-4">
                  <ChatPanel bookingId={item.booking_id} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

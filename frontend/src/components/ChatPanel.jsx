import { useEffect, useState, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getMessages, sendMessage } from '../api/chat';

/**
 * Reusable chat panel for a booking conversation.
 * Polls GET /api/chat/{booking_id}/messages/ every 5 seconds.
 * Used by both the tourist dashboard (Phase 9) and admin dashboard (Phase 10).
 */
export default function ChatPanel({ bookingId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const fetchMessages = useCallback(() => {
    getMessages(bookingId)
      .then(setMessages)
      .catch(() => {});
  }, [bookingId]);

  // Initial fetch + polling every 5 seconds
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    try {
      await sendMessage(bookingId, trimmed);
      setText('');
      fetchMessages();
    } catch {
      // could show error toast here
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border border-stone-200 rounded-lg overflow-hidden bg-white">
      <div className="bg-stone-50 px-4 py-2 border-b border-stone-200">
        <h4 className="text-sm font-semibold text-stone-700">Chat</h4>
      </div>

      {/* Message list */}
      <div className="h-64 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-stone-400 text-center py-4">No messages yet. Say hello!</p>
        )}
        {messages.map((msg) => {
          const isMine = msg.sender === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] px-3 py-2 rounded-lg text-sm ${
                  isMine
                    ? 'bg-amber-500 text-white rounded-br-none'
                    : 'bg-stone-100 text-stone-800 rounded-bl-none'
                }`}
              >
                <p>{msg.message}</p>
                <p className={`text-[10px] mt-1 ${isMine ? 'text-amber-100' : 'text-stone-400'}`}>
                  {msg.sender_name}
                  {msg.timestamp && (
                    <> &middot; {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</>
                  )}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-stone-200 px-4 py-3 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}

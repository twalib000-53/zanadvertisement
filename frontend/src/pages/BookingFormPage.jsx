import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getTour } from '../api/tours';
import { createBooking } from '../api/bookings';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BookingFormPage() {
  const { id } = useParams(); // tour id
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [bookingDate, setBookingDate] = useState('');
  const [numParticipants, setNumParticipants] = useState(1);
  const [pickupTime, setPickupTime] = useState('');
  const [selectedAddons, setSelectedAddons] = useState([]);

  useEffect(() => {
    getTour(id)
      .then(setTour)
      .catch(() => setError('Tour not found'))
      .finally(() => setLoading(false));
  }, [id]);

  // Live price calculation
  const tourPrice = tour ? parseFloat(tour.price) : 0;
  const addonTotal = tour?.addons
    ? tour.addons
        .filter((a) => selectedAddons.includes(a.id))
        .reduce((sum, a) => sum + parseFloat(a.price), 0)
    : 0;
  const totalPrice = (tourPrice + addonTotal) * numParticipants;

  function toggleAddon(addonId) {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((a) => a !== addonId) : [...prev, addonId],
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await createBooking({
        tour_id: parseInt(id, 10),
        booking_date: bookingDate,
        num_participants: parseInt(numParticipants, 10),
        pickup_time: pickupTime || null,
        addon_ids: selectedAddons,
      });
      setSuccess(true);
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        const msgs = [];
        for (const val of Object.values(data)) {
          msgs.push(Array.isArray(val) ? val.join(' ') : String(val));
        }
        setError(msgs.join(' '));
      } else {
        setError('Booking failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (error && !tour) return <div className="text-center py-20 text-stone-500">{error}</div>;

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-xl shadow-sm border border-stone-100 p-8">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-stone-800 mb-2">Booking Confirmed!</h1>
          <p className="text-stone-500 mb-6">
            Your booking for <strong>{tour.title}</strong> has been submitted.
            You can track its status in your dashboard.
          </p>
          <Link
            to="/my-bookings"
            className="inline-block px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors"
          >
            View My Bookings
          </Link>
        </div>
      </div>
    );
  }

  // Earliest bookable date is tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to={`/tours/${id}`}
        className="text-amber-600 hover:text-amber-700 text-sm font-medium mb-6 inline-block"
      >
        &larr; Back to {tour.title}
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-stone-100 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-stone-800 mb-1">Book: {tour.title}</h1>
        <p className="text-sm text-stone-500 mb-6">
          {tour.place?.name} &middot; ${tour.price}/person &middot; {tour.duration_hours}h
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Booking Date</label>
            <input
              type="date"
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              min={minDate}
              required
              className="w-full px-4 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Participants */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Number of Participants
            </label>
            <input
              type="number"
              min={1}
              max={tour.max_participants}
              value={numParticipants}
              onChange={(e) => setNumParticipants(parseInt(e.target.value, 10) || 1)}
              required
              className="w-full px-4 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <p className="text-xs text-stone-400 mt-1">Max {tour.max_participants} people</p>
          </div>

          {/* Pickup time */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Pickup Time <span className="text-stone-400">(optional)</span>
            </label>
            <input
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full px-4 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Addons */}
          {tour.addons && tour.addons.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">Add-ons</label>
              <div className="space-y-2">
                {tour.addons.map((addon) => (
                  <label
                    key={addon.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedAddons.includes(addon.id)
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedAddons.includes(addon.id)}
                      onChange={() => toggleAddon(addon.id)}
                      className="accent-amber-600"
                    />
                    <span className="flex-1 text-sm font-medium text-stone-800">{addon.name}</span>
                    <span className="text-sm font-semibold text-amber-600">+${addon.price}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Price summary */}
          <div className="p-4 bg-stone-50 rounded-lg border border-stone-200">
            <div className="text-sm text-stone-600 space-y-1">
              <div className="flex justify-between">
                <span>Tour ({numParticipants} × ${tour.price})</span>
                <span>${(tourPrice * numParticipants).toFixed(2)}</span>
              </div>
              {addonTotal > 0 && (
                <div className="flex justify-between">
                  <span>Add-ons ({numParticipants} × ${addonTotal})</span>
                  <span>${(addonTotal * numParticipants).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-stone-800 text-base pt-1 border-t border-stone-200">
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  );
}

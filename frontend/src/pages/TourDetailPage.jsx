import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getTour } from '../api/tours';
import { useAuth } from '../context/AuthContext';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

export default function TourDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getTour(id)
      .then(setTour)
      .catch(() => setError('Tour not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-center py-20 text-stone-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/tours" className="text-amber-600 hover:text-amber-700 text-sm font-medium mb-6 inline-block">
        &larr; Back to Tours
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center overflow-hidden">
          {tour.image ? (
            <img src={mediaUrl(tour.image)} alt={tour.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-6xl">🚣</span>
          )}
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-stone-800">{tour.title}</h1>
              <p className="text-stone-500 mt-1">
                {tour.place?.name && (
                  <Link to={`/places/${tour.place.id}`} className="hover:text-amber-600 transition-colors">
                    {tour.place.name}
                  </Link>
                )}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="text-3xl font-bold text-amber-600">${tour.price}</span>
              <p className="text-xs text-stone-500">per person</p>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-4 text-sm text-stone-500">
            <span>{tour.duration_hours} hours</span>
            <span>&middot;</span>
            <span>Up to {tour.max_participants} participants</span>
            <span>&middot;</span>
            <span className={`font-medium ${tour.status === 'active' ? 'text-green-600' : 'text-red-500'}`}>
              {tour.status === 'active' ? 'Available' : 'Unavailable'}
            </span>
          </div>

          <p className="mt-6 text-stone-700 leading-relaxed whitespace-pre-line">
            {tour.description}
          </p>

          {/* Place Info */}
          {tour.place && (
            <div className="mt-8 p-4 bg-stone-50 rounded-lg border border-stone-200">
              <h3 className="font-semibold text-stone-800 mb-1">Location</h3>
              <p className="text-sm text-stone-600">{tour.place.location}</p>
              <p className="text-sm text-stone-500 mt-1">{tour.place.description}</p>
            </div>
          )}

          {/* Addons */}
          {tour.addons && tour.addons.length > 0 && (
            <div className="mt-8">
              <h3 className="font-semibold text-stone-800 mb-3">Available Add-ons</h3>
              <div className="space-y-2">
                {tour.addons.map((addon) => (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100"
                  >
                    <div>
                      <span className="font-medium text-stone-800">{addon.name}</span>
                      {addon.description && (
                        <span className="text-sm text-stone-500 ml-2">&mdash; {addon.description}</span>
                      )}
                    </div>
                    <span className="font-semibold text-amber-600">+${addon.price}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Book Button */}
          <div className="mt-8 pt-6 border-t border-stone-200">
            <button
              onClick={() => navigate(isAuthenticated ? `/tours/${id}/book` : '/login')}
              className="w-full sm:w-auto px-8 py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors text-center"
            >
              Book This Tour
            </button>
            {!isAuthenticated && (
              <p className="text-xs text-stone-400 mt-2">
                You&apos;ll be redirected to login before booking.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

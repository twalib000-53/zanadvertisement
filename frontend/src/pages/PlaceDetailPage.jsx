import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPlace } from '../api/places';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PlaceDetailPage() {
  const { id } = useParams();
  const [place, setPlace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPlace(id)
      .then(setPlace)
      .catch(() => setError('Place not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-center py-20 text-stone-500">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/places" className="text-amber-600 hover:text-amber-700 text-sm font-medium mb-6 inline-block">
        &larr; Back to Places
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center overflow-hidden">
          {place.image ? (
            <img src={mediaUrl(place.image)} alt={place.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-6xl">🏝️</span>
          )}
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-stone-800">{place.name}</h1>
          <p className="text-stone-500 mt-1">{place.location}</p>
          <p className="mt-4 text-stone-700 leading-relaxed whitespace-pre-line">
            {place.description}
          </p>
        </div>
      </div>

      {/* Tours at this place */}
      <div className="mt-10">
        <h2 className="text-2xl font-bold text-stone-800 mb-6">Tours at {place.name}</h2>
        {!place.tours || place.tours.length === 0 ? (
          <p className="text-stone-500">No tours available at this place yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {place.tours.map((tour) => (
              <Link
                key={tour.id}
                to={`/tours/${tour.id}`}
                className="group block p-5 bg-white rounded-xl shadow-sm border border-stone-100 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition-colors">
                    {tour.title}
                  </h3>
                  <span className="text-lg font-bold text-amber-600">${tour.price}</span>
                </div>
                <span
                  className={`inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                    tour.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {tour.status === 'active' ? 'Available' : 'Unavailable'}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

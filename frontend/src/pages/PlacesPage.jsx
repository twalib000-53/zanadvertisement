import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPlaces } from '../api/places';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PlacesPage() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlaces().then(setPlaces).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-stone-800 mb-8">Places to Visit</h1>

      {loading ? (
        <LoadingSpinner />
      ) : places.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-stone-500 text-lg">No places found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {places.map((place) => (
            <Link
              key={place.id}
              to={`/places/${place.id}`}
              className="group block bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center overflow-hidden">
                {place.image ? (
                  <img src={mediaUrl(place.image)} alt={place.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl">🏝️</span>
                )}
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition-colors">
                  {place.name}
                </h2>
                <p className="text-sm text-stone-500 mt-1">{place.location}</p>
                <p className="text-sm text-stone-600 mt-2 line-clamp-3">
                  {place.description}
                </p>
                <p className="text-xs text-amber-600 mt-3 font-medium">
                  {place.tour_count} {place.tour_count === 1 ? 'tour' : 'tours'} available
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

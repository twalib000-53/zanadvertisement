import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTours } from '../api/tours';
import { getPlaces } from '../api/places';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ToursPage() {
  const [tours, setTours] = useState([]);
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlaces().then(setPlaces);
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (selectedPlace) params.place = selectedPlace;
    getTours(params).then(setTours).finally(() => setLoading(false));
  }, [selectedPlace]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-stone-800">Tours</h1>
        <select
          value={selectedPlace}
          onChange={(e) => setSelectedPlace(e.target.value)}
          className="px-4 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
        >
          <option value="">All Places</option>
          {places.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : tours.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-stone-500 text-lg">No tours found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tours.map((tour) => (
            <Link
              key={tour.id}
              to={`/tours/${tour.id}`}
              className="group block bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center overflow-hidden">
                {tour.image ? (
                  <img src={mediaUrl(tour.image)} alt={tour.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl">🚣</span>
                )}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition-colors">
                    {tour.title}
                  </h2>
                  <span className="text-lg font-bold text-amber-600 shrink-0 ml-3">
                    ${tour.price}
                  </span>
                </div>
                <p className="text-sm text-stone-500 mt-1">{tour.place_name}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-stone-500">
                  <span>{tour.duration_hours}h</span>
                  <span>&middot;</span>
                  <span>Up to {tour.max_participants} people</span>
                  {tour.addon_count > 0 && (
                    <>
                      <span>&middot;</span>
                      <span>{tour.addon_count} {tour.addon_count === 1 ? 'addon' : 'addons'}</span>
                    </>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

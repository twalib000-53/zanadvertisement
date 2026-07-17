import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPlaces } from '../api/places';
import { getTours } from '../api/tours';
import { getBlogPosts } from '../api/blog';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const [places, setPlaces] = useState([]);
  const [tours, setTours] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPlaces(), getTours(), getBlogPosts()])
      .then(([p, t, b]) => {
        setPlaces(p.slice(0, 3));
        setTours(t.slice(0, 3));
        setPosts(b.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-amber-600 via-orange-500 to-rose-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 drop-shadow-lg">
            Discover Zanzibar
          </h1>
          <p className="text-lg sm:text-xl max-w-2xl mx-auto mb-10 text-amber-100">
            Pristine beaches, historic Stone Town, vibrant culture, and
            unforgettable ocean adventures await you.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/tours"
              className="px-8 py-3 bg-white text-amber-700 font-semibold rounded-lg hover:bg-amber-50 transition-colors shadow-lg"
            >
              Browse Tours
            </Link>
            <Link
              to="/places"
              className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
            >
              Explore Places
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Places */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-stone-800">Popular Places</h2>
          <Link to="/places" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
            View all &rarr;
          </Link>
        </div>
        {places.length === 0 ? (
          <p className="text-stone-500">No places available yet.</p>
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
                    <span className="text-4xl">🏝️</span>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition-colors">
                    {place.name}
                  </h3>
                  <p className="text-sm text-stone-500 mt-1">{place.location}</p>
                  <p className="text-sm text-stone-600 mt-2 line-clamp-2">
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
      </section>

      {/* Featured Tours */}
      <section className="bg-stone-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-stone-800">Featured Tours</h2>
            <Link to="/tours" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
              View all &rarr;
            </Link>
          </div>
          {tours.length === 0 ? (
            <p className="text-stone-500">No tours available yet.</p>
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
                      <h3 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition-colors">
                        {tour.title}
                      </h3>
                      <span className="text-lg font-bold text-amber-600">
                        ${tour.price}
                      </span>
                    </div>
                    <p className="text-sm text-stone-500 mt-1">{tour.place_name}</p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-stone-500">
                      <span>{tour.duration_hours}h</span>
                      <span>&middot;</span>
                      <span>Up to {tour.max_participants} people</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Latest Blog Posts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-stone-800">From the Blog</h2>
          <Link to="/blog" className="text-amber-600 hover:text-amber-700 text-sm font-medium">
            View all &rarr;
          </Link>
        </div>
        {posts.length === 0 ? (
          <p className="text-stone-500">No blog posts yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.id}`}
                className="group block bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="h-40 bg-gradient-to-br from-rose-100 to-amber-100 flex items-center justify-center text-4xl">
                  📝
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-stone-800 group-hover:text-amber-600 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-stone-500 mt-2">
                    By {post.author_name}
                    {post.published_at && (
                      <> &middot; {new Date(post.published_at).toLocaleDateString()}</>
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

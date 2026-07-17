import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBlogPost } from '../api/blog';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BlogDetailPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getBlogPost(id)
      .then(setPost)
      .catch(() => setError('Blog post not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-center py-20 text-stone-500">{error}</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/blog" className="text-amber-600 hover:text-amber-700 text-sm font-medium mb-6 inline-block">
        &larr; Back to Blog
      </Link>

      <article className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="h-56 bg-gradient-to-br from-rose-100 to-amber-100 flex items-center justify-center text-6xl">
          📝
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-stone-800">{post.title}</h1>
          <p className="text-sm text-stone-500 mt-2">
            By {post.author_name}
            {post.published_at && (
              <> &middot; {new Date(post.published_at).toLocaleDateString()}</>
            )}
          </p>
          <div className="mt-6 text-stone-700 leading-relaxed whitespace-pre-line">
            {post.content}
          </div>
        </div>
      </article>
    </div>
  );
}

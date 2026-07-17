import { useEffect, useState } from 'react';
import { getBlogPosts, createBlogPost, updateBlogPost, deleteBlogPost } from '../api/blog';
import LoadingSpinner from '../components/LoadingSpinner';

const emptyForm = { title: '', slug: '', content: '', status: 'draft' };

export default function AdminBlogPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function fetchPosts() {
    getBlogPosts().then(setPosts).finally(() => setLoading(false));
  }

  useEffect(() => { fetchPosts(); }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  // Auto-generate slug from title
  function handleTitleChange(e) {
    const title = e.target.value;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    setForm({ ...form, title, slug });
  }

  function startEdit(post) {
    setEditingId(post.id);
    setForm({ title: post.title, slug: post.slug, content: post.content || '', status: post.status });
    setError('');
  }

  function cancelEdit() { setEditingId(null); setForm(emptyForm); setError(''); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.content.trim()) {
      setError('Title, slug, and content are required.');
      return;
    }
    setSaving(true); setError('');
    try {
      if (editingId) { await updateBlogPost(editingId, form); }
      else { await createBlogPost(form); }
      cancelEdit(); fetchPosts();
    } catch (err) {
      setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Save failed.');
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this blog post?')) return;
    try { await deleteBlogPost(id); fetchPosts(); } catch { /* ignore */ }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Blog Posts</h1>

      {/* Form */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 mb-6">
        <h2 className="font-semibold text-stone-700 mb-3">{editingId ? 'Edit Post' : 'New Post'}</h2>
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input name="title" value={form.title} onChange={handleTitleChange} placeholder="Title"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <input name="slug" value={form.slug} onChange={handleChange} placeholder="Slug (auto-generated)"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <textarea name="content" value={form.content} onChange={handleChange} placeholder="Content" rows={6}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <select name="status" value={form.status} onChange={handleChange}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <div className="flex gap-2">
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50">
              {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
            </button>
            {editingId && <button type="button" onClick={cancelEdit}
              className="px-4 py-2 border border-stone-300 text-stone-600 text-sm font-medium rounded-lg hover:bg-stone-50">Cancel</button>}
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Title</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Slug</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Published</th>
              <th className="text-right px-4 py-3 font-medium text-stone-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {posts.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 text-stone-800 font-medium">{p.title}</td>
                <td className="px-4 py-3 text-stone-500 text-xs">{p.slug}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-600'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-stone-500 text-xs">
                  {p.published_at ? new Date(p.published_at).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => startEdit(p)} className="text-amber-600 hover:text-amber-700 text-xs font-medium">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-600 text-xs font-medium">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && <p className="text-center py-8 text-stone-400">No blog posts yet.</p>}
      </div>
    </div>
  );
}

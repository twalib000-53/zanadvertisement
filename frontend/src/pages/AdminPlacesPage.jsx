import { useEffect, useState, useRef } from 'react';
import { getPlaces, createPlace, updatePlace, deletePlace } from '../api/places';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

const emptyForm = { name: '', description: '', location: '', is_active: true };

export default function AdminPlacesPage() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const fileRef = useRef(null);

  function fetchPlaces() {
    getPlaces().then(setPlaces).finally(() => setLoading(false));
  }

  useEffect(() => { fetchPlaces(); }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  function startEdit(place) {
    setEditingId(place.id);
    setForm({ name: place.name, description: place.description, location: place.location, is_active: place.is_active });
    setImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
    setError('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.location.trim()) {
      setError('All fields are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('description', form.description);
      fd.append('location', form.location);
      fd.append('is_active', form.is_active);
      if (imageFile) fd.append('image', imageFile);

      if (editingId) {
        await updatePlace(editingId, fd);
      } else {
        await createPlace(fd);
      }
      cancelEdit();
      fetchPlaces();
    } catch (err) {
      setError(err.response?.data?.detail || 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this place?')) return;
    try {
      await deletePlace(id);
      fetchPlaces();
    } catch { /* ignore */ }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Places</h1>

      {/* Form */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 mb-6">
        <h2 className="font-semibold text-stone-700 mb-3">{editingId ? 'Edit Place' : 'New Place'}</h2>
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <input name="name" value={form.name} onChange={handleChange} placeholder="Name"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" rows={3}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <input name="location" value={form.location} onChange={handleChange} placeholder="Location"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <label className="block text-sm text-stone-600">
            Image <span className="text-xs text-stone-400">(optional)</span>
          </label>
          <input ref={fileRef} type="file" accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" />
          {editingId && !imageFile && (
            <p className="text-xs text-stone-400">Current image will be kept if you don&apos;t choose a new one.</p>
          )}
          {imageFile && (
            <p className="text-xs text-green-600">New image selected: {imageFile.name}</p>
          )}
          <label className="flex items-center gap-2 text-sm text-stone-600">
            <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} className="accent-amber-600" />
            Active
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 disabled:opacity-50">
              {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit}
                className="px-4 py-2 border border-stone-300 text-stone-600 text-sm font-medium rounded-lg hover:bg-stone-50">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-stone-600 w-12"></th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Name</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Location</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
              <th className="text-right px-4 py-3 font-medium text-stone-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {places.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2">
                  {p.image ? (
                    <img src={mediaUrl(p.image)} alt={p.name} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <span className="inline-flex items-center justify-center w-10 h-10 bg-amber-100 rounded-lg text-lg">🏝️</span>
                  )}
                </td>
                <td className="px-4 py-3 text-stone-800 font-medium">{p.name}</td>
                <td className="px-4 py-3 text-stone-500">{p.location}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => startEdit(p)} className="text-amber-600 hover:text-amber-700 text-xs font-medium">Edit</button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-600 text-xs font-medium">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {places.length === 0 && <p className="text-center py-8 text-stone-400">No places yet.</p>}
      </div>
    </div>
  );
}

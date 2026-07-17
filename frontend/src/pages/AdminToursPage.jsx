import { useEffect, useState, useRef } from 'react';
import { getTours, createTour, updateTour, deleteTour, createAddon, deleteAddon, getTourAddons } from '../api/tours';
import { getPlaces } from '../api/places';
import { mediaUrl } from '../api/axiosClient';
import LoadingSpinner from '../components/LoadingSpinner';

const emptyTour = { place: '', title: '', description: '', price: '', duration_hours: '', max_participants: 10, status: 'active' };

export default function AdminToursPage() {
  const [tours, setTours] = useState([]);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTour);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const fileRef = useRef(null);

  // Addon state
  const [addonTourId, setAddonTourId] = useState(null);
  const [addonForm, setAddonForm] = useState({ name: '', description: '', price: '' });
  const [tourAddons, setTourAddons] = useState({});

  function fetchData() {
    Promise.all([getTours(), getPlaces()]).then(([t, p]) => {
      setTours(t);
      setPlaces(p);
    }).finally(() => setLoading(false));
  }

  useEffect(() => { fetchData(); }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function startEdit(tour) {
    setEditingId(tour.id);
    setForm({
      place: tour.place,
      title: tour.title,
      description: tour.description || '',
      price: tour.price,
      duration_hours: tour.duration_hours,
      max_participants: tour.max_participants,
      status: tour.status,
    });
    setImageFile(null);
    if (fileRef.current) fileRef.current.value = '';
    setError('');
  }

  function cancelEdit() { setEditingId(null); setForm(emptyTour); setImageFile(null); if (fileRef.current) fileRef.current.value = ''; setError(''); }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.place || !form.price || !form.duration_hours) {
      setError('Title, place, price, and duration are required.');
      return;
    }
    setSaving(true); setError('');
    try {
      const fd = new FormData();
      fd.append('place', form.place);
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('price', String(form.price));
      fd.append('duration_hours', parseInt(form.duration_hours, 10));
      fd.append('max_participants', parseInt(form.max_participants, 10));
      fd.append('status', form.status);
      if (imageFile) fd.append('image', imageFile);

      if (editingId) { await updateTour(editingId, fd); }
      else { await createTour(fd); }
      cancelEdit(); fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Save failed.');
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this tour and all its addons?')) return;
    try { await deleteTour(id); fetchData(); } catch { /* ignore */ }
  }

  // Addon management
  async function openAddons(tourId) {
    setAddonTourId(tourId);
    setAddonForm({ name: '', description: '', price: '' });
    try {
      const addons = await getTourAddons(tourId);
      setTourAddons((prev) => ({ ...prev, [tourId]: addons }));
    } catch { setTourAddons((prev) => ({ ...prev, [tourId]: [] })); }
  }

  function closeAddons() { setAddonTourId(null); }

  async function handleAddAddon(e) {
    e.preventDefault();
    if (!addonForm.name.trim() || !addonForm.price) return;
    try {
      await createAddon(addonTourId, { ...addonForm, price: String(addonForm.price) });
      const addons = await getTourAddons(addonTourId);
      setTourAddons((prev) => ({ ...prev, [addonTourId]: addons }));
      setAddonForm({ name: '', description: '', price: '' });
    } catch { /* ignore */ }
  }

  async function handleDeleteAddon(tourId, addonId) {
    if (!confirm('Delete this addon?')) return;
    try {
      await deleteAddon(tourId, addonId);
      const addons = await getTourAddons(tourId);
      setTourAddons((prev) => ({ ...prev, [tourId]: addons }));
    } catch { /* ignore */ }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Tours</h1>

      {/* Tour Form */}
      <div className="bg-white rounded-xl border border-stone-200 p-5 mb-6">
        <h2 className="font-semibold text-stone-700 mb-3">{editingId ? 'Edit Tour' : 'New Tour'}</h2>
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <select name="place" value={form.place} onChange={handleChange}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
            <option value="">Select a place</option>
            {places.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input name="title" value={form.title} onChange={handleChange} placeholder="Tour title"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" rows={3}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Price ($)</label>
              <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Duration (hours)</label>
              <input name="duration_hours" type="number" min="1" value={form.duration_hours} onChange={handleChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Max participants</label>
              <input name="max_participants" type="number" min="1" value={form.max_participants} onChange={handleChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
          </div>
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
          <select name="status" value={form.status} onChange={handleChange}
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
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

      {/* Tours Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-hidden mb-6">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-stone-600 w-12"></th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Title</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Place</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Price</th>
              <th className="text-left px-4 py-3 font-medium text-stone-600">Status</th>
              <th className="text-right px-4 py-3 font-medium text-stone-600">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {tours.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-2">
                  {t.image ? (
                    <img src={mediaUrl(t.image)} alt={t.title} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <span className="inline-flex items-center justify-center w-10 h-10 bg-cyan-100 rounded-lg text-lg">🚣</span>
                  )}
                </td>
                <td className="px-4 py-3 text-stone-800 font-medium">{t.title}</td>
                <td className="px-4 py-3 text-stone-500">{t.place_name}</td>
                <td className="px-4 py-3 text-stone-800">${t.price}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${t.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => startEdit(t)} className="text-amber-600 hover:text-amber-700 text-xs font-medium">Edit</button>
                  <button onClick={() => openAddons(t.id)} className="text-blue-600 hover:text-blue-700 text-xs font-medium">Addons</button>
                  <button onClick={() => handleDelete(t.id)} className="text-red-500 hover:text-red-600 text-xs font-medium">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tours.length === 0 && <p className="text-center py-8 text-stone-400">No tours yet.</p>}
      </div>

      {/* Addon Panel */}
      {addonTourId && (
        <div className="bg-white rounded-xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-stone-700">Addons for: {tours.find((t) => t.id === addonTourId)?.title}</h2>
            <button onClick={closeAddons} className="text-xs text-stone-400 hover:text-stone-600">Close</button>
          </div>

          {/* Existing addons */}
          <div className="space-y-2 mb-4">
            {(tourAddons[addonTourId] || []).map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                <div>
                  <span className="font-medium text-stone-800 text-sm">{a.name}</span>
                  {a.description && <span className="text-xs text-stone-500 ml-2">&mdash; {a.description}</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-amber-600">${a.price}</span>
                  <button onClick={() => handleDeleteAddon(addonTourId, a.id)} className="text-red-500 hover:text-red-600 text-xs">Delete</button>
                </div>
              </div>
            ))}
            {(!tourAddons[addonTourId] || tourAddons[addonTourId].length === 0) && (
              <p className="text-xs text-stone-400">No addons yet.</p>
            )}
          </div>

          {/* Add addon form */}
          <form onSubmit={handleAddAddon} className="flex gap-2">
            <input value={addonForm.name} onChange={(e) => setAddonForm({ ...addonForm, name: e.target.value })}
              placeholder="Addon name" required
              className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <input value={addonForm.description} onChange={(e) => setAddonForm({ ...addonForm, description: e.target.value })}
              placeholder="Description (optional)"
              className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <input type="number" step="0.01" min="0" value={addonForm.price}
              onChange={(e) => setAddonForm({ ...addonForm, price: e.target.value })} placeholder="Price" required
              className="w-24 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            <button type="submit"
              className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700">Add</button>
          </form>
        </div>
      )}
    </div>
  );
}

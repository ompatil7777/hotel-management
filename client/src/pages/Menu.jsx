import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const Menu = () => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '', price: '', category: 'Starters', description: '', isAvailable: true
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/menu`);
      setItems(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch menu');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    if (imageFile) data.append('image', imageFile);

    try {
      if (currentItem) {
        await axios.put(`${import.meta.env.VITE_API_URL}/menu/${currentItem._id}`, data);
        toast.success('Item updated');
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/menu`, data);
        toast.success('Item added');
      }
      setShowModal(false);
      resetForm();
      fetchMenu();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', price: '', category: 'Starters', description: '', isAvailable: true });
    setCurrentItem(null);
    setImageFile(null);
  };

  const handleEdit = (item) => {
    setCurrentItem(item);
    setFormData({
      name: item.name,
      price: item.price,
      category: item.category,
      description: item.description,
      isAvailable: item.isAvailable
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_URL}/menu/${id}`);
        toast.success('Item deleted');
        fetchMenu();
      } catch (error) {
        toast.error('Deletion failed');
      }
    }
  };

  const categories = ['Starters', 'Main Course', 'Drinks', 'Desserts'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Menu Management</h1>
          <p className="text-zinc-500">Manage your restaurant menu items</p>
        </div>
        {user?.role === 'Admin' && (
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary flex items-center gap-2">
            <Plus size={20} /> Add Item
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => (
          <div key={item._id} className="card group relative">
            <div className="aspect-video bg-zinc-100 dark:bg-zinc-800 relative overflow-hidden">
              {item.image ? (
                <img src={`${import.meta.env.VITE_SOCKET_URL}${item.image}`} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400">No Image</div>
              )}
              {!item.isAvailable && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Unavailable</span>
                </div>
              )}
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-lg">{item.name}</h3>
                <span className="text-primary-600 font-bold">${item.price}</span>
              </div>
              <p className="text-sm text-zinc-500 line-clamp-2 mb-3">{item.description}</p>
              <span className="inline-block px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-xs font-medium">{item.category}</span>
              
              {user?.role === 'Admin' && (
                <div className="mt-4 flex gap-2">
                  <button onClick={() => handleEdit(item)} className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10 rounded transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button onClick={() => handleDelete(item._id)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 rounded transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{currentItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button onClick={() => setShowModal(false)}><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium mb-1 block">Item Name</label>
                  <input type="text" className="input-field" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Price</label>
                  <input type="number" step="0.01" className="input-field" value={formData.price} onChange={(e)=>setFormData({...formData, price: e.target.value})} required />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Category</label>
                  <select className="input-field" value={formData.category} onChange={(e)=>setFormData({...formData, category: e.target.value})}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Description</label>
                <textarea className="input-field h-24" value={formData.description} onChange={(e)=>setFormData({...formData, description: e.target.value})}></textarea>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Image</label>
                <input type="file" className="text-sm" onChange={(e)=>setImageFile(e.target.files[0])} />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={formData.isAvailable} onChange={(e)=>setFormData({...formData, isAvailable: e.target.checked})} />
                <label className="text-sm font-medium">Available for orders</label>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;

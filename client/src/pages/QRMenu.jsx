import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { ShoppingBag, Utensils, Info } from 'lucide-react';

const QRMenu = () => {
  const { tableId } = useParams();
  const [menu, setMenu] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/menu/public/${tableId}`);
      setMenu(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu');
    }
  };

  const categories = ['All', 'Starters', 'Main Course', 'Drinks', 'Desserts'];
  const filteredMenu = selectedCategory === 'All' ? menu : menu.filter(i => i.category === selectedCategory);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Menu...</div>;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 pb-20">
      <header className="bg-white dark:bg-zinc-900 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto p-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-primary-600">Hotel Pro Menu</h1>
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-100 dark:bg-black/20 rounded-full text-xs font-bold text-zinc-500">
            <Info size={14} /> Table Placeholder
          </div>
        </div>
        <div className="flex gap-2 p-4 overflow-x-auto border-t border-zinc-50 dark:border-zinc-800 scrollbar-hide">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === c ? 'bg-primary-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      <main className="container mx-auto p-4 grid grid-cols-1 gap-6 max-w-2xl">
        {filteredMenu.map(item => (
          <div key={item._id} className="bg-white dark:bg-zinc-900 rounded-2xl p-4 shadow-sm border border-zinc-100 dark:border-zinc-800 flex gap-4">
            <div className="w-24 h-24 rounded-xl bg-zinc-100 dark:bg-zinc-800 shrink-0 overflow-hidden">
              {item.image && <img src={`${import.meta.env.VITE_SOCKET_URL}${item.image}`} className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold">{item.name}</h3>
                <span className="font-bold text-primary-600">${item.price}</span>
              </div>
              <p className="text-xs text-zinc-500 line-clamp-2">{item.description}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-zinc-400 bg-zinc-50 dark:bg-black/20 px-2 py-0.5 rounded">{item.category}</span>
              </div>
            </div>
          </div>
        ))}
      </main>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-md">
        <button className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold shadow-xl shadow-primary-500/20 flex items-center justify-center gap-2">
          <ShoppingBag size={20} /> View Items (Call Waiter)
        </button>
      </div>
    </div>
  );
};

export default QRMenu;

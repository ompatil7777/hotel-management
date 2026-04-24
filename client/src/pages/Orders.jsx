import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ShoppingCart, Plus, Minus, Trash2, Send } from 'lucide-react';

const Orders = () => {
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get('tableId');
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(tableId || '');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMenu();
    fetchTables();
  }, []);

  const fetchMenu = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/menu`);
      setMenu(data.filter(item => item.isAvailable));
    } catch (error) {
      toast.error('Failed to load menu');
    }
  };

  const fetchTables = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/tables`);
      setTables(data);
    } catch (error) {
      toast.error('Failed to load tables');
    }
  };

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === item._id);
      if (existing) {
        return prev.map(i => i._id === item._id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1, note: '' }];
    });
  };

  const updateQty = (id, change) => {
    setCart(prev => prev.map(i => {
      if (i._id === id) {
        const newQty = Math.max(1, i.qty + change);
        return { ...i, qty: newQty };
      }
      return i;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i._id !== id));
  };

  const updateNote = (id, note) => {
    setCart(prev => prev.map(i => i._id === id ? { ...i, note } : i));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const placeOrder = async () => {
    if (!selectedTable) return toast.error('Please select a table');
    if (cart.length === 0) return toast.error('Cart is empty');

    const orderData = {
      tableId: selectedTable,
      items: cart.map(i => ({ menuItem: i._id, qty: i.qty, note: i.note })),
      totalAmount
    };

    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/orders`, orderData);
      toast.success('Order placed successfully');
      navigate('/tables');
    } catch (error) {
      toast.error('Failed to place order');
    }
  };

  const categories = ['All', 'Starters', 'Main Course', 'Drinks', 'Desserts'];
  const filteredMenu = selectedCategory === 'All' ? menu : menu.filter(i => i.category === selectedCategory);

  return (
    <div className="flex gap-8 h-full">
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Place Order</h1>
            <p className="text-zinc-500">Add items to table order</p>
          </div>
          <select 
            className="input-field w-auto"
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
          >
            <option value="">Select Table</option>
            {tables.map(t => (
              <option key={t._id} value={t._id} disabled={t.status === 'Occupied' && t._id !== tableId}>
                Table {t.tableNumber} {t.status === 'Occupied' ? '(Occupied)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === c ? 'bg-primary-600 text-white' : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto pr-2">
          {filteredMenu.map(item => (
            <div key={item._id} className="card p-4 flex gap-4 cursor-pointer hover:border-primary-500 transition-colors" onClick={() => addToCart(item)}>
              <div className="w-16 h-16 rounded-lg bg-zinc-100 dark:bg-zinc-800 shrink-0 overflow-hidden">
                {item.image && <img src={`${import.meta.env.VITE_SOCKET_URL}${item.image}`} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1">
                <h3 className="font-bold">{item.name}</h3>
                <p className="text-sm text-zinc-500">{item.category}</p>
                <p className="font-bold text-primary-600 mt-1">${item.price}</p>
              </div>
              <button className="self-center p-2 bg-primary-50 text-primary-600 rounded-lg">
                <Plus size={20} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="w-96 flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart size={20} /> Cart
          </h2>
          <span className="text-sm bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded font-bold">{cart.length} Items</span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.map(item => (
            <div key={item._id} className="space-y-2 border-b border-zinc-50 dark:border-zinc-800 pb-4 last:border-0">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-primary-600 text-sm font-medium">${item.price * item.qty}</p>
                </div>
                <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-800 p-1 rounded-lg">
                  <button onClick={(e) => { e.stopPropagation(); updateQty(item._id, -1); }} className="p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded"><Minus size={14} /></button>
                  <span className="font-bold min-w-[20px] text-center">{item.qty}</span>
                  <button onClick={(e) => { e.stopPropagation(); updateQty(item._id, 1); }} className="p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded"><Plus size={14} /></button>
                </div>
                <button onClick={(e) => { e.stopPropagation(); removeFromCart(item._id); }} className="ml-3 text-red-500 hover:text-red-600"><Trash2 size={18} /></button>
              </div>
              <input
                type="text"
                placeholder="Special instructions..."
                className="w-full bg-transparent text-xs border-b border-dashed border-zinc-300 dark:border-zinc-700 focus:outline-none py-1"
                value={item.note}
                onChange={(e) => updateNote(item._id, e.target.value)}
              />
            </div>
          ))}
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-400 py-20">
              <ShoppingCart size={48} className="mb-4 opacity-20" />
              <p>Your cart is empty</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex justify-between items-center mb-4">
            <span className="text-zinc-500 font-medium">Subtotal</span>
            <span className="text-2xl font-bold">${totalAmount.toFixed(2)}</span>
          </div>
          <button
            onClick={placeOrder}
            disabled={cart.length === 0}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Place Order <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Orders;

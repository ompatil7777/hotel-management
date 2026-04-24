import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-hot-toast';
import { Clock, CheckCircle, ChefHat } from 'lucide-react';

const Kitchen = () => {
  const [orders, setOrders] = useState([]);
  const socket = useSocket();

  useEffect(() => {
    fetchPendingOrders();

    if (socket) {
      socket.on('new_order', (order) => {
        setOrders((prev) => [order, ...prev]);
        toast('New Order Received!', { icon: '🔔' });
        // Play notification sound
        new Audio('/notification.mp3').play().catch(() => {});
      });

      socket.on('order_status_update', (updatedOrder) => {
        setOrders((prev) => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
      });
    }

    return () => {
      if (socket) {
        socket.off('new_order');
        socket.off('order_status_update');
      }
    };
  }, [socket]);

  const fetchPendingOrders = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/orders?status=Pending,Preparing,Ready`);
      // Filter out completed ones just in case
      setOrders(data.filter(o => o.status !== 'Completed' && o.status !== 'Served'));
    } catch (error) {
      toast.error('Failed to fetch orders');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/orders/${id}/status`, { status });
      toast.success(`Order marked as ${status}`);
    } catch (error) {
      toast.error('Status update failed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-500';
      case 'Preparing': return 'bg-blue-500';
      case 'Ready': return 'bg-green-500';
      default: return 'bg-zinc-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ChefHat className="text-primary-600" /> Kitchen Display System
          </h1>
          <p className="text-zinc-500">Live incoming orders and preparation queue</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium">Live Connection Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {orders.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-zinc-400">
            <Clock size={48} className="mb-4" />
            <p className="text-xl">No active orders in the kitchen</p>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="card flex flex-col h-full border-t-4 border-t-primary-600">
              <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                <span className="font-bold text-lg">Table {order.tableId?.tableNumber}</span>
                <span className={`${getStatusColor(order.status)} text-white text-xs px-2 py-1 rounded font-bold uppercase`}>
                  {order.status}
                </span>
              </div>
              <div className="flex-1 p-4">
                <ul className="space-y-3">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-4">
                      <div>
                        <p className="font-medium">{item.menuItem?.name}</p>
                        {item.note && <p className="text-xs text-red-500 italic">Note: {item.note}</p>}
                      </div>
                      <span className="font-bold text-zinc-500">x{item.qty}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                <p className="text-xs text-zinc-500 mb-3 flex items-center gap-1">
                  <Clock size={12} /> {new Date(order.createdAt).toLocaleTimeString()} · {Math.floor((new Date() - new Date(order.createdAt)) / 60000)}m ago
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {order.status === 'Pending' && (
                    <button 
                      onClick={() => updateStatus(order._id, 'Preparing')}
                      className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-bold transition-colors"
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.status === 'Preparing' && (
                    <button 
                      onClick={() => updateStatus(order._id, 'Ready')}
                      className="col-span-2 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-bold transition-colors"
                    >
                      Mark as Ready
                    </button>
                  )}
                  {order.status === 'Ready' && (
                    <button 
                      disabled
                      className="col-span-2 bg-zinc-300 dark:bg-zinc-700 text-zinc-500 py-2 rounded-lg text-sm font-bold"
                    >
                      Awaiting Service
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Kitchen;

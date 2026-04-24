import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  UtensilsCrossed, 
  ShoppingCart, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    activeTables: 0,
    totalRevenue: 0,
    pendingOrders: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [orders, tables, bills] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/orders`),
        axios.get(`${import.meta.env.VITE_API_URL}/tables`),
        axios.get(`${import.meta.env.VITE_API_URL}/bills`)
      ]);

      const revenue = bills.data.reduce((sum, b) => sum + b.total, 0);
      const active = tables.data.filter(t => t.status === 'Occupied').length;
      const pending = orders.data.filter(o => o.status === 'Pending' || o.status === 'Preparing').length;

      setStats({
        totalOrders: orders.data.length,
        activeTables: active,
        totalRevenue: revenue,
        pendingOrders: pending
      });
    } catch (error) {
      console.error('Error fetching stats');
    }
  };

  const statCards = [
    { title: 'Total Revenue', value: `$${stats.totalRevenue.toFixed(2)}`, icon: <TrendingUp className="text-green-500" />, sub: '+12% from yesterday' },
    { title: 'Active Tables', value: stats.activeTables, icon: <Users className="text-blue-500" />, sub: 'Out of 20 tables' },
    { title: 'Pending Orders', value: stats.pendingOrders, icon: <Clock className="text-amber-500" />, sub: 'Average prep time: 15m' },
    { title: 'Total Orders', value: stats.totalOrders, icon: <ShoppingCart className="text-purple-500" />, sub: 'Today so far' }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-zinc-500">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="card p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl">
                {stat.icon}
              </div>
            </div>
            <h3 className="text-zinc-500 text-sm font-medium">{stat.title}</h3>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
            <p className="text-xs text-zinc-400 mt-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-xl font-bold mb-6">Recent Activity</h2>
          <div className="space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-2 h-2 mt-2 bg-primary-600 rounded-full"></div>
                <div>
                  <p className="font-medium text-sm">Table 05 Order Completed</p>
                  <p className="text-xs text-zinc-500">Processed by Admin · 12:45 PM</p>
                </div>
                <span className="ml-auto text-xs font-bold text-zinc-400">2m ago</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="card p-6 bg-primary-600 text-white">
          <h2 className="text-xl font-bold mb-2">Kitchen Load</h2>
          <p className="text-primary-100 text-sm mb-6">Real-time status of kitchen operations</p>
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-white/10 p-3 rounded-lg">
              <span className="text-sm">Rush Hour Status</span>
              <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">NORMAL</span>
            </div>
            <div className="flex justify-between items-center bg-white/10 p-3 rounded-lg">
              <span className="text-sm">Waiters Online</span>
              <span className="font-bold">4</span>
            </div>
            <div className="flex justify-between items-center bg-white/10 p-3 rounded-lg">
              <span className="text-sm">Chefs Active</span>
              <span className="font-bold">2</span>
            </div>
          </div>
          <button className="w-full bg-white text-primary-600 font-bold py-3 rounded-xl mt-8 hover:bg-zinc-100 transition-colors">
            View Reports
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

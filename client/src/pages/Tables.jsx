import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-hot-toast';
import { Plus, Users, LayoutGrid, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Tables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTable, setNewTable] = useState({ tableNumber: '', capacity: 4 });
  const socket = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTables();

    if (socket) {
      socket.on('table_status_change', (updatedTable) => {
        setTables(prev => prev.map(t => t._id === updatedTable._id ? updatedTable : t));
      });
    }

    return () => {
      if (socket) socket.off('table_status_change');
    };
  }, [socket]);

  const fetchTables = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/tables`);
      setTables(data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch tables');
    }
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/tables`, newTable);
      toast.success('Table added');
      setShowAddModal(false);
      fetchTables();
    } catch (error) {
      toast.error('Failed to add table');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Available': return 'border-green-500 text-green-600 bg-green-50 dark:bg-green-900/10';
      case 'Occupied': return 'border-red-500 text-red-600 bg-red-50 dark:bg-red-900/10';
      case 'Reserved': return 'border-amber-500 text-amber-600 bg-amber-50 dark:bg-amber-900/10';
      default: return 'border-zinc-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Table Management</h1>
          <p className="text-zinc-500">Monitor and manage restaurant tables</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={20} /> Add Table
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {tables.map((table) => (
          <div 
            key={table._id} 
            className={`card flex flex-col items-center justify-center p-6 border-2 transition-all cursor-pointer hover:shadow-md ${getStatusColor(table.status)}`}
            onClick={() => table.status === 'Available' ? navigate(`/orders?tableId=${table._id}`) : navigate(`/orders/${table.currentOrder?._id || ''}`)}
          >
            <div className="text-3xl font-bold mb-2">{table.tableNumber}</div>
            <div className="flex items-center gap-1 text-xs opacity-75">
              <Users size={12} /> {table.capacity} Seats
            </div>
            <div className="mt-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-white/50 dark:bg-black/20 rounded">
              {table.status}
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-xl shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Add New Table</h2>
              <button onClick={() => setShowAddModal(false)}><X /></button>
            </div>
            <form onSubmit={handleAddTable} className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Table Number</label>
                <input 
                  type="number" 
                  className="input-field" 
                  value={newTable.tableNumber} 
                  onChange={(e) => setNewTable({...newTable, tableNumber: e.target.value})} 
                  required 
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Capacity</label>
                <input 
                  type="number" 
                  className="input-field" 
                  value={newTable.capacity} 
                  onChange={(e) => setNewTable({...newTable, capacity: e.target.value})} 
                  required 
                />
              </div>
              <button type="submit" className="w-full btn-primary py-3">Create Table</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tables;

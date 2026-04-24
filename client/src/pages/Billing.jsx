import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Receipt, CreditCard, Eye, Printer, X } from 'lucide-react';

const Billing = () => {
  const [orders, setOrders] = useState([]);
  const [bills, setBills] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showBillModal, setShowBillModal] = useState(false);
  const [taxRate, setTaxRate] = useState(5);
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const ordersRes = await axios.get(`${import.meta.env.VITE_API_URL}/orders?status=Ready,Served`);
      const billsRes = await axios.get(`${import.meta.env.VITE_API_URL}/bills`);
      setOrders(ordersRes.data);
      setBills(billsRes.data);
    } catch (error) {
      toast.error('Failed to load billing data');
    }
  };

  const generateBill = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/bills/generate/${selectedOrder._id}`, {
        taxRate,
        discount
      });
      toast.success('Bill generated');
      setShowBillModal(false);
      fetchData();
    } catch (error) {
      toast.error('Failed to generate bill');
    }
  };

  const updatePayment = async (id, status) => {
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/bills/${id}/payment`, { paymentStatus: status });
      toast.success('Payment status updated');
      fetchData();
    } catch (error) {
      toast.error('Update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Billing & Invoices</h1>
        <p className="text-zinc-500">Manage order completion and payments</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="card h-fit">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="font-bold flex items-center gap-2 text-primary-600"><Receipt size={18} /> Active Orders (Ready for Bill)</h2>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {orders.map(order => (
              <div key={order._id} className="p-4 flex justify-between items-center bg-white dark:bg-zinc-900">
                <div>
                  <p className="font-bold">Table {order.tableId?.tableNumber}</p>
                  <p className="text-xs text-zinc-500">Items: {order.items.length} · Status: {order.status}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold">${order.totalAmount}</span>
                  <button 
                    onClick={() => { setSelectedOrder(order); setShowBillModal(true); }}
                    className="px-3 py-1 bg-primary-600 text-white rounded text-sm font-medium hover:bg-primary-700 transition-colors"
                  >
                    Generate Bill
                  </button>
                </div>
              </div>
            ))}
            {orders.length === 0 && <div className="p-8 text-center text-zinc-400">No pending orders ready for billing</div>}
          </div>
        </div>

        <div className="card h-fit">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="font-bold flex items-center gap-2 text-primary-600"><CreditCard size={18} /> Recent Bills</h2>
          </div>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {bills.map(bill => (
              <div key={bill._id} className="p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-bold">Bill #{bill._id.slice(-6).toUpperCase()}</p>
                    <p className="text-xs text-zinc-500">Table {bill.tableId?.tableNumber} · {new Date(bill.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">${bill.total.toFixed(2)}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${bill.paymentStatus === 'Paid' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {bill.paymentStatus}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {bill.paymentStatus === 'Unpaid' && (
                    <button 
                      onClick={() => updatePayment(bill._id, 'Paid')}
                      className="flex-1 bg-green-600 text-white py-1.5 rounded text-xs font-bold hover:bg-green-700 transition-colors"
                    >
                      Mark Paid
                    </button>
                  )}
                  <button className="p-2 border border-zinc-200 dark:border-zinc-700 rounded hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                    <Printer size={14} />
                  </button>
                </div>
              </div>
            ))}
            {bills.length === 0 && <div className="p-8 text-center text-zinc-400">No bills generated yet</div>}
          </div>
        </div>
      </div>

      {showBillModal && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-xl shadow-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Generate Bill - Table {selectedOrder.tableId?.tableNumber}</h2>
              <button onClick={() => setShowBillModal(false)}><X /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Subtotal: ${selectedOrder.totalAmount}</label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Tax (GST %)</label>
                  <select className="input-field" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))}>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">Discount ($)</label>
                  <input type="number" className="input-field" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
                </div>
              </div>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                <div className="flex justify-between text-sm mb-1 text-zinc-500">
                  <span>Tax Amount:</span>
                  <span>${(selectedOrder.totalAmount * taxRate / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm mb-1 text-zinc-500">
                  <span>Discount:</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-zinc-200 dark:border-zinc-700">
                  <span>Estimated Total:</span>
                  <span className="text-primary-600">${(selectedOrder.totalAmount + (selectedOrder.totalAmount * taxRate / 100) - discount).toFixed(2)}</span>
                </div>
              </div>
              <button onClick={generateBill} className="w-full btn-primary py-3">Confirm & Generate Invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;

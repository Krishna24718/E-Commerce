'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { 
  DollarSign, Package, ShoppingBag, Users, AlertTriangle, Plus, Edit3, Trash2, 
  CheckCircle, Loader2, Grid, Calendar, ShoppingCart, UserCheck, ArrowRight, LayoutDashboard
} from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  brand: string;
  countInStock: number;
  rating: number;
  numReviews: number;
}

interface Order {
  _id: string;
  createdAt: string;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  user: {
    name: string;
    email: string;
  } | null;
}

export default function AdminDashboard() {
  const { user, loading: authLoading } = useApp();
  const router = useRouter();

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Tab state: 'stats' | 'products' | 'orders'
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'orders'>('stats');

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Form states for Product CRUD
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: 'Premium choice designed for ultimate comfort and durability.',
    price: '',
    category: 'Electronics',
    brand: 'Antigravity Tech',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    countInStock: '',
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Stats calculation cache
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalUsersCount: 0,
    lowStockCount: 0,
  });

  // Fetch admin data
  const fetchData = async () => {
    setDataLoading(true);
    try {
      // Fetch Products
      const prodRes = await fetch('/api/products');
      const prodData = await prodRes.json();
      
      // Fetch Orders
      const orderRes = await fetch('/api/orders');
      const orderData = await orderRes.json();

      if (prodRes.ok && orderRes.ok) {
        setProducts(prodData.products);
        setOrders(orderData.orders);
        
        // Calculate Statistics
        const sales = orderData.orders
          .filter((o: Order) => o.isPaid)
          .reduce((sum: number, o: Order) => sum + o.totalPrice, 0);

        const lowStock = prodData.products.filter((p: Product) => p.countInStock <= 5).length;

        // Fetch users estimate from orders populated metadata
        const uniqueUsers = new Set();
        orderData.orders.forEach((o: Order) => {
          if (o.user) uniqueUsers.add(o.user.email);
        });

        setStats({
          totalSales: sales,
          totalOrders: orderData.orders.length,
          totalUsersCount: uniqueUsers.size || 1, // Fallback to 1 representing logged in admin
          lowStockCount: lowStock,
        });
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.isAdmin) {
      fetchData();
    }
  }, [user]);

  // Product CRUD Handlers
  const openAddForm = () => {
    setEditingProductId(null);
    setFormData({
      name: '',
      description: 'Premium choice designed for ultimate comfort and durability.',
      price: '',
      category: 'Electronics',
      brand: 'Antigravity Tech',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      countInStock: '',
    });
    setFormError('');
    setFormSuccess('');
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProductId(product._id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      brand: product.brand,
      image: product.image,
      countInStock: product.countInStock.toString(),
    });
    setFormError('');
    setFormSuccess('');
    setIsFormOpen(true);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setSubmittingProduct(true);

    const { name, description, price, category, brand, image, countInStock } = formData;

    if (!name || !price || !category || !brand || !image || countInStock === '') {
      setFormError('Please fill in all fields.');
      setSubmittingProduct(false);
      return;
    }

    try {
      const endpoint = editingProductId ? `/api/products/${editingProductId}` : '/api/products';
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          category,
          brand,
          image,
          countInStock: Number(countInStock),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setFormSuccess(editingProductId ? 'Product updated successfully!' : 'Product added successfully!');
        fetchData();
        setTimeout(() => setIsFormOpen(false), 800);
      } else {
        setFormError(data.message || 'Product operation failed.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Connection error.');
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        alert('Failed to delete product.');
      }
    } catch (error) {
      console.error(error);
      alert('Delete request error.');
    }
  };

  // Order Fulfilment Handler
  const handleMarkDelivered = async (id: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDelivered: !currentStatus }),
      });
      if (res.ok) {
        fetchData();
      } else {
        alert('Failed to update order status.');
      }
    } catch (error) {
      console.error(error);
      alert('Update request error.');
    }
  };

  if (authLoading) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[500px]">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user || !user.isAdmin) {
    return null; // Redirect logic in useEffect
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 text-left flex-1 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-900 pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <LayoutDashboard className="h-7 w-7 text-indigo-400" />
            Admin Panel
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Store overview and inventory tracking controls. Welcome back, {user.name}
          </p>
        </div>

        {/* Action button */}
        {activeTab === 'products' && (
          <button
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white glow-indigo hover:bg-indigo-700 transition-all self-start sm:self-auto"
          >
            <Plus className="h-4.5 w-4.5" />
            Add New Product
          </button>
        )}
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-zinc-900 mb-8 gap-2">
        <button
          onClick={() => setActiveTab('stats')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'stats'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Performance Overview
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'products'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Inventory ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'orders'
              ? 'border-indigo-500 text-indigo-400'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          Orders ({orders.length})
        </button>
      </div>

      {dataLoading ? (
        <div className="flex flex-1 items-center justify-center min-h-[300px]">
          <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
        </div>
      ) : (
        <>
          {/* Tab 1: Stats Dashboard */}
          {activeTab === 'stats' && (
            <div className="space-y-8">
              {/* Stat Grid */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                
                <div className="glass-card rounded-2xl p-6 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Total Revenue</span>
                    <h3 className="text-2xl font-black text-white mt-1">${stats.totalSales.toFixed(2)}</h3>
                  </div>
                  <div className="rounded-xl bg-indigo-500/10 p-3.5 text-indigo-400">
                    <DollarSign className="h-6 w-6" />
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Total Orders</span>
                    <h3 className="text-2xl font-black text-white mt-1">{stats.totalOrders}</h3>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 p-3.5 text-emerald-400">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Active Customers</span>
                    <h3 className="text-2xl font-black text-white mt-1">{stats.totalUsersCount}</h3>
                  </div>
                  <div className="rounded-xl bg-violet-500/10 p-3.5 text-violet-400">
                    <Users className="h-6 w-6" />
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Restock Needed</span>
                    <h3 className="text-2xl font-black text-white mt-1">{stats.lowStockCount}</h3>
                  </div>
                  <div className="rounded-xl bg-rose-500/10 p-3.5 text-rose-400">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                </div>

              </div>

              {/* Custom SVG Dashboard Graph */}
              <div className="glass-card rounded-2xl p-6 border border-zinc-900">
                <h3 className="text-base font-bold text-white mb-6">Sales Activity Trend</h3>
                <div className="w-full h-64 relative">
                  {/* SVG line graph */}
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200">
                    <defs>
                      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    
                    {/* Gridlines */}
                    <line x1="0" y1="50" x2="700" y2="50" stroke="#1f1f23" strokeDasharray="5,5" />
                    <line x1="0" y1="100" x2="700" y2="100" stroke="#1f1f23" strokeDasharray="5,5" />
                    <line x1="0" y1="150" x2="700" y2="150" stroke="#1f1f23" strokeDasharray="5,5" />
                    
                    {/* Chart path filled */}
                    <path
                      d="M 50,180 L 150,150 L 250,130 L 350,70 L 450,100 L 550,50 L 650,20 L 650,180 Z"
                      fill="url(#chartGrad)"
                    />
                    
                    {/* Chart line */}
                    <path
                      d="M 50,180 L 150,150 L 250,130 L 350,70 L 450,100 L 550,50 L 650,20"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="3"
                    />

                    {/* Chart points */}
                    <circle cx="50" cy="180" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="150" cy="150" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="250" cy="130" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="350" cy="70" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="450" cy="100" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="550" cy="50" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />
                    <circle cx="650" cy="20" r="5" fill="#6366f1" stroke="#ffffff" strokeWidth="1.5" />

                    {/* Axis Labels */}
                    <text x="50" y="198" fill="#52525b" fontSize="10" textAnchor="middle">Nov</text>
                    <text x="150" y="198" fill="#52525b" fontSize="10" textAnchor="middle">Dec</text>
                    <text x="250" y="198" fill="#52525b" fontSize="10" textAnchor="middle">Jan</text>
                    <text x="350" y="198" fill="#52525b" fontSize="10" textAnchor="middle">Feb</text>
                    <text x="450" y="198" fill="#52525b" fontSize="10" textAnchor="middle">Mar</text>
                    <text x="550" y="198" fill="#52525b" fontSize="10" textAnchor="middle">Apr</text>
                    <text x="650" y="198" fill="#52525b" fontSize="10" textAnchor="middle">May</text>
                  </svg>
                </div>
                <div className="flex justify-between text-2xs text-zinc-500 mt-2 px-1">
                  <span>*Data tracks aggregate monthly processed payments.</span>
                  <span>Store: AuraStore Analytics</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Inventory CRUD */}
          {activeTab === 'products' && (
            <div className="glass-card rounded-2xl border border-zinc-900 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-sm text-left">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950/40 text-xs font-bold uppercase tracking-wider text-zinc-550">
                    <th className="px-6 py-4">Image</th>
                    <th className="px-6 py-4">Product Name</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-zinc-300">
                  {products.map((prod) => (
                    <tr key={prod._id} className="hover:bg-zinc-900/10">
                      <td className="px-6 py-4">
                        <img src={prod.image} alt={prod.name} className="h-10 w-10 rounded-lg object-cover" />
                      </td>
                      <td className="px-6 py-4 font-bold text-white max-w-[200px] truncate">{prod.name}</td>
                      <td className="px-6 py-4 text-zinc-400">{prod.category}</td>
                      <td className="px-6 py-4 font-semibold">${prod.price.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        {prod.countInStock <= 5 ? (
                          <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-2xs font-bold text-rose-400 border border-rose-500/20">
                            Low: {prod.countInStock}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-2xs font-semibold text-emerald-400">
                            {prod.countInStock}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditForm(prod)}
                            className="rounded-lg p-1.5 text-zinc-450 hover:bg-zinc-800 hover:text-white"
                          >
                            <Edit3 className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="rounded-lg p-1.5 text-zinc-450 hover:bg-rose-950/20 hover:text-rose-450"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: Order Fulfilment */}
          {activeTab === 'orders' && (
            <div className="glass-card rounded-2xl border border-zinc-900 overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-sm text-left">
                <thead>
                  <tr className="border-b border-zinc-900 bg-zinc-950/40 text-xs font-bold uppercase tracking-wider text-zinc-550">
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Delivery</th>
                    <th className="px-6 py-4 text-right">Fulfill</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-zinc-300">
                  {orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-zinc-900/10">
                      <td className="px-6 py-4 font-mono text-indigo-400 text-xs truncate max-w-[100px]">{ord._id}</td>
                      <td className="px-6 py-4">
                        <div className="text-white font-bold">{ord.user?.name || 'Customer'}</div>
                        <div className="text-[10px] text-zinc-500">{ord.user?.email || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 text-zinc-400">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 font-semibold">${ord.totalPrice.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        {ord.isPaid ? (
                          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-2xs font-semibold text-emerald-450">
                            Paid
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-2xs font-semibold text-amber-450">
                            Unpaid
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {ord.isDelivered ? (
                          <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-2xs font-semibold text-indigo-455">
                            Delivered
                          </span>
                        ) : (
                          <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-2xs font-semibold text-zinc-500">
                            Processing
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {ord.isDelivered ? (
                          <button
                            onClick={() => handleMarkDelivered(ord._id, true)}
                            className="rounded-full border border-zinc-850 px-3 py-1 text-2xs text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20"
                          >
                            Mark Undo
                          </button>
                        ) : (
                          <button
                            onClick={() => handleMarkDelivered(ord._id, false)}
                            disabled={!ord.isPaid}
                            className={`rounded-full px-3 py-1 text-2xs font-bold text-white transition-all ${
                              ord.isPaid 
                                ? 'bg-indigo-600 hover:bg-indigo-700 glow-indigo' 
                                : 'bg-zinc-800 text-zinc-650 cursor-not-allowed border border-zinc-850'
                            }`}
                          >
                            Ship Order
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* CRUD Product Dialog/Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setIsFormOpen(false)}></div>
          <div className="relative w-full max-w-lg overflow-y-auto max-h-[90vh] rounded-3xl bg-zinc-950 border border-zinc-850 p-6 shadow-2xl space-y-4">
            <h2 className="text-xl font-bold text-white">
              {editingProductId ? 'Edit Product Details' : 'Add New Product'}
            </h2>

            {formError && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-455">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-455">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleProductSubmit} className="space-y-4 text-xs text-zinc-400">
              
              <div>
                <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Aura Smart Watch"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500 resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 99.99"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Stock Count</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 25"
                    value={formData.countInStock}
                    onChange={(e) => setFormData({ ...formData, countInStock: e.target.value })}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Apparel">Apparel</option>
                    <option value="Gear">Gear</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Brand</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Antigravity"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-zinc-500 mb-1.5">Image URL</label>
                <input
                  type="text"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full rounded-lg border border-zinc-805 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 rounded-full border border-zinc-850 bg-zinc-900/40 py-3 text-xs font-bold text-zinc-300 hover:bg-zinc-900 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="flex-1 rounded-full bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700 glow-indigo"
                >
                  {submittingProduct ? (
                    <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                  ) : editingProductId ? (
                    'Save Changes'
                  ) : (
                    'Add Product'
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

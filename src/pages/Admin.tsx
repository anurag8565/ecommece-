import { useState, useEffect, useMemo } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { formatCurrency } from '../lib/utils';
import { 
  Plus, Search, Edit2, Trash2, Package, Users, 
  TrendingUp, ShoppingCart, AlertTriangle, CheckCircle2, X, Upload, Image as ImageIcon, ChevronRight, Database, Tag, Loader2
} from 'lucide-react';
import { seedProducts } from '../lib/seed';
import { motion, AnimatePresence } from 'motion/react';
import { CATEGORIES } from '../constants';

const ORDER_STATUSES = ['Ordered', 'Packed', 'Out', 'Delivered', 'Cancelled'];

import { cn } from '../lib/utils';

import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, AreaChart, Area
} from 'recharts';

export default function Admin() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const [editingCoupon, setEditingCoupon] = useState<any>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteOfferId, setDeleteOfferId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: 'Vegetables',
    unit: 'kg',
    stock: '',
    images: [] as string[]
  });

  const [offerFormData, setOfferFormData] = useState({
    title: '',
    description: '',
    image: '',
    discountTag: '',
    link: '',
    isActive: true
  });

  const [couponFormData, setCouponFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    isActive: true
  });

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const fetchData = async () => {
    const productsPath = 'products';
    const ordersPath = 'orders';
    const offersPath = 'offers';
    const couponsPath = 'coupons';
    const usersPath = 'users';
    try {
      const productSnap = await getDocs(collection(db, productsPath)).catch(err => handleFirestoreError(err, OperationType.LIST, productsPath));
      const orderSnap = await getDocs(query(collection(db, ordersPath), orderBy('createdAt', 'desc'))).catch(err => handleFirestoreError(err, OperationType.LIST, ordersPath));
      const offerSnap = await getDocs(collection(db, offersPath)).catch(err => handleFirestoreError(err, OperationType.LIST, offersPath));
      const couponSnap = await getDocs(collection(db, couponsPath)).catch(err => handleFirestoreError(err, OperationType.LIST, couponsPath));
      const userSnap = await getDocs(collection(db, usersPath)).catch(err => handleFirestoreError(err, OperationType.LIST, usersPath));
      
      if (productSnap) setProducts(productSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      if (orderSnap) setOrders(orderSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      if (offerSnap) setOffers(offerSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      if (couponSnap) setCoupons(couponSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      if (userSnap) setUsers(userSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error("Admin fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (product: any = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description || '',
        price: product.price.toString(),
        discountPrice: product.discountPrice?.toString() || '',
        category: product.category,
        unit: product.unit,
        stock: product.stock.toString(),
        images: product.images || []
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        discountPrice: '',
        category: 'Vegetables',
        unit: 'kg',
        stock: '',
        images: []
      });
    }
    setShowModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const productsPath = 'products';

    // Validation
    if (!formData.name || !formData.price || !formData.stock || formData.images.length === 0) {
      setToast({ message: 'Please fill all required fields and add at least one image.', type: 'error' });
      return;
    }

    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
      stock: parseInt(formData.stock),
      rating: editingProduct?.rating || 5.0,
      reviewsCount: editingProduct?.reviewsCount || 0,
      updatedAt: serverTimestamp(),
      createdAt: editingProduct?.createdAt || serverTimestamp()
    };

    try {
      if (editingProduct) {
        await updateDoc(doc(db, productsPath, editingProduct.id), productData)
          .catch(err => handleFirestoreError(err, OperationType.UPDATE, `${productsPath}/${editingProduct.id}`));
        setToast({ message: 'Product updated successfully!', type: 'success' });
      } else {
        await addDoc(collection(db, productsPath), productData)
          .catch(err => handleFirestoreError(err, OperationType.CREATE, productsPath));
        setToast({ message: 'Product added successfully!', type: 'success' });
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteId) return;
    const productsPath = 'products';
    try {
      await deleteDoc(doc(db, productsPath, deleteId))
        .catch(err => handleFirestoreError(err, OperationType.DELETE, `${productsPath}/${deleteId}`));
      setToast({ message: 'Product deleted!', type: 'success' });
      setDeleteId(null);
      fetchData();
    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    const ordersPath = 'orders';
    try {
      await updateDoc(doc(db, ordersPath, orderId), { status: newStatus })
        .catch(err => handleFirestoreError(err, OperationType.UPDATE, `${ordersPath}/${orderId}`));
      setToast({ message: `Order status updated to ${newStatus}`, type: 'success' });
      fetchData();
    } catch (error) {
      console.error("Error updating order:", error);
    }
  };

  const handleOpenOfferModal = (offer: any = null) => {
    if (offer) {
      setEditingOffer(offer);
      setOfferFormData({
        title: offer.title,
        description: offer.description || '',
        image: offer.image,
        discountTag: offer.discountTag || '',
        link: offer.link || '',
        isActive: offer.isActive
      });
    } else {
      setEditingOffer(null);
      setOfferFormData({
        title: '',
        description: '',
        image: '',
        discountTag: '',
        link: '',
        isActive: true
      });
    }
    setShowOfferModal(true);
  };

  const handleSeedData = async () => {
    setIsSeeding(true);
    try {
      await seedProducts();
      await fetchData();
      setToast({ message: 'Sample products seeded successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: 'Failed to seed products', type: 'error' });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const couponsPath = 'coupons';
    try {
      const data = {
        ...couponFormData,
        discountValue: Number(couponFormData.discountValue),
        code: couponFormData.code.toUpperCase(),
        createdAt: serverTimestamp()
      };

      if (editingCoupon) {
        await updateDoc(doc(db, couponsPath, editingCoupon.id), data);
        setToast({ message: 'Coupon updated successfully!', type: 'success' });
      } else {
        await addDoc(collection(db, couponsPath), data);
        setToast({ message: 'Coupon created successfully!', type: 'success' });
      }
      setShowCouponModal(false);
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, couponsPath);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const couponsPath = 'coupons';
    try {
      await deleteDoc(doc(db, couponsPath, id));
      setToast({ message: 'Coupon deleted successfully!', type: 'success' });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, couponsPath);
    }
  };
  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const offersPath = 'offers';
    try {
      if (editingOffer) {
        await updateDoc(doc(db, offersPath, editingOffer.id), offerFormData);
        setToast({ message: 'Offer updated successfully!', type: 'success' });
      } else {
        await addDoc(collection(db, offersPath), offerFormData);
        setToast({ message: 'Offer created successfully!', type: 'success' });
      }
      setShowOfferModal(false);
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, offersPath);
    }
  };

  const handleDeleteOffer = async () => {
    if (!deleteOfferId) return;
    const offersPath = 'offers';
    try {
      await deleteDoc(doc(db, offersPath, deleteOfferId))
        .catch(err => handleFirestoreError(err, OperationType.DELETE, `${offersPath}/${deleteOfferId}`));
      setToast({ message: 'Offer deleted!', type: 'success' });
      setDeleteOfferId(null);
      fetchData();
    } catch (error) {
      console.error("Error deleting offer:", error);
    }
  };

  const addImage = () => {
    const url = prompt('Enter Image URL:');
    if (url) {
      setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newImages = [...formData.images];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newImages.length) {
      [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
      setFormData(prev => ({ ...prev, images: newImages }));
    }
  };

  const stats = [
    { label: 'Total Sales', value: formatCurrency(orders.reduce((sum, o) => sum + o.totalAmount, 0)), icon: TrendingUp, color: 'bg-green-100 text-green-600' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingCart, color: 'bg-blue-100 text-blue-600' },
    { label: 'Products', value: products.length, icon: Package, color: 'bg-purple-100 text-purple-600' },
    { label: 'Low Stock', value: products.filter(p => p.stock < 10).length, icon: AlertTriangle, color: 'bg-orange-100 text-orange-600' },
  ];

  const lowStockProducts = products.filter(p => p.stock < 10);

  const salesData = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayOrders = orders.filter(o => o.createdAt.startsWith(date));
      return {
        date: new Date(date).toLocaleDateString('en-IN', { weekday: 'short' }),
        sales: dayOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        orders: dayOrders.length
      };
    });
  }, [orders]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-12">
        <h1 className="text-4xl font-bold text-slate-900">Admin Dashboard</h1>
        <div className="flex gap-4">
          <button 
            onClick={() => handleOpenModal()}
            className="bg-green-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-green-700 transition-all shadow-lg shadow-green-100"
          >
            <Plus className="w-5 h-5" /> Add Product
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "fixed top-24 right-8 z-[110] px-6 py-3 rounded-2xl shadow-2xl font-bold flex items-center gap-3",
              toast.type === 'success' ? "bg-green-600 text-white" : "bg-red-600 text-white"
            )}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", stat.color)}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-3xl font-extrabold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2 custom-scrollbar">
        {['dashboard', 'products', 'orders', 'users', 'offers', 'coupons'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-8 py-3 rounded-2xl font-bold capitalize transition-all whitespace-nowrap",
              activeTab === tab ? "bg-slate-900 text-white shadow-xl" : "bg-white text-slate-600 border border-slate-100 hover:bg-slate-50"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        {activeTab === 'dashboard' && (
          <div className="p-12">
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-orange-500" /> Low Stock Alerts
                </h3>
                <div className="space-y-4">
                  {lowStockProducts.length > 0 ? lowStockProducts.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-4 bg-orange-50 rounded-2xl border border-orange-100">
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-xs text-orange-600 font-bold">Only {p.stock} {p.unit} left</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleOpenModal(p)}
                        className="text-xs font-bold bg-white text-orange-600 px-3 py-1 rounded-lg border border-orange-200 hover:bg-orange-100 transition-all"
                      >
                        Restock
                      </button>
                    </div>
                  )) : (
                    <p className="text-slate-400 italic">All products are well stocked.</p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Database className="w-6 h-6 text-blue-500" /> System Actions
                </h3>
                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                  <p className="text-slate-500 mb-6">Need to populate the store with fresh data? Use the seed tool to add 30+ products across all categories.</p>
                  <button 
                    onClick={handleSeedData}
                    disabled={isSeeding}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-green-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSeeding ? <Loader2 className="w-5 h-5 animate-spin" /> : <Database className="w-5 h-5" />}
                    Seed Sample Products
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="overflow-x-auto">
            <div className="p-8 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text"
                  placeholder="Search products..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                />
              </div>
              <p className="text-sm font-bold text-slate-400">Showing {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase())).length} products</p>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Product</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Category</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Price</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Stock</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {products
                  .filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))
                  .map(product => (
                  <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <img src={product.images[0]} alt="" className="w-12 h-12 rounded-xl object-cover" />
                        <span className="font-bold text-slate-900">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold">{product.category}</span>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-900">{formatCurrency(product.price)}</td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "font-bold",
                        product.stock < 10 ? "text-red-500" : "text-green-600"
                      )}>{product.stock} {product.unit}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleOpenModal(product)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDeleteId(product.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">User</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Email</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Role</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <img src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`} alt="" className="w-10 h-10 rounded-full border border-slate-100" />
                        <span className="font-bold text-slate-900">{user.displayName || 'Anonymous'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-slate-600">{user.email}</td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold",
                        user.role === 'admin' ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                      )}>{user.role || 'user'}</span>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-900">{user.loyaltyPoints || 0} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Order ID</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Customer</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Amount</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6 font-bold text-slate-900">#FB-{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-900">{order.deliveryAddress.name}</p>
                      <p className="text-xs text-slate-500">{order.deliveryAddress.phone}</p>
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-900">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold",
                        order.status === 'Delivered' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                      )}>{order.status}</span>
                    </td>
                    <td className="px-8 py-6">
                      <select 
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-green-500 outline-none"
                      >
                        {ORDER_STATUSES.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'offers' && (
          <div className="overflow-x-auto">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Manage Offers</h3>
              <button 
                onClick={() => handleOpenOfferModal()}
                className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all"
              >
                Add Offer Banner
              </button>
            </div>
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Banner</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Title</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-8 py-6 text-sm font-bold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {offers.map(offer => (
                  <tr key={offer.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <img src={offer.image} alt="" className="w-32 h-16 rounded-xl object-cover border border-slate-100" />
                    </td>
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-900">{offer.title}</p>
                      <p className="text-xs text-slate-500">{offer.discountTag}</p>
                    </td>
                    <td className="px-8 py-6">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold",
                        offer.isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-400"
                      )}>{offer.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleOpenOfferModal(offer)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setDeleteOfferId(offer.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="p-8 space-y-8">
            {/* Sales Chart */}
            <div className="bg-slate-50 rounded-[2.5rem] p-8 border border-slate-100">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Sales Overview</h3>
                  <p className="text-slate-500">Revenue trends for the last 7 days</p>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full" />
                    <span className="text-xs font-bold text-slate-500 uppercase">Revenue</span>
                  </div>
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16a34a" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                      tickFormatter={(value) => `₹${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                      }}
                      itemStyle={{ fontWeight: 'bold', color: '#16a34a' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="sales" 
                      stroke="#16a34a" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorSales)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
              {/* Low Stock Alerts */}
              <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Low Stock Alerts</h3>
                </div>
                {lowStockProducts.length > 0 ? (
                  <div className="space-y-4">
                    {lowStockProducts.map(p => (
                      <div key={p.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div>
                            <p className="font-bold text-slate-900">{p.name}</p>
                            <p className="text-xs text-red-500 font-bold">Only {p.stock} {p.unit} left</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleOpenModal(p)}
                          className="text-blue-600 font-bold text-sm hover:underline"
                        >
                          Restock
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <CheckCircle2 className="w-12 h-12 text-green-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">All products are well stocked!</p>
                  </div>
                )}
              </div>

              {/* Recent Activity or Quick Links */}
              <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Quick Actions</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setActiveTab('products')} className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-green-500 transition-all text-left group">
                    <Package className="w-6 h-6 text-slate-400 mb-4 group-hover:text-green-600" />
                    <p className="font-bold text-slate-900">Manage Inventory</p>
                    <p className="text-xs text-slate-400">Update stock & prices</p>
                  </button>
                  <button onClick={() => setActiveTab('orders')} className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-blue-500 transition-all text-left group">
                    <ShoppingCart className="w-6 h-6 text-slate-400 mb-4 group-hover:text-blue-600" />
                    <p className="font-bold text-slate-900">Process Orders</p>
                    <p className="text-xs text-slate-400">Check new orders</p>
                  </button>
                  <button 
                    onClick={handleSeedData} 
                    disabled={isSeeding}
                    className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-orange-500 transition-all text-left group disabled:opacity-50"
                  >
                    <Database className={cn("w-6 h-6 text-slate-400 mb-4 group-hover:text-orange-600", isSeeding && "animate-bounce")} />
                    <p className="font-bold text-slate-900">{isSeeding ? 'Seeding...' : 'Seed Sample Data'}</p>
                    <p className="text-xs text-slate-400">Populate 30 products/cat</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden my-8"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h2>
                  <p className="text-sm text-slate-500">Fill in the details below to {editingProduct ? 'update' : 'create'} a product.</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Left Column: Basic Info */}
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Product Name *</label>
                      <input 
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        placeholder="e.g. Organic Red Tomatoes"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                      <textarea 
                        rows={4}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none"
                        placeholder="Describe the product..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Price (₹) *</label>
                        <input 
                          type="number"
                          required
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Discount Price (₹)</label>
                        <input 
                          type="number"
                          min="0"
                          value={formData.discountPrice}
                          onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Inventory & Images */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Category *</label>
                        <select 
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        >
                          {CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Unit *</label>
                        <input 
                          type="text"
                          required
                          value={formData.unit}
                          onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                          placeholder="e.g. kg, pack, piece"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Stock Level *</label>
                      <input 
                        type="number"
                        required
                        min="0"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      />
                    </div>

                    {/* Image Management */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-bold text-slate-700">Product Images *</label>
                        <button 
                          type="button"
                          onClick={addImage}
                          className="text-green-600 text-xs font-bold flex items-center gap-1 hover:underline"
                        >
                          <Plus className="w-3 h-3" /> Add URL
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {formData.images.map((url, idx) => (
                          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 group">
                            <img src={url} alt="" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              {idx > 0 && (
                                <button type="button" onClick={() => moveImage(idx, 'up')} className="p-1 bg-white rounded-md text-slate-900 hover:bg-slate-100">
                                  <ChevronRight className="w-3 h-3 -rotate-90" />
                                </button>
                              )}
                              <button type="button" onClick={() => removeImage(idx)} className="p-1 bg-red-500 rounded-md text-white hover:bg-red-600">
                                <Trash2 className="w-3 h-3" />
                              </button>
                              {idx < formData.images.length - 1 && (
                                <button type="button" onClick={() => moveImage(idx, 'down')} className="p-1 bg-white rounded-md text-slate-900 hover:bg-slate-100">
                                  <ChevronRight className="w-3 h-3 rotate-90" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        <button 
                          type="button"
                          onClick={addImage}
                          className="aspect-square rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-green-500 hover:text-green-500 transition-all"
                        >
                          <Upload className="w-6 h-6 mb-1" />
                          <span className="text-[10px] font-bold">Upload</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-8 py-4 rounded-2xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-green-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-700 transition-all shadow-xl shadow-green-100"
                  >
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteId(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Product?</h3>
              <p className="text-slate-500 mb-8 text-sm">This action cannot be undone. Are you sure you want to delete this item?</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteId(null)}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteProduct}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Add/Edit Offer Modal */}
      <AnimatePresence>
        {showOfferModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowOfferModal(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden my-8"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {editingOffer ? 'Edit Offer' : 'Add New Offer'}
                  </h2>
                  <p className="text-sm text-slate-500">Create a promotional banner for the home page.</p>
                </div>
                <button onClick={() => setShowOfferModal(false)} className="p-2 hover:bg-white rounded-full transition-colors shadow-sm">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSaveOffer} className="p-8 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Offer Title *</label>
                    <input 
                      type="text"
                      required
                      value={offerFormData.title}
                      onChange={(e) => setOfferFormData({ ...offerFormData, title: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      placeholder="e.g. Summer Fruit Festival"
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Image URL *</label>
                    <input 
                      type="text"
                      required
                      value={offerFormData.image}
                      onChange={(e) => setOfferFormData({ ...offerFormData, image: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Discount Tag</label>
                    <input 
                      type="text"
                      value={offerFormData.discountTag}
                      onChange={(e) => setOfferFormData({ ...offerFormData, discountTag: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      placeholder="e.g. 50% OFF"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Link / Category</label>
                    <input 
                      type="text"
                      value={offerFormData.link}
                      onChange={(e) => setOfferFormData({ ...offerFormData, link: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      placeholder="e.g. Fruits"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={offerFormData.isActive}
                        onChange={(e) => setOfferFormData({ ...offerFormData, isActive: e.target.checked })}
                        className="w-5 h-5 rounded border-slate-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="text-sm font-bold text-slate-700">Active Offer</span>
                    </label>
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowOfferModal(false)}
                    className="flex-1 px-8 py-4 rounded-2xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-600 transition-all shadow-xl shadow-slate-100"
                  >
                    {editingOffer ? 'Update Offer' : 'Create Offer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Offer Confirmation Modal */}
      <AnimatePresence>
        {deleteOfferId && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteOfferId(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Trash2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Offer?</h3>
              <p className="text-slate-500 mb-8 text-sm">This will remove the offer banner from the home page.</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setDeleteOfferId(null)}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteOffer}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-all shadow-lg shadow-red-100"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

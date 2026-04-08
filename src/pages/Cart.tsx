import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/utils';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, LogIn, Sparkles, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';

export default function Cart() {
  const { items, updateQuantity, removeFromCart, total } = useCart();
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const q = query(collection(db, 'products'), limit(4));
        const snapshot = await getDocs(q);
        const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // Filter out items already in cart
        const filtered = products.filter(p => !items.find(item => item.id === p.id));
        setRecommendations(filtered.slice(0, 3));
      } catch (error) {
        console.error("Error fetching recommendations:", error);
      } finally {
        setLoadingRecs(false);
      }
    }
    fetchRecommendations();
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-8">
          <ShoppingBag className="w-12 h-12 text-slate-300" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Your cart is empty</h1>
        <p className="text-slate-500 mb-10 max-w-md mx-auto">
          Looks like you haven't added anything to your cart yet. Start shopping for fresh groceries!
        </p>
        <Link 
          to="/products"
          className="inline-flex items-center gap-2 bg-green-600 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-100"
        >
          Start Shopping <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <ProductDetail 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
      />
      <h1 className="text-4xl font-bold text-slate-900 mb-12">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-12">
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center gap-6"
                >
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-slate-50 shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-grow text-center sm:text-left">
                    <h3 className="text-xl font-bold text-slate-900 mb-1">{item.name}</h3>
                    <p className="text-sm text-slate-400 font-medium mb-4">1 {item.unit}</p>
                    <div className="flex items-center justify-center sm:justify-start gap-4">
                      <div className="flex items-center bg-slate-100 rounded-xl p-1 gap-4">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-bold text-slate-900 w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-2xl font-bold text-slate-900">{formatCurrency(item.price * item.quantity)}</p>
                    <p className="text-sm text-slate-400 font-medium">{formatCurrency(item.price)} / {item.unit}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Recommendations in Cart */}
          {!loadingRecs && recommendations.length > 0 && (
            <div className="pt-12 border-t border-slate-100">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">You might also like</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {recommendations.map(p => (
                  <div key={p.id} className="scale-95 origin-top">
                    <ProductCard 
                      product={p} 
                      onClick={() => setSelectedProduct(p)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-8">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className="text-green-600 font-bold">FREE</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (GST 5%)</span>
                <span className="font-bold">{formatCurrency(total * 0.05)}</span>
              </div>
              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xl font-bold text-slate-900">Total</span>
                <span className="text-3xl font-extrabold text-green-600">{formatCurrency(total * 1.05)}</span>
              </div>
            </div>

            <div className="space-y-4">
              {!user && (
                <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100 flex items-center gap-3">
                  <LogIn className="w-5 h-5 text-orange-600" />
                  <p className="text-xs text-orange-700 font-medium">
                    Please <Link to="/login" className="font-bold underline">login</Link> to complete your purchase.
                  </p>
                </div>
              )}
              <Link 
                to={user ? "/checkout" : "/login"}
                state={!user ? { from: { pathname: '/checkout' } } : undefined}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-green-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2"
              >
                {user ? 'Proceed to Checkout' : 'Login to Checkout'} <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.91 8.18 16.13 4.45a2.01 2.01 0 0 0-2.51 0l-4.78 3.73a2.01 2.01 0 0 0-.71 1.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.68a2.01 2.01 0 0 0-.71-1.5Z"></path><path d="M15 21V13"></path></svg>
            </div>
            <div>
              <p className="font-bold text-slate-900">Hyperlocal Delivery</p>
              <p className="text-xs text-slate-500">Delivered in 60 minutes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

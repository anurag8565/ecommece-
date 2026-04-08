import { motion, AnimatePresence } from 'motion/react';
import { X, Star, ShoppingCart, ShieldCheck, Truck, Leaf, ChevronLeft, ChevronRight, Sparkles, Minus, Plus, CheckCircle2, MessageSquare, Send, Loader2, Share2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency, cn } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { collection, getDocs, query, where, limit, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import ProductCard from './ProductCard';
import { toast } from 'sonner';

interface ProductDetailProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
  onProductChange?: (product: any) => void;
}

export default function ProductDetail({ product, isOpen, onClose, onProductChange }: ProductDetailProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const { items, addToCart, updateQuantity } = useCart();
  const { user } = useAuth();

  const cartItem = items.find(i => i.id === product?.id);
  const quantity = cartItem?.quantity || 0;

  useEffect(() => {
    if (isOpen && product) {
      setActiveImage(0);
      fetchRelatedProducts();
      fetchReviews();
    }
  }, [isOpen, product]);

  const fetchReviews = async () => {
    try {
      const q = query(
        collection(db, 'products', product.id, 'reviews'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const snapshot = await getDocs(q);
      setReviews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!newReview.comment.trim()) return;

    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'products', product.id, 'reviews'), {
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhoto: user.photoURL || '',
        rating: newReview.rating,
        comment: newReview.comment,
        createdAt: serverTimestamp()
      });
      setNewReview({ rating: 5, comment: '' });
      fetchReviews();
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const fetchRelatedProducts = async () => {
    try {
      const q = query(
        collection(db, 'products'),
        where('category', '==', product.category),
        limit(10)
      );
      const snapshot = await getDocs(q);
      const related = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter((p: any) => p.id !== product.id)
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (error) {
      console.error("Error fetching related products:", error);
    }
  };

  if (!product) return null;

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      quantity: 1,
      image: product.images[0],
      unit: product.unit
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-white w-full max-w-6xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 z-20 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg hover:bg-white transition-all"
            >
              <X className="w-6 h-6 text-slate-900" />
            </button>

            <button 
              onClick={() => {
                navigator.clipboard.writeText(window.location.origin + '/products?id=' + product.id);
                toast.success('Product link copied to clipboard!');
              }}
              className="absolute top-6 right-20 z-20 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg hover:bg-white transition-all"
              title="Share Product"
            >
              <Share2 className="w-6 h-6 text-slate-900" />
            </button>

            {/* Image Gallery */}
            <div className="md:w-1/2 relative bg-slate-50 flex flex-col border-r border-slate-100">
              <div className="flex-grow relative overflow-hidden">
                <img 
                  src={product.images[activeImage]} 
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.images.length > 1 && (
                  <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActiveImage(prev => (prev > 0 ? prev - 1 : product.images.length - 1)); }}
                      className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg pointer-events-auto hover:bg-white transition-all"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActiveImage(prev => (prev < product.images.length - 1 ? prev + 1 : 0)); }}
                      className="p-2 bg-white/80 backdrop-blur-md rounded-full shadow-lg pointer-events-auto hover:bg-white transition-all"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>
                )}
              </div>
              <div className="p-6 flex gap-3 overflow-x-auto custom-scrollbar bg-white/50 backdrop-blur-sm">
                {product.images.map((img: string, idx: number) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all shrink-0 ${activeImage === idx ? 'border-green-600 scale-105 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="md:w-1/2 p-8 md:p-12 overflow-y-auto custom-scrollbar flex flex-col bg-white">
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {product.category}
                  </span>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-bold text-slate-900">{product.rating}</span>
                    <span className="text-xs text-slate-400 font-medium">({product.reviewsCount} reviews)</span>
                  </div>
                </div>
                <h2 className="text-4xl font-extrabold text-slate-900 mb-4 leading-tight">{product.name}</h2>
                <p className="text-slate-500 leading-relaxed">{product.description}</p>
              </div>

              <div className="bg-slate-50 rounded-3xl p-6 mb-8">
                <div className="flex items-end gap-3 mb-2">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {formatCurrency(product.discountPrice || product.price)}
                  </span>
                  {product.discountPrice && (
                    <span className="text-lg text-slate-400 line-through font-medium mb-1">
                      {formatCurrency(product.price)}
                    </span>
                  )}
                  <span className="text-slate-500 font-bold mb-1 ml-auto">per {product.unit}</span>
                </div>
                <p className={`text-sm font-bold ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {product.stock > 0 ? `In Stock: ${product.stock} ${product.unit} available` : 'Out of Stock'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-slate-50">
                  <Truck className="w-5 h-5 text-blue-500 mb-2" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Fast</p>
                  <p className="text-xs font-bold text-slate-900">60 Mins</p>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-slate-50">
                  <ShieldCheck className="w-5 h-5 text-green-500 mb-2" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Quality</p>
                  <p className="text-xs font-bold text-slate-900">Organic</p>
                </div>
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-slate-50">
                  <Leaf className="w-5 h-5 text-orange-500 mb-2" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Source</p>
                  <p className="text-xs font-bold text-slate-900">Direct</p>
                </div>
              </div>

              <div className="mb-12 pt-8 border-t border-slate-100">
                <div className="flex items-center gap-4">
                  <AnimatePresence mode="wait">
                    {quantity > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex items-center bg-slate-100 rounded-2xl p-2 gap-4"
                      >
                        <button 
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="w-10 h-10 flex items-center justify-center bg-white text-slate-900 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all shadow-sm"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-slate-900 font-bold text-xl min-w-[2rem] text-center">{quantity}</span>
                        <button 
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="w-10 h-10 flex items-center justify-center bg-white text-slate-900 hover:bg-green-50 hover:text-green-600 rounded-xl transition-all shadow-sm"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <button 
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className="flex-grow bg-slate-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-green-600 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {quantity > 0 ? <CheckCircle2 className="w-6 h-6" /> : <ShoppingCart className="w-6 h-6" />}
                    {quantity > 0 ? 'Added to Basket' : 'Add to Basket'}
                  </button>
                </div>
              </div>

              {/* Reviews Section */}
              <div className="mt-12 pt-12 border-t border-slate-100">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">Customer Reviews</h3>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-5 h-5 fill-current" />
                    <span className="text-lg font-bold text-slate-900">{product.rating}</span>
                  </div>
                </div>

                {/* Review Form */}
                {user ? (
                  <form onSubmit={handleReviewSubmit} className="mb-10 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                    <p className="text-sm font-bold text-slate-900 mb-4">Share your experience</p>
                    <div className="flex gap-2 mb-4">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReview({ ...newReview, rating: star })}
                          className={cn(
                            "p-1 transition-all",
                            star <= newReview.rating ? "text-yellow-400 scale-110" : "text-slate-300"
                          )}
                        >
                          <Star className={cn("w-6 h-6", star <= newReview.rating && "fill-current")} />
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <textarea
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        placeholder="Write your review here..."
                        className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all resize-none h-24"
                      />
                      <button
                        type="submit"
                        disabled={submittingReview || !newReview.comment.trim()}
                        className="absolute bottom-3 right-3 p-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all disabled:opacity-50"
                      >
                        {submittingReview ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mb-10 p-8 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200 text-center">
                    <p className="text-slate-500 text-sm font-medium mb-4">Please login to write a review.</p>
                    <Link 
                      to="/login"
                      className="inline-block bg-slate-900 text-white px-6 py-2 rounded-xl font-bold text-sm hover:bg-green-600 transition-all"
                    >
                      Login Now
                    </Link>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-6">
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <div key={review.id} className="flex gap-4">
                        <img src={review.userPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.userId}`} alt="" className="w-10 h-10 rounded-full border border-slate-100" />
                        <div className="flex-grow">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-bold text-slate-900 text-sm">{review.userName}</p>
                            <div className="flex items-center gap-0.5 text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className={cn("w-3 h-3", i < review.rating && "fill-current")} />
                              ))}
                            </div>
                          </div>
                          <p className="text-slate-500 text-sm leading-relaxed">{review.comment}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-slate-400 text-sm italic">No reviews yet. Be the first to review!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Related Products Section */}
              {relatedProducts.length > 0 && (
                <div className="mt-auto">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="p-1.5 bg-purple-100 rounded-lg text-purple-600">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">AI Recommended For You</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {relatedProducts.map(p => (
                      <div key={p.id} className="scale-90 origin-top-left">
                        <ProductCard 
                          product={p as any} 
                          onClick={() => onProductChange?.(p)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from 'use-debounce';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';
import { CATEGORIES, SAMPLE_PRODUCTS } from '../constants';
import { Search, SlidersHorizontal, ChevronDown, Loader2, Clock, Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { cn, formatCurrency } from '../lib/utils';
import { Skeleton } from '../components/ui/Skeleton';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search');
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParam || '');
  const [debouncedSearchQuery] = useDebounce(searchQuery, 500);
  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [priceRange, setPriceRange] = useState(1000);
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('recentlyViewed');
    if (saved) {
      setRecentlyViewed(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      setRecentlyViewed(prev => {
        const filtered = prev.filter(p => p.id !== selectedProduct.id);
        const updated = [selectedProduct, ...filtered].slice(0, 4);
        localStorage.setItem('recentlyViewed', JSON.stringify(updated));
        return updated;
      });
    }
  }, [selectedProduct]);

  useEffect(() => {
    if (searchParam !== null && searchParam !== searchQuery) {
      setSearchQuery(searchParam);
    }
  }, [searchParam]);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (debouncedSearchQuery) params.set('search', debouncedSearchQuery);
    else params.delete('search');
    setSearchParams(params, { replace: true });
  }, [debouncedSearchQuery]);

  useEffect(() => {
    const productId = searchParams.get('id');
    if (productId && products.length > 0) {
      const product = products.find(p => p.id === productId);
      if (product) {
        setSelectedProduct(product);
      }
    }
  }, [searchParams, products]);

  useEffect(() => {
    async function fetchProducts() {
      const productsPath = 'products';
      try {
        const snapshot = await getDocs(collection(db, productsPath)).catch(err => handleFirestoreError(err, OperationType.LIST, productsPath));
        if (snapshot && !snapshot.empty) {
          setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } else {
          // Fallback to sample products if DB is empty
          setProducts(SAMPLE_PRODUCTS);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
        setProducts(SAMPLE_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = !categoryParam || product.category === categoryParam;
      const matchesSearch = product.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) || 
                           product.description.toLowerCase().includes(debouncedSearchQuery.toLowerCase());
      const productPrice = product.discountPrice || product.price;
      const matchesPrice = productPrice <= priceRange;
      return matchesCategory && matchesSearch && matchesPrice;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      if (sortBy === 'price-high') return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [products, categoryParam, searchQuery, sortBy]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex gap-4">
            <Skeleton className="h-12 w-80 rounded-2xl" />
            <Skeleton className="h-12 w-40 rounded-2xl" />
          </div>
        </div>
        <div className="flex flex-col lg:flex-row gap-12">
          <aside className="hidden lg:block w-64 shrink-0 space-y-8">
            <Skeleton className="h-8 w-32 mb-6" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-10 w-full rounded-xl" />)}
            </div>
          </aside>
          <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-3xl p-4 border border-slate-100 space-y-4">
                <Skeleton className="aspect-square w-full rounded-2xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-24" />
                  <div className="flex justify-between items-center pt-2">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-10 w-10 rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <ProductDetail 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onProductChange={setSelectedProduct}
      />

      {/* Shop Header - Editorial Style */}
      <section className="bg-slate-900 pt-32 pb-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="grid grid-cols-12 h-full border-x border-white/10">
            {[...Array(11)].map((_, i) => <div key={i} className="border-r border-white/10" />)}
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-green-400 font-black uppercase tracking-[0.3em] text-xs mb-6"
          >
            <Sparkles className="w-4 h-4" />
            <span>Premium Collection</span>
          </motion.div>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
              <motion.h1 
                initial={{ opacity: 0, y: 50, rotateX: -45 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="text-6xl md:text-8xl font-black text-white leading-[0.85] tracking-tighter uppercase"
                style={{ perspective: 1000 }}
              >
                {categoryParam ? categoryParam : 'The Fresh'} <br />
                <span className="text-green-500">{categoryParam ? 'Collection' : 'Market'}</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.8 }}
                className="text-slate-400 mt-6 text-lg max-w-md font-medium"
              >
                Discover our hand-picked selection of the finest organic produce, delivered straight from the farm.
              </motion.p>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center gap-4"
            >
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-green-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full md:w-80 pl-14 pr-6 py-5 bg-white/5 border border-white/10 rounded-[2rem] text-white placeholder:text-slate-500 focus:bg-white/10 focus:border-green-500/50 outline-none transition-all backdrop-blur-md font-bold"
                />
              </div>
              
              <div className="relative">
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none pl-6 pr-12 py-5 bg-white/5 border border-white/10 rounded-[2rem] text-white focus:bg-white/10 focus:border-green-500/50 outline-none transition-all backdrop-blur-md font-bold cursor-pointer"
                >
                  <option value="featured" className="bg-slate-900">Featured</option>
                  <option value="price-low" className="bg-slate-900">Price: Low to High</option>
                  <option value="price-high" className="bg-slate-900">Price: High to Low</option>
                  <option value="rating" className="bg-slate-900">Top Rated</option>
                </select>
                <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block w-72 shrink-0 space-y-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Categories</h3>
              <div className="space-y-2">
                <button 
                  onClick={() => setSearchParams({})}
                  className={cn(
                    "flex items-center justify-between w-full px-6 py-4 rounded-2xl transition-all font-black uppercase tracking-widest text-xs",
                    !categoryParam ? "bg-green-600 text-white shadow-xl shadow-green-100" : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  All Items
                  {!categoryParam && <ArrowRight className="w-4 h-4" />}
                </button>
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => setSearchParams({ category: cat.name })}
                    className={cn(
                      "flex items-center justify-between w-full px-6 py-4 rounded-2xl transition-all font-black uppercase tracking-widest text-xs",
                      categoryParam === cat.name ? "bg-green-600 text-white shadow-xl shadow-green-100" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {cat.name}
                    {categoryParam === cat.name && <ArrowRight className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-8">Price Range</h3>
              <div className="px-2 space-y-6">
                <input 
                  type="range" 
                  min="0" 
                  max="1000" 
                  value={priceRange}
                  onChange={(e) => setPriceRange(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-green-600" 
                />
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">₹0</span>
                  <span className="text-sm font-black text-green-600 bg-green-50 px-3 py-1 rounded-full">Up to ₹{priceRange}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">₹1000+</span>
                </div>
              </div>
            </motion.div>

            {recentlyViewed.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
                className="pt-12 border-t border-slate-100"
              >
                <div className="flex items-center gap-2 mb-8">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Recently Viewed</h3>
                </div>
                <div className="space-y-4">
                  {recentlyViewed.map(p => (
                    <button 
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className="w-full flex items-center gap-4 p-3 hover:bg-slate-50 rounded-2xl transition-all text-left group"
                    >
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                        <img src={p.images[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-sm font-black text-slate-900 truncate group-hover:text-green-600 transition-colors uppercase tracking-tight">{p.name}</p>
                        <p className="text-xs text-slate-400 font-bold">{formatCurrency(p.discountPrice || p.price)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </aside>

          {/* Product Grid */}
          <div className="flex-grow">
            {filteredProducts.length > 0 ? (
              <motion.div 
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: {
                      staggerChildren: 0.05
                    }
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map(product => (
                    <motion.div
                      key={product.id}
                      layout
                      variants={{
                        hidden: { opacity: 0, scale: 0.9, y: 20 },
                        visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
                      }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                    >
                      <ProductCard 
                        product={product} 
                        onClick={() => setSelectedProduct(product)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-32 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200"
              >
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-slate-200/50">
                  <Search className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-4 uppercase tracking-tighter">No items found</h3>
                <p className="text-slate-500 mb-10 font-medium">Try adjusting your search or filters to find what you're looking for.</p>
                <button 
                  onClick={() => { 
                    setSearchParams({}); 
                    setSearchQuery(''); 
                    setPriceRange(1000);
                    setSortBy('featured');
                  }}
                  className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-green-600 transition-all shadow-2xl"
                >
                  Clear All Filters
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, LogOut, LayoutDashboard, Heart, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { cn, formatCurrency } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useDebounce } from 'use-debounce';

export default function Navbar() {
  const { user, role, login, logout, isLoggingIn } = useAuth();
  const { items } = useCart();
  const { wishlist } = useWishlist();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch] = useDebounce(searchQuery, 300);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    async function performSearch() {
      if (debouncedSearch.length < 2) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const q = query(
          collection(db, 'products'),
          limit(5)
        );
        const snapshot = await getDocs(q);
        const allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const filtered = allProducts.filter((p: any) => 
          p.name.toLowerCase().includes(debouncedSearch.toLowerCase())
        );
        setSearchResults(filtered);
        setShowResults(true);
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }
    performSearch();
  }, [debouncedSearch]);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-200">
              <span className="text-white font-bold text-xl">F</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
              FreshBasket
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/products" className="text-slate-600 hover:text-green-600 font-medium transition-colors">Shop</Link>
            <div className="relative group">
              <button className="text-slate-600 hover:text-green-600 font-medium transition-colors">Categories</button>
              <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                {['Vegetables', 'Fruits', 'Combos', 'Exotic'].map(cat => (
                  <Link key={cat} to={`/products?category=${cat}`} className="block px-4 py-2 text-slate-600 hover:bg-green-50 hover:text-green-700 first:rounded-t-xl last:rounded-b-xl">
                    {cat}
                  </Link>
                ))}
              </div>
            </div>
            <Link to="/offers" className="text-slate-600 hover:text-green-600 font-medium transition-colors">Offers</Link>
            <Link to="/about" className="text-slate-600 hover:text-green-600 font-medium transition-colors">About</Link>
            <Link to="/contact" className="text-slate-600 hover:text-green-600 font-medium transition-colors">Contact</Link>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div ref={searchRef} className="relative hidden sm:block">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
                    setShowResults(false);
                  }
                }}
                className="flex items-center bg-slate-100 rounded-full px-4 py-1.5 border border-slate-200 focus-within:ring-2 focus-within:ring-green-500 transition-all"
              >
                <Search className="w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
                  placeholder="Search fresh items..." 
                  className="bg-transparent border-none focus:ring-0 text-sm ml-2 w-48"
                />
                {isSearching && <Loader2 className="w-3 h-3 text-green-600 animate-spin ml-2" />}
              </form>

              {/* Search Results Dropdown */}
              <AnimatePresence>
                {showResults && searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl overflow-hidden z-50"
                  >
                    <div className="p-2">
                      {searchResults.map(p => (
                        <button
                          key={p.id}
                          onClick={() => {
                            navigate(`/products?id=${p.id}`);
                            setShowResults(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition-all text-left"
                        >
                          <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div>
                            <p className="text-sm font-bold text-slate-900">{p.name}</p>
                            <p className="text-xs text-green-600 font-bold">{formatCurrency(p.discountPrice || p.price)}</p>
                          </div>
                        </button>
                      ))}
                      <Link 
                        to={`/products?search=${encodeURIComponent(searchQuery)}`}
                        onClick={() => setShowResults(false)}
                        className="block w-full text-center py-2 text-xs font-bold text-slate-400 hover:text-green-600 transition-all border-t border-slate-50 mt-2"
                      >
                        View all results
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/wishlist" className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <Heart className="w-6 h-6" />
              {wishlist.length > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-orange-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 p-1 pl-3 bg-slate-100 rounded-full border border-slate-200 hover:bg-slate-200 transition-colors">
                  <span className="text-sm font-medium text-slate-700 hidden sm:block">{user.displayName?.split(' ')[0]}</span>
                  <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border border-white" />
                </button>
                <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <Link to="/account" className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-green-50 hover:text-green-700 rounded-t-xl">
                    <User className="w-4 h-4" /> Profile
                  </Link>
                  {role === 'admin' && (
                    <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:bg-green-50 hover:text-green-700">
                      <LayoutDashboard className="w-4 h-4" /> Admin Panel
                    </Link>
                  )}
                  <button onClick={logout} className="flex items-center gap-2 w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-b-xl">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link 
                to="/login"
                className="bg-green-600 text-white px-4 py-2 sm:px-6 rounded-xl sm:rounded-full font-bold text-sm sm:text-base hover:bg-green-700 transition-all shadow-lg shadow-green-200 flex items-center gap-2"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>

    </nav>
  );
}

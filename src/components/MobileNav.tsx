import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Heart, ShoppingCart, User, Ticket, MessageSquare, LayoutGrid } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function MobileNav() {
  const location = useLocation();
  const { items } = useCart();
  const { wishlist } = useWishlist();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: LayoutGrid, label: 'Shop', path: '/products' },
    { icon: Ticket, label: 'Offers', path: '/offers' },
    { icon: Heart, label: 'Wishlist', path: '/wishlist', count: wishlist.length },
    { icon: User, label: 'Account', path: '/account' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-slate-100 px-4 py-3 z-50 shadow-[0_-8px_30px_rgba(0,0,0,0.05)] rounded-t-[2.5rem]">
      <div className="flex justify-around items-end max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className="relative flex flex-col items-center gap-1 group min-w-[64px]"
            >
              {isActive && (
                <motion.div 
                  layoutId="mobile-nav-indicator"
                  className="absolute -top-3 w-12 h-1 bg-green-600 rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              
              <div className={cn(
                "relative p-2 rounded-2xl transition-all duration-300",
                isActive ? "text-green-600 scale-110" : "text-slate-400 group-active:scale-90"
              )}>
                <item.icon className={cn("w-6 h-6", isActive ? "fill-green-50" : "")} />
                {item.count !== undefined && item.count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                    {item.count}
                  </span>
                )}
              </div>
              
              <span className={cn(
                "text-[10px] font-bold uppercase tracking-[0.1em] transition-all duration-300",
                isActive ? "text-green-600 opacity-100 translate-y-0" : "text-slate-400 opacity-60"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

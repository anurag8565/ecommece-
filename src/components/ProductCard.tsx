import { Star, Plus, Minus, ShoppingCart, Share2, ArrowRight, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ShareModal from './ShareModal';
import { toast } from 'sonner';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    discountPrice?: number;
    unit: string;
    images: string[];
    rating: number;
    reviewsCount: number;
    category: string;
  };
  onClick?: () => void;
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const { items, addToCart, updateQuantity } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const navigate = useNavigate();
  
  const cartItem = items.find(i => i.id === product.id);
  const quantity = cartItem?.quantity || 0;
  const inWishlist = isInWishlist(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
    if (!inWishlist) {
      toast.success(`${product.name} added to wishlist`);
    } else {
      toast.info(`${product.name} removed from wishlist`);
    }
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantity > 0) {
      navigate('/cart');
    } else {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.discountPrice || product.price,
        quantity: 1,
        image: product.images[0],
        unit: product.unit
      });
      toast.success(`${product.name} added to cart`);
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const productUrl = `${window.location.origin}/products?id=${product.id}`;

  return (
    <>
      <ShareModal 
        isOpen={isShareOpen} 
        onClose={() => setIsShareOpen(false)} 
        productName={product.name}
        productUrl={productUrl}
      />
      <motion.div 
        whileHover={{ y: -10, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className="bg-white rounded-[2rem] border border-slate-100 p-5 shadow-sm hover:shadow-2xl transition-all group cursor-pointer relative"
      >
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 mb-5">
          <motion.img 
            whileHover={{ scale: 1.15 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            src={product.images[0]} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
          
          <div className="absolute top-3 right-3 flex flex-col gap-2 translate-x-12 group-hover:translate-x-0 transition-transform duration-500 ease-[0.16, 1, 0.3, 1]">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleShare}
              className="p-2.5 bg-white/90 backdrop-blur-md rounded-xl shadow-lg text-slate-600 hover:text-green-600 transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleWishlist}
              className={cn(
                "p-2.5 bg-white/90 backdrop-blur-md rounded-xl shadow-lg transition-colors",
                inWishlist ? "text-red-500" : "text-slate-600 hover:text-red-500"
              )}
            >
              <Heart className={cn("w-4 h-4", inWishlist && "fill-current")} />
            </motion.button>
          </div>
          {product.discountPrice && (
            <div className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
              {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-green-600 uppercase tracking-wider bg-green-50 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-bold text-slate-600">{product.rating}</span>
            </div>
          </div>

          <h3 className="font-bold text-slate-900 line-clamp-1">{product.name}</h3>
          <p className="text-xs text-slate-400 font-medium">1 {product.unit}</p>

          <div className="flex items-center justify-between pt-2">
            <div className="flex flex-col">
              {product.discountPrice ? (
                <>
                  <span className="text-lg font-bold text-slate-900">{formatCurrency(product.discountPrice)}</span>
                  <span className="text-xs text-slate-400 line-through">{formatCurrency(product.price)}</span>
                </>
              ) : (
                <span className="text-lg font-bold text-slate-900">{formatCurrency(product.price)}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <AnimatePresence mode="wait">
                {quantity > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center bg-slate-100 rounded-xl p-1 gap-2"
                  >
                    <button 
                      onClick={(e) => { e.stopPropagation(); updateQuantity(product.id, quantity - 1); }}
                      className="w-7 h-7 flex items-center justify-center bg-white text-slate-900 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all shadow-sm"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-slate-900 font-bold text-sm min-w-[1.2rem] text-center">{quantity}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); updateQuantity(product.id, quantity + 1); }}
                      className="w-7 h-7 flex items-center justify-center bg-white text-slate-900 hover:bg-green-50 hover:text-green-600 rounded-lg transition-all shadow-sm"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button 
                key={quantity > 0 ? 'in-cart' : 'add'}
                initial={false}
                animate={quantity === 1 ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : { scale: 1 }}
                onClick={handleButtonClick}
                className={cn(
                  "p-3 rounded-xl transition-all shadow-lg flex items-center justify-center",
                  quantity > 0 
                    ? "bg-green-600 text-white shadow-green-100" 
                    : "bg-slate-900 text-white shadow-slate-200 hover:bg-green-600"
                )}
              >
                {quantity > 0 ? <ArrowRight className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, query, where, documentId } from 'firebase/firestore';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';
import { Loader2, Heart, ShoppingBag, ShoppingCart, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export default function Wishlist() {
  const { wishlist } = useWishlist();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const addAllToCart = () => {
    products.forEach(product => {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.discountPrice || product.price,
        quantity: 1,
        image: product.images[0],
        unit: product.unit
      });
    });
    toast.success(`Added ${products.length} items to cart!`);
  };

  useEffect(() => {
    async function fetchWishlistProducts() {
      if (wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      const productsPath = 'products';
      try {
        // Firestore 'in' query supports up to 10 IDs, but for simplicity we'll fetch all if small or chunk it
        // For this app, we'll assume wishlist is reasonable size or fetch all and filter
        const snapshot = await getDocs(collection(db, productsPath))
          .catch(err => handleFirestoreError(err, OperationType.LIST, productsPath));
        
        if (snapshot) {
          const allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setProducts(allProducts.filter(p => wishlist.includes(p.id)));
        }
      } catch (error) {
        console.error("Error fetching wishlist products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchWishlistProducts();
  }, [wishlist]);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <ProductDetail 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onProductChange={setSelectedProduct}
      />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-red-100 rounded-[2rem] flex items-center justify-center text-red-600">
            <Heart className="w-8 h-8 fill-current" />
          </div>
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900">My Wishlist</h1>
            <p className="text-slate-500">{products.length} items saved for later</p>
          </div>
        </div>
        {products.length > 0 && (
          <button 
            onClick={addAllToCart}
            className="flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-600 transition-all shadow-xl shadow-slate-200 group"
          >
            <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Add All to Cart
          </button>
        )}
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <ProductCard 
                product={product} 
                onClick={() => setSelectedProduct(product)}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-[4rem] border border-slate-100 shadow-sm">
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-12 h-12 text-slate-200" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Your wishlist is empty</h2>
          <p className="text-slate-500 mb-8 max-w-xs mx-auto">
            Save items you like to your wishlist and they will appear here.
          </p>
          <Link 
            to="/products"
            className="inline-flex items-center gap-2 bg-green-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-green-700 transition-all shadow-xl shadow-green-100"
          >
            <ShoppingBag className="w-5 h-5" />
            Start Shopping
          </Link>
        </div>
      )}
    </div>
  );
}

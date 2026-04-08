import { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';
import { Loader2, Ticket, Sparkles, ArrowRight, Copy, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

export default function Offers() {
  const [offers, setOffers] = useState<any[]>([]);
  const [discountedProducts, setDiscountedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    toast.success('Coupon code copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    async function fetchData() {
      const offersPath = 'offers';
      const productsPath = 'products';
      try {
        const offerSnap = await getDocs(query(collection(db, offersPath), where('isActive', '==', true)))
          .catch(err => handleFirestoreError(err, OperationType.LIST, offersPath));
        const productSnap = await getDocs(collection(db, productsPath))
          .catch(err => handleFirestoreError(err, OperationType.LIST, productsPath));

        if (offerSnap) setOffers(offerSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        if (productSnap) {
          const allProducts = productSnap.docs.map(d => ({ id: d.id, ...d.data() }));
          setDiscountedProducts(allProducts.filter((p: any) => p.discountPrice && p.discountPrice < p.price));
        }
      } catch (error) {
        console.error("Offers fetch error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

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

      <div className="text-center mb-16">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-700 font-bold mb-6"
        >
          <Sparkles className="w-5 h-5" />
          <span>Exclusive Savings Just For You</span>
        </motion.div>
        <h1 className="text-5xl font-extrabold text-slate-900 mb-4">Best Offers & Deals</h1>
        <p className="text-slate-500 max-w-2xl mx-auto text-lg">
          Save big on your daily essentials. From farm-fresh veggies to seasonal fruits, 
          grab the best deals before they're gone!
        </p>
      </div>

      {/* Promotional Banners */}
      {offers.length > 0 && (
        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {offers.map((offer, idx) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative group h-64 rounded-[3rem] overflow-hidden shadow-xl"
            >
              <img src={offer.image} alt={offer.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-center p-10">
                {offer.discountTag && (
                  <span className="inline-block bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold mb-4 w-fit">
                    {offer.discountTag}
                  </span>
                )}
                <h3 className="text-3xl font-bold text-white mb-2">{offer.title}</h3>
                <p className="text-slate-200 mb-6 max-w-xs">{offer.description}</p>
                <Link 
                  to={offer.link ? `/products?category=${offer.link}` : '/products'}
                  className="bg-white text-slate-900 px-6 py-3 rounded-2xl font-bold text-sm w-fit flex items-center gap-2 hover:bg-green-500 hover:text-white transition-all"
                >
                  Shop Now <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Discounted Products */}
      <section>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
              <Ticket className="w-6 h-6" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Flash Sale Items</h2>
          </div>
        </div>

        {discountedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {discountedProducts.map((product, idx) => (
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
          <div className="text-center py-20 bg-slate-50 rounded-[3rem] border border-dashed border-slate-200">
            <p className="text-slate-500 font-medium">No active product deals at the moment. Check back soon!</p>
          </div>
        )}
      </section>

      {/* Promo Code Section */}
      <div className="mt-24 bg-slate-900 rounded-[4rem] p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white mb-4">First Order Discount</h2>
          <div className="flex flex-col items-center gap-6 mb-8">
            <p className="text-slate-400">Use this code for 20% off your first order!</p>
            <div className="flex items-center gap-3 p-2 bg-white/5 rounded-2xl border border-white/10">
              <span className="text-green-400 font-mono font-bold text-2xl px-4 py-2">FRESH20</span>
              <button 
                onClick={() => copyCode('FRESH20')}
                className="p-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all flex items-center gap-2"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
            </div>
          </div>
          <Link 
            to="/products"
            className="inline-flex items-center gap-2 bg-white text-slate-900 px-10 py-4 rounded-2xl font-bold text-lg hover:bg-green-500 hover:text-white transition-all shadow-xl"
          >
            Start Shopping Now
          </Link>
        </div>
      </div>
    </div>
  );
}

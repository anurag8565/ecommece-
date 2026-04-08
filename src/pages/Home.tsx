import { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';
import { CATEGORIES, SAMPLE_PRODUCTS } from '../constants';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Sparkles, Timer, Zap, Loader2, Leaf, ShieldCheck, Star, ShoppingBag, TrendingUp, LayoutGrid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  useEffect(() => {
    async function fetchData() {
      const productsPath = 'products';
      const offersPath = 'offers';
      try {
        const productSnap = await getDocs(collection(db, productsPath)).catch(err => handleFirestoreError(err, OperationType.LIST, productsPath));
        const offerSnap = await getDocs(query(collection(db, offersPath), where('isActive', '==', true))).catch(err => handleFirestoreError(err, OperationType.LIST, offersPath));
        
        if (productSnap && !productSnap.empty) {
          setProducts(productSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } else {
          setProducts(SAMPLE_PRODUCTS);
        }

        if (offerSnap) {
          setOffers(offerSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setProducts(SAMPLE_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Loader2 className="w-12 h-12 text-green-600" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <ProductDetail 
        product={selectedProduct} 
        isOpen={!!selectedProduct} 
        onClose={() => setSelectedProduct(null)} 
        onProductChange={setSelectedProduct}
      />
      
      <Hero />

      {/* Stats Section - Classy Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            { icon: Leaf, label: "Organic Produce", value: "100%", color: "green" },
            { icon: Timer, label: "Average Delivery", value: "45m", color: "orange" },
            { icon: ShieldCheck, label: "Happy Customers", value: "50k+", color: "blue" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              variants={{
                hidden: { opacity: 0, y: 30 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
              }}
              className={`bg-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 flex items-center gap-6 group hover:border-${stat.color}-500 transition-all duration-500`}
            >
              <div className={`w-16 h-16 bg-${stat.color}-50 rounded-2xl flex items-center justify-center text-${stat.color}-600 group-hover:bg-${stat.color}-600 group-hover:text-white transition-all duration-500`}>
                <stat.icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Categories Section - Stunning Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
          <div className="max-w-xl">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-2 text-green-600 font-black uppercase tracking-[0.3em] text-xs mb-4"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Our Collections</span>
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-6xl font-black text-slate-900 leading-[0.9] tracking-tighter uppercase"
            >
              Shop by <br />
              <span className="text-green-600">Category</span>
            </motion.h2>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Link to="/products" className="group flex items-center gap-4 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-green-600 transition-all">
              View All Collection
              <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </Link>
          </motion.div>
        </div>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          {CATEGORIES.map((cat, idx) => (
            <Link
              key={cat.id}
              to={`/products?category=${cat.name}`}
              className={idx === 0 || idx === 3 ? "md:col-span-2" : ""}
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 30, scale: 0.95 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
                whileHover={{ y: -10 }}
                className="relative h-80 rounded-[2.5rem] overflow-hidden group cursor-pointer"
              >
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent flex flex-col justify-end p-10">
                  <h3 className="text-white font-black text-3xl uppercase tracking-tighter mb-2">{cat.name}</h3>
                  <div className="flex items-center gap-2 text-white/70 font-bold uppercase tracking-widest text-xs group-hover:text-green-400 transition-colors">
                    Explore Now <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </motion.div>
      </section>

      {/* Flash Deals - High Energy Section */}
      <section className="bg-slate-900 py-32 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-20 opacity-5">
          <Zap className="w-96 h-96 text-green-500" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between mb-20 gap-10">
            <div className="text-center md:text-left">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-black uppercase tracking-[0.2em] mb-8"
              >
                <Timer className="w-5 h-5 animate-pulse" />
                <span>Limited Time Offers</span>
              </motion.div>
              <h2 className="text-6xl md:text-8xl font-black text-white leading-[0.85] tracking-tighter uppercase">
                Flash <br />
                <span className="text-green-500">Deals</span>
              </h2>
            </div>
            <Link to="/products" className="bg-white text-slate-900 px-12 py-6 rounded-2xl font-black uppercase tracking-widest text-lg hover:bg-green-500 hover:text-white transition-all shadow-2xl shadow-white/5">
              Grab Deals Now
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.slice(0, 4).map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <ProductCard 
                  product={product} 
                  onClick={() => setSelectedProduct(product)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers - Elegant Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 text-green-600 font-black uppercase tracking-[0.3em] text-xs mb-6"
          >
            <Star className="w-4 h-4 fill-green-600" />
            <span>Top Rated</span>
          </motion.div>
          <h2 className="text-5xl md:text-7xl font-black text-slate-900 leading-[0.9] tracking-tighter uppercase mb-6">
            Our Best <br />
            <span className="text-green-600">Sellers</span>
          </h2>
          <p className="text-slate-500 font-medium text-lg">Hand-picked favorites from our community of fresh food lovers.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.filter(p => p.isBestSeller).slice(0, 8).map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
            >
              <ProductCard 
                product={product} 
                onClick={() => setSelectedProduct(product)}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* New Arrivals - Modern Grid */}
      <section className="bg-slate-50 py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-16">
            <div>
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 text-orange-600 font-black uppercase tracking-[0.3em] text-xs mb-4"
              >
                <Sparkles className="w-4 h-4" />
                <span>Just In</span>
              </motion.div>
              <h2 className="text-5xl md:text-6xl font-black text-slate-900 leading-[0.9] tracking-tighter uppercase">
                New <br />
                <span className="text-orange-500">Arrivals</span>
              </h2>
            </div>
            <Link to="/products" className="hidden md:flex items-center gap-3 text-slate-900 font-black uppercase tracking-widest text-sm hover:text-orange-500 transition-colors">
              Explore New <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.slice().reverse().slice(0, 4).map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <ProductCard 
                  product={product} 
                  onClick={() => setSelectedProduct(product)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us - Luxury Bento Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="md:col-span-8 bg-slate-900 rounded-[3rem] p-16 text-white relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <ShoppingBag className="w-64 h-64" />
            </div>
            <div className="relative z-10 max-w-md">
              <h3 className="text-5xl font-black uppercase tracking-tighter leading-[0.9] mb-8">
                The Fresh <br />
                <span className="text-green-500">Standard</span>
              </h3>
              <p className="text-slate-400 text-lg mb-10">We don't just deliver food; we deliver a promise of quality, sustainability, and health directly to your doorstep.</p>
              <Link to="/about" className="inline-flex items-center gap-3 text-white font-black uppercase tracking-widest text-sm hover:text-green-500 transition-colors">
                Learn Our Story <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            className="md:col-span-4 bg-green-600 rounded-[3rem] p-12 text-white flex flex-col justify-between group"
          >
            <TrendingUp className="w-16 h-16 mb-8 group-hover:rotate-12 transition-transform" />
            <div>
              <h4 className="text-3xl font-black uppercase tracking-tighter mb-4">Fastest <br /> Delivery</h4>
              <p className="text-green-100 font-medium">Hyperlocal network ensuring 45-min delivery across the city.</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="md:col-span-4 bg-orange-500 rounded-[3rem] p-12 text-white flex flex-col justify-between group"
          >
            <ShieldCheck className="w-16 h-16 mb-8 group-hover:scale-110 transition-transform" />
            <div>
              <h4 className="text-3xl font-black uppercase tracking-tighter mb-4">Quality <br /> First</h4>
              <p className="text-orange-100 font-medium">Strict quality checks at every step of the journey.</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="md:col-span-8 bg-slate-100 rounded-[3rem] p-16 flex items-center justify-between group"
          >
            <div className="max-w-sm">
              <h4 className="text-4xl font-black text-slate-900 uppercase tracking-tighter mb-4">Join the <br /> <span className="text-green-600">Community</span></h4>
              <p className="text-slate-500 font-medium mb-8">Over 50,000 families trust us for their daily fresh needs.</p>
              <Link to="/login" className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-600 transition-all">
                Get Started
              </Link>
            </div>
            <div className="hidden lg:block">
              <div className="flex -space-x-4">
                {[1,2,3,4].map(i => (
                  <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} alt="" className="w-16 h-16 rounded-full border-4 border-white" />
                ))}
                <div className="w-16 h-16 rounded-full bg-green-600 border-4 border-white flex items-center justify-center text-white font-black text-xs">
                  +50k
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

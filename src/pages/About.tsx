import { motion } from 'motion/react';
import { Leaf, Truck, ShieldCheck, Users, Heart, Sparkles, ArrowRight, Play, Star, Quote, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="pb-20 overflow-hidden">
      {/* Hero Section - Recipe 2: Editorial */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden">
        <motion.div 
          initial={{ scale: 1.2, filter: 'blur(10px)' }}
          animate={{ scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 z-0"
        >
          <img 
            src="https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&q=80&w=1920" 
            alt="Farm Landscape" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 via-slate-900/40 to-white" />
        </motion.div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white border border-white/20 backdrop-blur-md mb-8"
          >
            <Sparkles className="w-4 h-4 text-green-400" />
            <span className="text-xs font-black tracking-[0.2em] uppercase">The FreshBasket Philosophy</span>
          </motion.div>
          
          <div className="overflow-hidden mb-4">
            <motion.h1 
              initial={{ y: "100%", rotate: 5 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
              className="text-[12vw] md:text-[8vw] font-black text-white leading-[0.85] tracking-tighter uppercase"
            >
              Pure
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-4">
            <motion.h1 
              initial={{ y: "100%", rotate: -5 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              className="text-[12vw] md:text-[8vw] font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 leading-[0.85] tracking-tighter uppercase"
            >
              Nature
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-8">
            <motion.h1 
              initial={{ y: "100%", rotate: 5 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
              className="text-[12vw] md:text-[8vw] font-black text-white leading-[0.85] tracking-tighter uppercase"
            >
              Delivered
            </motion.h1>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col md:flex-row items-center justify-center gap-8 mt-12"
          >
            <p className="text-lg text-slate-200 max-w-md text-center md:text-left font-medium leading-relaxed">
              We're rewriting the rules of grocery. No middlemen. No cold storage. Just honest, farm-fresh produce at your door.
            </p>
            <div className="h-px w-12 bg-white/30 hidden md:block" />
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <img 
                    key={i}
                    src={`https://i.pravatar.cc/100?img=${i + 10}`} 
                    className="w-12 h-12 rounded-full border-2 border-white object-cover"
                    alt="User"
                  />
                ))}
              </div>
              <div className="text-left">
                <p className="text-white font-bold text-sm">50k+ Members</p>
                <div className="flex text-orange-400">
                  {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-3 h-3 fill-current" />)}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Floating Scroll Indicator */}
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/50"
        >
          <span className="text-[10px] uppercase tracking-widest font-bold">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/50 to-transparent" />
        </motion.div>
      </section>

      {/* Stats Section - Recipe 1: Technical Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
          className="grid grid-cols-2 md:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-[3rem] overflow-hidden shadow-2xl"
        >
          {[
            { label: "Farmers Partnered", value: "850+", sub: "Direct sourcing" },
            { label: "Fresh Deliveries", value: "1.2M", sub: "Last 12 months" },
            { label: "Organic Items", value: "100%", sub: "Certified produce" },
            { label: "Delivery Time", value: "45m", sub: "Average speed" }
          ].map((stat, i) => (
            <motion.div 
              key={i} 
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 }
              }}
              className="bg-white p-10 text-center group hover:bg-green-600 transition-all duration-500"
            >
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 group-hover:text-green-100">{stat.label}</p>
              <p className="text-5xl font-black text-slate-900 mb-2 group-hover:text-white transition-colors">{stat.value}</p>
              <p className="text-sm text-slate-500 group-hover:text-green-200">{stat.sub}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* The Bento Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <motion.h2 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-6xl font-black text-slate-900 leading-[0.9] mb-6 uppercase tracking-tighter"
            >
              The <span className="text-green-600">Fresh</span> <br /> Standard
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-slate-500 font-medium"
            >
              How we maintain the highest quality in the industry.
            </motion.p>
          </div>
          <Link to="/products" className="group flex items-center gap-4 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-green-600 transition-all shadow-xl">
            Explore Products <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.15
              }
            }
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-6 h-auto md:h-[800px]"
        >
          {/* Bento Item 1 */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, scale: 0.95, y: 20 },
              visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
            }}
            whileHover={{ y: -10 }}
            className="md:col-span-8 bg-slate-900 rounded-[3rem] p-12 relative overflow-hidden group"
          >
            <div className="absolute inset-0 opacity-40 group-hover:scale-110 transition-transform duration-1000">
              <img src="https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?auto=format&fit=crop&q=80&w=1200" alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="relative z-10 h-full flex flex-col justify-end">
              <div className="w-16 h-16 bg-green-500 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-green-500/20">
                <Leaf className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-4xl font-black text-white mb-4 uppercase tracking-tighter">Farm to Table in Hours</h3>
              <p className="text-slate-300 text-lg max-w-md font-medium">Our supply chain is built for speed. What's harvested at dawn is in your kitchen by lunch.</p>
            </div>
          </motion.div>

          {/* Bento Item 2 */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, scale: 0.95, y: 20 },
              visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
            }}
            whileHover={{ y: -10 }}
            className="md:col-span-4 bg-green-100 rounded-[3rem] p-10 flex flex-col justify-between"
          >
            <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-600/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Zero Pesticides</h3>
              <p className="text-slate-600 font-medium">Every single item is lab-tested for chemical residues. If it's not pure, it's not FreshBasket.</p>
            </div>
            <div className="pt-8 border-t border-green-200 mt-8">
              <div className="flex items-center gap-2 text-green-700 font-black uppercase tracking-widest text-[10px]">
                <CheckCircle2 className="w-4 h-4" />
                <span>ISO 9001 Certified</span>
              </div>
            </div>
          </motion.div>

          {/* Bento Item 3 */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, scale: 0.95, y: 20 },
              visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
            }}
            whileHover={{ y: -10 }}
            className="md:col-span-4 bg-slate-100 rounded-[3rem] p-10 relative overflow-hidden"
          >
            <div className="relative z-10">
              <h3 className="text-2xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Hyperlocal Network</h3>
              <p className="text-slate-600 font-medium">120+ dark stores across the city ensure we're always within 5km of you.</p>
            </div>
            <div className="mt-12 flex justify-center">
              <Truck className="w-32 h-32 text-slate-200" />
            </div>
          </motion.div>

          {/* Bento Item 4 */}
          <motion.div 
            variants={{
              hidden: { opacity: 0, scale: 0.95, y: 20 },
              visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
            }}
            whileHover={{ y: -10 }}
            className="md:col-span-8 bg-orange-500 rounded-[3rem] p-12 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-12 opacity-20">
              <Sparkles className="w-64 h-64 text-white" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-12 h-full">
              <div className="flex-grow">
                <h3 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter">Supporting Local Heroes</h3>
                <p className="text-orange-50 text-lg font-medium">We return 85% of every rupee spent directly to the farmers, cutting out middlemen entirely.</p>
                <button className="mt-8 bg-white text-orange-600 px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-orange-50 transition-all shadow-xl">
                  Meet Our Farmers
                </button>
              </div>
              <div className="w-48 h-48 rounded-full border-8 border-white/20 overflow-hidden shrink-0 shadow-2xl">
                <img src="https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&q=80&w=400" alt="Farmer" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Testimonial Section - Recipe 12: Luxury */}
      <section className="bg-slate-900 py-32 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-10 pointer-events-none">
          <div className="grid grid-cols-6 h-full border-x border-white/10">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="border-r border-white/10" />)}
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 relative z-10 text-center">
          <Quote className="w-16 h-16 text-green-500 mx-auto mb-12 opacity-50" />
          <h2 className="text-3xl md:text-5xl font-light italic text-white leading-tight mb-12 serif">
            "FreshBasket hasn't just changed how I shop; it's changed how my family eats. The quality is consistently better than anything I've found in high-end supermarkets."
          </h2>
          <div className="flex flex-col items-center">
            <img 
              src="https://i.pravatar.cc/150?u=sarah" 
              className="w-20 h-20 rounded-full border-4 border-green-500/20 mb-4 object-cover"
              alt="Sarah"
            />
            <p className="text-white font-bold text-xl">Sarah Jenkins</p>
            <p className="text-green-500 font-medium uppercase tracking-widest text-xs mt-1">Nutritionist & Food Blogger</p>
          </div>
        </div>
      </section>

      {/* Team/Farmers Spotlight - Recipe 12: Oval Masks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Our Community</h2>
          <p className="text-slate-500 text-lg">The hands that grow your food.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-16">
          {[
            { name: "Ramesh Kumar", role: "Organic Farmer", img: "https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&q=80&w=600" },
            { name: "Anita Devi", role: "Fruit Specialist", img: "https://images.unsplash.com/photo-1590684153454-0f8396b8ac02?auto=format&fit=crop&q=80&w=600" },
            { name: "Vikram Singh", role: "Logistics Head", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600" }
          ].map((person, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="text-center group"
            >
              <div className="relative mb-8 mx-auto w-64 h-80 rounded-[100px] overflow-hidden border-8 border-slate-50 group-hover:border-green-100 transition-all duration-500">
                <img src={person.img} alt={person.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-1">{person.name}</h3>
              <p className="text-green-600 font-bold text-sm uppercase tracking-widest">{person.role}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-green-600 rounded-[4rem] p-12 md:p-24 text-center relative overflow-hidden shadow-2xl shadow-green-200">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="grid grid-cols-12 h-full border-x border-white/20">
              {[...Array(11)].map((_, i) => <div key={i} className="border-r border-white/20" />)}
            </div>
          </div>
          
          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8 uppercase tracking-tighter">Join the <br /> Fresh Revolution</h2>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link to="/products" className="bg-white text-green-600 px-12 py-5 rounded-2xl font-black text-xl hover:bg-slate-900 hover:text-white transition-all shadow-2xl">
                Shop Now
              </Link>
              <Link to="/contact" className="bg-green-700 text-white border border-green-500 px-12 py-5 rounded-2xl font-black text-xl hover:bg-green-800 transition-all">
                Partner with Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';

const BANNERS = [
  {
    id: 1,
    title: "Pure Nature",
    subtitle: "Delivered to your doorstep",
    description: "Experience the taste of nature with our hand-picked organic vegetables and fruits. Hyperlocal delivery within 45 minutes.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1920",
    color: "from-green-600 to-emerald-600",
    accent: "bg-green-500/20 text-green-400",
    tag: "100% Organic"
  },
  {
    id: 2,
    title: "Seasonal Harvest",
    subtitle: "Direct from local farms",
    description: "Support local farmers and get the freshest seasonal produce. No middlemen, no cold storage, just honest food.",
    image: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&q=80&w=1920",
    color: "from-orange-600 to-amber-600",
    accent: "bg-orange-500/20 text-orange-400",
    tag: "Farm Direct"
  },
  {
    id: 3,
    title: "Exotic Treats",
    subtitle: "Taste the world's best",
    description: "From dragon fruit to Hass avocados, explore our premium range of exotic fruits sourced from the finest orchards.",
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&q=80&w=1920",
    color: "from-purple-600 to-indigo-600",
    accent: "bg-purple-500/20 text-purple-400",
    tag: "Premium Range"
  }
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  // Mouse Parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });
  const moveX = useTransform(springX, [-500, 500], [-20, 20]);
  const moveY = useTransform(springY, [-500, 500], [-20, 20]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    mouseX.set(clientX - innerWidth / 2);
    mouseY.set(clientY - innerHeight / 2);
  };

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % BANNERS.length);
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(next, 8000);
    return () => clearInterval(timer);
  }, [next]);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 1.1
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.9
    })
  };

  return (
    <section 
      onMouseMove={handleMouseMove}
      className="relative h-[85vh] md:h-[90vh] overflow-hidden bg-slate-900"
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={current}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.5 },
            scale: { duration: 0.8 }
          }}
          className="absolute inset-0"
        >
          <motion.div 
            style={{ x: moveX, y: moveY }}
            className="absolute inset-0 z-0"
          >
            <img 
              src={BANNERS[current].image} 
              alt={BANNERS[current].title}
              className="w-full h-full object-cover scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/40 to-transparent" />
          </motion.div>

          <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${BANNERS[current].accent} border border-white/10 backdrop-blur-md mb-8`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-black tracking-[0.2em] uppercase">{BANNERS[current].tag}</span>
              </motion.div>

              <div className="overflow-hidden mb-6">
                <motion.h1
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
                  className="text-6xl md:text-8xl font-black text-white leading-[0.85] tracking-tighter uppercase"
                >
                  {BANNERS[current].title}
                </motion.h1>
              </div>

              <div className="overflow-hidden mb-8">
                <motion.h1
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
                  className={`text-6xl md:text-8xl font-black leading-[0.85] tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r ${BANNERS[current].color}`}
                >
                  {BANNERS[current].subtitle}
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="text-lg md:text-xl text-slate-300 mb-12 max-w-lg leading-relaxed"
              >
                {BANNERS[current].description}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="flex flex-wrap gap-6"
              >
                <Link 
                  to="/products"
                  className={`bg-gradient-to-r ${BANNERS[current].color} text-white px-10 py-5 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-2xl flex items-center gap-3 group`}
                >
                  Shop Now
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </Link>
                <Link 
                  to="/offers"
                  className="bg-white/10 text-white border border-white/20 backdrop-blur-md px-10 py-5 rounded-2xl font-black text-xl hover:bg-white/20 transition-all"
                >
                  View Offers
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      <div className="absolute bottom-12 right-12 z-20 flex items-center gap-4">
        <motion.button 
          whileHover={{ 
            scale: 1.1,
            backgroundColor: "rgba(255, 255, 255, 0.2)"
          }}
          whileTap={{ scale: 0.9 }}
          onClick={prev}
          className="w-16 h-16 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all group shadow-2xl"
        >
          <ChevronLeft className="w-8 h-8 group-hover:-translate-x-1 transition-transform" />
        </motion.button>
        <motion.button 
          whileHover={{ 
            scale: 1.1,
            backgroundColor: "rgba(255, 255, 255, 0.2)"
          }}
          whileTap={{ scale: 0.9 }}
          onClick={next}
          className="w-16 h-16 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white transition-all group shadow-2xl"
        >
          <ChevronRight className="w-8 h-8 group-hover:translate-x-1 transition-transform" />
        </motion.button>
      </div>

      {/* Progress Indicators */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 flex gap-4">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setDirection(i > current ? 1 : -1);
              setCurrent(i);
            }}
            className="relative h-1.5 rounded-full bg-white/20 overflow-hidden transition-all duration-500 w-12"
          >
            {current === i && (
              <motion.div 
                layoutId="progress"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 8, ease: "linear" }}
                className={`absolute inset-0 bg-gradient-to-r ${BANNERS[i].color}`}
              />
            )}
          </button>
        ))}
      </div>

      {/* Floating Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            y: [0, -30, 0], 
            x: [0, 20, 0],
            rotate: [0, 10, 0] 
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-[15%] w-64 h-64 bg-green-500/10 rounded-full blur-[100px]"
        />
        <motion.div 
          animate={{ 
            y: [0, 30, 0], 
            x: [0, -20, 0],
            rotate: [0, -10, 0] 
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-40 left-[10%] w-80 h-80 bg-orange-500/10 rounded-full blur-[120px]"
        />
      </div>
    </section>
  );
}

import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, Loader2, CheckCircle2, ArrowRight, Instagram, Twitter, Facebook, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Recipe 11: Split Layout */}
      <div className="flex flex-col lg:flex-row min-h-screen">
        
        {/* Left Side: Info & Branding */}
        <div className="lg:w-5/12 bg-slate-900 p-12 md:p-24 flex flex-col justify-between relative overflow-hidden">
          {/* Background Accents */}
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute top-0 right-0 w-96 h-96 bg-green-500 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.1, 0.15, 0.1]
            }}
            transition={{ duration: 10, repeat: Infinity, delay: 1 }}
            className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500 rounded-full -translate-x-1/2 translate-y-1/2 blur-3xl" 
          />
          
          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white border border-white/20 backdrop-blur-md mb-12"
            >
              <Sparkles className="w-4 h-4 text-green-400" />
              <span className="text-xs font-black tracking-[0.2em] uppercase">Connect with us</span>
            </motion.div>

            <div className="space-y-2 mb-8">
              {['Let\'s', 'Talk', 'Fresh.'].map((text, i) => (
                <div key={i} className="overflow-hidden">
                  <motion.h1 
                    initial={{ y: "100%", rotate: 10 }}
                    whileInView={{ y: 0, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 + (i * 0.1) }}
                    className={cn(
                      "text-6xl md:text-7xl font-black leading-[0.85] uppercase tracking-tighter",
                      i === 1 ? "text-green-500" : "text-white"
                    )}
                  >
                    {text}
                  </motion.h1>
                </div>
              ))}
            </div>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl text-slate-400 max-w-sm mb-12 leading-relaxed font-medium"
            >
              Have a question, feedback, or just want to say hello? We're all ears.
            </motion.p>

            <div className="space-y-8">
              {[
                { icon: Phone, label: "Call Us", value: "+91 1800-FRESH-BASKET", color: "text-green-500" },
                { icon: Mail, label: "Email", value: "hello@freshbasket.com", color: "text-blue-400" },
                { icon: MapPin, label: "Visit", value: "Andheri East, Mumbai, 400069", color: "text-orange-400" }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + (i * 0.1) }}
                  className="flex items-start gap-6 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-all">
                    <item.icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{item.label}</p>
                    <p className="text-white font-black text-lg">{item.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-12">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">Follow our journey</p>
            <div className="flex gap-4">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-green-600 hover:border-green-600 transition-all">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:w-7/12 p-12 md:p-24 flex items-center justify-center bg-slate-50">
          <div className="w-full max-w-2xl">
            {isSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="w-32 h-32 bg-green-100 text-green-600 rounded-[3rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-green-100">
                  <CheckCircle2 className="w-16 h-16" />
                </div>
                <h2 className="text-5xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Message Sent!</h2>
                <p className="text-xl text-slate-500 mb-12">We've received your message and will get back to you within 24 hours.</p>
                <button 
                  onClick={() => setIsSuccess(false)}
                  className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-green-600 transition-all shadow-2xl"
                >
                  Send Another
                </button>
              </motion.div>
            ) : (
              <div className="space-y-12">
                <div>
                  <h2 className="text-5xl font-black text-slate-900 mb-4 uppercase tracking-tighter">Send a Message</h2>
                  <p className="text-slate-500 text-lg">Fill out the form below and we'll be in touch.</p>
                </div>

                <motion.form 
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
                  onSubmit={handleSubmit} 
                  className="space-y-8"
                >
                  <div className="grid md:grid-cols-2 gap-8">
                    <motion.div 
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 }
                      }}
                      className="space-y-3"
                    >
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Full Name</label>
                      <input 
                        required
                        type="text" 
                        placeholder="John Doe"
                        className="w-full p-5 bg-white border-2 border-slate-100 rounded-3xl focus:border-green-500 outline-none transition-all text-lg font-medium shadow-sm"
                      />
                    </motion.div>
                    <motion.div 
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: { opacity: 1, y: 0 }
                      }}
                      className="space-y-3"
                    >
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Email Address</label>
                      <input 
                        required
                        type="email" 
                        placeholder="john@example.com"
                        className="w-full p-5 bg-white border-2 border-slate-100 rounded-3xl focus:border-green-500 outline-none transition-all text-lg font-medium shadow-sm"
                      />
                    </motion.div>
                  </div>

                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    className="space-y-3"
                  >
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">How can we help?</label>
                    <div className="relative">
                      <select className="w-full p-5 bg-white border-2 border-slate-100 rounded-3xl focus:border-green-500 outline-none transition-all text-lg font-medium shadow-sm appearance-none cursor-pointer">
                        <option>General Inquiry</option>
                        <option>Order Support</option>
                        <option>Farmer Partnership</option>
                        <option>Business/Bulk Orders</option>
                        <option>Other</option>
                      </select>
                      <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                        <ArrowRight className="w-5 h-5 text-slate-400 rotate-90" />
                      </div>
                    </div>
                  </motion.div>

                  <motion.div 
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    className="space-y-3"
                  >
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Your Message</label>
                    <textarea 
                      required
                      placeholder="Tell us more about your inquiry..."
                      className="w-full p-5 bg-white border-2 border-slate-100 rounded-3xl focus:border-green-500 outline-none transition-all text-lg font-medium shadow-sm h-48 resize-none"
                    />
                  </motion.div>

                  <motion.button 
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    disabled={isSubmitting}
                    className="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-xl hover:bg-green-600 transition-all shadow-2xl shadow-slate-200 flex items-center justify-center gap-4 group"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" /> Sending...
                      </>
                    ) : (
                      <>
                        Send Message <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                      </>
                    )}
                  </motion.button>
                </motion.form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* FAQ Preview - Recipe 1: Technical Grid */}
      <section className="bg-slate-900 py-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <div className="max-w-xl">
              <h2 className="text-5xl md:text-6xl font-black text-white leading-[0.9] mb-6 uppercase tracking-tighter">
                Common <br /> <span className="text-green-500">Questions</span>
              </h2>
              <p className="text-xl text-slate-400">Quick answers to help you get started.</p>
            </div>
            <Link to="/about" className="text-green-500 font-bold flex items-center gap-2 hover:gap-4 transition-all">
              Learn more about us <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-px bg-white/10 border border-white/10 rounded-[3rem] overflow-hidden">
            {[
              { q: "What is the delivery time?", a: "We deliver within 45-60 minutes for hyperlocal orders and same-day for others." },
              { q: "Do you offer organic produce?", a: "Yes, 100% of our vegetables and fruits are sourced from organic certified farms." },
              { q: "How can I track my order?", a: "You can track your order in real-time from the 'My Account' section." },
              { q: "What is your return policy?", a: "We offer no-questions-asked instant returns at the time of delivery." }
            ].map((faq, idx) => (
              <div key={idx} className="p-12 bg-slate-900 hover:bg-slate-800 transition-all group">
                <div className="flex items-start gap-6">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-green-500 group-hover:bg-green-500 group-hover:text-white transition-all shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-4 italic serif">{faq.q}</h4>
                    <p className="text-slate-400 leading-relaxed">{faq.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

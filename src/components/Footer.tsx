import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div className="mb-20 bg-green-600 rounded-[3rem] p-8 md:p-16 relative overflow-hidden shadow-2xl shadow-green-200">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
            <div className="text-center lg:text-left max-w-xl">
              <h3 className="text-3xl md:text-4xl font-extrabold text-white mb-4">Join the Freshness!</h3>
              <p className="text-green-50 text-lg">
                Subscribe to our newsletter and get <span className="font-bold underline">₹100 OFF</span> on your first order. Plus, get weekly recipes and exclusive deals.
              </p>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                const email = (e.currentTarget.elements.namedItem('email') as HTMLInputElement).value;
                if (email) {
                  alert(`Thanks for subscribing, ${email}! Your coupon code is: FRESH100`);
                  e.currentTarget.reset();
                }
              }}
              className="w-full lg:w-auto flex flex-col sm:flex-row gap-4"
            >
              <input 
                name="email"
                type="email" 
                required
                placeholder="Enter your email address" 
                className="px-8 py-4 bg-white rounded-2xl text-slate-900 outline-none focus:ring-4 focus:ring-white/20 transition-all min-w-[300px]"
              />
              <button 
                type="submit"
                className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl"
              >
                Subscribe Now
              </button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-200">
                <span className="text-white font-bold text-xl">F</span>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
                FreshBasket
              </span>
            </Link>
            <p className="text-slate-500 leading-relaxed">
              Your neighborhood's favorite fresh grocery store. Delivering farm-fresh quality right to your doorstep in under 60 minutes.
            </p>
            <div className="flex gap-4">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 hover:bg-green-600 hover:text-white transition-all">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-6">Quick Links</h4>
            <ul className="space-y-4">
              <li>
                <Link to="/about" className="text-slate-500 hover:text-green-600 transition-colors">About Us</Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-500 hover:text-green-600 transition-colors">Contact Us</Link>
              </li>
              <li>
                <Link to="/account" className="text-slate-500 hover:text-green-600 transition-colors">My Account</Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-500 hover:text-green-600 transition-colors">Login / Sign Up</Link>
              </li>
              {['Privacy Policy', 'Terms of Service', 'Return Policy'].map(item => (
                <li key={item}>
                  <a href="#" className="text-slate-500 hover:text-green-600 transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-6">Categories</h4>
            <ul className="space-y-4">
              {['Vegetables', 'Fruits', 'Combos', 'Exotic', 'Organic Special'].map(item => (
                <li key={item}>
                  <Link to={`/products?category=${item}`} className="text-slate-500 hover:text-green-600 transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-slate-500">
                <MapPin className="w-5 h-5 text-green-600 shrink-0" />
                <span>123 Fresh Lane, Green Valley, <br />Mumbai, Maharashtra 400001</span>
              </li>
              <li className="flex items-center gap-3 text-slate-500">
                <Phone className="w-5 h-5 text-green-600 shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3 text-slate-500">
                <Mail className="w-5 h-5 text-green-600 shrink-0" />
                <span>support@freshbasket.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-400 text-sm">
            © 2026 FreshBasket. All rights reserved. Built with ❤️ for fresh living.
          </p>
          <div className="flex gap-6">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" alt="Visa" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" alt="Mastercard" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo.png/1200px-UPI-Logo.png" alt="UPI" className="h-4 opacity-50 grayscale hover:grayscale-0 transition-all" />
          </div>
        </div>
      </div>
    </footer>
  );
}

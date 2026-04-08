import { motion } from 'motion/react';
import { LogIn, ShieldCheck, ShoppingBag, Heart, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';

export default function Login() {
  const { user, login, isLoggingIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || "/";

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100"
      >
        <div className="p-10 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-3xl flex items-center justify-center mx-auto mb-8 text-green-600">
            <LogIn className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Welcome Back!</h1>
          <p className="text-slate-500 mb-10">
            Login to access your orders, wishlist, and personalized fresh recommendations.
          </p>

          <button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-green-600 transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isLoggingIn ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <img src="https://www.google.com/favicon.ico" alt="" className="w-5 h-5 group-hover:scale-110 transition-transform" />
                Continue with Google
              </>
            )}
          </button>

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl text-center">
              <ShoppingBag className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-900">Track Orders</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl text-center">
              <Heart className="w-6 h-6 text-red-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-900">Save Favorites</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-8 border-t border-slate-100">
          <div className="flex items-center gap-3 text-slate-500">
            <ShieldCheck className="w-5 h-5 text-green-600" />
            <p className="text-xs font-medium">Your data is secured with enterprise-grade encryption.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

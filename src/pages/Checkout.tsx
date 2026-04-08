import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../lib/utils';
import { MapPin, CreditCard, Truck, CheckCircle2, ArrowLeft, Loader2, Tag, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { doc, runTransaction, collection, getDocs, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

import { cn } from '../lib/utils';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';

const checkoutSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  phone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit phone number'),
  address: z.string().min(10, 'Please provide a more detailed address'),
  city: z.string().min(2, 'City is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  paymentMethod: z.enum(['COD', 'Card', 'UPI']),
  deliverySlot: z.string()
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const { register, handleSubmit, watch, setValue, trigger, formState: { errors: formErrors } } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.displayName || '',
      phone: '',
      address: '',
      city: 'Mumbai',
      pincode: '',
      paymentMethod: 'COD',
      deliverySlot: 'Morning (8 AM - 11 AM)'
    }
  });

  const paymentMethod = watch('paymentMethod');
  const deliverySlot = watch('deliverySlot');

  const handleContinueToPayment = () => {
    setStep(2);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    setCouponError(null);
    try {
      const q = query(collection(db, 'coupons'), where('code', '==', couponCode.trim().toUpperCase()));
      const snapshot = await getDocs(q);
      if (snapshot.empty) {
        setCouponError('Invalid coupon code');
        setAppliedCoupon(null);
      } else {
        const coupon = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as any;
        if (!coupon.isActive) {
          setCouponError('This coupon is no longer active');
        } else {
          setAppliedCoupon(coupon);
          setCouponCode('');
        }
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      setCouponError('Failed to apply coupon');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountType === 'percentage') {
      return (total * appliedCoupon.discountValue) / 100;
    }
    return appliedCoupon.discountValue;
  };

  const discount = calculateDiscount();
  const gst = (total - discount) * 0.05;
  const finalTotal = total - discount + gst;

  const handlePlaceOrder = async (data: CheckoutFormData) => {
    setIsProcessing(true);
    const ordersPath = 'orders';
    try {
      setError(null);
      
      await runTransaction(db, async (transaction) => {
        // 1. Collect all refs for reading
        const productRefs = items.map(item => doc(db, 'products', item.id));
        const userRef = doc(db, 'users', user.uid);
        
        // 2. Execute all reads first (MANDATORY in Firestore transactions)
        const [productSnaps, userSnap] = await Promise.all([
          Promise.all(productRefs.map(ref => transaction.get(ref))),
          transaction.get(userRef)
        ]);

        // 3. Validate stock for existing products
        for (let i = 0; i < productSnaps.length; i++) {
          const snap = productSnaps[i];
          const item = items[i];
          
          // If product doesn't exist in DB (e.g. sample data), we skip stock check
          if (!snap.exists()) continue;
          
          const productData = snap.data();
          if (productData && productData.stock < item.quantity) {
            throw new Error(`Insufficient stock for ${item.name}. Only ${productData.stock} left.`);
          }
        }

        // 4. Execute all writes (updates and sets)
        
        // Decrement stock for existing products
        productSnaps.forEach((snap, i) => {
          const item = items[i];
          if (snap.exists()) {
            const currentStock = snap.data()?.stock || 0;
            transaction.update(snap.ref, {
              stock: Math.max(0, currentStock - item.quantity)
            });
          }
        });

        // Create order
        const orderData = {
          userId: user?.uid,
          items: items.map(i => ({
            productId: i.id,
            name: i.name,
            quantity: i.quantity,
            price: i.price,
            unit: i.unit
          })),
          totalAmount: finalTotal,
          discountAmount: discount,
          couponCode: appliedCoupon?.code || null,
          status: 'Ordered',
          paymentStatus: data.paymentMethod === 'COD' ? 'Pending' : 'Paid',
          paymentMethod: data.paymentMethod,
          deliveryAddress: {
            name: data.name,
            phone: data.phone,
            address: data.address,
            city: data.city,
            pincode: data.pincode
          },
          deliverySlot: data.deliverySlot,
          createdAt: new Date().toISOString(),
          otp: Math.floor(1000 + Math.random() * 9000).toString()
        };

        const newOrderRef = doc(collection(db, ordersPath));
        transaction.set(newOrderRef, orderData);

        // Update Loyalty Points
        const pointsEarned = Math.floor(total / 100);
        if (userSnap.exists()) {
          transaction.update(userRef, {
            loyaltyPoints: (userSnap.data().loyaltyPoints || 0) + pointsEarned
          });
        }
      });
      
      setOrderSuccess(true);
      toast.success("Order placed successfully!");
      clearCart();
    } catch (error: any) {
      console.error("Error placing order:", error);
      setError(error.message || "Failed to place order. Please check your connection and try again.");
      toast.error(error.message || "Failed to place order");
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Order Placed Successfully!</h1>
        <p className="text-slate-500 mb-10 text-lg">
          Your fresh groceries are being packed and will reach you soon. 
          Check your email for the invoice.
        </p>
        <div className="bg-slate-50 p-8 rounded-[2.5rem] mb-10 text-left">
          <h3 className="font-bold text-slate-900 mb-4">Order Details</h3>
          <div className="space-y-2 text-slate-600">
            <p>Order ID: <span className="font-bold text-slate-900">#FB-{Math.random().toString(36).substring(7).toUpperCase()}</span></p>
            <p>Delivery Slot: <span className="font-bold text-slate-900">{deliverySlot}</span></p>
            <p>Payment Method: <span className="font-bold text-slate-900">{paymentMethod}</span></p>
          </div>
        </div>
        <Link 
          to="/account"
          className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-green-600 transition-all shadow-xl"
        >
          Track My Order
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center gap-4 mb-12">
        <Link to="/cart" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </Link>
        <h1 className="text-4xl font-bold text-slate-900">Checkout</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Step 1: Delivery Address */}
          <section className={cn("bg-white p-8 rounded-[2.5rem] border transition-all", step === 1 ? "border-green-500 shadow-xl" : "border-slate-100 opacity-60")}>
            <div className="flex items-center gap-4 mb-8">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-bold", step === 1 ? "bg-green-600 text-white" : "bg-slate-100 text-slate-400")}>1</div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-6 h-6" /> Delivery Address
              </h2>
            </div>
            
            {step === 1 && (
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Full Name</label>
                  <input 
                    type="text" 
                    {...register('name')}
                    className={cn(
                      "w-full p-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-green-500 transition-all",
                      formErrors.name ? "border-red-500" : "border-slate-200"
                    )}
                    placeholder="Enter your name"
                  />
                  {formErrors.name && <p className="text-xs text-red-500 font-bold ml-2">{formErrors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Phone Number</label>
                  <input 
                    type="tel" 
                    {...register('phone')}
                    className={cn(
                      "w-full p-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-green-500 transition-all",
                      formErrors.phone ? "border-red-500" : "border-slate-200"
                    )}
                    placeholder="10-digit mobile number"
                  />
                  {formErrors.phone && <p className="text-xs text-red-500 font-bold ml-2">{formErrors.phone.message}</p>}
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <label className="text-sm font-bold text-slate-700">Complete Address</label>
                  <textarea 
                    {...register('address')}
                    className={cn(
                      "w-full p-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-green-500 transition-all h-32",
                      formErrors.address ? "border-red-500" : "border-slate-200"
                    )}
                    placeholder="House No, Building, Street, Area"
                  />
                  {formErrors.address && <p className="text-xs text-red-500 font-bold ml-2">{formErrors.address.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Pincode</label>
                  <input 
                    type="text" 
                    {...register('pincode')}
                    className={cn(
                      "w-full p-4 bg-slate-50 border rounded-2xl focus:ring-2 focus:ring-green-500 transition-all",
                      formErrors.pincode ? "border-red-500" : "border-slate-200"
                    )}
                    placeholder="6-digit pincode"
                  />
                  {formErrors.pincode && <p className="text-xs text-red-500 font-bold ml-2">{formErrors.pincode.message}</p>}
                </div>
                <div className="flex items-end">
                  <button 
                    type="button"
                    onClick={async () => {
                      const isValid = await trigger(['name', 'phone', 'address', 'pincode']);
                      if (isValid) setStep(2);
                    }}
                    className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}
          </section>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-100 p-4 rounded-2xl text-red-600 text-sm font-bold flex items-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5 rotate-45" />
              {error}
            </motion.div>
          )}

          {/* Step 2: Payment Method */}
          <section className={cn("bg-white p-8 rounded-[2.5rem] border transition-all", step === 2 ? "border-green-500 shadow-xl" : "border-slate-100 opacity-60")}>
            <div className="flex items-center gap-4 mb-8">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center font-bold", step === 2 ? "bg-green-600 text-white" : "bg-slate-100 text-slate-400")}>2</div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-6 h-6" /> Payment Method
              </h2>
            </div>

            {step === 2 && (
              <div className="space-y-4">
                {[
                  { id: 'COD', name: 'Cash on Delivery', desc: 'Pay when your groceries arrive' },
                  { id: 'Card', name: 'Credit / Debit Card', desc: 'Secure payment via Stripe' },
                  { id: 'UPI', name: 'UPI / Net Banking', desc: 'Google Pay, PhonePe, etc.' }
                ].map((method) => (
                  <label 
                    key={method.id}
                    className={cn(
                      "flex items-center justify-between p-6 rounded-2xl border-2 cursor-pointer transition-all",
                      paymentMethod === method.id ? "border-green-600 bg-green-50" : "border-slate-100 hover:border-slate-200"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <input 
                        type="radio" 
                        value={method.id}
                        {...register('paymentMethod')}
                        className="w-5 h-5 text-green-600 focus:ring-green-500"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{method.name}</p>
                        <p className="text-sm text-slate-500">{method.desc}</p>
                      </div>
                    </div>
                  </label>
                ))}
                
                <div className="pt-6">
                  <button 
                    onClick={handleSubmit(handlePlaceOrder)}
                    disabled={isProcessing}
                    className="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-green-600 transition-all flex items-center justify-center gap-3"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" /> Processing...
                      </>
                    ) : (
                      <>Place Order {formatCurrency(finalTotal)}</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Order Items</h3>
            <div className="space-y-4 max-h-60 overflow-y-auto mb-8 pr-2">
              {items.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-50 shrink-0">
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.quantity} x {item.unit}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            {/* Coupon Section */}
            <div className="mb-8 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <Tag className="w-4 h-4 text-green-600" />
                <h4 className="text-sm font-bold text-slate-900">Apply Coupon</h4>
              </div>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter code"
                  className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none uppercase"
                />
                <button 
                  onClick={handleApplyCoupon}
                  disabled={isApplyingCoupon || !couponCode.trim()}
                  className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-green-600 transition-all disabled:opacity-50"
                >
                  {isApplyingCoupon ? '...' : 'Apply'}
                </button>
              </div>
              {couponError && <p className="text-[10px] text-red-500 font-bold mt-2 ml-2">{couponError}</p>}
              {appliedCoupon && (
                <div className="mt-3 bg-green-50 border border-green-100 p-3 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-green-700">{appliedCoupon.code} applied!</p>
                    <p className="text-[10px] text-green-600">You saved {formatCurrency(discount)}</p>
                  </div>
                  <button 
                    onClick={() => setAppliedCoupon(null)}
                    className="text-green-700 hover:text-red-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            
            <div className="space-y-3 pt-6 border-t border-slate-100">
              <div className="flex justify-between text-slate-600 text-sm">
                <span>Subtotal</span>
                <span className="font-bold">{formatCurrency(total)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 text-sm">
                  <span>Discount</span>
                  <span className="font-bold">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600 text-sm">
                <span>GST (5%)</span>
                <span className="font-bold">{formatCurrency(gst)}</span>
              </div>
              <div className="flex justify-between text-slate-900 font-bold pt-2">
                <span>Total Amount</span>
                <span className="text-xl text-green-600">{formatCurrency(finalTotal)}</span>
              </div>
            </div>
          </div>

          <div className="bg-green-600 p-8 rounded-[2.5rem] text-white">
            <div className="flex items-center gap-3 mb-4">
              <Truck className="w-6 h-6" />
              <h4 className="font-bold">Delivery Slot</h4>
            </div>
            <select 
              {...register('deliverySlot')}
              className="w-full bg-white/20 border-none rounded-xl p-3 text-white font-medium focus:ring-0 cursor-pointer"
            >
              <option className="text-slate-900">Morning (8 AM - 11 AM)</option>
              <option className="text-slate-900">Afternoon (1 PM - 4 PM)</option>
              <option className="text-slate-900">Evening (6 PM - 9 PM)</option>
              <option className="text-slate-900">Express (Under 60 mins)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy, doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { formatCurrency, cn } from '../lib/utils';
import { Package, MapPin, LogOut, ChevronRight, Clock, CheckCircle2, Truck, Plus, Trash2, Star, X, Settings, User, Camera, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function Account() {
  const { user, logout, updateUserProfile } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<any>(null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    displayName: user?.displayName || '',
    photoURL: user?.photoURL || ''
  });
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    address: '',
    city: 'Mumbai',
    pincode: ''
  });

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      const ordersPath = 'orders';
      const usersPath = 'users';
      try {
        // Fetch Orders
        const q = query(
          collection(db, ordersPath), 
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q).catch(err => handleFirestoreError(err, OperationType.LIST, ordersPath));
        if (snapshot) {
          setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        }

        // Fetch User Data (for addresses and points)
        const userDoc = await getDoc(doc(db, usersPath, user.uid));
        if (userDoc.exists()) {
          setUserData(userDoc.data());
        }
      } catch (error) {
        console.error("Error fetching account data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        addresses: arrayUnion(newAddress)
      });
      setUserData({ ...userData, addresses: [...(userData?.addresses || []), newAddress] });
      setShowAddressModal(false);
      setNewAddress({ label: 'Home', address: '', city: 'Mumbai', pincode: '' });
    } catch (error) {
      console.error("Error adding address:", error);
    }
  };

  const handleDeleteAddress = async (address: any) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        addresses: arrayRemove(address)
      });
      setUserData({ ...userData, addresses: userData.addresses.filter((a: any) => a !== address) });
    } catch (error) {
      console.error("Error deleting address:", error);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      await updateUserProfile(profileForm);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid lg:grid-cols-4 gap-12">
        {/* Sidebar */}
        <aside className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-center">
            <div className="relative w-24 h-24 mx-auto mb-4 group">
              <img src={user?.photoURL || ''} alt="" className="w-full h-full rounded-full border-4 border-green-50 object-cover" />
              <div className="absolute bottom-0 right-0 bg-green-500 w-6 h-6 rounded-full border-2 border-white" />
              <button 
                onClick={() => setActiveTab('settings')}
                className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Camera className="w-6 h-6 text-white" />
              </button>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{user?.displayName}</h2>
            <p className="text-sm text-slate-500 mb-6">{user?.email}</p>
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-3 text-red-600 font-bold hover:bg-red-50 rounded-2xl transition-colors"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>

          <nav className="bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-2">
            {[
              { id: 'orders', label: 'My Orders', icon: Package },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
              { id: 'loyalty', label: 'Loyalty Points', icon: Star },
              { id: 'settings', label: 'Account Settings', icon: Settings }
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center justify-between p-4 rounded-2xl transition-all font-bold",
                  activeTab === item.id ? "bg-green-600 text-white shadow-lg shadow-green-100" : "text-slate-600 hover:bg-slate-50"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </div>
                <ChevronRight className="w-4 h-4 opacity-50" />
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-8">
          {activeTab === 'orders' && (
            <>
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-slate-900">My Orders</h1>
                <div className="bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-bold">
                  {orders.length} Total Orders
                </div>
              </div>

              {loading ? (
                <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-40 bg-white rounded-[2.5rem] animate-pulse" />
                  ))}
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <motion.div 
                      key={order.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                            <Package className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Order ID</p>
                            <p className="font-bold text-slate-900">#FB-{order.id.slice(0, 8).toUpperCase()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Status</p>
                            <span className={cn(
                              "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold",
                              order.status === 'Delivered' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                            )}>
                              {order.status === 'Delivered' ? <CheckCircle2 className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
                              {order.status}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Total</p>
                            <p className="text-xl font-extrabold text-slate-900">{formatCurrency(order.totalAmount)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 overflow-x-auto pb-2">
                        {order.items.map((item: any, idx: number) => (
                          <div key={idx} className="bg-slate-50 px-3 py-2 rounded-xl text-xs font-bold text-slate-600 whitespace-nowrap">
                            {item.name} x {item.quantity}
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-sm text-slate-500 font-medium">
                          Ordered on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                        <button 
                          onClick={() => setTrackingOrder(order)}
                          className="text-green-600 font-bold hover:underline"
                        >
                          Track Order
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                  <Package className="w-16 h-16 text-slate-200 mx-auto mb-6" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">No orders yet</h3>
                  <p className="text-slate-500">Your order history will appear here once you place an order.</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'addresses' && (
            <>
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-slate-900">Saved Addresses</h1>
                <button 
                  onClick={() => setShowAddressModal(true)}
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100"
                >
                  <Plus className="w-5 h-5" /> Add New
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                {userData?.addresses?.map((addr: any, idx: number) => (
                  <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative group">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-slate-900">{addr.label}</h3>
                    </div>
                    <p className="text-slate-500 text-sm leading-relaxed mb-4">{addr.address}</p>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                      <span>{addr.city}</span>
                      <span>•</span>
                      <span>{addr.pincode}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteAddress(addr)}
                      className="absolute top-6 right-6 p-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                {(!userData?.addresses || userData.addresses.length === 0) && (
                  <div className="sm:col-span-2 text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                    <MapPin className="w-16 h-16 text-slate-200 mx-auto mb-6" />
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No saved addresses</h3>
                    <p className="text-slate-500">Add an address to speed up your checkout process.</p>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'loyalty' && (
            <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm text-center">
              <div className="w-24 h-24 bg-yellow-100 text-yellow-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                <Star className="w-12 h-12 fill-current" />
              </div>
              <h1 className="text-4xl font-extrabold text-slate-900 mb-2">{userData?.loyaltyPoints || 0}</h1>
              <p className="text-lg font-bold text-slate-500 mb-8">Loyalty Points Earned</p>
              <div className="max-w-md mx-auto p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Earn 1 point for every ₹100 spent. Redeem points for exclusive discounts and free delivery on your future orders!
                </p>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                  <Settings className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Account Settings</h2>
                  <p className="text-sm text-slate-500">Update your personal information</p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-8 max-w-xl">
                <div className="space-y-6">
                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 mb-2">
                      <User className="w-3 h-3" /> Full Name
                    </label>
                    <input 
                      type="text"
                      required
                      value={profileForm.displayName}
                      onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                      placeholder="Your Name"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider ml-2 mb-2">
                      <Camera className="w-3 h-3" /> Profile Picture URL
                    </label>
                    <div className="flex gap-4">
                      <input 
                        type="url"
                        value={profileForm.photoURL}
                        onChange={(e) => setProfileForm({ ...profileForm, photoURL: e.target.value })}
                        className="flex-grow p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all"
                        placeholder="https://example.com/photo.jpg"
                      />
                      {profileForm.photoURL && (
                        <img src={profileForm.photoURL} alt="" className="w-14 h-14 rounded-xl object-cover border border-slate-100" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    type="submit"
                    disabled={isUpdatingProfile}
                    className="w-full sm:w-auto px-10 py-4 bg-green-600 text-white rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-100 flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isUpdatingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Order Tracking Modal */}
      <AnimatePresence>
        {trackingOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTrackingOrder(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-2xl rounded-[3rem] p-8 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setTrackingOrder(null)}
                className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-all"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Track Order</h2>
                  <p className="text-sm text-slate-500">Order #FB-{trackingOrder.id.slice(0, 8).toUpperCase()}</p>
                </div>
              </div>

              <div className="space-y-8 relative before:absolute before:left-[1.35rem] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                {[
                  { status: 'Ordered', label: 'Order Placed', desc: 'We have received your order', icon: CheckCircle2 },
                  { status: 'Packed', label: 'Packed', desc: 'Your items are being packed', icon: Package },
                  { status: 'Out', label: 'Out for Delivery', desc: 'Our delivery partner is on the way', icon: Truck },
                  { status: 'Delivered', label: 'Delivered', desc: 'Order has been delivered', icon: CheckCircle2 }
                ].map((step, idx) => {
                  const statuses = ['Ordered', 'Packed', 'Out', 'Delivered'];
                  const currentIdx = statuses.indexOf(trackingOrder.status);
                  const stepIdx = statuses.indexOf(step.status);
                  const isCompleted = stepIdx <= currentIdx;
                  const isActive = stepIdx === currentIdx;

                  return (
                    <div key={step.status} className="flex gap-6 relative z-10">
                      <div className={cn(
                        "w-11 h-11 rounded-full flex items-center justify-center border-4 transition-all duration-500",
                        isCompleted ? "bg-green-600 border-green-100 text-white" : "bg-white border-slate-50 text-slate-300"
                      )}>
                        <step.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-grow pt-1">
                        <h4 className={cn("font-bold transition-all", isCompleted ? "text-slate-900" : "text-slate-300")}>{step.label}</h4>
                        <p className={cn("text-xs transition-all", isCompleted ? "text-slate-500" : "text-slate-200")}>{step.desc}</p>
                        {isActive && (
                          <motion.div 
                            layoutId="active-indicator"
                            className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider"
                          >
                            <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-ping" />
                            Current Status
                          </motion.div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-10 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery OTP</p>
                    <p className="text-2xl font-black text-slate-900 tracking-[0.2em]">{trackingOrder.otp}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Slot</p>
                    <p className="font-bold text-slate-900">{trackingOrder.deliverySlot}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Address Modal */}
      <AnimatePresence>
        {showAddressModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddressModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Address</h2>
              <form onSubmit={handleAddAddress} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2">Label</label>
                  <select 
                    value={newAddress.label}
                    onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                    className="w-full mt-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none"
                  >
                    <option>Home</option>
                    <option>Office</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2">Address</label>
                  <textarea 
                    required
                    value={newAddress.address}
                    onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                    className="w-full mt-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none h-24 resize-none"
                    placeholder="House No, Building, Street..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2">City</label>
                    <input 
                      type="text"
                      required
                      value={newAddress.city}
                      onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                      className="w-full mt-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-2">Pincode</label>
                    <input 
                      type="text"
                      required
                      pattern="\d{6}"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                      className="w-full mt-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 outline-none"
                      placeholder="6-digit"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl shadow-green-100 mt-4"
                >
                  Save Address
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

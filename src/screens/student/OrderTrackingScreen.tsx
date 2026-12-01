import React, { useState, useEffect } from 'react';
import {
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
  Mail,
  Phone,
  Calendar,
  ShoppingBag,
  Pencil,
  Save,
  X
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { listenToStudentOrders } from '../../services/orderService';
import { updateUserProfile } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { InvoiceModal } from '../../components/InvoiceModal';

interface OrderTrackingScreenProps {
  orderId?: string | null;
  onBackToMenu?: () => void;
  isDarkMode?: boolean;
}

export const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({
  orderId,
  onBackToMenu,
  isDarkMode = false
}) => {
  const { firebaseUser, profile, refreshProfile } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  // Edit Profile State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editGender, setEditGender] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const startEditingProfile = () => {
    setEditName(profile?.name || '');
    setEditEmail(profile?.email || firebaseUser?.email || '');
    setEditPhone(profile?.phone || '');
    setEditAge(profile?.age ? String(profile.age) : '');
    setEditGender(profile?.gender || '');
    setEditAddress(profile?.address || '');
    setProfileError('');
    setProfileSuccess('');
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (!editName.trim() || !editEmail.trim()) {
      setProfileError('Full Name and Email ID are required.');
      return;
    }

    let parsedAge: number | undefined;
    if (editAge.trim()) {
      parsedAge = Number(editAge);
      if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
        setProfileError('Please enter a valid age between 1 and 120.');
        return;
      }
    }

    setSavingProfile(true);
    try {
      await updateUserProfile({
        name: editName,
        email: editEmail,
        phone: editPhone,
        age: parsedAge,
        gender: editGender,
        address: editAddress
      });
      refreshProfile();
      setIsEditingProfile(false);
      setProfileSuccess('Profile updated successfully!');
    } catch (err: any) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    const unsub = listenToStudentOrders(firebaseUser?.uid || 'guest-user', (fetchedOrders) => {
      setOrders(fetchedOrders);
      if (fetchedOrders.length > 0) {
        if (orderId) {
          const match = fetchedOrders.find((o) => o.id === orderId);
          setSelectedOrder(match || fetchedOrders[0]);
        } else {
          setSelectedOrder(fetchedOrders[0]);
        }
      }
    });
    return unsub;
  }, [firebaseUser, orderId]);

  const currentOrder = selectedOrder || orders[0];

  const statusSteps: { status: OrderStatus; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      status: 'Placed',
      label: 'Order Placed',
      desc: 'Order verified & payment confirmed',
      icon: <Clock className="w-4 h-4" />
    },
    {
      status: 'Packed',
      label: 'Shop Packed',
      desc: 'Cleaned, ritual checked & securely boxed',
      icon: <PackageCheck className="w-4 h-4" />
    },
    {
      status: 'Dispatched',
      label: 'In Transit',
      desc: 'Handed to courier for doorstep delivery',
      icon: <Truck className="w-4 h-4" />
    },
    {
      status: 'Delivered',
      label: 'Delivered',
      desc: 'Successfully delivered to customer',
      icon: <CheckCircle2 className="w-4 h-4" />
    }
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'Placed':
        return 0;
      case 'Packed':
      case 'Preparing':
        return 1;
      case 'Dispatched':
      case 'Ready':
        return 2;
      case 'Delivered':
      case 'Completed':
        return 3;
      default:
        return 0;
    }
  };

  const currentStepIdx = currentOrder ? getStepIndex(currentOrder.status) : 0;

  const providerLabel = profile?.provider
    ? profile.provider.charAt(0).toUpperCase() + profile.provider.slice(1)
    : 'Email';

  return (
    <div className="w-full min-h-screen pb-16 pt-6 transition-colors duration-300 bg-[#FAF7F2] text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* 1. User Profile Details Section (Shown First) */}
        <section className="bg-white border border-amber-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200 pb-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 border border-amber-300 flex items-center justify-center shadow-sm shrink-0">
                <User className="w-7 h-7 text-amber-800" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 uppercase tracking-wider">
                    User Profile
                  </span>
                  {profile?.role && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200 uppercase tracking-wider">
                      {profile.role}
                    </span>
                  )}
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Signed in via {providerLabel}
                  </span>
                </div>
                <h1 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                  {profile?.name || 'Valued Customer'}
                </h1>
              </div>
            </div>

            {profile && !isEditingProfile && (
              <button
                type="button"
                onClick={startEditingProfile}
                className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors shadow-sm bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-amber-700" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          {profileSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="bg-rose-50 border border-rose-300 text-rose-700 p-3 rounded-xl text-xs font-semibold">
              {profileError}
            </div>
          )}

          {isEditingProfile ? (
            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Email ID / Apple ID</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="Enter email ID"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Phone No</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Age</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={editAge}
                    onChange={(e) => setEditAge(e.target.value)}
                    placeholder="Enter age"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Gender</label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="">Not specified</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Saved Address</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    placeholder="Enter delivery address"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setProfileError('');
                  }}
                  className="px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold shadow flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <User className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] font-semibold text-stone-500">Full Name</span>
                  <span className="font-bold text-stone-900 text-sm">{profile?.name || '—'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <Mail className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="block text-[11px] font-semibold text-stone-500">Email ID / Apple ID</span>
                  <span className="font-bold text-stone-900 text-sm font-mono break-all">
                    {profile?.email || firebaseUser?.email || '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <Phone className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] font-semibold text-stone-500">Phone No</span>
                  <span className="font-bold text-stone-900 text-sm font-mono">
                    {profile?.phone || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <Calendar className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] font-semibold text-stone-500">Age</span>
                  <span className="font-bold text-stone-900 text-sm">
                    {profile?.age ? `${profile.age} years` : 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] font-semibold text-stone-500">Gender</span>
                  <span className="font-bold text-stone-900 text-sm">
                    {profile?.gender || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] font-semibold text-stone-500">Member Since</span>
                  <span className="font-bold text-stone-900 text-sm">
                    {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
                  </span>
                </div>
              </div>

              {profile?.address && (
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 sm:col-span-2 lg:col-span-3">
                  <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[11px] font-semibold text-stone-500">Saved Address</span>
                    <span className="font-bold text-stone-900 text-sm">{profile.address}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 2. Orders Section (Shown After User Details) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded border font-bold bg-amber-100 text-amber-900 border-amber-300">
                  MY ORDERS & TRACKING
                </span>
                {currentOrder && (
                  <span className="text-xs font-mono text-stone-500">
                    ID: {currentOrder.orderNumber}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-serif font-bold mt-1 text-stone-900">
                Customer Order & Delivery Status
              </h2>
            </div>

            {currentOrder && (
              <button
                onClick={() => setInvoiceModalOpen(true)}
                className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors shadow-sm bg-white hover:bg-amber-50 text-amber-900 border-amber-300"
              >
                <FileText className="w-4 h-4" />
                <span>Download PDF Invoice</span>
              </button>
            )}
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-amber-200 rounded-3xl p-8 text-center space-y-3 shadow-md">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto border bg-amber-100 border-amber-300 text-amber-800">
                <PackageCheck className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl font-bold text-stone-900">No Orders Found</h3>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                You have not placed any copper Yantra orders yet. Explore our sacred collection to place your first order and track delivery updates here!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Delivery Progress Column */}
              <div className="lg:col-span-2 space-y-6">
                {/* Status Timeline Card */}
                <div className="border rounded-3xl p-6 sm:p-8 space-y-8 shadow-xl bg-white border-amber-200 text-stone-900">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs block text-stone-500">Current Status</span>
                      <span className="text-xl font-bold font-serif flex items-center gap-2 text-amber-700">
                        <Sparkles className="w-5 h-5 text-amber-500" />
                        {currentOrder.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs block text-stone-500">Pickup / Verification Code</span>
                      <span className="text-2xl font-mono font-black px-3 py-1 rounded-xl border inline-block text-amber-800 bg-amber-50 border-amber-300">
                        {currentOrder.pickupOtp || '8942'}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar Timeline */}
                  <div className="relative py-4">
                    <div className="overflow-hidden h-2 mb-8 text-xs flex rounded border bg-stone-200 border-amber-200">
                      <div
                        style={{ width: `${((currentStepIdx + 1) / 4) * 100}%` }}
                        className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-amber-600 to-yellow-500 transition-all duration-500"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      {statusSteps.map((step, idx) => {
                        const isPassed = idx <= currentStepIdx;
                        const isCurrent = idx === currentStepIdx;

                        return (
                          <div key={step.status} className="flex flex-col items-center space-y-2">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                                isPassed
                                  ? 'bg-amber-600 border-amber-400 text-white shadow-lg'
                                  : 'bg-stone-100 border-stone-300 text-stone-400'
                              }`}
                            >
                              {step.icon}
                            </div>
                            <div>
                              <span
                                className={`text-xs font-bold block ${
                                  isCurrent
                                    ? 'text-amber-800'
                                    : isPassed
                                    ? 'text-stone-800'
                                    : 'text-stone-400'
                                }`}
                              >
                                {step.label}
                              </span>
                              <span className="text-[10px] hidden sm:block text-stone-500">
                                {step.desc}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Shipping Address & Dispatch Note */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t text-xs border-amber-200">
                    <div className="flex items-start gap-2 p-3 rounded-2xl border bg-amber-50/60 border-amber-200">
                      <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="block font-semibold text-stone-600">Delivery Address</span>
                        <span className="text-stone-800">
                          {currentOrder.shippingAddress || '402 Vile Parle West, Juhu Scheme, Mumbai 400056'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 p-3 rounded-2xl border bg-amber-50/60 border-amber-200">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="block font-semibold text-stone-600">Quality & Payment Verification</span>
                        <span className="text-stone-800">
                          Payment Status: <strong className="text-emerald-700">{currentOrder.paymentStatus || 'PAID'}</strong> | Direct-from-shop warranty applied.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Items Listing */}
                <div className="border rounded-3xl p-6 space-y-4 shadow-xl bg-white border-amber-200 text-stone-900">
                  <h3 className="font-serif font-bold text-sm border-b pb-3 text-stone-900 border-amber-200">
                    Order Items ({currentOrder.items.length})
                  </h3>
                  <div className="divide-y divide-amber-200">
                    {currentOrder.items.map((item, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.menuItem.imageUrl}
                            alt={item.menuItem.name}
                            className="w-12 h-12 rounded-xl object-cover border border-amber-200"
                          />
                          <div>
                            <h4 className="text-xs font-bold text-stone-900">{item.menuItem.name}</h4>
                            <p className="text-[11px] font-mono text-stone-500">
                              Qty: {item.quantity} | {item.menuItem.metalWeightGrams ? `${item.menuItem.metalWeightGrams}g` : ''}{' '}
                              {item.menuItem.dimensionsInches || ''}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-700">
                          ₹{item.menuItem.price * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Sidebar: Order History List */}
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-sm text-stone-900">Past Order History</h3>
                <div className="space-y-3">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      onClick={() => setSelectedOrder(ord)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                        currentOrder.id === ord.id
                          ? 'bg-amber-100 border-amber-400 shadow-md'
                          : 'bg-white border-amber-200 hover:border-amber-300 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-amber-800">{ord.orderNumber}</span>
                        <span className="text-[10px] text-stone-500">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs mt-2">
                        <span className="font-medium text-stone-700">₹{ord.total}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-amber-50 text-amber-800 border-amber-300">
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. Keep Shopping Section (Shown Last) */}
        {onBackToMenu && (
          <div className="flex justify-center pt-2">
            <button
              onClick={onBackToMenu}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-sm font-bold transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Keep Shopping</span>
            </button>
          </div>
        )}
      </div>

      {/* Invoice Generator Modal */}
      {currentOrder && (
        <InvoiceModal
          isOpen={invoiceModalOpen}
          onClose={() => setInvoiceModalOpen(false)}
          order={currentOrder}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
};

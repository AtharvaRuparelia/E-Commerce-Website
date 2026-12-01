import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/orderService';
import { Order } from '../types';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  CreditCard,
  MapPin,
  Smartphone,
  Landmark,
  Banknote,
  ArrowLeft,
  Home
} from 'lucide-react';

interface BiteJoyCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onGoHome?: () => void;
  onOrderSuccess: (order: Order) => void;
  onRequireAuth: () => void;
  isDarkMode?: boolean;
}

export const BiteJoyCartDrawer: React.FC<BiteJoyCartDrawerProps> = ({
  isOpen,
  onClose,
  onGoHome,
  onOrderSuccess,
  onRequireAuth,
  isDarkMode = false
}) => {
  const { items, updateQuantity, removeFromCart, clearCart, subtotal, tax, total } = useCart();
  const { firebaseUser, profile } = useAuth();
  const [shippingAddress, setShippingAddress] = useState(
    profile?.address || '402 Vile Parle West, Juhu Scheme, Mumbai 400056'
  );
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Payment Method State
  const [paymentMode, setPaymentMode] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  if (!isOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const uid = firebaseUser?.uid || 'guest-user';
      const cName = profile?.name || 'Valued Customer';
      const cEmail = profile?.email || firebaseUser?.email || 'customer@bhavnapooja.com';

      let methodLabel = 'Online Payment';
      let payStatus = 'Paid';

      if (paymentMode === 'upi') {
        methodLabel = `UPI (${upiId ? upiId : 'GPay / PhonePe / Paytm'})`;
      } else if (paymentMode === 'card') {
        const last4 = cardNumber.length >= 4 ? cardNumber.slice(-4) : '4242';
        methodLabel = `Credit/Debit Card (*${last4})`;
      } else if (paymentMode === 'netbanking') {
        methodLabel = `Net Banking (${selectedBank})`;
      } else if (paymentMode === 'cod') {
        methodLabel = 'Cash on Delivery (COD)';
        payStatus = 'Pending (Pay on Delivery)';
      }

      const order = await createOrder(
        uid,
        cName,
        cEmail,
        items,
        subtotal,
        tax,
        total,
        shippingAddress,
        specialInstructions,
        {
          paymentMethod: methodLabel,
          paymentStatus: payStatus,
          razorpayPaymentId: paymentMode === 'cod' ? 'COD-UNPAID' : `pay_BPC_${Math.floor(10000000 + Math.random() * 90000000)}`
        }
      );

      clearCart();
      onOrderSuccess(order);
    } catch (err: any) {
      alert('Checkout failed: ' + (err.message || 'Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen pb-16 pt-6 transition-colors duration-300 bg-[#FAF7F2] text-stone-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono px-2.5 py-0.5 rounded border font-bold bg-amber-100 text-amber-900 border-amber-300 uppercase">
                Shopping Cart
              </span>
              <span className="text-xs font-mono text-stone-600 font-semibold">
                {items.length} {items.length === 1 ? 'Item' : 'Items'}
              </span>
            </div>
            <h1 className="text-2xl font-serif font-bold text-stone-900 mt-1 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-amber-700" />
              <span>Your Shopping Cart</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-colors shadow-sm bg-white hover:bg-amber-50 text-amber-900 border-amber-300 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Keep Shopping</span>
          </button>
        </div>

        {/* Empty Cart Page State */}
        {items.length === 0 ? (
          <div className="bg-white border border-amber-200 rounded-3xl p-8 sm:p-12 max-w-xl mx-auto text-center space-y-5 shadow-xl">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto border bg-amber-100 border-amber-300 text-amber-800">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif text-2xl font-bold text-stone-900">
                Your Shopping Cart is Empty
              </h2>
              <p className="text-xs text-stone-600 max-w-sm mx-auto">
                Looks like you have not added any sacred Copper Yantras or Pooja essentials to your cart yet.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Browse Products</span>
              </button>
              {onGoHome && (
                <button
                  type="button"
                  onClick={onGoHome}
                  className="px-5 py-2.5 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-900 text-xs font-bold transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Home</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left Column: Cart Items */}
            <div className="lg:col-span-2 bg-white border border-amber-200 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
              <h2 className="font-serif font-bold text-base text-stone-900 border-b border-amber-200 pb-3">
                Selected Items ({items.length})
              </h2>

              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.menuItem.id}
                    className="p-3.5 sm:p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs bg-amber-50/60 border-amber-200 shadow-sm"
                  >
                    <img
                      src={item.menuItem.imageUrl}
                      alt={item.menuItem.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-amber-200"
                    />

                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-stone-900 truncate">
                        {item.menuItem.name}
                      </h4>
                      <span className="font-mono text-[11px] block text-stone-500">
                        {item.menuItem.metalWeightGrams ? `${item.menuItem.metalWeightGrams}g` : ''}{' '}
                        {item.menuItem.dimensionsInches || ''}
                      </span>
                      <span className="font-mono font-bold text-amber-800 text-sm">
                        ₹{item.menuItem.price}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="flex items-center gap-1 border rounded-lg p-1 bg-white border-amber-200">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                          className="p-1 text-stone-600 hover:text-stone-900"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold px-2 text-amber-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                          className="p-1 text-stone-600 hover:text-stone-900"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right hidden sm:block min-w-[65px]">
                        <span className="font-mono font-bold text-stone-900">
                          ₹{item.menuItem.price * item.quantity}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.menuItem.id)}
                        className="p-1.5 text-stone-400 hover:text-rose-500 transition-colors"
                        title="Remove Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Order Summary & Checkout */}
            <form
              onSubmit={handleCheckout}
              className="bg-white border border-amber-200 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4 text-xs"
            >
              <h2 className="font-serif font-bold text-base text-stone-900 border-b border-amber-200 pb-3">
                Checkout & Payment
              </h2>

              {/* Delivery Address */}
              <div className="space-y-1">
                <label className="font-semibold flex items-center gap-1 text-stone-700">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  <span>Shipping Delivery Address</span>
                </label>
                <input
                  type="text"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter complete delivery address"
                  className="w-full border rounded-xl p-2.5 focus:outline-none focus:border-amber-500 bg-stone-50 border-amber-200 text-stone-900"
                  required
                />
              </div>

              {/* Special Instructions */}
              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">
                  Ritual / Order Instructions
                </label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="E.g., Consecration request, gift wrapping..."
                  className="w-full border rounded-xl p-2.5 focus:outline-none focus:border-amber-500 bg-stone-50 border-amber-200 text-stone-900"
                />
              </div>

              {/* Select Payment Method */}
              <div className="space-y-2 pt-2 border-t border-amber-200">
                <label className="font-bold flex items-center gap-1 text-amber-800">
                  <CreditCard className="w-4 h-4 text-amber-500" />
                  <span>Select Payment Method</span>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('upi')}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all shadow-sm ${
                      paymentMode === 'upi'
                        ? 'bg-amber-100 border-amber-500 text-amber-900 font-bold'
                        : 'bg-stone-50 border-amber-200 text-stone-700 hover:bg-amber-50'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-[11px]">UPI / QR Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('card')}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all shadow-sm ${
                      paymentMode === 'card'
                        ? 'bg-amber-100 border-amber-500 text-amber-900 font-bold'
                        : 'bg-stone-50 border-amber-200 text-stone-700 hover:bg-amber-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-[11px]">Credit / Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('netbanking')}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all shadow-sm ${
                      paymentMode === 'netbanking'
                        ? 'bg-amber-100 border-amber-500 text-amber-900 font-bold'
                        : 'bg-stone-50 border-amber-200 text-stone-700 hover:bg-amber-50'
                    }`}
                  >
                    <Landmark className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-[11px]">Net Banking</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('cod')}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all shadow-sm ${
                      paymentMode === 'cod'
                        ? 'bg-amber-100 border-amber-500 text-amber-900 font-bold'
                        : 'bg-stone-50 border-amber-200 text-stone-700 hover:bg-amber-50'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-[11px]">Cash on Delivery</span>
                  </button>
                </div>

                {/* Payment Details Sub-Inputs */}
                <div className="p-3 rounded-xl border space-y-2 text-[11px] bg-amber-50/60 border-amber-200">
                  {paymentMode === 'upi' && (
                    <div className="space-y-1.5">
                      <span className="font-semibold block text-stone-700">
                        Pay via GPay, PhonePe, Paytm, or BHIM
                      </span>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="Enter UPI ID (e.g. name@okaxis) [Optional]"
                        className="w-full border rounded-lg p-2 focus:outline-none focus:border-amber-500 bg-white border-amber-200 text-stone-900"
                      />
                      <p className="text-[10px] text-stone-500">
                        Scan QR code or approve notification in your UPI app upon ordering.
                      </p>
                    </div>
                  )}

                  {paymentMode === 'card' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        maxLength={16}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="Card Number (16 digits)"
                        className="w-full border rounded-lg p-2 focus:outline-none focus:border-amber-500 font-mono bg-white border-amber-200 text-stone-900"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="MM/YY"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="border rounded-lg p-2 focus:outline-none focus:border-amber-500 font-mono bg-white border-amber-200 text-stone-900"
                        />
                        <input
                          type="password"
                          placeholder="CVV"
                          maxLength={3}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="border rounded-lg p-2 focus:outline-none focus:border-amber-500 font-mono bg-white border-amber-200 text-stone-900"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMode === 'netbanking' && (
                    <div className="space-y-1.5">
                      <span className="font-semibold block text-stone-700">
                        Select Your Bank:
                      </span>
                      <select
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full border rounded-lg p-2 focus:outline-none focus:border-amber-500 font-medium bg-white border-amber-200 text-amber-900"
                      >
                        <option value="HDFC Bank">HDFC Bank</option>
                        <option value="State Bank of India">State Bank of India (SBI)</option>
                        <option value="ICICI Bank">ICICI Bank</option>
                        <option value="Axis Bank">Axis Bank</option>
                        <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                        <option value="Bank of Baroda">Bank of Baroda</option>
                      </select>
                    </div>
                  )}

                  {paymentMode === 'cod' && (
                    <div className="space-y-1">
                      <span className="font-semibold text-emerald-600 block">
                        ✓ Cash on Delivery Selected
                      </span>
                      <p className="text-[10px] text-stone-600">
                        You can pay via Cash or UPI directly to our delivery executive when your parcel arrives. Zero extra COD charge.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Summary Totals */}
              <div className="p-3.5 rounded-2xl border space-y-1.5 bg-amber-50/70 border-amber-200">
                <div className="flex justify-between text-stone-600">
                  <span>Items Subtotal:</span>
                  <span className="font-mono text-stone-900">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>GST & Taxes (18%):</span>
                  <span className="font-mono text-stone-900">₹{tax}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t text-sm border-amber-200 text-amber-900">
                  <span>Total Amount:</span>
                  <span className="font-mono text-base">₹{total}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-black rounded-xl shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 text-sm cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Processing Order...'
                    : paymentMode === 'cod'
                    ? 'Confirm Cash on Delivery Order'
                    : `Pay ₹${total} & Place Order`}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { loginUser, registerUser } from '../services/authService';
import { UserRole, UserProfile } from '../types';
import { User, UserPlus, X, Lock, KeyRound, Factory, CheckCircle2 } from 'lucide-react';

interface BiteJoyAuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

export const BiteJoyAuthModal: React.FC<BiteJoyAuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onSuccess
}) => {
  const [isRegister, setIsRegister] = useState(initialMode === 'signup');
  const [activeRole, setActiveRole] = useState<UserRole>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('customer@bhavnapooja.com');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('Customer@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      const registerMode = initialMode === 'signup';
      setIsRegister(registerMode);
      setError('');
      if (registerMode) {
        setActiveRole('customer');
        setName('');
        setEmail('');
        setPhone('');
        setAge('');
        setGender('');
        setPassword('');
      } else {
        setActiveRole('customer');
        setEmail('customer@bhavnapooja.com');
        setPassword('Customer@123');
      }
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleModeSwitch = (registerMode: boolean) => {
    setIsRegister(registerMode);
    setError('');
    if (registerMode) {
      setName('');
      setEmail('');
      setPhone('');
      setAge('');
      setGender('');
      setPassword('');
    } else {
      if (activeRole === 'admin') {
        setEmail('admin@bhavnapooja.com');
        setPassword('Admin@123');
      } else {
        setEmail('customer@bhavnapooja.com');
        setPassword('Customer@123');
      }
    }
  };

  const handleRoleSelect = (selectedRole: UserRole) => {
    setActiveRole(selectedRole);
    setError('');
    if (!isRegister) {
      if (selectedRole === 'admin') {
        setEmail('admin@bhavnapooja.com');
        setPassword('Admin@123');
      } else {
        setEmail('customer@bhavnapooja.com');
        setPassword('Customer@123');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (!name.trim() || !email.trim() || !phone.trim() || !age.trim() || !gender || !password) {
        setError('Please fill in all required details (Name, Email ID, Phone No, Age, Gender, and Password).');
        return;
      }
      const parsedAge = Number(age);
      if (Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
        setError('Please enter a valid age between 1 and 120.');
        return;
      }
    } else if (!email || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      let loggedProfile: UserProfile;
      if (isRegister) {
        loggedProfile = await registerUser(
          name,
          email,
          password,
          activeRole,
          undefined,
          phone,
          Number(age),
          gender
        );
      } else {
        loggedProfile = await loginUser(email, password);
      }
      onSuccess(loggedProfile);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white border-2 border-amber-300 text-stone-900 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-stone-500 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-full transition-colors"
          title="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-1">
            <Lock className="w-3 h-3 text-amber-700" />
            <span>{isRegister ? 'New Account Registration' : 'Secure Portal Access'}</span>
          </div>
          <h3 className="font-serif font-bold text-amber-900 text-2xl">
            {isRegister ? 'Sign Up for Bhavna Pooja Center' : 'Sign In to Bhavna Pooja Center'}
          </h3>
          <p className="text-xs text-stone-600">
            {isRegister
              ? 'Enter your details below to create your account'
              : 'Select role & enter your credentials below'}
          </p>
        </div>

        {/* Role Selector Tabs (Customer vs Admin) */}
        {!isRegister && (
          <div className="bg-stone-100 p-1.5 rounded-2xl border border-stone-200 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleRoleSelect('customer')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeRole === 'customer'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md font-black'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Customer Login</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('admin')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeRole === 'admin'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md font-black'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
              }`}
            >
              <Factory className="w-4 h-4" />
              <span>Admin Login</span>
            </button>
          </div>
        )}

        {error && (
          <div className="bg-rose-50 border border-rose-300 text-rose-700 p-3 rounded-xl text-xs text-center font-medium shadow-sm">
            {error}
          </div>
        )}

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {isRegister && (
            <div className="space-y-1">
              <label className="font-semibold text-stone-700 block">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-stone-700 block">
              {isRegister ? 'Email ID' : activeRole === 'admin' ? 'Admin Email Address' : 'Customer Email Address'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isRegister ? 'you@example.com' : activeRole === 'admin' ? 'admin@bhavnapooja.com' : 'customer@bhavnapooja.com'}
              className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
              required
            />
          </div>

          {isRegister && (
            <>
              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">Phone No</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Age</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700 block">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                    required
                  >
                    <option value="" disabled>Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-stone-700 block">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-stone-50 border border-stone-300 rounded-xl p-3 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-black rounded-xl shadow-lg transition-all active:scale-95 text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            {isRegister ? <UserPlus className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
            <span>
              {loading
                ? 'Validating...'
                : isRegister
                ? 'Create Account'
                : `Sign In as ${activeRole.toUpperCase()}`}
            </span>
          </button>
        </form>

        {/* Registered Credentials Helper Box (Login mode only) */}
        {!isRegister && (
          <div className="bg-amber-50/90 p-3.5 rounded-2xl border border-amber-200 text-[11px] space-y-1.5 shadow-sm">
            <div className="flex justify-between items-center text-stone-600">
              <span className="font-bold text-amber-900 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                <span>Active {activeRole.toUpperCase()} Credentials:</span>
              </span>
              <span className="font-mono text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                Preset Ready
              </span>
            </div>
            <p className="font-mono text-stone-700">
              Email: <strong className="text-amber-900">{email}</strong>
            </p>
            <p className="font-mono text-stone-700">
              Password: <strong className="text-amber-900">{password}</strong>
            </p>
          </div>
        )}

        {/* Switch Between Sign Up & Login */}
        <div className="text-center pt-1 border-t border-stone-200">
          <button
            type="button"
            onClick={() => handleModeSwitch(!isRegister)}
            className="text-xs text-amber-700 hover:text-amber-900 hover:underline font-bold"
          >
            {isRegister
              ? 'Already registered? Login here'
              : 'Need a new account? Sign Up here'}
          </button>
        </div>
      </div>
    </div>
  );
};

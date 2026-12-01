import React, { useState, useEffect } from 'react';
import { loginUser, registerUser, socialLoginUser, SocialProvider } from '../services/authService';
import { UserRole, UserProfile } from '../types';
import { User, UserPlus, X, Lock, KeyRound, Factory, ArrowLeft } from 'lucide-react';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z"
    />
  </svg>
);

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-stone-900" aria-hidden="true">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
  </svg>
);

const SOCIAL_DEFAULTS: Record<SocialProvider, { label: string; defaultName: string; defaultEmail: string }> = {
  google: {
    label: 'Google',
    defaultName: 'Atharva Ruparelia',
    defaultEmail: 'atharva.ruparelia@gmail.com'
  },
  facebook: {
    label: 'Facebook',
    defaultName: 'Bhavna Customer',
    defaultEmail: 'bhavna.customer@facebook.com'
  },
  apple: {
    label: 'Apple',
    defaultName: 'Bhavna Member',
    defaultEmail: 'member@icloud.com'
  }
};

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
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Social sign-in prompt state
  const [socialProvider, setSocialProvider] = useState<SocialProvider | null>(null);
  const [socialEmail, setSocialEmail] = useState('');
  const [socialPassword, setSocialPassword] = useState('');

  const clearAllFields = () => {
    setName('');
    setEmail('');
    setPhone('');
    setAge('');
    setGender('');
    setPassword('');
    setSocialEmail('');
    setSocialPassword('');
    setError('');
  };

  useEffect(() => {
    if (isOpen) {
      setIsRegister(initialMode === 'signup');
      setActiveRole('customer');
      setSocialProvider(null);
      clearAllFields();
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleOpenSocial = (provider: SocialProvider) => {
    setSocialProvider(provider);
    setSocialEmail('');
    setSocialPassword('');
    setError('');
  };

  const handleSocialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialProvider) return;
    setError('');
    const idLabel = socialProvider === 'apple' ? 'Apple ID' : 'Email ID';
    if (!socialEmail.trim() || !socialPassword.trim()) {
      setError(`Please enter your ${idLabel} and Password.`);
      return;
    }

    setLoading(true);
    try {
      const loggedProfile = await socialLoginUser(socialProvider, socialEmail, socialPassword);
      onSuccess(loggedProfile);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Social sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleModeSwitch = (registerMode: boolean) => {
    setIsRegister(registerMode);
    clearAllFields();
  };

  const handleRoleSelect = (selectedRole: UserRole) => {
    setActiveRole(selectedRole);
    setEmail('');
    setPassword('');
    setError('');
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
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white border-2 border-amber-300 text-stone-900 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl relative space-y-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-1.5 text-stone-500 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-full transition-colors"
          title="Close Modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-0.5 px-6">
          <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            <Lock className="w-3 h-3 text-amber-700" />
            <span>{isRegister ? 'New Account Registration' : 'Secure Portal Access'}</span>
          </div>
          <h3 className="font-serif font-bold text-amber-900 text-base sm:text-lg whitespace-nowrap">
            {isRegister ? 'Sign Up for Bhavna Pooja Center' : 'Sign In to Bhavna Pooja Center'}
          </h3>
          <p className="text-[11px] text-stone-600">
            {isRegister
              ? 'Enter your details below to create your account'
              : 'Select role & enter your credentials below'}
          </p>
        </div>

        {/* Social Provider Quick Sign-In Sub-View */}
        {socialProvider ? (
          <form onSubmit={handleSocialSubmit} className="space-y-3 text-xs" autoComplete="off">
            <button
              type="button"
              onClick={() => {
                setSocialProvider(null);
                setError('');
              }}
              className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-900 font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {isRegister ? 'Sign Up' : 'Login'}</span>
            </button>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50 border border-amber-200">
              <div className="w-9 h-9 rounded-xl bg-white border border-amber-200 flex items-center justify-center shadow-sm shrink-0">
                {socialProvider === 'google' && <GoogleIcon />}
                {socialProvider === 'facebook' && <FacebookIcon />}
                {socialProvider === 'apple' && <AppleIcon />}
              </div>
              <div>
                <h4 className="font-bold text-stone-900 text-sm">
                  Continue with {SOCIAL_DEFAULTS[socialProvider].label}
                </h4>
                <p className="text-[11px] text-stone-600">
                  Enter your {SOCIAL_DEFAULTS[socialProvider].label} profile details to sign in
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-300 text-rose-700 p-2.5 rounded-xl text-xs text-center font-medium shadow-sm">
                {error}
              </div>
            )}

            <div className="space-y-1">
              <label className="font-semibold text-stone-700 block">
                {socialProvider === 'apple' ? 'Apple ID' : 'Email ID'}
              </label>
              <input
                type="email"
                value={socialEmail}
                onChange={(e) => setSocialEmail(e.target.value)}
                placeholder={socialProvider === 'apple' ? 'Enter your Apple ID' : 'Enter your email ID'}
                autoComplete="off"
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-stone-700 block">Password</label>
              <input
                type="password"
                value={socialPassword}
                onChange={(e) => setSocialPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="new-password"
                className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-black rounded-xl shadow-lg transition-all active:scale-95 text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {loading
                  ? 'Signing In...'
                  : `Sign In with ${SOCIAL_DEFAULTS[socialProvider].label}`}
              </span>
            </button>
          </form>
        ) : (
          <>
            {/* Role Selector Tabs (Customer vs Admin) */}
            {!isRegister && (
              <div className="bg-stone-100 p-1 rounded-2xl border border-stone-200 grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => handleRoleSelect('customer')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    activeRole === 'customer'
                      ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md font-black'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Customer Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSelect('admin')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    activeRole === 'admin'
                      ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md font-black'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-white/80'
                  }`}
                >
                  <Factory className="w-3.5 h-3.5" />
                  <span>Admin Login</span>
                </button>
              </div>
            )}

            {error && (
              <div className="bg-rose-50 border border-rose-300 text-rose-700 p-2.5 rounded-xl text-xs text-center font-medium shadow-sm">
                {error}
              </div>
            )}

            {/* Form Inputs */}
            <form onSubmit={handleSubmit} className="space-y-2.5 text-xs" autoComplete="off">
              {isRegister ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-700 block">Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter full name"
                        autoComplete="off"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-stone-700 block">Phone No</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Enter phone number"
                        autoComplete="off"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-700 block">Age</label>
                      <input
                        type="number"
                        min={1}
                        max={120}
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        placeholder="Enter age"
                        autoComplete="off"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-stone-700 block">Gender</label>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500"
                        required
                      >
                        <option value="" disabled>Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-semibold text-stone-700 block">Email ID</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter email ID"
                        autoComplete="off"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-semibold text-stone-700 block">Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create password"
                        autoComplete="new-password"
                        className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                        required
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700 block">
                      {activeRole === 'admin' ? 'Admin Email Address' : 'Customer Email Address'}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email ID"
                      autoComplete="off"
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-stone-700 block">Password</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="new-password"
                      className="w-full bg-stone-50 border border-stone-300 rounded-xl px-3 py-2.5 text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-600 focus:bg-white focus:ring-1 focus:ring-amber-500 font-mono"
                      required
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-black rounded-xl shadow-lg transition-all active:scale-95 text-xs flex items-center justify-center gap-2 cursor-pointer mt-1"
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

            {/* Social Sign-In Buttons (Google, Facebook, Apple) - Sign Up & Customer Login only */}
            {(isRegister || activeRole === 'customer') && (
              <div className="space-y-2 pt-0.5">
                <div className="relative flex items-center justify-center">
                  <div className="border-t border-stone-200 w-full" />
                  <span className="bg-white px-3 text-[11px] font-semibold text-stone-500 whitespace-nowrap">
                    or continue with
                  </span>
                  <div className="border-t border-stone-200 w-full" />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenSocial('google')}
                    className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-stone-300 bg-white hover:bg-amber-50/60 hover:border-amber-400 transition-all shadow-sm cursor-pointer active:scale-95"
                    title="Sign in with Google"
                  >
                    <GoogleIcon />
                    <span className="text-[11px] font-bold text-stone-700">Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenSocial('facebook')}
                    className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-stone-300 bg-white hover:bg-blue-50/60 hover:border-blue-400 transition-all shadow-sm cursor-pointer active:scale-95"
                    title="Sign in with Facebook"
                  >
                    <FacebookIcon />
                    <span className="text-[11px] font-bold text-stone-700">Facebook</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenSocial('apple')}
                    className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 hover:border-stone-400 transition-all shadow-sm cursor-pointer active:scale-95"
                    title="Sign in with Apple"
                  >
                    <AppleIcon />
                    <span className="text-[11px] font-bold text-stone-700">Apple</span>
                  </button>
                </div>
              </div>
            )}

            {/* Switch Between Sign Up & Login */}
            <div className="text-center pt-2 border-t border-stone-200">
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
          </>
        )}
      </div>
    </div>
  );
};

import { UserProfile, UserRole } from '../types';

const AUTH_USER_KEY = 'bhavna_auth_session_v2';
const REGISTERED_USERS_KEY = 'bhavna_registered_users_v2';

export type SocialProvider = 'google' | 'facebook' | 'apple';

export interface RegisteredAccount {
  id: string;
  name: string;
  email: string;
  pass: string;
  role: UserRole;
  provider?: 'email' | SocialProvider;
  phone?: string;
  age?: number;
  gender?: string;
  address?: string;
  createdAt: number;
}

// Pre-seeded default valid accounts for testing
const INITIAL_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'usr-customer-01',
    name: 'Atharva Ruparelia',
    email: 'customer@bhavnapooja.com',
    pass: 'Customer@123',
    role: 'customer',
    phone: '9876543210',
    createdAt: Date.now() - 3600000 * 24
  },
  {
    id: 'usr-admin-01',
    name: 'Bhavna Shop Admin',
    email: 'admin@bhavnapooja.com',
    pass: 'Admin@123',
    role: 'admin',
    phone: '9967313319',
    createdAt: Date.now() - 3600000 * 48
  }
];

export function getRegisteredAccounts(): RegisteredAccount[] {
  try {
    const data = localStorage.getItem(REGISTERED_USERS_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('LocalStorage registered users error:', e);
  }
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(INITIAL_ACCOUNTS));
  return INITIAL_ACCOUNTS;
}

export function saveRegisteredAccounts(accounts: RegisteredAccount[]): void {
  try {
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.error('Save registered users error:', e);
  }
}

export const registerUser = async (
  name: string,
  email: string,
  pass: string,
  role: UserRole = 'customer',
  rollNumber?: string,
  phone?: string,
  age?: number,
  gender?: string
): Promise<UserProfile> => {
  const cleanEmail = email.trim().toLowerCase();
  const accounts = getRegisteredAccounts();

  const existing = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error('An account with this email address already exists. Please sign in instead.');
  }

  if (pass.length < 4) {
    throw new Error('Password must be at least 4 characters long.');
  }

  const newAcc: RegisteredAccount = {
    id: `usr-${Date.now()}`,
    name: name.trim() || 'Valued Customer',
    email: cleanEmail,
    pass: pass.trim(),
    role: role || 'customer',
    phone: phone?.trim() || '9876543210',
    age: age,
    gender: gender?.trim() || undefined,
    createdAt: Date.now()
  };

  saveRegisteredAccounts([...accounts, newAcc]);

  const profile: UserProfile = {
    id: newAcc.id,
    name: newAcc.name,
    email: newAcc.email,
    role: newAcc.role,
    phone: newAcc.phone,
    age: newAcc.age,
    gender: newAcc.gender,
    createdAt: newAcc.createdAt
  };

  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event('trustforge_auth_changed'));
  return profile;
};

export const loginUser = async (email: string, pass: string): Promise<UserProfile> => {
  const cleanEmail = email.trim().toLowerCase();
  const cleanPass = pass.trim();

  const accounts = getRegisteredAccounts();
  const match = accounts.find(
    (a) => a.email.toLowerCase() === cleanEmail && a.pass === cleanPass
  );

  if (!match) {
    throw new Error('Invalid email or password. Please check your credentials or register a new account.');
  }

  const profile: UserProfile = {
    id: match.id,
    name: match.name,
    email: match.email,
    role: match.role,
    provider: match.provider || 'email',
    phone: match.phone,
    age: match.age,
    gender: match.gender,
    address: match.address,
    createdAt: match.createdAt
  };

  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event('trustforge_auth_changed'));
  return profile;
};

export const socialLoginUser = async (
  provider: SocialProvider,
  identifier: string,
  pass: string
): Promise<UserProfile> => {
  const cleanEmail = identifier.trim().toLowerCase();
  const cleanPass = pass.trim();

  if (!cleanEmail || !cleanPass) {
    throw new Error('Please enter both your ID/email and password.');
  }

  const rawLocal = cleanEmail.split('@')[0] || provider;
  const derivedName = rawLocal
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ') || `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`;

  const accounts = getRegisteredAccounts();
  let match = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

  if (match) {
    if (match.pass.startsWith('oauth-')) {
      match = { ...match, pass: cleanPass, provider };
      saveRegisteredAccounts(accounts.map((a) => (a.id === match!.id ? match! : a)));
    } else if (match.pass !== cleanPass) {
      throw new Error('Invalid password for this account. Please try again.');
    }
  } else {
    match = {
      id: `usr-${provider}-${Date.now()}`,
      name: derivedName,
      email: cleanEmail,
      pass: cleanPass,
      role: 'customer',
      provider,
      createdAt: Date.now()
    };
    saveRegisteredAccounts([...accounts, match]);
  }

  const profile: UserProfile = {
    id: match.id,
    name: match.name,
    email: match.email,
    role: match.role,
    provider,
    phone: match.phone,
    age: match.age,
    gender: match.gender,
    address: match.address,
    createdAt: match.createdAt
  };

  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event('trustforge_auth_changed'));
  return profile;
};

export interface ProfileUpdatePayload {
  name: string;
  email?: string;
  phone?: string;
  age?: number;
  gender?: string;
  address?: string;
}

export const updateUserProfile = async (
  updates: ProfileUpdatePayload
): Promise<UserProfile> => {
  const current = getCurrentLocalProfile();
  if (!current) {
    throw new Error('You must be signed in to update your profile.');
  }

  const cleanName = updates.name.trim();
  if (!cleanName) {
    throw new Error('Full Name cannot be empty.');
  }

  const cleanEmail = (updates.email ?? current.email).trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('Email ID cannot be empty.');
  }

  const accounts = getRegisteredAccounts();
  const conflict = accounts.find(
    (a) => a.email.toLowerCase() === cleanEmail && a.id !== current.id
  );
  if (conflict) {
    throw new Error('Another account already uses this email address.');
  }

  const updatedProfile: UserProfile = {
    ...current,
    name: cleanName,
    email: cleanEmail,
    phone: updates.phone?.trim() || undefined,
    age: updates.age,
    gender: updates.gender?.trim() || undefined,
    address: updates.address?.trim() || undefined
  };

  const updatedAccounts = accounts.map((acc) =>
    acc.id === current.id
      ? {
          ...acc,
          name: updatedProfile.name,
          email: updatedProfile.email,
          phone: updatedProfile.phone,
          age: updatedProfile.age,
          gender: updatedProfile.gender,
          address: updatedProfile.address
        }
      : acc
  );
  saveRegisteredAccounts(updatedAccounts);

  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(updatedProfile));
  window.dispatchEvent(new Event('trustforge_auth_changed'));
  return updatedProfile;
};

export const logoutUser = async (): Promise<void> => {
  localStorage.removeItem(AUTH_USER_KEY);
  window.dispatchEvent(new Event('trustforge_auth_changed'));
};

export const getCurrentLocalProfile = (): UserProfile | null => {
  try {
    const data = localStorage.getItem(AUTH_USER_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.error('Local auth error:', e);
  }
  return null;
};

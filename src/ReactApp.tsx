import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';
import { listenToMenuItems, seedInitialMenuIfEmpty } from './services/menuService';
import { listenToStudentOrders } from './services/orderService';
import { MenuItem, Order, MainProductSection, PoojaSubCategory } from './types';

// Copper Yantra Platform Components & Nav
import { CopperHeader, ActiveAppView } from './components/CopperHeader';
import { YantraCatalogScreen } from './screens/student/YantraCatalogScreen';
import { AboutServicesPortfolioBlogPages } from './screens/info/AboutServicesPortfolioBlogPages';
import { OrderTrackingScreen } from './screens/student/OrderTrackingScreen';
import { FactoryBatchPortal } from './screens/admin/FactoryBatchPortal';
import { AdminDashboard } from './screens/admin/AdminDashboard';
import { AIChatbotModal } from './components/AIChatbotModal';

// Cart & Auth Modals
import { BiteJoyCartDrawer } from './components/BiteJoyCartDrawer';
import { BiteJoyAuthModal } from './components/BiteJoyAuthModal';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { Bot } from 'lucide-react';

export const ReactApp: React.FC = () => {
  const { firebaseUser, profile } = useAuth();
  const { items: cartItems } = useCart();
  const [currentView, setCurrentView] = useState<ActiveAppView>('home');
  const [selectedSection, setSelectedSection] = useState<MainProductSection>('All');
  const [selectedPoojaSubCategory, setSelectedPoojaSubCategory] = useState<PoojaSubCategory>('All');
  const [headerSearch, setHeaderSearch] = useState<string>('');

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [studentOrders, setStudentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Enforce Light Mode (remove any saved dark theme state)
  useEffect(() => {
    localStorage.removeItem('bpc_theme');
    document.documentElement.classList.remove('dark');
  }, []);

  // Seed initial Yantra products if empty and listen to catalog updates
  useEffect(() => {
    seedInitialMenuIfEmpty().catch(() => {});
    const unsub = listenToMenuItems((items) => {
      setMenuItems(items);
      setLoading(false);
    });
    return unsub;
  }, []);

  // Listen to customer orders
  useEffect(() => {
    const unsub = listenToStudentOrders(firebaseUser?.uid || 'guest-user', (orders) => {
      setStudentOrders(orders);
      if (!trackingOrderId && orders.length > 0) {
        setTrackingOrderId(orders[0].id);
      }
    });
    return unsub;
  }, [firebaseUser, trackingOrderId]);

  // If user is admin on load, navigate directly to Admin Dashboard
  useEffect(() => {
    if (profile?.role === 'admin') {
      setCurrentView('admin');
    }
  }, [profile]);

  // Handle successful checkout order creation
  const handleOrderSuccess = (order: Order) => {
    setTrackingOrderId(order.id);
    setCurrentView('tracking');
  };

  const activeTrackingId = trackingOrderId || (studentOrders.length > 0 ? studentOrders[0].id : null);

  const openWhatsApp = () => {
    const phoneNumber = '919967313319';
    const customerInfo = profile?.name ? ` My name is ${profile.name}.` : '';
    const message = encodeURIComponent(
      `Hello Bhavna Pooja Center, I have an inquiry regarding your Copper Yantras and Pooja essentials.${customerInfo}`
    );
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen font-sans flex flex-col selection:bg-amber-500 selection:text-stone-950 transition-colors duration-300 bg-amber-50/60 text-stone-900">
      {/* Top Application Header */}
      <CopperHeader
        activeView={currentView}
        onSelectView={(view) => {
          if (view === 'ai-assistant') {
            setAiChatOpen(true);
          } else {
            setCurrentView(view);
          }
        }}
        onSelectCategory={(sec, subCat) => {
          setHeaderSearch('');
          setSelectedSection(sec);
          setSelectedPoojaSubCategory(subCat || 'All');
          setCurrentView('catalog');
        }}
        searchValue={headerSearch}
        onSearch={(query) => {
          setHeaderSearch(query);
          setSelectedSection('All');
          setSelectedPoojaSubCategory('All');
          setCurrentView('catalog');
        }}
        onOpenCart={() => setCurrentView('cart')}
        onOpenAuth={(mode = 'login') => {
          setAuthMode(mode);
          setAuthOpen(true);
        }}
        hasActiveOrder={Boolean(activeTrackingId)}
        isDarkMode={false}
      />

      {/* Main View Router Container */}
      <main className="flex-1 w-full flex flex-col justify-start">
        {currentView === 'catalog' && (
          <YantraCatalogScreen
            menuItems={menuItems}
            loading={loading}
            onOpenCart={() => setCurrentView('cart')}
            initialSection={selectedSection}
            initialPoojaSubCategory={selectedPoojaSubCategory}
            initialSearchQuery={headerSearch}
            onSearchChange={setHeaderSearch}
            isDarkMode={false}
          />
        )}

        {currentView === 'cart' && (
          <BiteJoyCartDrawer
            isOpen={true}
            onClose={() => setCurrentView('catalog')}
            onGoHome={() => setCurrentView('home')}
            onOrderSuccess={handleOrderSuccess}
            onRequireAuth={() => {
              setAuthMode('login');
              setAuthOpen(true);
            }}
            isDarkMode={false}
          />
        )}

        {(currentView === 'home' ||
          currentView === 'about' ||
          currentView === 'services' ||
          currentView === 'portfolio' ||
          currentView === 'blog') && (
          <AboutServicesPortfolioBlogPages
            currentView={currentView}
            onSelectView={setCurrentView}
            onSelectCategory={(sec, subCat) => {
              setHeaderSearch('');
              setSelectedSection(sec);
              setSelectedPoojaSubCategory(subCat || 'All');
              setCurrentView('catalog');
            }}
            featuredItems={menuItems}
            onOpenCart={() => setCurrentView('cart')}
            onOpenAiChat={() => setAiChatOpen(true)}
          />
        )}

        {currentView === 'tracking' && (
          <OrderTrackingScreen
            orderId={activeTrackingId}
            onBackToMenu={() => setCurrentView('catalog')}
            isDarkMode={false}
          />
        )}

        {currentView === 'factory-batch' && <FactoryBatchPortal isDarkMode={false} />}

        {currentView === 'admin' && <AdminDashboard isDarkMode={false} />}
      </main>

      {/* Floating Action Buttons (AI Advisor + WhatsApp below) */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5 sm:gap-3">
        {/* Floating AI Chatbot Button */}
        <button
          onClick={() => setAiChatOpen(true)}
          className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white p-3 sm:p-3.5 rounded-full shadow-2xl border-2 border-amber-300/80 flex items-center group transition-all hover:scale-105 active:scale-95"
          title="Open AI Yantra Advisor"
        >
          <Bot className="w-5 h-5 sm:w-6 sm:h-6 text-white shrink-0" />
          <span className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-xs group-hover:opacity-100 group-hover:ml-2 group-hover:pr-1 transition-all duration-300 ease-in-out whitespace-nowrap text-xs font-bold">
            Ask AI Yantra Advisor
          </span>
        </button>

        {/* Floating WhatsApp Button (Below AI Chatbot) */}
        <button
          onClick={openWhatsApp}
          className="bg-[#25D366] hover:bg-[#20ba5a] text-white p-3 sm:p-3.5 rounded-full shadow-2xl border-2 border-white/80 flex items-center group transition-all hover:scale-105 active:scale-95"
          title="Chat on WhatsApp"
        >
          <WhatsAppIcon className="w-5 h-5 sm:w-6 sm:h-6 fill-white shrink-0" />
          <span className="max-w-0 opacity-0 overflow-hidden group-hover:max-w-xs group-hover:opacity-100 group-hover:ml-2 group-hover:pr-1 transition-all duration-300 ease-in-out whitespace-nowrap text-xs font-bold">
            Chat on WhatsApp
          </span>
        </button>
      </div>

      {/* AI Assistant Chatbot Modal */}
      <AIChatbotModal isOpen={aiChatOpen} onClose={() => setAiChatOpen(false)} />

      {/* Auth Modal */}
      <BiteJoyAuthModal
        isOpen={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onSuccess={(loggedProfile) => {
          setAuthOpen(false);
          if (loggedProfile.role === 'admin') {
            setCurrentView('admin');
          } else if (cartItems.length > 0) {
            setCurrentView('cart');
          } else {
            setCurrentView('catalog');
          }
        }}
      />
    </div>
  );
};

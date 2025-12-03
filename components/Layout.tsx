import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { Home, CheckSquare, Gift, Wallet, Users, Sun, Moon, ShieldCheck, Lock, X, Copy, Bell, CheckCircle, XCircle, Info, KeyRound, Headset, MessageCircle, Gamepad2, Edit2, LogOut, ChevronRight, Check, Banknote } from 'lucide-react';
import AdminModal from '../pages/Admin';
import Button from './ui/Button';
import Modal from './Modal';
import { CONSTANTS } from '../types';

const CustomerSupportButton = ({ onClick }: { onClick: () => void }) => {
  const [isFixed, setIsFixed] = useState(true);
  const [position, setPosition] = useState({ x: 10, y: 10 }); // Relative to parent
  const buttonRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasLongPress = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    hasMoved.current = false;
    wasLongPress.current = false;
    startPos.current = { x: e.clientX - position.x, y: e.clientY - position.y };
    
    // Long press to toggle fix/unfix
    longPressTimer.current = setTimeout(() => {
        if (!hasMoved.current) {
            if (navigator.vibrate) navigator.vibrate(50);
            setIsFixed(prev => !prev);
            wasLongPress.current = true;
            isDragging.current = false; // Stop dragging logic if mode switched
        }
    }, 2000);
    
    // Capture pointer
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || isFixed) return;
    
    const newX = e.clientX - startPos.current.x;
    const newY = e.clientY - startPos.current.y;
    
    // Check if actually moved more than threshold
    if (Math.abs(newX - position.x) > 5 || Math.abs(newY - position.y) > 5) {
        hasMoved.current = true;
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    }
    
    // Boundary checks (Global when fixed/dragged)
    const maxX = window.innerWidth - 50;
    const maxY = window.innerHeight - 100;
    
    setPosition({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY))
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
    }
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    
    // If it was just a tap (didn't move much AND wasn't a long press), trigger click
    if (!hasMoved.current && !wasLongPress.current) {
        onClick();
    }
  };

  // When 'isFixed' is true, we use absolute positioning relative to the ProfileCard
  // When 'isFixed' is false, we use fixed positioning relative to the viewport
  const style: React.CSSProperties = isFixed 
    ? { position: 'absolute', top: '10px', left: '10px', zIndex: 40 } 
    : { position: 'fixed', left: `${position.x}px`, top: `${position.y}px`, zIndex: 100, touchAction: 'none' };

  return (
    <div 
        ref={buttonRef}
        style={style}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={`w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-colors cursor-pointer ${
            isFixed 
            ? 'bg-white dark:bg-dark-card text-primary border border-gray-200 dark:border-gray-600' 
            : 'bg-primary text-white border-2 border-white'
        }`}
    >
        <Headset size={18} />
    </div>
  );
};

const Header = () => {
  const { theme, toggleTheme, isAdmin, loginAdmin, currentUser, markNotificationsAsRead, adminState } = useApp();
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPinCheckOpen, setIsPinCheckOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  
  // Login State
  const [passcode, setPasscode] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  // Pin Check State
  const [checkPin, setCheckPin] = useState('');
  const [checkPinError, setCheckPinError] = useState('');

  // Admin Access (Triple Click)
  const [clickCount, setClickCount] = useState(0);
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const config = adminState.appConfig;

  const handleAdminClick = () => {
      setClickCount(prev => prev + 1);
      
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickTimerRef.current = setTimeout(() => {
          setClickCount(0);
      }, 500); // Reset count if not clicked fast enough

      if (clickCount + 1 >= 3) {
          setClickCount(0);
          if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
          
          if (isAdmin) {
              setIsPinCheckOpen(true);
          } else {
              setIsLoginOpen(true);
          }
      }
  };

  const handleLogin = () => {
    const result = loginAdmin(passcode, pin);
    if (result.success) {
      setIsLoginOpen(false);
      setPasscode('');
      setPin('');
      setError('');
      // Auto open admin panel after successful login
      setIsAdminOpen(true);
    } else {
      setError(result.message);
    }
  };

  const handlePinCheck = () => {
      if (checkPin === adminState.adminPin) {
          setIsPinCheckOpen(false);
          setCheckPin('');
          setIsAdminOpen(true);
      } else {
          setCheckPinError("Incorrect PIN");
      }
  };

  const unreadCount = currentUser?.notifications?.filter(n => n.isNew).length || 0;

  const handleNotifClick = () => {
      setIsNotifOpen(true);
      markNotificationsAsRead();
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 max-w-md mx-auto h-32 bg-primary rounded-b-[35px] shadow-lg z-40 px-6 flex items-start pt-6 justify-between">
        
        {/* Left Side: Admin Icon (Triple Click) */}
        <div className="relative z-10">
            <button 
                onClick={handleAdminClick}
                className={`p-1.5 rounded-full transition-all duration-300 ${isAdmin ? 'text-green-300 bg-white/10' : 'text-white/60 hover:text-white bg-white/10'}`}
            >
                {isAdmin ? <ShieldCheck size={18} /> : <Lock size={18} />}
            </button>
        </div>

        {/* Center: iOS Dynamic Island (Replaces Title) */}
        {/* Positioned absolutely in the center top */}
        <div 
            onClick={handleNotifClick}
            className={`absolute top-4 left-1/2 -translate-x-1/2 h-[36px] bg-black shadow-2xl rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer z-50 overflow-hidden ${unreadCount > 0 ? 'w-[140px] px-1' : 'w-[120px] px-3'}`}
        >
            <div className="flex items-center gap-2">
                {unreadCount > 0 ? (
                    <>
                        <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center animate-pulse shadow-md shadow-red-500/50">
                            <Bell size={10} className="text-white fill-current" />
                        </div>
                        <span className="text-xs font-bold text-white whitespace-nowrap">
                            {unreadCount} Message{unreadCount > 1 ? 's' : ''}
                        </span>
                    </>
                ) : (
                    <span className="text-sm font-bold text-white tracking-tight truncate max-w-[100px]">
                        {config.appName}
                    </span>
                )}
            </div>
            
            {/* Glossy Effect overlay */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none"></div>
        </div>

        {/* Right Side: Theme Only (Notification Removed) */}
        <div className="flex gap-2 items-center z-10">
            <button onClick={toggleTheme} className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors">
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
        </div>
      </div>

      {/* Admin Login Modal */}
      <Modal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} title="Admin Access">
        <div className="space-y-4 pt-1">
          {/* Improved Input Styling with mt-1 for focus ring visibility */}
          <div className="px-1">
              <input 
                type="password" 
                placeholder="Passcode" 
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
              />
          </div>
          <div className="px-1">
              <input 
                type="password" 
                placeholder="PIN" 
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={pin}
                onChange={e => setPin(e.target.value)}
              />
          </div>
          {error && <p className="text-red-500 text-sm font-medium px-1">{error}</p>}
          <Button fullWidth onClick={handleLogin}>Login</Button>
        </div>
      </Modal>

      {/* Admin Security Check Modal */}
      <Modal isOpen={isPinCheckOpen} onClose={() => setIsPinCheckOpen(false)} title="Security Check">
          <div className="space-y-4 text-center pt-1">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-500 mb-2">
                  <ShieldCheck size={24} />
              </div>
              <p className="text-sm text-gray-500">Please enter your 4-digit PIN to access the dashboard.</p>
               <div className="px-1">
                   <input 
                    type="password" 
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="Enter PIN" 
                    maxLength={4}
                    autoFocus
                    className="w-full text-center text-2xl tracking-widest p-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={checkPin}
                    onChange={e => { setCheckPin(e.target.value); setCheckPinError(''); }}
                  />
               </div>
              {checkPinError && <p className="text-red-500 text-sm font-medium">{checkPinError}</p>}
              <Button fullWidth onClick={handlePinCheck}>Access Dashboard</Button>
          </div>
      </Modal>

      {/* Notifications Modal */}
      <Modal isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} title="Notifications">
          <div className="space-y-3">
              {(!currentUser?.notifications || currentUser.notifications.length === 0) && (
                  <p className="text-center text-gray-400 py-6">No notifications yet.</p>
              )}
              {currentUser?.notifications?.slice().reverse().map((notif) => (
                  <div key={notif.id} className={`p-3 rounded-xl border flex gap-3 ${notif.isNew ? 'bg-blue-50 border-blue-100 dark:bg-blue-900/20 dark:border-blue-800' : 'bg-white border-gray-100 dark:bg-dark-card dark:border-gray-700'}`}>
                      <div className={`mt-1 min-w-[24px] h-6 rounded-full flex items-center justify-center ${
                          notif.type === 'approved' ? 'bg-green-100 text-green-600' : 
                          notif.type === 'rejected' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                          {notif.type === 'approved' ? <CheckCircle size={14} /> : 
                           notif.type === 'rejected' ? <XCircle size={14} /> : <Info size={14} />}
                      </div>
                      <div>
                          <p className="text-sm text-gray-800 dark:text-white">{notif.message}</p>
                          <p className="text-[10px] text-gray-400 mt-1">{new Date(notif.date).toLocaleString()}</p>
                      </div>
                  </div>
              ))}
          </div>
      </Modal>

      <AdminModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
    </>
  );
};

const ProfileCard = () => {
  const { currentUser, updateUserName, adminState } = useApp();
  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!currentUser) return null;

  // Use Dynamic Config for limits
  const config = adminState.appConfig;

  const handleUpdateName = () => {
      if (newName.trim()) {
          updateUserName(newName.trim());
          setIsEditNameOpen(false);
      }
  };
  
  const handleCopyUid = () => {
      navigator.clipboard.writeText(currentUser.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };
  
  // Calculate Ads Left for Today
  const totalWatchedToday = (currentUser.adsWatchedAdsterra || 0) + 
                            (currentUser.adsWatchedPropeller || 0) + 
                            (currentUser.adsWatchedEvadav || 0) + 
                            (currentUser.adsWatchedAdmaven || 0);
  
  const dailyLimit = config.limitAdsterra + config.limitPropeller + config.limitEvadav + config.limitAdmaven; 
  const leftToday = Math.max(0, dailyLimit - totalWatchedToday);
  
  // Lifetime Total
  const lifetimeTotal = (currentUser.totalAdsWatchedAdsterra || 0) + 
                        (currentUser.totalAdsWatchedPropeller || 0) + 
                        (currentUser.totalAdsWatchedEvadav || 0) + 
                        (currentUser.totalAdsWatchedAdmaven || 0);

  return (
    <>
        <div className="fixed top-[85px] left-0 right-0 max-w-md mx-auto z-50 px-6">
            <div className="bg-white dark:bg-dark-card rounded-2xl shadow-xl p-3 border border-gray-100 dark:border-gray-700 relative z-50">
                
                {/* --- ICONS --- */}
                {/* Support Icon (Top Left) */}
                <CustomerSupportButton onClick={() => setIsSupportModalOpen(true)} />

                {/* Game Icon (Top Right) */}
                <div 
                    onClick={() => setIsGameModalOpen(true)}
                    className="absolute top-2 right-2 w-9 h-9 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-500 flex items-center justify-center cursor-pointer hover:bg-purple-100 transition-colors border border-purple-100 dark:border-purple-800"
                >
                    <Gamepad2 size={18} />
                </div>
                {/* -------------- */}

                <div className="flex flex-col items-center pt-2 pb-1">
                    {/* Profile Image - Overlapping Top */}
                    <div className="w-14 h-14 rounded-full p-1 bg-gradient-to-r from-primary to-secondary shadow-lg -mt-10 mb-2 bg-white dark:bg-dark-card z-50">
                        <img src={currentUser.photoUrl} alt="Profile" className="w-full h-full rounded-full bg-white object-cover" />
                    </div>
                    
                    {/* Username (Editable) */}
                    <div 
                        onClick={() => setIsEditNameOpen(true)}
                        className="flex items-center gap-2 mb-1 cursor-pointer group"
                    >
                        <h2 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-1">
                            {currentUser.name} 
                            {currentUser.name.includes('Admin') && <ShieldCheck size={14} className="text-blue-500" />}
                        </h2>
                        <Edit2 size={12} className="text-gray-400 group-hover:text-primary" />
                    </div>

                    {/* UID (9 Digits) - No Border */}
                    <div className="flex items-center gap-1.5 mb-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                            UID: {currentUser.uid}
                        </span>
                        <button 
                            onClick={handleCopyUid}
                            className="text-gray-400 hover:text-primary transition-colors p-0.5"
                        >
                            {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                        </button>
                    </div>

                    {/* Balance with Icon - No Border, Smaller Text */}
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <div className="bg-primary/10 p-1.5 rounded-full text-primary">
                            <Banknote size={16} />
                        </div>
                        <div className="text-xl font-black text-primary">
                            {config.currencySymbol} {currentUser.points.toFixed(2)} Taka
                        </div>
                    </div>
                    
                    {/* Stats Grid - Reordered (Today, Left, Total) */}
                    <div className="grid grid-cols-3 gap-2 w-full px-1">
                        {/* 1. Today (Left) */}
                        <div className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50">
                            <span className="text-[9px] uppercase font-bold text-gray-400 mb-0.5">Today</span>
                            <span className="text-sm font-black text-gray-700 dark:text-gray-200">{totalWatchedToday}</span>
                        </div>

                         {/* 2. Left (Center) */}
                        <div className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50">
                            <span className="text-[9px] uppercase font-bold text-gray-400 mb-0.5">Left</span>
                            <span className="text-sm font-black text-accent">{leftToday}</span>
                        </div>
                        
                        {/* 3. Total (Right) */}
                        <div className="flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50">
                            <span className="text-[9px] uppercase font-bold text-gray-400 mb-0.5">Total</span>
                            <span className="text-sm font-black text-secondary">{lifetimeTotal}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Edit Name Modal */}
        <Modal isOpen={isEditNameOpen} onClose={() => setIsEditNameOpen(false)} title="Edit Profile">
            <div className="space-y-4">
                <input 
                    type="text" 
                    value={newName} 
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full p-3 rounded-lg border border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button fullWidth onClick={handleUpdateName}>Save Changes</Button>
            </div>
        </Modal>

        {/* Game Coming Soon Modal */}
        <Modal isOpen={isGameModalOpen} onClose={() => setIsGameModalOpen(false)} title="Play Games">
            <div className="text-center py-8">
                <Gamepad2 size={48} className="mx-auto text-purple-300 mb-4" />
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Coming Soon!</h3>
                <p className="text-gray-500 text-sm">Exciting games are on the way.<br/>Stay tuned for updates.</p>
            </div>
        </Modal>

        {/* Customer Support Modal */}
        <Modal isOpen={isSupportModalOpen} onClose={() => setIsSupportModalOpen(false)} title="Help & Support">
             <div className="text-center py-4 space-y-4">
                 <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                     <Headset size={32} />
                 </div>
                 <p className="text-sm text-gray-600 dark:text-gray-300 px-4">
                     If you are facing any issues with withdrawals, tasks, or account access, please contact our support team.
                 </p>
                 <a 
                    href={config.telegramSupportLink} // Dynamic Link
                    target="_blank" 
                    rel="noreferrer"
                    className="block w-full py-3 rounded-xl font-bold text-white shadow-lg shadow-green-500/30 transition-transform active:scale-95 !bg-green-500 hover:!bg-green-600"
                 >
                     Support
                 </a>
             </div>
        </Modal>
    </>
  );
};

const Navigation = () => {
  const { activeTab, setActiveTab } = useApp();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'tasks', icon: CheckSquare, label: 'Tasks' },
    { id: 'bonus', icon: Gift, label: 'Bonus' },
    { id: 'withdraw', icon: Wallet, label: 'Withdraw' },
    { id: 'referral', icon: Users, label: 'Referral' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white dark:bg-dark-card border-t border-gray-100 dark:border-gray-700 pb-safe pt-2 px-6 shadow-[0_-5px_10px_rgba(0,0,0,0.02)] z-30">
      <div className="flex justify-between items-center mb-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-primary -translate-y-1' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-primary/10' : 'bg-transparent'}`}>
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] font-medium ${isActive ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen relative max-w-md mx-auto bg-light-bg dark:bg-dark-bg shadow-2xl overflow-hidden flex flex-col">
      <Header />
      <ProfileCard />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 pt-[260px] pb-24">
        {children}
      </main>
      <Navigation />
    </div>
  );
};
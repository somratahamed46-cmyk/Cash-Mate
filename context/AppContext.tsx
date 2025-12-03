import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, AdminState, CONSTANTS, WithdrawalRequest, Wallet, Notification, DynamicBonus, BonusRequest, AppConfig } from '../types';
import * as storage from '../services/storage';

interface AppContextType {
  currentUser: User | null;
  adminState: AdminState;
  isAdmin: boolean;
  theme: 'light' | 'dark';
  isLoading: boolean;
  activeTab: string;
  
  // Actions
  toggleTheme: () => void;
  setActiveTab: (tab: string) => void;
  updateUserName: (name: string) => void;
  watchAd: (type: 'adsterra' | 'propeller' | 'evadav' | 'admaven') => Promise<boolean>;
  claimBonus: (channelId: string, reward: number) => void;
  claimSpecialBonus: (bonusId: string, title: string, reward: number) => void;
  submitBonusRequest: (bonusId: string, bonusTitle: string, bonusAmount: number) => void;
  addWallet: (name: string, method: 'nagad' | 'bkash', number: string) => void;
  deleteWallet: (id: string, method: 'nagad' | 'bkash') => void;
  selectWallet: (id: string, method: 'nagad' | 'bkash') => void;
  requestWithdrawal: (amount: number) => { success: boolean; message: string };
  applyReferralCode: (code: string) => { success: boolean; message: string };
  markNotificationsAsRead: () => void;
  
  // Admin Actions
  loginAdmin: (passcode: string, pin: string) => { success: boolean; message: string };
  updateAdminCredentials: (oldPass: string, newPass: string, newPin: string) => { success: boolean; message: string };
  updateAppConfig: (newConfig: AppConfig) => void;
  toggleMaintenance: () => void;
  toggleTaskMaintenance: () => void;
  toggleWithdrawalMaintenance: () => void;
  banUser: (deviceId: string) => void;
  handleWithdrawalAction: (requestId: string, status: 'Approved' | 'Rejected') => void;
  handleBonusRequestAction: (requestId: string, status: 'Approved' | 'Rejected') => void;
  getAllUsers: () => User[];
  getAllAccounts: () => User[];
  removeAdminDevice: (deviceId: string) => void;
  sendBroadcastNotification: (message: string, senderDeviceId?: string) => void;
  addDynamicBonus: (bonus: Omit<DynamicBonus, 'id' | 'date'>) => void;
  deleteDynamicBonus: (id: string) => void;
  refreshData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [adminState, setAdminState] = useState<AdminState>(storage.loadAdminState());
  const [theme, setTheme] = useState<'light' | 'dark'>(storage.loadTheme());
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');

  const deviceId = storage.getDeviceId();

  const loadUserData = useCallback(() => {
    const allUsers = storage.loadAllUsers();
    let user = allUsers[deviceId];
    
    // Get Config from state to replace constants
    const config = adminState.appConfig;

    // Check if user is an admin
    const adminDevice = adminState.adminDevices.find(d => d.deviceId === deviceId);
    
    if (adminDevice) {
       const resolvedName = (user?.name && user.name !== 'New User') ? user.name : `Admin ${adminDevice.role}`;

       user = {
         ...(user || {}),
         deviceId,
         name: resolvedName,
         uid: adminDevice.uid,
         points: user?.points || 0,
         photoUrl: user?.photoUrl || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png',
         wallets: user?.wallets || { nagad: [], bkash: [] },
         withdrawals: user?.withdrawals || [],
         referredUsers: user?.referredUsers || [],
         notifications: user?.notifications || [],
         // Initialize Ad Counters
         adsWatchedAdsterra: 0,
         adsWatchedPropeller: 0,
         adsWatchedEvadav: 0,
         adsWatchedAdmaven: 0,
         totalAdsWatchedAdsterra: user?.totalAdsWatchedAdsterra || 0,
         totalAdsWatchedPropeller: user?.totalAdsWatchedPropeller || 0,
         totalAdsWatchedEvadav: user?.totalAdsWatchedEvadav || 0,
         totalAdsWatchedAdmaven: user?.totalAdsWatchedAdmaven || 0,

         claimedBonuses: user?.claimedBonuses || [],
         referralCode: user?.referralCode || storage.generateUniqueId('REF'),
         referredBy: null,
         pendingReferralEarning: 0,
         totalReferralEarning: 0,
         lastCommissionProcessed: null,
         lastAdWatchDate: null,
         lastVisit: new Date().toISOString(),
         selectedWallet: null,
       };
    } else if (!user) {
      // --- NEW USER CREATION & AUTO REFERRAL LOGIC ---
      const urlParams = new URLSearchParams(window.location.search);
      const startParam = urlParams.get('start');

      user = {
        deviceId,
        uid: storage.generateNumericId(), 
        name: 'New User',
        photoUrl: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png',
        points: config.referralBonusReferee, // DYNAMIC CONFIG
        
        adsWatchedAdsterra: 0,
        adsWatchedPropeller: 0,
        adsWatchedEvadav: 0,
        adsWatchedAdmaven: 0,
        totalAdsWatchedAdsterra: 0,
        totalAdsWatchedPropeller: 0,
        totalAdsWatchedEvadav: 0,
        totalAdsWatchedAdmaven: 0,

        lastAdWatchDate: null,
        claimedBonuses: [],
        referralCode: storage.generateUniqueId('REF'),
        referredBy: null,
        referredUsers: [],
        pendingReferralEarning: 0,
        totalReferralEarning: 0,
        lastCommissionProcessed: null,
        wallets: { nagad: [], bkash: [] },
        selectedWallet: null,
        withdrawals: [],
        lastVisit: new Date().toISOString(),
        notifications: [{
          id: storage.generateUniqueId('n_'),
          type: 'info',
          message: config.welcomeMessage || 'Welcome to Cash Mate!', // DYNAMIC WELCOME
          date: new Date().toISOString(),
          isNew: true
        }],
      };

      // Auto-Link Referral if 'start' param exists
      if (startParam) {
          const referrerKey = Object.keys(allUsers).find(key => allUsers[key].referralCode === startParam);
          if (referrerKey) {
              const referrer = allUsers[referrerKey];
              
              // Update Referrer (Dynamic Bonus)
              referrer.points += config.referralBonusReferrer;
              referrer.totalReferralEarning = (referrer.totalReferralEarning || 0) + config.referralBonusReferrer;
              referrer.referredUsers.push({ name: user.name, uid: user.uid, referralCode: user.referralCode });
              
              if(!referrer.notifications) referrer.notifications = [];
              referrer.notifications.push({
                  id: storage.generateUniqueId('n_'),
                  type: 'info',
                  message: `New referral: ${user.name} joined via link. You earned ৳${config.referralBonusReferrer}.`,
                  date: new Date().toISOString(),
                  isNew: true
              });
              
              // Update New User (Link them)
              user.referredBy = startParam;
              
              // Save Referrer Changes
              allUsers[referrerKey] = referrer;
          }
      }

      allUsers[deviceId] = user;
      storage.saveAllUsers(allUsers);
    } else {
      // Logic for existing users
      const lastDate = user.lastAdWatchDate ? new Date(user.lastAdWatchDate) : null;
      const today = new Date();
      if (!lastDate || lastDate.toDateString() !== today.toDateString()) {
        user.adsWatchedAdsterra = 0;
        user.adsWatchedPropeller = 0;
        user.adsWatchedEvadav = 0;
        user.adsWatchedAdmaven = 0;
      }
      user.lastVisit = new Date().toISOString();
      if (!user.notifications) user.notifications = [];
      
      // Initialize new fields
      if (user.adsWatchedPropeller === undefined) user.adsWatchedPropeller = 0;
      if (user.adsWatchedEvadav === undefined) user.adsWatchedEvadav = 0;
      if (user.adsWatchedAdmaven === undefined) user.adsWatchedAdmaven = 0;
      if (user.totalAdsWatchedPropeller === undefined) user.totalAdsWatchedPropeller = 0;
      if (user.totalAdsWatchedEvadav === undefined) user.totalAdsWatchedEvadav = 0;
      if (user.totalAdsWatchedAdmaven === undefined) user.totalAdsWatchedAdmaven = 0;

      if (user.pendingReferralEarning === undefined) user.pendingReferralEarning = 0;
      if (user.totalReferralEarning === undefined) user.totalReferralEarning = user.referredUsers.length * config.referralBonusReferrer;
      
      // --- 1 AM COMMISSION PROCESSING LOGIC ---
      const now = new Date();
      // Set cutoff time to Today at 1:00 AM
      const cutoffTime = new Date();
      cutoffTime.setHours(1, 0, 0, 0);

      // Last processed date (default to epoch if null)
      const lastProcessed = user.lastCommissionProcessed ? new Date(user.lastCommissionProcessed) : new Date(0);

      if (now > cutoffTime && lastProcessed < cutoffTime) {
          if (user.pendingReferralEarning > 0) {
              const payAmount = user.pendingReferralEarning;
              user.points += payAmount;
              user.totalReferralEarning += payAmount;
              
              user.notifications.push({
                  id: storage.generateUniqueId('comm_day_'),
                  type: 'info',
                  message: `Daily Referral Commission Added: ৳${payAmount.toFixed(2)}`,
                  date: new Date().toISOString(),
                  isNew: true
              });
              
              user.pendingReferralEarning = 0;
          }
          user.lastCommissionProcessed = now.toISOString();
      }
      // ---------------------------------------

      allUsers[deviceId] = user;
      storage.saveAllUsers(allUsers);
    }

    setCurrentUser(user);
    setIsLoading(false);
  }, [adminState, deviceId]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    storage.saveTheme(newTheme);
  };

  const updateUserName = (name: string) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, name };
    const allUsers = storage.loadAllUsers();
    if (!allUsers[deviceId]) {
        allUsers[deviceId] = updatedUser;
    } else {
        allUsers[deviceId].name = name;
    }
    
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);
  };

  const watchAd = async (type: 'adsterra' | 'propeller' | 'evadav' | 'admaven'): Promise<boolean> => {
    // Check Task Maintenance (FOR EVERYONE)
    if (adminState.maintenanceTask) {
        alert("Tasks are currently under maintenance.");
        return Promise.resolve(false);
    }

    return new Promise((resolve) => {
        const config = adminState.appConfig; // DYNAMIC
        
        // Open Direct Link if configured
        let link = '';
        if (type === 'adsterra' && config.linkAdsterra) link = config.linkAdsterra;
        if (type === 'propeller' && config.linkPropeller) link = config.linkPropeller;
        if (type === 'evadav' && config.linkEvadav) link = config.linkEvadav;
        if (type === 'admaven' && config.linkAdmaven) link = config.linkAdmaven;
        
        if (link) {
            window.open(link, '_blank');
        }

      setTimeout(() => {
        if (!currentUser) {
            resolve(false);
            return;
        }

        let points = 0;
        const updatedUser = { ...currentUser };

        if (type === 'adsterra') {
            points = config.pointsAdsterra;
            updatedUser.adsWatchedAdsterra++;
            updatedUser.totalAdsWatchedAdsterra++;
        } else if (type === 'propeller') {
            points = config.pointsPropeller;
            updatedUser.adsWatchedPropeller++;
            updatedUser.totalAdsWatchedPropeller++;
        } else if (type === 'evadav') {
            points = config.pointsEvadav;
            updatedUser.adsWatchedEvadav++;
            updatedUser.totalAdsWatchedEvadav++;
        } else if (type === 'admaven') {
            points = config.pointsAdmaven;
            updatedUser.adsWatchedAdmaven++;
            updatedUser.totalAdsWatchedAdmaven++;
        }

        updatedUser.points += points;
        updatedUser.lastAdWatchDate = new Date().toISOString();

        if(!updatedUser.notifications) updatedUser.notifications = [];
        updatedUser.notifications.push({
            id: storage.generateUniqueId('n_'),
            type: 'info',
            message: `You earned ৳${points} from watching an ad.`,
            date: new Date().toISOString(),
            isNew: true
        });

        const allUsers = storage.loadAllUsers();

        // --- Referral Commission Logic ---
        if (updatedUser.referredBy) {
            const referrerId = Object.keys(allUsers).find(key => allUsers[key].referralCode === updatedUser.referredBy);
            
            if (referrerId && allUsers[referrerId]) {
                const referrer = allUsers[referrerId];
                const commission = config.referralCommissionPerAd; // DYNAMIC

                referrer.pendingReferralEarning = (referrer.pendingReferralEarning || 0) + commission;
                allUsers[referrerId] = referrer;
            }
        }
        // ---------------------------------

        allUsers[deviceId] = updatedUser;
        storage.saveAllUsers(allUsers);
        setCurrentUser(updatedUser);
        resolve(true);
      }, 3000);
    });
  };

  const claimBonus = (channelId: string, reward: number) => {
    if (!currentUser) return;
    if (currentUser.claimedBonuses.includes(channelId)) return;

    const updatedUser = {
      ...currentUser,
      points: currentUser.points + reward,
      claimedBonuses: [...currentUser.claimedBonuses, channelId]
    };
    
    if(!updatedUser.notifications) updatedUser.notifications = [];
    updatedUser.notifications.push({
        id: storage.generateUniqueId('n_'),
        type: 'info',
        message: `You claimed a bonus of ৳${reward}.`,
        date: new Date().toISOString(),
        isNew: true
    });

    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);

    const currentAdminState = storage.loadAdminState();
    const newAdminState = {
        ...currentAdminState,
        totalBonusPaid: (currentAdminState.totalBonusPaid || 0) + reward
    };
    setAdminState(newAdminState);
    storage.saveAdminState(newAdminState);
  };

  const claimSpecialBonus = (bonusId: string, title: string, reward: number) => {
    if (!currentUser) return;
    if (currentUser.claimedBonuses.includes(bonusId)) return;

    const updatedUser = {
      ...currentUser,
      points: currentUser.points + reward,
      claimedBonuses: [...currentUser.claimedBonuses, bonusId]
    };
    
    if(!updatedUser.notifications) updatedUser.notifications = [];
    updatedUser.notifications.push({
        id: storage.generateUniqueId('n_'),
        type: 'approved',
        message: `Special Bonus "${title}" Claimed! ৳${reward} added to balance.`,
        date: new Date().toISOString(),
        isNew: true
    });

    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);

    const currentAdminState = storage.loadAdminState();
    const newAdminState = {
        ...currentAdminState,
        totalBonusPaid: (currentAdminState.totalBonusPaid || 0) + reward
    };
    setAdminState(newAdminState);
    storage.saveAdminState(newAdminState);
  };

  const submitBonusRequest = (bonusId: string, bonusTitle: string, bonusAmount: number) => {
      if (!currentUser) return;
      
      const newRequest: BonusRequest = {
          id: storage.generateUniqueId('breq_'),
          uid: currentUser.uid,
          deviceId: currentUser.deviceId,
          bonusId,
          bonusTitle,
          bonusAmount,
          status: 'Pending',
          date: new Date().toISOString()
      };

      const currentAdminState = storage.loadAdminState();
      const newState = {
          ...currentAdminState,
          bonusRequests: [...(currentAdminState.bonusRequests || []), newRequest]
      };
      setAdminState(newState);
      storage.saveAdminState(newState);
      
      if(!currentUser.notifications) currentUser.notifications = [];
      const updatedUser = { ...currentUser };
      updatedUser.notifications.push({
         id: storage.generateUniqueId('n_'),
         type: 'info',
         message: `Request for bonus "${bonusTitle}" submitted. Pending approval.`,
         date: new Date().toISOString(),
         isNew: true
      });
      
      const allUsers = storage.loadAllUsers();
      allUsers[deviceId] = updatedUser;
      storage.saveAllUsers(allUsers);
      setCurrentUser(updatedUser);
  };

  const addWallet = (name: string, method: 'nagad' | 'bkash', number: string) => {
    if (!currentUser) return;
    const newWallet: Wallet = {
      id: storage.generateUniqueId('w_'),
      name,
      method,
      number
    };

    const updatedUser = { ...currentUser };
    updatedUser.wallets[method] = [...updatedUser.wallets[method], newWallet];
    
    if (!updatedUser.selectedWallet) {
      updatedUser.selectedWallet = { id: newWallet.id, method };
    }
    
    if(!updatedUser.notifications) updatedUser.notifications = [];
    updatedUser.notifications.push({
        id: storage.generateUniqueId('n_'),
        type: 'info',
        message: `New wallet added: ${method.toUpperCase()} (${number})`,
        date: new Date().toISOString(),
        isNew: true
    });

    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);
  };

  const deleteWallet = (id: string, method: 'nagad' | 'bkash') => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser };
    updatedUser.wallets[method] = updatedUser.wallets[method].filter(w => w.id !== id);
    
    if (updatedUser.selectedWallet?.id === id) {
      updatedUser.selectedWallet = null;
    }

    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);
  };

  const selectWallet = (id: string, method: 'nagad' | 'bkash') => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, selectedWallet: { id, method } };
    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);
  };

  const requestWithdrawal = (amount: number): { success: boolean; message: string } => {
    if (!currentUser || !currentUser.selectedWallet) return { success: false, message: "No wallet selected" };
    
    // Check Maintenance (FOR EVERYONE)
    if (adminState.maintenanceWithdraw) {
        return { success: false, message: "Withdrawals are temporarily disabled for maintenance." };
    }

    const config = adminState.appConfig; // DYNAMIC

    if (amount < config.minWithdrawPoints) return { success: false, message: `Minimum withdrawal is ${config.minWithdrawPoints}` };
    if (amount > currentUser.points) return { success: false, message: "Insufficient balance" };
    if (currentUser.referredUsers.length < config.minReferralsWithdraw) return { success: false, message: `Need ${config.minReferralsWithdraw} referrals` };

    const method = currentUser.selectedWallet.method;
    const wallet = currentUser.wallets[method].find(w => w.id === currentUser.selectedWallet?.id);
    
    if (!wallet) return { success: false, message: "Wallet not found" };

    const newRequest: WithdrawalRequest = {
      id: storage.generateUniqueId('req_'),
      deviceId: currentUser.deviceId,
      uid: currentUser.uid,
      amount,
      method: method === 'nagad' ? 'Nagad' : 'Bkash',
      wallet,
      date: new Date().toISOString(),
      status: 'Pending'
    };

    const updatedUser = { 
      ...currentUser, 
      points: currentUser.points - amount,
      withdrawals: [...currentUser.withdrawals, newRequest]
    };
    
    if(!updatedUser.notifications) updatedUser.notifications = [];
    updatedUser.notifications.push({
        id: storage.generateUniqueId('n_'),
        type: 'info',
        message: `Withdrawal request of ৳${amount} submitted successfully.`,
        date: new Date().toISOString(),
        isNew: true
    });

    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);

    const newAdminState = { ...adminState, withdrawRequests: [...adminState.withdrawRequests, newRequest] };
    setAdminState(newAdminState);
    storage.saveAdminState(newAdminState);

    return { success: true, message: "Withdrawal requested!" };
  };

  const applyReferralCode = (code: string): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: "User not found" };
    if (currentUser.referredBy) return { success: false, message: "Referral already applied" };
    if (code === currentUser.referralCode) return { success: false, message: "Cannot use own code" };

    const config = adminState.appConfig; // DYNAMIC
    const allUsers = storage.loadAllUsers();
    const referrerKey = Object.keys(allUsers).find(key => allUsers[key].referralCode === code);

    if (!referrerKey) return { success: false, message: "Invalid referral code" };

    const referrer = allUsers[referrerKey];
    
    // Update referrer
    referrer.points += config.referralBonusReferrer;
    referrer.totalReferralEarning = (referrer.totalReferralEarning || 0) + config.referralBonusReferrer;
    
    referrer.referredUsers.push({ name: currentUser.name, uid: currentUser.uid, referralCode: currentUser.referralCode });
    if(!referrer.notifications) referrer.notifications = [];
    referrer.notifications.push({
        id: storage.generateUniqueId('n_'),
        type: 'info',
        message: `New referral: ${currentUser.name} joined. You earned ৳${config.referralBonusReferrer}.`,
        date: new Date().toISOString(),
        isNew: true
    });
    allUsers[referrerKey] = referrer;

    // Update current user
    const updatedUser = { ...currentUser, referredBy: code, points: currentUser.points + config.referralBonusReferee };
    if(!updatedUser.notifications) updatedUser.notifications = [];
    updatedUser.notifications.push({
        id: storage.generateUniqueId('n_'),
        type: 'info',
        message: `Referral code applied. You earned a bonus of ৳${config.referralBonusReferee}.`,
        date: new Date().toISOString(),
        isNew: true
    });
    allUsers[deviceId] = updatedUser;
    
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);

    return { success: true, message: "Referral applied successfully!" };
  };

  const markNotificationsAsRead = () => {
    if (!currentUser) return;
    if (!currentUser.notifications || currentUser.notifications.length === 0) return;
    
    const hasNew = currentUser.notifications.some(n => n.isNew);
    if (!hasNew) return;

    const updatedUser = {
      ...currentUser,
      notifications: (currentUser.notifications || []).map(n => ({ ...n, isNew: false }))
    };
    
    const allUsers = storage.loadAllUsers();
    allUsers[deviceId] = updatedUser;
    storage.saveAllUsers(allUsers);
    setCurrentUser(updatedUser);
  };

  // --- Admin Functions ---

  const loginAdmin = (passcode: string, pin: string): { success: boolean; message: string } => {
    if (passcode === adminState.adminPasscode && pin !== adminState.adminPin) {
       const allUsers = storage.loadAllUsers();
       if (allUsers[deviceId]) {
         delete allUsers[deviceId];
         storage.saveAllUsers(allUsers);
       }
       setCurrentUser(null);
       loadUserData();
       return { success: false, message: "⚠️ Security Alert: Account Wiped due to incorrect PIN." };
    }

    if (passcode === adminState.adminPasscode && pin === adminState.adminPin) {
      const existingAdmin = adminState.adminDevices.find(d => d.deviceId === deviceId);
      
      let newDevices = [...adminState.adminDevices];
      let role: 'Primary' | 'Secondary' = 'Secondary';

      if (!existingAdmin) {
        if (adminState.adminDevices.length >= CONSTANTS.MAX_ADMIN_DEVICES) {
          return { success: false, message: "Max admin devices reached" };
        }
        role = adminState.adminDevices.length === 0 ? 'Primary' : 'Secondary';
        newDevices.push({
          deviceId,
          uid: storage.generateUniqueId('ADM'),
          role,
          loginDate: new Date().toISOString()
        });
      } else {
          role = existingAdmin.role;
      }

      const allUsers = storage.loadAllUsers();
      if (allUsers[deviceId]) {
          if(allUsers[deviceId].name === 'New User') {
            allUsers[deviceId].name = `Admin ${role}`;
          }
          
          if (!allUsers[deviceId].notifications) allUsers[deviceId].notifications = [];
          allUsers[deviceId].notifications.push({
              id: storage.generateUniqueId('n_'),
              type: 'info',
              message: 'Access Granted: Welcome to the Admin Control Panel.',
              date: new Date().toISOString(),
              isNew: true
          });

          storage.saveAllUsers(allUsers);
      }

      const newState = { ...adminState, adminDevices: newDevices };
      setAdminState(newState);
      storage.saveAdminState(newState);
      loadUserData();
      return { success: true, message: "Login successful" };
    }
    
    return { success: false, message: "Invalid credentials" };
  };

  const updateAdminCredentials = (oldPass: string, newPass: string, newPin: string) => {
    if (oldPass !== adminState.adminPasscode) return { success: false, message: "Incorrect current passcode" };
    const newState = { ...adminState, adminPasscode: newPass, adminPin: newPin };
    setAdminState(newState);
    storage.saveAdminState(newState);
    return { success: true, message: "Credentials updated" };
  };

  const updateAppConfig = (newConfig: AppConfig) => {
    const newState = { ...adminState, appConfig: newConfig };
    setAdminState(newState);
    storage.saveAdminState(newState);
  };

  const toggleMaintenance = () => {
    const newState = { ...adminState, maintenanceMode: !adminState.maintenanceMode };
    setAdminState(newState);
    storage.saveAdminState(newState);
  };

  const toggleTaskMaintenance = () => {
      const newState = { ...adminState, maintenanceTask: !adminState.maintenanceTask };
      setAdminState(newState);
      storage.saveAdminState(newState);
  };

  const toggleWithdrawalMaintenance = () => {
      const newState = { ...adminState, maintenanceWithdraw: !adminState.maintenanceWithdraw };
      setAdminState(newState);
      storage.saveAdminState(newState);
  };

  const removeAdminDevice = (targetDeviceId: string) => {
    let newDevices = adminState.adminDevices.filter(d => d.deviceId !== targetDeviceId);
    if (newDevices.length > 0 && !newDevices.some(d => d.role === 'Primary')) {
      newDevices[0].role = 'Primary';
    }
    const newState = { ...adminState, adminDevices: newDevices };
    setAdminState(newState);
    storage.saveAdminState(newState);
    if (targetDeviceId === deviceId) loadUserData(); 
  };

  const banUser = (targetDeviceId: string) => {
    const allUsers = storage.loadAllUsers();
    if (allUsers[targetDeviceId]) {
      delete allUsers[targetDeviceId];
      storage.saveAllUsers(allUsers);
    }
    const updatedReqs = adminState.withdrawRequests.filter(req => req.deviceId !== targetDeviceId);
    const newState = { ...adminState, withdrawRequests: updatedReqs };
    setAdminState(newState);
    storage.saveAdminState(newState);
  };

  const handleWithdrawalAction = (requestId: string, status: 'Approved' | 'Rejected') => {
    const newRequests = adminState.withdrawRequests.map(req => 
      req.id === requestId ? { ...req, status } : req
    );
    const newState = { ...adminState, withdrawRequests: newRequests };
    setAdminState(newState);
    storage.saveAdminState(newState);

    const req = adminState.withdrawRequests.find(r => r.id === requestId);
    if (req) {
      const allUsers = storage.loadAllUsers();
      const user = allUsers[req.deviceId];
      if (user) {
        const notification: Notification = {
            id: storage.generateUniqueId('notif_'),
            type: status === 'Approved' ? 'approved' : 'rejected',
            message: status === 'Approved' 
                ? `Withdrawal of ৳${req.amount} approved!` 
                : `Withdrawal of ৳${req.amount} rejected.`,
            date: new Date().toISOString(),
            isNew: true
        };
        if (!user.notifications) user.notifications = [];
        
        user.withdrawals = user.withdrawals.map(w => w.id === requestId ? { ...w, status } : w);
        user.notifications.push(notification);
        allUsers[req.deviceId] = user;
        storage.saveAllUsers(allUsers);
      }
    }
  };

  const handleBonusRequestAction = (requestId: string, status: 'Approved' | 'Rejected') => {
      const request = adminState.bonusRequests.find(r => r.id === requestId);
      if (!request) return;

      const newRequests = adminState.bonusRequests.map(req => 
          req.id === requestId ? { ...req, status } : req
      );
      
      let newTotalBonusPaid = adminState.totalBonusPaid;
      if (status === 'Approved') {
          newTotalBonusPaid = (newTotalBonusPaid || 0) + request.bonusAmount;
      }

      const newState = { 
          ...adminState, 
          bonusRequests: newRequests,
          totalBonusPaid: newTotalBonusPaid
      };
      setAdminState(newState);
      storage.saveAdminState(newState);

      const allUsers = storage.loadAllUsers();
      const userKey = Object.keys(allUsers).find(k => allUsers[k].uid === request.uid);
      
      if (userKey && allUsers[userKey]) {
          const user = allUsers[userKey];
          
          if (status === 'Approved') {
              user.points += request.bonusAmount;
              if (!user.claimedBonuses.includes(request.bonusId)) {
                  user.claimedBonuses.push(request.bonusId);
              }
              if(!user.notifications) user.notifications = [];
              user.notifications.push({
                  id: storage.generateUniqueId('n_'),
                  type: 'approved',
                  message: `Special Bonus "${request.bonusTitle}" Approved! ৳${request.bonusAmount} added.`,
                  date: new Date().toISOString(),
                  isNew: true
              });
          } else {
              if(!user.notifications) user.notifications = [];
              user.notifications.push({
                  id: storage.generateUniqueId('n_'),
                  type: 'rejected',
                  message: `Special Bonus "${request.bonusTitle}" request was rejected by admin.`,
                  date: new Date().toISOString(),
                  isNew: true
              });
          }
          
          allUsers[userKey] = user;
          storage.saveAllUsers(allUsers);
          if (userKey === deviceId) {
              setCurrentUser(user);
          }
      }
  };

  const sendBroadcastNotification = (message: string, senderDeviceId?: string) => {
      const allUsers = storage.loadAllUsers();
      const date = new Date().toISOString();
      const notifId = storage.generateUniqueId('bc_');
      
      Object.keys(allUsers).forEach(key => {
          if (key === senderDeviceId) return;
          const user = allUsers[key];
          if(!user.notifications) user.notifications = [];
          user.notifications.push({
              id: notifId,
              type: 'info',
              message,
              date,
              isNew: true
          });
      });
      
      storage.saveAllUsers(allUsers);
  };

  const addDynamicBonus = (bonus: Omit<DynamicBonus, 'id' | 'date'>) => {
      const newBonus: DynamicBonus = {
          ...bonus,
          type: 'special',
          id: storage.generateUniqueId('bonus_'),
          date: new Date().toISOString()
      };
      
      const newState = {
          ...adminState,
          dynamicBonuses: [...(adminState.dynamicBonuses || []), newBonus]
      };
      setAdminState(newState);
      storage.saveAdminState(newState);
  };

  const deleteDynamicBonus = (id: string) => {
      const newState = {
          ...adminState,
          dynamicBonuses: (adminState.dynamicBonuses || []).filter(b => b.id !== id)
      };
      setAdminState(newState);
      storage.saveAdminState(newState);
  };

  const getAllUsers = () => {
    const allUsers = storage.loadAllUsers();
    return Object.values(allUsers).filter(u => !adminState.adminDevices.some(ad => ad.deviceId === u.deviceId));
  };

  const getAllAccounts = () => {
      const allUsers = storage.loadAllUsers();
      return Object.values(allUsers);
  };
  
  const refreshData = () => {
      loadUserData();
      setAdminState(storage.loadAdminState());
  };

  const isAdmin = adminState.adminDevices.some(d => d.deviceId === deviceId);

  return (
    <AppContext.Provider value={{
      currentUser,
      adminState,
      isAdmin,
      theme,
      isLoading,
      activeTab,
      setActiveTab,
      toggleTheme,
      updateUserName,
      watchAd,
      claimBonus,
      claimSpecialBonus,
      submitBonusRequest,
      addWallet,
      deleteWallet,
      selectWallet,
      requestWithdrawal,
      applyReferralCode,
      markNotificationsAsRead,
      loginAdmin,
      updateAdminCredentials,
      updateAppConfig,
      toggleMaintenance,
      toggleTaskMaintenance,
      toggleWithdrawalMaintenance,
      banUser,
      handleWithdrawalAction,
      handleBonusRequestAction,
      getAllUsers,
      getAllAccounts,
      removeAdminDevice,
      sendBroadcastNotification,
      addDynamicBonus,
      deleteDynamicBonus,
      refreshData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};
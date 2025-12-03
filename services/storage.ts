import { User, AdminState, CONSTANTS } from '../types';

const USER_STORAGE_KEY = 'galaxyEarnAllUsers';
const ADMIN_STORAGE_KEY = 'galaxyEarnAdminState';
const DEVICE_ID_KEY = 'galaxyEarnDeviceId';
const THEME_KEY = 'cashMateTheme';

export const generateUniqueId = (prefix = ''): string => {
  return prefix + Math.random().toString(36).substring(2, 10).toUpperCase();
};

export const generateNumericId = (): string => {
  // Generate 9 digit number (100,000,000 to 999,999,999)
  return Math.floor(100000000 + Math.random() * 900000000).toString();
};

export const getDeviceId = (): string => {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = generateUniqueId('device_');
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
};

export const loadAllUsers = (): Record<string, User> => {
  try {
    return JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

export const saveAllUsers = (users: Record<string, User>) => {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
};

export const loadAdminState = (): AdminState => {
  const defaultState: AdminState = {
    adminPasscode: "admin123",
    adminPin: "5566",
    maintenanceMode: false,
    maintenanceTask: false,
    maintenanceWithdraw: false,
    withdrawRequests: [],
    bonusRequests: [],
    adminDevices: [],
    dynamicBonuses: [],
    totalBonusPaid: 0,
    // Initialize with Defaults
    appConfig: {
        appName: CONSTANTS.APP_NAME,
        currencySymbol: CONSTANTS.CURRENCY_SYMBOL,

        welcomeMessage: CONSTANTS.MSG_WELCOME,
        maintenanceMessage: CONSTANTS.MSG_MAINTENANCE,

        pointsAdsterra: CONSTANTS.POINTS_ADSTERRA,
        pointsPropeller: CONSTANTS.POINTS_PROPELLER,
        pointsEvadav: CONSTANTS.POINTS_EVADAV,
        pointsAdmaven: CONSTANTS.POINTS_ADMAVEN,
        
        limitAdsterra: CONSTANTS.ADS_LIMIT_ADSTERRA,
        limitPropeller: CONSTANTS.ADS_LIMIT_PROPELLER,
        limitEvadav: CONSTANTS.ADS_LIMIT_EVADAV,
        limitAdmaven: CONSTANTS.ADS_LIMIT_ADMAVEN,
        
        premiumUnlockThreshold: CONSTANTS.PREMIUM_UNLOCK_THRESHOLD || 70,

        referralBonusReferrer: CONSTANTS.REFERRAL_BONUS_REFERRER,
        referralBonusReferee: CONSTANTS.REFERRAL_BONUS_REFEREE,
        referralCommissionPerAd: CONSTANTS.REFERRAL_COMMISSION_PER_AD,

        minWithdrawPoints: CONSTANTS.MIN_WITHDRAW_POINTS,
        minReferralsWithdraw: CONSTANTS.MIN_REFERRALS_REQUIRED,

        channelRewardPoints: CONSTANTS.CHANNEL_REWARD_POINTS,
        telegramSupportLink: CONSTANTS.LINK_SUPPORT,
        telegramChannelLink: CONSTANTS.LINK_CHANNEL,

        // Ad Network Defaults (Empty by default)
        linkAdsterra: '',
        linkPropeller: '',
        linkEvadav: '',
        linkAdmaven: ''
    }
  };
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || '{}');
    const mergedState = { ...defaultState, ...saved };
    
    // Ensure nested objects exist
    if (!mergedState.appConfig) mergedState.appConfig = defaultState.appConfig;
    else mergedState.appConfig = { ...defaultState.appConfig, ...mergedState.appConfig };
    
    // Ensure maintenance keys exist
    if (mergedState.maintenanceTask === undefined) mergedState.maintenanceTask = false;
    if (mergedState.maintenanceWithdraw === undefined) mergedState.maintenanceWithdraw = false;

    return mergedState;
  } catch {
    return defaultState;
  }
};

export const saveAdminState = (state: AdminState) => {
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(state));
};

export const loadTheme = (): 'light' | 'dark' => {
  return (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light';
};

export const saveTheme = (theme: 'light' | 'dark') => {
  localStorage.setItem(THEME_KEY, theme);
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// Apply theme on initial load
const currentTheme = loadTheme();
if (currentTheme === 'dark') {
  document.documentElement.classList.add('dark');
}
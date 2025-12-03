export interface Wallet {
  id: string;
  name: string;
  method: 'nagad' | 'bkash';
  number: string;
}

export interface WithdrawalRequest {
  id: string;
  deviceId: string;
  uid: string;
  amount: number;
  method: string;
  wallet: Wallet;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface Notification {
  id: string;
  type: 'approved' | 'rejected' | 'info';
  message: string;
  date: string;
  isNew: boolean;
}

export interface BonusRequest {
  id: string;
  uid: string;
  deviceId: string;
  bonusId: string;
  bonusTitle: string;
  bonusAmount: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  date: string;
  referralCount?: number;
}

export interface User {
  deviceId: string;
  uid: string;
  name: string;
  photoUrl: string;
  points: number;
  
  // Ad Counters (Daily)
  adsWatchedAdsterra: number;
  adsWatchedPropeller: number;
  adsWatchedEvadav: number;
  adsWatchedAdmaven: number;
  
  // Ad Counters (Lifetime)
  totalAdsWatchedAdsterra: number;
  totalAdsWatchedPropeller: number;
  totalAdsWatchedEvadav: number;
  totalAdsWatchedAdmaven: number;

  lastAdWatchDate: string | null;
  claimedBonuses: string[];
  referralCode: string;
  referredBy: string | null;
  referredUsers: Partial<User>[];
  
  // Referral Commission Fields
  pendingReferralEarning: number; // Accumulates during the day
  totalReferralEarning: number;   // Lifetime referral earnings (signup + commission)
  lastCommissionProcessed: string | null; // Date string to track 1 AM updates

  wallets: {
    nagad: Wallet[];
    bkash: Wallet[];
  };
  selectedWallet: { id: string; method: 'nagad' | 'bkash' } | null;
  withdrawals: WithdrawalRequest[];
  lastVisit: string | null;
  notifications: Notification[];
}

export interface AdminDevice {
  deviceId: string;
  uid: string;
  role: 'Primary' | 'Secondary';
  loginDate: string;
}

export interface DynamicBonus {
  id: string;
  type: 'special' | 'channel';
  title: string;
  description: string;
  reward: number;
  link?: string;
  date: string;
  actionButton?: string;
  referralCount?: number; // Minimum referrals required to apply
}

// Dynamic App Configuration Interface
export interface AppConfig {
  // Branding
  appName: string;
  currencySymbol: string;

  // General Messages
  welcomeMessage: string;
  maintenanceMessage: string;

  // Earnings (Points/Taka)
  pointsAdsterra: number;
  pointsPropeller: number;
  pointsEvadav: number;
  pointsAdmaven: number;
  
  // Limits (Daily)
  limitAdsterra: number;
  limitPropeller: number;
  limitEvadav: number;
  limitAdmaven: number;
  
  // Premium Logic
  premiumUnlockThreshold: number; // How many regular ads to watch to unlock premium

  // Referral Settings
  referralBonusReferrer: number; // Taka given to referrer
  referralBonusReferee: number;  // Taka given to new user
  referralCommissionPerAd: number; // Commission per ad watch

  // Withdrawal Settings
  minWithdrawPoints: number;
  minReferralsWithdraw: number;

  // Links & Other
  channelRewardPoints: number;
  telegramSupportLink: string;
  telegramChannelLink: string;

  // Ad Networks Config (Direct Links)
  linkAdsterra: string;
  linkPropeller: string;
  linkEvadav: string;
  linkAdmaven: string;
}

export interface AdminState {
  adminPasscode: string;
  adminPin: string;
  maintenanceMode: boolean; // App Maintenance
  maintenanceTask: boolean; // Task Maintenance
  maintenanceWithdraw: boolean; // Withdrawal Maintenance
  withdrawRequests: WithdrawalRequest[];
  bonusRequests: BonusRequest[];
  adminDevices: AdminDevice[];
  dynamicBonuses: DynamicBonus[];
  totalBonusPaid: number;
  appConfig: AppConfig; // Added AppConfig to AdminState
}

// Constants (Used as Initial Defaults)
export const CONSTANTS = {
  // Branding
  APP_NAME: 'Cash Mate',
  CURRENCY_SYMBOL: '৳',

  // Limits (Total 200)
  ADS_LIMIT_ADSTERRA: 50,
  ADS_LIMIT_PROPELLER: 50,
  ADS_LIMIT_EVADAV: 50,
  ADS_LIMIT_ADMAVEN: 50,
  PREMIUM_UNLOCK_THRESHOLD: 70,

  // Points per Ad
  POINTS_ADSTERRA: 2,
  POINTS_PROPELLER: 3, // High Range
  POINTS_EVADAV: 4,    // Sticky
  POINTS_ADMAVEN: 5,   // Reward

  MIN_WITHDRAW_POINTS: 100, // Minimum Taka to withdraw
  MIN_REFERRALS_REQUIRED: 0,
  REFERRAL_BONUS_REFERRER: 24, // Taka
  REFERRAL_BONUS_REFEREE: 65,  // Taka
  MAX_ADMIN_DEVICES: 2,
  REFERRAL_COMMISSION_PER_AD: 0.50, // 50 poisa
  CHANNEL_REWARD_POINTS: 10,
  CHANNEL_REWARD_ID: 'channel_reward_static_v1',
  
  // Default Links
  LINK_SUPPORT: 'https://t.me/Somrat656',
  LINK_CHANNEL: 'https://t.me/+DsdCT7b2RGNlZjQ9',
  
  // Messages
  MSG_WELCOME: 'Welcome to Cash Mate! Start earning rewards now.',
  MSG_MAINTENANCE: 'App is currently under maintenance. We will be back soon.'
};
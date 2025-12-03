import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { PlayCircle, AlertCircle, Loader2, Rocket, Magnet, Gift, Zap, Crown, Lock, CheckCircle } from 'lucide-react';
import { CONSTANTS } from '../types';
import Modal from '../components/Modal';

const Tasks = () => {
  const { currentUser, watchAd, adminState } = useApp();
  
  const config = adminState.appConfig;

  // State for Section Modals
  const [activeSection, setActiveSection] = useState<'regular' | 'premium' | null>(null);

  // State for Ad Watching Logic
  const [isAdModalOpen, setIsAdModalOpen] = useState(false);
  const [adState, setAdState] = useState<'loading' | 'success'>('loading');
  const [currentAdType, setCurrentAdType] = useState<'adsterra' | 'propeller' | 'evadav' | 'admaven' | null>(null);

  if (!currentUser) return null;

  // --- Calculate Progress ---
  
  // Regular: Adsterra + Propeller
  const regularWatched = (currentUser.adsWatchedAdsterra || 0) + (currentUser.adsWatchedPropeller || 0);
  const regularLimit = config.limitAdsterra + config.limitPropeller;
  const regularProgress = Math.min(100, (regularWatched / regularLimit) * 100);

  // Premium: Evadav + Admaven
  const premiumWatched = (currentUser.adsWatchedEvadav || 0) + (currentUser.adsWatchedAdmaven || 0);
  const premiumLimit = config.limitEvadav + config.limitAdmaven;
  const premiumProgress = Math.min(100, (premiumWatched / premiumLimit) * 100);

  // Lock Logic
  const MIN_REGULAR_ADS_TO_UNLOCK = config.premiumUnlockThreshold;
  const isPremiumLocked = regularWatched < MIN_REGULAR_ADS_TO_UNLOCK;


  const handleWatch = async (type: 'adsterra' | 'propeller' | 'evadav' | 'admaven') => {
    setCurrentAdType(type);
    setAdState('loading');
    setIsAdModalOpen(true);
    
    // --- AD LOGIC HOOK ---
    await watchAd(type);
    setAdState('success');
  };

  const closeAdModal = () => {
    setIsAdModalOpen(false);
    setCurrentAdType(null);
  };

  const getPoints = (type: string) => {
      switch(type) {
          case 'adsterra': return config.pointsAdsterra;
          case 'propeller': return config.pointsPropeller;
          case 'evadav': return config.pointsEvadav;
          case 'admaven': return config.pointsAdmaven;
          default: return 0;
      }
  };

  return (
    <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="text-primary" size={20} />
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Daily Tasks</h2>
        </div>
        
        {/* --- 1. REGULAR ADS CARD (Progress Style) --- */}
        <Card className="border-blue-200 dark:border-blue-900/50">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <Zap size={20} />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 dark:text-white">Regular Ads</h3>
                        <div className="text-xs font-bold text-gray-500">{regularWatched}/{regularLimit}</div>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${regularProgress}%` }}></div>
                    </div>
                </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Watch standard ads to earn points and unlock premium tiers. <br/>
                <span className="text-xs font-bold text-blue-500">Target: {MIN_REGULAR_ADS_TO_UNLOCK} ads to unlock Premium.</span>
            </p>
            <Button fullWidth onClick={() => setActiveSection('regular')}>
                Open Regular Tasks
            </Button>
        </Card>

        {/* --- 2. PREMIUM ADS CARD (Progress Style + Lock) --- */}
        <Card className={`border-yellow-200 dark:border-yellow-900/50 relative overflow-hidden ${isPremiumLocked ? 'opacity-90 bg-gray-50 dark:bg-gray-800' : ''}`}>
            
            {/* Lock Overlay Content if Locked */}
            {isPremiumLocked && (
                <div className="absolute top-2 right-2 text-gray-400">
                    <Lock size={16} />
                </div>
            )}

            <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isPremiumLocked ? 'bg-gray-200 text-gray-400 dark:bg-gray-700' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'}`}>
                    <Crown size={20} />
                </div>
                <div className="flex-1">
                    <div className="flex justify-between items-center">
                        <h3 className={`font-bold ${isPremiumLocked ? 'text-gray-500' : 'text-gray-800 dark:text-white'}`}>Premium Ads</h3>
                        <div className="text-xs font-bold text-gray-500">{premiumWatched}/{premiumLimit}</div>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-500 ${isPremiumLocked ? 'bg-gray-400' : 'bg-yellow-500'}`} style={{ width: `${premiumProgress}%` }}></div>
                    </div>
                </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {isPremiumLocked ? (
                    <span>Locked! Watch <span className="font-bold text-red-500">{Math.max(0, MIN_REGULAR_ADS_TO_UNLOCK - regularWatched)} more</span> regular ads to unlock high rewards.</span>
                ) : (
                    <span>Premium unlocked! Enjoy higher rewards for every task completed.</span>
                )}
            </p>
            <Button 
                fullWidth 
                variant={isPremiumLocked ? 'secondary' : 'primary'}
                className={isPremiumLocked ? 'bg-gray-200 text-gray-500 border-none cursor-not-allowed' : '!bg-gradient-to-r from-yellow-500 to-orange-500 border-none text-white'}
                onClick={() => !isPremiumLocked && setActiveSection('premium')}
                disabled={isPremiumLocked}
            >
                {isPremiumLocked ? 'Locked' : 'Open Premium Tasks'}
            </Button>
        </Card>


        {/* --- MODAL: REGULAR ADS LIST --- */}
        <Modal isOpen={activeSection === 'regular'} onClose={() => setActiveSection(null)} title="Regular Tasks" closeAction="back">
             <div className="space-y-4 pt-2">
                {/* 1. Adsterra Banner */}
                <Card className="border-blue-100 dark:border-blue-900/30">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-white">Adsterra Banner</h3>
                                <p className="text-xs text-gray-500">View banner ad</p>
                            </div>
                        </div>
                        <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                            +{config.currencySymbol}{config.pointsAdsterra}
                        </div>
                    </div>
                    <div className="mb-3">
                         <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{currentUser.adsWatchedAdsterra} / {config.limitAdsterra}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 transition-all" style={{ width: `${(currentUser.adsWatchedAdsterra / config.limitAdsterra) * 100}%` }}></div>
                        </div>
                    </div>
                    <Button 
                        fullWidth 
                        onClick={() => handleWatch('adsterra')}
                        disabled={currentUser.adsWatchedAdsterra >= config.limitAdsterra}
                    >
                        {currentUser.adsWatchedAdsterra >= config.limitAdsterra ? 'Limit Reached' : 'Watch Ad'}
                    </Button>
                </Card>

                {/* 2. Propeller High Range */}
                <Card className="border-indigo-100 dark:border-indigo-900/30">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-500 flex items-center justify-center">
                                <Rocket size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-white">Propeller High Range</h3>
                                <p className="text-xs text-gray-500">High CPM ad</p>
                            </div>
                        </div>
                        <div className="bg-indigo-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                            +{config.currencySymbol}{config.pointsPropeller}
                        </div>
                    </div>
                    <div className="mb-3">
                         <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{currentUser.adsWatchedPropeller} / {config.limitPropeller}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 transition-all" style={{ width: `${(currentUser.adsWatchedPropeller / config.limitPropeller) * 100}%` }}></div>
                        </div>
                    </div>
                    <Button 
                        fullWidth 
                        variant="primary"
                        className="!bg-indigo-500 !shadow-indigo-500/20 hover:!bg-indigo-600"
                        onClick={() => handleWatch('propeller')}
                        disabled={currentUser.adsWatchedPropeller >= config.limitPropeller}
                    >
                        {currentUser.adsWatchedPropeller >= config.limitPropeller ? 'Limit Reached' : 'Watch Ad'}
                    </Button>
                </Card>
            </div>
        </Modal>


        {/* --- MODAL: PREMIUM ADS LIST --- */}
        <Modal isOpen={activeSection === 'premium'} onClose={() => setActiveSection(null)} title="Premium Tasks" closeAction="back">
             <div className="space-y-4 pt-2">
                {/* 3. Evadav Sticky */}
                <Card className="border-yellow-100 dark:border-yellow-900/30 bg-yellow-50/50 dark:bg-yellow-900/5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 flex items-center justify-center">
                                <Magnet size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-white">Evadav Sticky</h3>
                                <p className="text-xs text-gray-500">Premium sticky ad</p>
                            </div>
                        </div>
                        <div className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                            +{config.currencySymbol}{config.pointsEvadav}
                        </div>
                    </div>
                    <div className="mb-3">
                         <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{currentUser.adsWatchedEvadav} / {config.limitEvadav}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-500 transition-all" style={{ width: `${(currentUser.adsWatchedEvadav / config.limitEvadav) * 100}%` }}></div>
                        </div>
                    </div>
                    <Button 
                        fullWidth 
                        className="!bg-gradient-to-r from-yellow-400 to-orange-500 !border-none text-white shadow-lg shadow-yellow-500/20"
                        onClick={() => handleWatch('evadav')}
                        disabled={currentUser.adsWatchedEvadav >= config.limitEvadav}
                    >
                        {currentUser.adsWatchedEvadav >= config.limitEvadav ? 'Limit Reached' : 'Watch Premium Ad'}
                    </Button>
                </Card>

                {/* 4. Admaven Reward */}
                <Card className="border-purple-100 dark:border-purple-900/30 bg-purple-50/50 dark:bg-purple-900/5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center">
                                <Gift size={20} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-white">Admaven Reward</h3>
                                <p className="text-xs text-gray-500">Top tier reward ad</p>
                            </div>
                        </div>
                        <div className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                            +{config.currencySymbol}{config.pointsAdmaven}
                        </div>
                    </div>
                    <div className="mb-3">
                         <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span>{currentUser.adsWatchedAdmaven} / {config.limitAdmaven}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 transition-all" style={{ width: `${(currentUser.adsWatchedAdmaven / config.limitAdmaven) * 100}%` }}></div>
                        </div>
                    </div>
                    <Button 
                        fullWidth 
                        className="!bg-gradient-to-r from-purple-500 to-pink-500 !border-none text-white shadow-lg shadow-purple-500/20"
                        onClick={() => handleWatch('admaven')}
                        disabled={currentUser.adsWatchedAdmaven >= config.limitAdmaven}
                    >
                        {currentUser.adsWatchedAdmaven >= config.limitAdmaven ? 'Limit Reached' : 'Watch Reward Ad'}
                    </Button>
                </Card>
            </div>
        </Modal>

        {/* Ad Simulation Modal */}
        <Modal isOpen={isAdModalOpen} onClose={() => {}} title={adState === 'loading' ? 'Watching Ad...' : 'Reward Earned!'}>
            <div className="text-center py-6">
                {adState === 'loading' ? (
                    <>
                        <div className="flex justify-center mb-4">
                            <Loader2 className="animate-spin text-primary" size={48} />
                        </div>
                        <p className="text-gray-600 dark:text-gray-300">Loading ad from network...</p>
                        <p className="text-xs text-gray-400 mt-2">Please wait 3 seconds</p>
                    </>
                ) : (
                    <>
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-500">
                                <PlayCircle size={32} />
                            </div>
                        </div>
                        <h4 className="text-xl font-bold text-green-500 mb-2">
                            +{config.currencySymbol}{currentAdType ? getPoints(currentAdType) : 0}
                        </h4>
                        <p className="text-gray-500 mb-6">Reward added to your wallet successfully.</p>
                        <Button fullWidth onClick={closeAdModal}>Collect Reward</Button>
                    </>
                )}
            </div>
        </Modal>
    </div>
  );
};

export default Tasks;
import React from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Eye, Share2, Target } from 'lucide-react';
import { CONSTANTS } from '../types';

const Home = () => {
  const { setActiveTab, currentUser, adminState } = useApp();

  const config = adminState.appConfig;

  // Calculate progress
  const totalWatched = (currentUser?.adsWatchedAdsterra || 0) + 
                       (currentUser?.adsWatchedPropeller || 0) + 
                       (currentUser?.adsWatchedEvadav || 0) + 
                       (currentUser?.adsWatchedAdmaven || 0);
  
  const totalLimit = config.limitAdsterra + config.limitPropeller + config.limitEvadav + config.limitAdmaven;
  const progressPercent = Math.min(100, (totalWatched / totalLimit) * 100);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center gap-2 mb-2">
        <Target className="text-primary" size={20} />
        <h2 className="text-lg font-bold text-gray-800 dark:text-white">Daily Activity</h2>
      </div>

      <Card>
        <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary">
                <Eye size={20} />
            </div>
            <div className="flex-1">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-gray-800 dark:text-white">Watch Daily Ads</h3>
                    <div className="text-xs font-bold text-gray-500">{totalWatched}/{totalLimit}</div>
                </div>
                {/* Progress Bar */}
                <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                    <div className="bg-secondary h-full rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                </div>
            </div>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Complete your daily limit of {totalLimit} ads to earn rewards instantly. New tasks available now!
        </p>
        <Button fullWidth onClick={() => setActiveTab('tasks')}>
            Go to Daily Ads
        </Button>
      </Card>

      <Card>
        <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                <Share2 size={20} />
            </div>
            <div className="flex-1">
                <h3 className="font-bold text-gray-800 dark:text-white">Refer a Friend</h3>
                <div className="text-xs inline-block bg-accent text-white px-2 py-0.5 rounded-full mt-1 font-medium">
                    {config.currencySymbol}{config.referralBonusReferrer} Per User
                </div>
            </div>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Invite new users and earn a bonus for every user who joins using your unique code.
        </p>
        <Button variant="secondary" fullWidth onClick={() => setActiveTab('referral')}>
            Your Referral Link
        </Button>
      </Card>
    </div>
  );
};

export default Home;
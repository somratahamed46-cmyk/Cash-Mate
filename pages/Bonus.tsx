import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/ui/Card';
import { Gift, Zap, Radio, Clock, CheckCircle, Users } from 'lucide-react';
import { CONSTANTS, BonusRequest, DynamicBonus } from '../types';

const Bonus = () => {
  const { currentUser, submitBonusRequest, claimBonus, adminState } = useApp();
  const [hasClickedJoin, setHasClickedJoin] = useState(false);

  if (!currentUser) return null;

  const config = adminState.appConfig;

  // Static Channel Reward Config
  const CHANNEL_BONUS_ID = CONSTANTS.CHANNEL_REWARD_ID;
  const isChannelBonusClaimed = currentUser.claimedBonuses.includes(CHANNEL_BONUS_ID);

  const handleChannelJoin = () => {
      window.open(config.telegramChannelLink, '_blank'); // Dynamic Link
      setHasClickedJoin(true);
  };

  const handleChannelClaim = () => {
      claimBonus(CHANNEL_BONUS_ID, config.channelRewardPoints); // Dynamic Points
  };

  const handleApplyBonus = (bonus: DynamicBonus) => {
      // Check Referral Criteria
      if (bonus.referralCount && bonus.referralCount > 0) {
          if (currentUser.referredUsers.length < bonus.referralCount) {
              alert(`You need at least ${bonus.referralCount} referrals to apply for this bonus!`);
              return;
          }
      }
      submitBonusRequest(bonus.id, bonus.title, bonus.reward);
  };

  // Helper to check status of a bonus for current user
  const getBonusStatus = (bonusId: string) => {
      if (currentUser.claimedBonuses.includes(bonusId)) return 'Claimed';
      
      const request = (adminState.bonusRequests || [])
        .slice().reverse() // check latest
        .find((r: BonusRequest) => r.uid === currentUser.uid && r.bonusId === bonusId);
      
      if (request) {
          if (request.status === 'Approved') return 'Claimed'; // Should already be in claimedBonuses, but fallback
          if (request.status === 'Rejected') return 'Rejected';
          return 'Pending';
      }
      return 'Apply';
  };

  // Filter Bonuses: Only show 'special' type.
  // Filter out any bonuses that are already Claimed OR Rejected (as per request "setao jeno user er kache abar na ase")
  const visibleBonuses = (adminState.dynamicBonuses || [])
    .filter(b => b.type === 'special' || !b.type)
    .filter(b => {
        const status = getBonusStatus(b.id);
        return status !== 'Claimed' && status !== 'Rejected';
    });

  return (
    <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2 mb-2">
            <Gift className="text-primary" size={20} />
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Free Bonuses</h2>
        </div>

        {/* Channel Reward Section */}
        {!isChannelBonusClaimed && (
            <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-300">
                        <Radio size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800 dark:text-white">Channel Reward</h3>
                        <p className="text-xs text-gray-500">Join our channels</p>
                    </div>
                    <div className="ml-auto text-xs font-bold text-white bg-blue-500 px-2 py-1 rounded-full">+{config.currencySymbol}{config.channelRewardPoints}</div>
                </div>
                
                <p className="text-xs text-gray-500 mb-3">Join our official Telegram channel to stay updated.</p>

                {hasClickedJoin ? (
                    <button 
                        onClick={handleChannelClaim}
                        className="w-full text-center text-xs py-2 rounded-lg font-bold bg-green-500 text-white hover:bg-green-600 shadow-md transition-colors animate-pulse"
                    >
                        Claim Reward
                    </button>
                ) : (
                    <button 
                        onClick={handleChannelJoin}
                        className="w-full text-center text-xs py-2 rounded-lg font-bold bg-blue-500 text-white hover:bg-blue-600 shadow-md transition-colors"
                    >
                        Join
                    </button>
                )}
            </Card>
        )}

        {/* Special Header - CHANGED STYLE */}
        <div className="flex items-center gap-2 mt-6 mb-2">
             <Zap className="text-accent" size={20} />
             <h2 className="text-lg font-bold text-gray-800 dark:text-white">Special Offers</h2>
        </div>

        {/* Dynamic Special Bonuses Section */}
        {visibleBonuses.length > 0 ? (
             <Card className="border-accent/30 bg-accent/5">
                <div className="space-y-4">
                    {visibleBonuses.slice().reverse().map((bonus) => {
                        const status = getBonusStatus(bonus.id);
                        
                        // Although filtered above, double check to render correct UI for Pending/Apply
                        return (
                            <div key={bonus.id} className="flex flex-col gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-dark-card shadow-sm">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="font-bold text-sm text-gray-800 dark:text-white">{bonus.title}</div>
                                        <div className="text-xs text-gray-500 mt-1">{bonus.description}</div>
                                        {bonus.referralCount && bonus.referralCount > 0 && (
                                            <div className="flex items-center gap-1 mt-1 text-[10px] text-blue-500 font-bold bg-blue-50 dark:bg-blue-900/30 w-fit px-1.5 py-0.5 rounded">
                                                <Users size={10} /> Req: {bonus.referralCount} Ref
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-xs font-bold text-white bg-accent px-2 py-1 rounded-full">+{config.currencySymbol}{bonus.reward}</div>
                                </div>
                                
                                {status === 'Apply' && (
                                    <button 
                                        onClick={() => handleApplyBonus(bonus)}
                                        className="w-full text-center text-xs py-2 rounded-lg font-bold bg-accent text-white hover:bg-orange-500 shadow-md transition-colors"
                                    >
                                        Apply
                                    </button>
                                )}
                                
                                {status === 'Pending' && (
                                    <button disabled className="w-full flex items-center justify-center gap-2 text-xs py-2 rounded-lg font-bold bg-yellow-100 text-yellow-600 cursor-not-allowed">
                                        <Clock size={14} /> Processing...
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </Card>
        ) : (
            <div className="text-center py-10 text-gray-400">
                <Gift size={40} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">No special bonuses available right now.</p>
            </div>
        )}
    </div>
  );
};

export default Bonus;
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/Modal';
import { Users, Copy, CheckCircle, AlertTriangle } from 'lucide-react';
import { CONSTANTS } from '../types';

const Referral = () => {
  const { currentUser, adminState } = useApp();
  const [statusMsg, setStatusMsg] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const [showTeamModal, setShowTeamModal] = useState(false);

  if (!currentUser) return null;

  const config = adminState.appConfig;

  // Use current window URL for referral link
  const origin = window.location.origin;
  const referralLink = `${origin}?start=${currentUser.referralCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setStatusMsg({ text: 'Link copied to clipboard!', type: 'success' });
    setTimeout(() => setStatusMsg(null), 2000);
  };

  return (
    <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2 mb-2">
            <Users className="text-primary" size={20} />
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Refer & Earn</h2>
        </div>

        <Card>
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-500 flex items-center justify-center">
                    <Copy size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-gray-800 dark:text-white">Your Referral Link</h3>
                    <div className="text-xs text-blue-500 font-bold">Earn {config.currencySymbol}{config.referralBonusReferrer} Per User</div>
                </div>
            </div>
            
            <div className="flex gap-2 mb-2">
                <input 
                    type="text" 
                    readOnly 
                    value={referralLink} 
                    className="flex-1 p-2 text-xs bg-gray-100 dark:bg-gray-800 border-none rounded text-gray-500 truncate"
                />
                <button onClick={handleCopy} className="bg-primary text-white px-3 py-2 rounded text-xs font-bold">
                    Copy
                </button>
            </div>
            <div className="text-center text-xs text-gray-400">Code: <span className="font-mono text-gray-600 dark:text-gray-300">{currentUser.referralCode}</span></div>
        </Card>

        {/* Status Toast */}
        {statusMsg && (
            <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${statusMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {statusMsg.type === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                {statusMsg.text}
            </div>
        )}

        {/* View My Team Button */}
        <Button fullWidth onClick={() => setShowTeamModal(true)} variant="secondary" className="border-dashed">
            View My Team ({currentUser.referredUsers.length})
        </Button>

        {/* Team Modal */}
        <Modal isOpen={showTeamModal} onClose={() => setShowTeamModal(false)} title="My Team" closeAction="back">
            <div className="flex justify-around mb-6 text-center bg-gray-50 dark:bg-gray-800 p-4 rounded-xl">
                 <div>
                    <div className="text-2xl font-black text-secondary">{currentUser.referredUsers.length}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold">Total Users</div>
                 </div>
                 <div className="w-px bg-gray-200 dark:bg-gray-700"></div>
                 <div>
                    <div className="text-2xl font-black text-secondary">{config.currencySymbol}{currentUser.totalReferralEarning ? currentUser.totalReferralEarning.toFixed(2) : '0.00'}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold">Earning</div>
                 </div>
            </div>

            <div className="space-y-3">
                <h4 className="font-bold text-sm text-gray-500 uppercase mb-2">Team Members</h4>
                {currentUser.referredUsers.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed rounded-xl">
                        No team members yet.<br/>Share your link to start earning!
                    </div>
                ) : (
                    currentUser.referredUsers.map((u, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-white dark:bg-dark-card border dark:border-gray-700 rounded-lg shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                    {u.name?.charAt(0) || 'U'}
                                </div>
                                <div>
                                    <div className="text-sm font-bold dark:text-white">{u.name}</div>
                                    <div className="text-[10px] text-gray-400">UID: {u.uid}</div>
                                </div>
                            </div>
                            <div className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">Active</div>
                        </div>
                    ))
                )}
            </div>
            
            <p className="text-[10px] text-gray-400 text-center mt-6">
                You earn <span className="text-primary font-bold">{config.currencySymbol}{config.referralCommissionPerAd}</span> every time a team member watches an ad!
            </p>
        </Modal>
    </div>
  );
};

export default Referral;
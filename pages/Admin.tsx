import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import Button from '../components/ui/Button';
import { User, WithdrawalRequest, CONSTANTS, BonusRequest, AppConfig } from '../types';
import { Activity, Users, DollarSign, Settings, Trash2, ShieldAlert, ArrowLeft, CheckCircle, Lock, Shield, Megaphone, X, Gift, Plus, KeyRound, Smartphone, Zap, BarChart2, ShieldCheck, Clock, Save, Link, Target, Type, Globe, Rocket, Magnet, AlertCircle, ChevronDown, ChevronUp, Power, Send, Wifi, Bell, Moon, Sun, Briefcase, Wallet, LayoutGrid, ToggleRight, ToggleLeft } from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ViewState = 'dashboard' | 'total_users' | 'active_users' | 'withdrawal_requests' | 'handled_requests' | 'user_detail' | 'request_detail' | 'settings' | 'admin_manage' | 'manage_bonuses' | 'security' | 'apps_edit';

// --- Sub-components ---

const DashboardCard = ({ 
    title, 
    value, 
    icon: Icon, 
    colorClass, 
    onClick,
    disabled
}: { title: string, value: number, icon: any, colorClass: string, onClick?: () => void, disabled?: boolean }) => (
    <div 
        onClick={!disabled ? onClick : undefined} 
        className={`p-4 rounded-xl cursor-pointer hover:scale-[1.05] active:scale-95 transition-all duration-200 shadow-sm border h-32 flex flex-col justify-between bg-white dark:bg-dark-card ${colorClass} ${disabled ? 'opacity-50 cursor-not-allowed hover:scale-100 active:scale-100' : ''}`}
    >
        <div className="flex items-start justify-between">
            <div className="p-2.5 rounded-full bg-white/50 backdrop-blur-sm">
                <Icon size={24} />
            </div>
            {onClick && !disabled && <div className="bg-white/30 rounded-full p-1"><ChevronDown size={12} className="-rotate-90" /></div>}
        </div>
        <div>
            <div className="text-3xl font-black">{value}</div>
            <span className="text-xs font-bold uppercase opacity-80">{title}</span>
        </div>
    </div>
);

const UserListView = ({ listUsers, title, setView }: any) => (
    <div className="flex flex-col h-full">
        <div className="flex items-center gap-2 mb-4 shrink-0">
            <button onClick={() => setView()} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                <ArrowLeft size={20} />
            </button>
            <h3 className="font-bold text-lg dark:text-white">{title} ({listUsers.length})</h3>
        </div>
        
        <div className="overflow-y-auto max-h-[75vh] space-y-2 pr-1 pb-4">
            {listUsers.length === 0 && <p className="text-center text-gray-400 py-8">No users found.</p>}
            {listUsers.map((u: User) => (
                <div 
                  key={u.deviceId} 
                  onClick={() => setView(u)}
                  className="p-3 border rounded-xl flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <img src={u.photoUrl} alt="User" className="w-10 h-10 rounded-full bg-gray-200 object-cover" />
                        <div>
                            <div className="font-bold text-sm dark:text-white">{u.name}</div>
                            <div className="text-xs text-gray-400">UID: {u.uid}</div>
                        </div>
                    </div>
                    <div className="font-bold text-primary">৳{u.points.toFixed(2)}</div>
                </div>
            ))}
        </div>
    </div>
);

const RequestListView = ({ listRequests, title, setView, setSelectedRequest, showTabs, activeTab, setActiveTab }: any) => (
  <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4 shrink-0">
            <button onClick={() => setView()} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                <ArrowLeft size={20} />
            </button>
            <h3 className="font-bold text-lg dark:text-white">{title}</h3>
      </div>
      
      {showTabs && (
         <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-1 shrink-0">
             {['All Request', 'Approved', 'Rejected'].map(tab => (
                 <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${activeTab === tab ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}
                 >
                     {tab}
                 </button>
             ))}
         </div>
      )}

      <div className="overflow-y-auto max-h-[70vh] space-y-2 pr-1 pb-4">
          {listRequests.length === 0 && <p className="text-center text-gray-400 py-8">No requests found.</p>}
          {listRequests.map((req: WithdrawalRequest) => (
              <div 
                key={req.id}
                onClick={() => { setSelectedRequest(req); setView(req); }}
                className="p-3 border rounded-xl flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors"
              >
                  <div>
                      <div className="font-bold text-sm dark:text-white">৳{req.amount} - {req.method}</div>
                      <div className="text-[10px] text-gray-400">{new Date(req.date).toLocaleDateString()}</div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-bold ${
                      req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                      req.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                  }`}>
                      {req.status}
                  </div>
              </div>
          ))}
      </div>
  </div>
);

// --- Sub Views ---

const SettingsView = ({ setView }: { setView: (v: ViewState) => void }) => (
    <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4 shrink-0">
             <button onClick={() => setView('dashboard')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                <ArrowLeft size={20} />
            </button>
            <h3 className="font-bold text-lg dark:text-white">Settings</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div 
                onClick={() => setView('apps_edit')}
                className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-blue-100 dark:border-blue-800 hover:scale-[1.02] transition-transform"
            >
                <Smartphone className="text-blue-500" size={32} />
                <span className="font-bold text-gray-700 dark:text-gray-300">Apps Edit</span>
            </div>
             <div 
                onClick={() => setView('admin_manage')}
                className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-purple-100 dark:border-purple-800 hover:scale-[1.02] transition-transform"
            >
                <Users className="text-purple-500" size={32} />
                <span className="font-bold text-gray-700 dark:text-gray-300">Manage Admin</span>
            </div>
             <div 
                onClick={() => setView('security')}
                className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-red-100 dark:border-red-800 hover:scale-[1.02] transition-transform"
            >
                <Shield className="text-red-500" size={32} />
                <span className="font-bold text-gray-700 dark:text-gray-300">Security</span>
            </div>
             <div 
                onClick={() => setView('manage_bonuses')}
                className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-amber-100 dark:border-amber-800 hover:scale-[1.02] transition-transform"
            >
                <Gift className="text-amber-500" size={32} />
                <span className="font-bold text-gray-700 dark:text-gray-300">Manage Bonus</span>
            </div>
        </div>
    </div>
);

const SecurityView = ({ setView, updateAdminCredentials, adminState }: any) => {
    const [modalType, setModalType] = useState<'password' | 'pin' | null>(null);
    const [currPass, setCurrPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [newPin, setNewPin] = useState('');
    const [msg, setMsg] = useState('');

    const handleChange = (e: React.FormEvent) => {
        e.preventDefault();
        
        let res;
        if (modalType === 'password') {
            res = updateAdminCredentials(currPass, newPass, adminState.adminPin);
        } else {
            if (currPass !== adminState.adminPasscode) {
                setMsg('Incorrect Admin Password');
                return;
            }
            res = updateAdminCredentials(currPass, adminState.adminPasscode, newPin);
        }

        if (res.success) {
            setMsg('Updated Successfully');
            setTimeout(() => { setModalType(null); setMsg(''); setCurrPass(''); setNewPass(''); setNewPin(''); }, 1000);
        } else {
            setMsg(res.message);
        }
    };

    return (
        <div className="space-y-4">
             <div className="flex items-center gap-2 mb-4 shrink-0">
                <button onClick={() => setView('settings')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={20} />
                </button>
                <h3 className="font-bold text-lg dark:text-white">Security</h3>
            </div>
            
            <Button fullWidth onClick={() => setModalType('password')} className="justify-between">
                <span>Change Password</span> <Lock size={16} />
            </Button>
            
            <Button fullWidth variant="secondary" onClick={() => setModalType('pin')} className="justify-between">
                <span>Change Admin PIN</span> <KeyRound size={16} />
            </Button>

            {modalType && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" /* onClick DISABLED */>
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl w-full max-w-sm animate-fade-in">
                         <div className="flex items-center gap-2 mb-4">
                            <button onClick={() => setModalType(null)} className="p-1.5 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-colors">
                                <ArrowLeft size={20}/>
                            </button>
                            <h3 className="text-lg font-bold dark:text-white">
                                {modalType === 'password' ? 'Change Password' : 'Change PIN'}
                            </h3>
                         </div>
                         <form onSubmit={handleChange} className="space-y-3">
                             <input 
                                type="password" 
                                placeholder="Enter your old Password" 
                                value={currPass} 
                                onChange={e => setCurrPass(e.target.value)} 
                                className="w-full p-2 border rounded dark:bg-gray-800 dark:text-white" 
                             />
                             {modalType === 'password' ? (
                                <input 
                                    type="text" 
                                    placeholder="Enter your new Password" 
                                    value={newPass} 
                                    onChange={e => setNewPass(e.target.value)} 
                                    className="w-full p-2 border rounded dark:bg-gray-800 dark:text-white" 
                                />
                             ) : (
                                 <input 
                                    type="text" 
                                    maxLength={4} 
                                    placeholder="Enter new 4-digit PIN" 
                                    value={newPin} 
                                    onChange={e => setNewPin(e.target.value)} 
                                    className="w-full p-2 border rounded dark:bg-gray-800 dark:text-white" 
                                />
                             )}
                             {msg && <p className={`text-xs text-center font-bold ${msg.includes('Success') ? 'text-green-500' : 'text-red-500'}`}>{msg}</p>}
                             <div className="flex gap-2 mt-4">
                                 <Button type="button" variant="secondary" fullWidth onClick={() => setModalType(null)}>Cancel</Button>
                                 <Button fullWidth>Update</Button>
                             </div>
                         </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Extracted Editor Input Group to prevent re-creation ---
const EditorInputGroup = ({ label, value, onChange, type="number", suffix, isTextarea = false }: { label: string, value: any, onChange: (val: string) => void, type?: string, suffix?: string, isTextarea?: boolean }) => (
    <div className="flex flex-col gap-1 mb-3">
        <label className="text-xs text-gray-500 font-bold uppercase">{label}</label>
        <div className="flex items-center gap-2">
            {isTextarea ? (
                <textarea
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    className="w-full p-2 text-xs border rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-white dark:border-gray-600 outline-none focus:border-primary min-h-[60px]"
                />
            ) : (
                <input 
                    type={type} 
                    value={value} 
                    onChange={e => onChange(e.target.value)}
                    className="w-full p-2 text-xs border rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-white dark:border-gray-600 outline-none focus:border-primary"
                />
            )}
            {suffix && !isTextarea && <span className="text-xs font-bold text-gray-400 w-8">{suffix}</span>}
        </div>
    </div>
);

// --- Editor Modal ---
const EditorModal = ({ section, onClose, initialConfig, onSave }: any) => {
    const [config, setConfig] = useState<AppConfig>(initialConfig);
    const [msg, setMsg] = useState('');
    const [isSaved, setIsSaved] = useState(false);
    
    // State for Networks sub-navigation
    const [activeNetwork, setActiveNetwork] = useState<string | null>(null);

    const handleChange = (key: keyof AppConfig, value: string) => {
        setConfig(prev => ({
            ...prev,
            [key]: (typeof prev[key] === 'number') ? Number(value) : value
        }));
    };

    const handleSave = () => {
        setIsSaved(true);
        setMsg('Updated successfully...');
        
        // Use timeout to show success message before closing smoothly
        setTimeout(() => {
            onSave(config);
            setTimeout(() => {
                onClose();
            }, 500);
        }, 800);
    };

    const handleBack = () => {
        if (activeNetwork) {
            setActiveNetwork(null);
        } else {
            onClose();
        }
    };

    // Helper to get title based on sub-section
    const getTitle = () => {
        if (section === 'networks' && activeNetwork) {
            return `${activeNetwork.charAt(0).toUpperCase() + activeNetwork.slice(1)} Config`;
        }
        return `${section === 'general' ? 'General' : section} Settings`;
    };

    const NetworkButton = ({ id, label, icon: Icon, color }: any) => (
        <button 
            onClick={() => setActiveNetwork(id)}
            className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 hover:scale-[1.02] transition-transform ${color}`}
        >
            <div className="p-2 bg-white/50 rounded-full"><Icon size={24} /></div>
            <span className="font-bold text-sm">{label}</span>
        </button>
    );

    return (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-dark-card rounded-xl w-full max-w-md animate-fade-in shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
                 {/* Fixed Header */}
                 <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-dark-card shrink-0">
                     <button onClick={handleBack} className="p-1.5 bg-gray-100 rounded-full hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors shrink-0">
                        <ArrowLeft size={18} className="text-gray-600 dark:text-gray-300"/>
                     </button>
                     <h4 className="font-bold text-lg text-gray-800 dark:text-white uppercase break-words leading-tight">{getTitle()}</h4>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {section === 'general' && (
                        <>
                            <EditorInputGroup label="App Name" value={config.appName} onChange={(v) => handleChange('appName', v)} type="text" />
                            <EditorInputGroup label="Currency Symbol" value={config.currencySymbol} onChange={(v) => handleChange('currencySymbol', v)} type="text" />
                            <div className="border-t border-gray-100 dark:border-gray-700 my-2 pt-2"></div>
                            <EditorInputGroup label="Welcome Message" isTextarea value={config.welcomeMessage} onChange={(v) => handleChange('welcomeMessage', v)} type="text" />
                            <EditorInputGroup label="Maintenance Message" isTextarea value={config.maintenanceMessage} onChange={(v) => handleChange('maintenanceMessage', v)} type="text" />
                        </>
                    )}
                    {section === 'ads' && (
                        <>
                            <div className="mb-2 text-xs font-bold text-primary bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">Points Per View</div>
                            <EditorInputGroup label="Adsterra Points" value={config.pointsAdsterra} onChange={(v) => handleChange('pointsAdsterra', v)} suffix="Pts" />
                            <EditorInputGroup label="Propeller Points" value={config.pointsPropeller} onChange={(v) => handleChange('pointsPropeller', v)} suffix="Pts" />
                            <EditorInputGroup label="Evadav Points" value={config.pointsEvadav} onChange={(v) => handleChange('pointsEvadav', v)} suffix="Pts" />
                            <EditorInputGroup label="Admaven Points" value={config.pointsAdmaven} onChange={(v) => handleChange('pointsAdmaven', v)} suffix="Pts" />
                        </>
                    )}
                    {section === 'networks' && !activeNetwork && (
                        <div className="grid grid-cols-2 gap-3">
                             <div className="col-span-2 text-center text-xs text-gray-400 mb-2">Select a network to configure direct links</div>
                             <NetworkButton id="adsterra" label="Adsterra" icon={AlertCircle} color="bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:border-blue-800" />
                             <NetworkButton id="propeller" label="Propeller Ads" icon={Rocket} color="bg-indigo-50 text-indigo-600 border-indigo-100 dark:bg-indigo-900/20 dark:border-indigo-800" />
                             <NetworkButton id="evadav" label="Evadav" icon={Magnet} color="bg-yellow-50 text-yellow-600 border-yellow-100 dark:bg-yellow-900/20 dark:border-yellow-800" />
                             <NetworkButton id="admaven" label="Admaven" icon={Gift} color="bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-900/20 dark:border-purple-800" />
                        </div>
                    )}
                    {section === 'networks' && activeNetwork && (
                        <div className="animate-fade-in">
                             <div className="mb-4 text-xs bg-yellow-50 text-yellow-700 p-2 rounded-lg border border-yellow-100">
                                Enter <b>Direct Link</b> or Script URL. If empty, simulation mode will be used.
                            </div>
                            
                            {activeNetwork === 'adsterra' && <EditorInputGroup label="Adsterra Direct Link" value={config.linkAdsterra} onChange={(v) => handleChange('linkAdsterra', v)} type="text" />}
                            {activeNetwork === 'propeller' && <EditorInputGroup label="Propeller Ads Direct Link" value={config.linkPropeller} onChange={(v) => handleChange('linkPropeller', v)} type="text" />}
                            {activeNetwork === 'evadav' && <EditorInputGroup label="Evadav Direct Link" value={config.linkEvadav} onChange={(v) => handleChange('linkEvadav', v)} type="text" />}
                            {activeNetwork === 'admaven' && <EditorInputGroup label="Admaven Direct Link" value={config.linkAdmaven} onChange={(v) => handleChange('linkAdmaven', v)} type="text" />}
                        </div>
                    )}

                    {section === 'limits' && (
                        <>
                            <div className="mb-2 text-xs font-bold text-primary bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">Daily Watch Limits</div>
                            <EditorInputGroup label="Adsterra Limit" value={config.limitAdsterra} onChange={(v) => handleChange('limitAdsterra', v)} suffix="Ads" />
                            <EditorInputGroup label="Propeller Limit" value={config.limitPropeller} onChange={(v) => handleChange('limitPropeller', v)} suffix="Ads" />
                            <EditorInputGroup label="Evadav Limit" value={config.limitEvadav} onChange={(v) => handleChange('limitEvadav', v)} suffix="Ads" />
                            <EditorInputGroup label="Admaven Limit" value={config.limitAdmaven} onChange={(v) => handleChange('limitAdmaven', v)} suffix="Ads" />
                            <div className="border-t border-gray-100 dark:border-gray-700 my-2 pt-2"></div>
                            <EditorInputGroup label="Premium Unlock Threshold" value={config.premiumUnlockThreshold} onChange={(v) => handleChange('premiumUnlockThreshold', v)} suffix="Ads" />
                        </>
                    )}
                    {section === 'referral' && (
                        <>
                            <div className="mb-2 text-xs font-bold text-primary bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">Referral Rewards</div>
                            <EditorInputGroup label="Referrer Bonus" value={config.referralBonusReferrer} onChange={(v) => handleChange('referralBonusReferrer', v)} suffix={config.currencySymbol} />
                            <EditorInputGroup label="New User Bonus" value={config.referralBonusReferee} onChange={(v) => handleChange('referralBonusReferee', v)} suffix={config.currencySymbol} />
                            <EditorInputGroup label="Ad Commission (Per Ad)" value={config.referralCommissionPerAd} onChange={(v) => handleChange('referralCommissionPerAd', v)} suffix={config.currencySymbol} />
                        </>
                    )}
                    {section === 'withdraw' && (
                        <>
                             <div className="mb-2 text-xs font-bold text-primary bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">Requirements</div>
                            <EditorInputGroup label="Minimum Withdraw Amount" value={config.minWithdrawPoints} onChange={(v) => handleChange('minWithdrawPoints', v)} suffix={config.currencySymbol} />
                            <EditorInputGroup label="Min Referrals Required" value={config.minReferralsWithdraw} onChange={(v) => handleChange('minReferralsWithdraw', v)} suffix="Ref" />
                        </>
                    )}
                    {section === 'links' && (
                        <>
                             <div className="mb-2 text-xs font-bold text-primary bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">External Links</div>
                            <EditorInputGroup label="Telegram Support Link" value={config.telegramSupportLink} onChange={(v) => handleChange('telegramSupportLink', v)} type="text" />
                            <EditorInputGroup label="Telegram Channel Link" value={config.telegramChannelLink} onChange={(v) => handleChange('telegramChannelLink', v)} type="text" />
                            <EditorInputGroup label="Channel Reward Points" value={config.channelRewardPoints} onChange={(v) => handleChange('channelRewardPoints', v)} suffix={config.currencySymbol} />
                        </>
                    )}
                </div>
                
                {/* Fixed Footer - Only show Save if NOT in networks list (or if active network selected) */}
                {(section !== 'networks' || activeNetwork) && (
                    <div className="p-4 border-t dark:border-gray-700 bg-white dark:bg-dark-card shrink-0">
                        {msg ? (
                            <div className="text-center bg-green-50 text-green-600 rounded-lg font-bold text-sm py-3 animate-pulse border border-green-100">
                                <CheckCircle size={16} className="inline mr-2" />
                                {msg}
                            </div>
                        ) : (
                            <Button fullWidth onClick={handleSave} className="bg-green-500 hover:bg-green-600 border-none">
                                <Save size={16} /> Save & Update
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const AppsEditView = ({ setView, adminState, updateAppConfig, sendBroadcastNotification }: any) => {
    // SECTION STATE
    const [activeSection, setActiveSection] = useState<'general' | 'ads' | 'networks' | 'limits' | 'referral' | 'withdraw' | 'links' | null>(null);

    const EditButton = ({ title, icon: Icon, section, desc }: any) => (
        <div 
            onClick={() => setActiveSection(section)}
            className="p-4 bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-700 rounded-xl flex flex-col gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-all shadow-sm group text-center items-center justify-center h-32"
        >
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-full group-hover:bg-blue-100 transition-colors">
                <Icon size={24} />
            </div>
            <div>
                <span className="font-bold text-sm text-gray-800 dark:text-white block">{title}</span>
                <span className="text-[10px] text-gray-400 block mt-1">{desc}</span>
            </div>
        </div>
    );

    return (
        <div className="space-y-4">
             <div className="flex items-center gap-2 mb-2 shrink-0">
                <button onClick={() => setView('settings')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={20} />
                </button>
                <h3 className="font-bold text-lg dark:text-white">Edit App Config</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pb-2">
                <EditButton title="General & Msg" icon={Type} section="general" desc="Name, Currency, Msgs" />
                <EditButton title="Ad Networks" icon={Globe} section="networks" desc="Setup Direct Links" />
                <EditButton title="Ad Earnings" icon={DollarSign} section="ads" desc="Points per view" />
                <EditButton title="Daily Limits" icon={Target} section="limits" desc="Max ads per day" />
                <EditButton title="Referral System" icon={Users} section="referral" desc="Bonuses & Commission" />
                <EditButton title="Withdraw Rules" icon={ShieldAlert} section="withdraw" desc="Min payout & reqs" />
                <EditButton title="Links & Config" icon={Link} section="links" desc="Support & Channels" />
            </div>

            {/* Render Modal if section is active */}
            {activeSection && (
                <EditorModal 
                    section={activeSection} 
                    onClose={() => setActiveSection(null)} 
                    initialConfig={adminState.appConfig}
                    onSave={(newConfig: AppConfig) => {
                        updateAppConfig(newConfig);
                        // Generate specific message based on section
                        let msg = "System Update: App Settings have been updated by Admin.";
                        if (activeSection === 'general') msg = "App General Settings have been updated.";
                        if (activeSection === 'ads') msg = "Ad Reward Rates have been updated!";
                        if (activeSection === 'limits') msg = "Daily Ad Limits have been updated by Admin.";
                        if (activeSection === 'referral') msg = "Referral Bonus & Commission rates updated!";
                        if (activeSection === 'withdraw') msg = "Withdrawal Rules have been updated by Admin.";
                        if (activeSection === 'links') msg = "Support & Channel Links have been updated.";
                        
                        sendBroadcastNotification(msg);
                    }}
                />
            )}
        </div>
    );
};

const ManageBonusesView = ({ setView, adminState, addDynamicBonus, deleteDynamicBonus, refreshData, getAllAccounts, handleBonusRequestAction }: any) => {
    const [tab, setTab] = useState<'list' | 'requests'>('list');
    const [isAddOpen, setIsAddOpen] = useState(false);
    
    // Add Form State
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [reward, setReward] = useState('');
    const [referralCount, setReferralCount] = useState('');
    
    // Requests Tab State
    const [reqFilter, setReqFilter] = useState<'Pending' | 'Approved' | 'Rejected'>('Pending');

    // Stats
    const allAccounts = getAllAccounts ? getAllAccounts() : [];
    const totalPaid = adminState.totalBonusPaid || 0;
    const config = adminState.appConfig;

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        addDynamicBonus({
            title,
            description: desc,
            reward: Number(reward),
            type: 'special',
            referralCount: referralCount ? Number(referralCount) : 0
        });
        setTitle('');
        setDesc('');
        setReward('');
        setReferralCount('');
        setIsAddOpen(false);
        refreshData();
    };

    // Calculate Claims per bonus
    const getClaimCount = (bonusId: string) => {
        return allAccounts.filter((u: User) => u.claimedBonuses?.includes(bonusId)).length;
    };
    
    const requests = (adminState.bonusRequests || []).filter((r: BonusRequest) => r.status === reqFilter);

    return (
        <div className="space-y-4">
             <div className="flex items-center gap-2 mb-2 shrink-0">
                <button onClick={() => setView('settings')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={20} />
                </button>
                <h3 className="font-bold text-lg dark:text-white">Manage Bonuses</h3>
            </div>
            
            {/* Stats Card */}
             <div className="bg-gradient-to-r from-amber-500 to-orange-600 p-4 rounded-xl text-white shadow-lg mb-4">
                 <div className="flex items-center gap-2 mb-1">
                     <DollarSign size={18} className="text-white/80" />
                     <span className="text-xs font-bold uppercase opacity-80">Total Payment</span>
                 </div>
                 <div className="text-2xl font-black">{config.currencySymbol}{totalPaid}</div>
                 <div className="text-xs opacity-70 mt-1">Lifetime Special Bonuses Paid</div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 mb-2">
                <button onClick={() => setIsAddOpen(true)} className="flex-1 py-3 text-xs font-bold rounded-xl bg-gradient-to-r from-gray-900 to-black text-white shadow-lg flex items-center justify-center gap-2">
                    <Plus size={16} /> Add New Bonus
                </button>
            </div>
            
            <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-lg mb-2">
                <button onClick={() => setTab('list')} className={`flex-1 py-2 text-xs font-bold rounded-md ${tab === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500'}`}>Active List</button>
                <button onClick={() => setTab('requests')} className={`flex-1 py-2 text-xs font-bold rounded-md ${tab === 'requests' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500'}`}>Requests</button>
            </div>

            {/* Add Bonus Modal - Updated to use Back Arrow */}
            {isAddOpen && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" /* onClick DISABLED */>
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl w-full max-w-sm animate-fade-in">
                        <div className="flex items-center gap-2 mb-4">
                             <button onClick={() => setIsAddOpen(false)} className="p-1.5 bg-gray-100 rounded-full hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-colors">
                                <ArrowLeft size={16}/>
                             </button>
                             <h4 className="font-bold text-lg text-gray-800 dark:text-white">Create Special Bonus</h4>
                        </div>
                        <form onSubmit={handleAdd} className="space-y-3">
                            <input type="text" placeholder="Bonus Title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-3 rounded-lg border dark:bg-gray-800 dark:text-white" />
                            <textarea placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} required className="w-full p-3 rounded-lg border dark:bg-gray-800 dark:text-white" />
                            <div className="flex gap-2">
                                <input type="number" placeholder={`Reward (${config.currencySymbol})`} value={reward} onChange={e => setReward(e.target.value)} required className="w-full p-3 rounded-lg border dark:bg-gray-800 dark:text-white" />
                                <input type="number" placeholder="Referral Criteria" value={referralCount} onChange={e => setReferralCount(e.target.value)} className="w-full p-3 rounded-lg border dark:bg-gray-800 dark:text-white" />
                            </div>
                            <p className="text-[10px] text-gray-400">Referral Criteria: User must have at least this many referrals to apply.</p>
                            
                            <Button fullWidth className="bg-amber-500 hover:bg-amber-600 border-none">Publish Bonus</Button>
                        </form>
                    </div>
                </div>
            )}

            {tab === 'list' && (
                 <div className="space-y-3 animate-fade-in max-h-[50vh] overflow-y-auto">
                    {(adminState.dynamicBonuses || []).filter((b: any) => b.type === 'special' || !b.type).length === 0 && <p className="text-center text-gray-400">No active bonuses.</p>}
                    {(adminState.dynamicBonuses || []).filter((b: any) => b.type === 'special' || !b.type).slice().reverse().map((b: any) => (
                        <div key={b.id} className="p-3 border rounded-xl bg-white dark:bg-dark-card flex justify-between items-center">
                            <div>
                                <div className="font-bold dark:text-white text-sm">{b.title}</div>
                                <div className="text-xs text-amber-500 font-bold">Reward: {config.currencySymbol}{b.reward}</div>
                                {b.referralCount && b.referralCount > 0 && <div className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full inline-block mt-1 font-bold">Req. Ref: {b.referralCount}</div>}
                                <div className="text-[10px] text-gray-400 mt-1">Claims: {getClaimCount(b.id)}</div>
                            </div>
                            <button 
                                onClick={(e) => { e.stopPropagation(); deleteDynamicBonus(b.id); }}
                                className="p-2 text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                 </div>
            )}

            {tab === 'requests' && (
                <div className="animate-fade-in">
                     <div className="flex gap-2 mb-3 overflow-x-auto no-scrollbar">
                         {['Pending', 'Approved', 'Rejected'].map((status) => (
                             <button 
                                key={status}
                                onClick={() => setReqFilter(status as any)}
                                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${reqFilter === status ? 'bg-amber-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}
                             >
                                 {status}
                             </button>
                         ))}
                     </div>
                     
                     <div className="space-y-2 max-h-[50vh] overflow-y-auto">
                         {requests.length === 0 && <p className="text-center text-gray-400 py-4">No {reqFilter.toLowerCase()} requests.</p>}
                         {requests.map((req: BonusRequest) => (
                             <div key={req.id} className="p-3 border rounded-xl bg-white dark:bg-dark-card">
                                 <div className="flex justify-between items-start mb-2">
                                     <div>
                                         <div className="font-bold text-sm dark:text-white">{req.bonusTitle}</div>
                                         <div className="text-xs text-gray-500">UID: {req.uid}</div>
                                     </div>
                                     <div className="font-bold text-amber-500 text-sm">{config.currencySymbol}{req.bonusAmount}</div>
                                 </div>
                                 
                                 {req.status === 'Pending' && (
                                     <div className="flex gap-2 mt-2">
                                         <button 
                                            onClick={() => handleBonusRequestAction(req.id, 'Rejected')}
                                            className="flex-1 py-1.5 rounded-lg bg-red-50 text-red-500 text-xs font-bold"
                                        >
                                            Reject
                                         </button>
                                         <button 
                                            onClick={() => handleBonusRequestAction(req.id, 'Approved')}
                                            className="flex-1 py-1.5 rounded-lg bg-green-50 text-green-500 text-xs font-bold"
                                        >
                                            Approve
                                         </button>
                                     </div>
                                 )}
                                 {req.status !== 'Pending' && (
                                     <div className={`text-xs font-bold mt-1 ${req.status === 'Approved' ? 'text-green-500' : 'text-red-500'}`}>
                                         {req.status}
                                     </div>
                                 )}
                             </div>
                         ))}
                     </div>
                </div>
            )}
        </div>
    );
};

// --- Main Admin Component ---

const AdminModal: React.FC<AdminModalProps> = ({ isOpen, onClose }) => {
  const { 
      currentUser,
      adminState, 
      getAllAccounts,
      banUser, 
      handleWithdrawalAction, 
      removeAdminDevice,
      sendBroadcastNotification,
      updateAdminCredentials,
      updateAppConfig,
      toggleMaintenance,
      toggleTaskMaintenance,
      toggleWithdrawalMaintenance,
      addDynamicBonus,
      deleteDynamicBonus,
      refreshData,
      handleBonusRequestAction
  } = useApp();

  const [view, setView] = useState<ViewState>('dashboard');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
  
  // Withdrawal Request Filter State
  const [activeReqTab, setActiveReqTab] = useState<'All Request' | 'Approved' | 'Rejected'>('All Request');

  // --- DRAWER STATES ---
  const [showTop, setShowTop] = useState(false);
  const [showBottom, setShowBottom] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [broadcastStatus, setBroadcastStatus] = useState('');
  
  // Drawer open logic (specifically for dashboard view)
  const isDrawerOpen = (showTop || showBottom) && view === 'dashboard';

  // Data for Dashboard
  const allAccounts = getAllAccounts ? getAllAccounts() : []; 
  
  // Filter for active users (visited in last 5 minutes)
  const activeUsers = allAccounts.filter(u => {
      if (!u.lastVisit) return false;
      const last = new Date(u.lastVisit).getTime();
      const now = new Date().getTime();
      return (now - last) < 5 * 60 * 1000;
  });

  const pendingRequests = adminState.withdrawRequests.filter(r => r.status === 'Pending');
  const config = adminState.appConfig;
  
  // Filter for the Withdrawal Requests View based on Tab
  const filteredWithdrawRequests = adminState.withdrawRequests.filter(r => {
      if (activeReqTab === 'All Request') return true;
      return r.status === activeReqTab;
  });

  // Refresh data on open and reset view
  useEffect(() => {
      if (isOpen) {
          refreshData();
          setView('dashboard');
          setShowTop(false);
          setShowBottom(false);
      }
  }, [isOpen]);

  const handleSendBroadcast = () => {
      if (!broadcastMsg.trim()) return;
      sendBroadcastNotification(broadcastMsg, currentUser?.deviceId);
      setBroadcastStatus('Sent Successfully!');
      setTimeout(() => {
          setBroadcastStatus('');
          setBroadcastMsg('');
          setShowBottom(false);
      }, 1500);
  };
  
  // Helper to safely navigate back to dashboard without flashing drawers
  const backToDashboard = () => {
      setShowTop(false);
      setShowBottom(false);
      setView('dashboard');
  };

  const UserListView = ({ listUsers, title, setView }: any) => (
        <div className="flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4 shrink-0">
                <button onClick={backToDashboard} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={20} />
                </button>
                <h3 className="font-bold text-lg dark:text-white">{title} ({listUsers.length})</h3>
            </div>
            
            <div className="overflow-y-auto max-h-[75vh] space-y-2 pr-1 pb-4">
                {listUsers.length === 0 && <p className="text-center text-gray-400 py-8">No users found.</p>}
                {listUsers.map((u: User) => (
                    <div 
                      key={u.deviceId} 
                      onClick={() => { setSelectedUser(u); setView('user_detail'); }}
                      className="p-3 border rounded-xl flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <img src={u.photoUrl} alt="User" className="w-10 h-10 rounded-full bg-gray-200 object-cover" />
                            <div>
                                <div className="font-bold text-sm dark:text-white">{u.name}</div>
                                <div className="text-xs text-gray-400">UID: {u.uid}</div>
                            </div>
                        </div>
                        <div className="font-bold text-primary">৳{u.points.toFixed(2)}</div>
                    </div>
                ))}
            </div>
        </div>
    );

    const RequestListView = ({ listRequests, title, setView, setSelectedRequest, showTabs, activeTab, setActiveTab }: any) => (
      <div className="flex flex-col h-full">
          <div className="flex items-center gap-2 mb-4 shrink-0">
                <button onClick={backToDashboard} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={20} />
                </button>
                <h3 className="font-bold text-lg dark:text-white">{title}</h3>
          </div>
          
          {showTabs && (
             <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-1 shrink-0">
                 {['All Request', 'Approved', 'Rejected'].map(tab => (
                     <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${activeTab === tab ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}
                     >
                         {tab}
                     </button>
                 ))}
             </div>
          )}

          <div className="overflow-y-auto max-h-[70vh] space-y-2 pr-1 pb-4">
              {listRequests.length === 0 && <p className="text-center text-gray-400 py-8">No requests found.</p>}
              {listRequests.map((req: WithdrawalRequest) => (
                  <div 
                    key={req.id}
                    onClick={() => { setSelectedRequest(req); setView('request_detail'); }}
                    className="p-3 border rounded-xl flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 dark:border-gray-700 transition-colors"
                  >
                      <div>
                          <div className="font-bold text-sm dark:text-white">৳{req.amount} - {req.method}</div>
                          <div className="text-[10px] text-gray-400">{new Date(req.date).toLocaleDateString()}</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-bold ${
                          req.status === 'Approved' ? 'bg-green-100 text-green-700' :
                          req.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                      }`}>
                          {req.status}
                      </div>
                  </div>
              ))}
          </div>
      </div>
    );
    
    // Override Settings View for back handler
    const SettingsView = ({ setView }: { setView: (v: ViewState) => void }) => (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4 shrink-0">
                 <button onClick={backToDashboard} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <ArrowLeft size={20} />
                </button>
                <h3 className="font-bold text-lg dark:text-white">Settings</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div 
                    onClick={() => setView('apps_edit')}
                    className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-blue-100 dark:border-blue-800 hover:scale-[1.02] transition-transform"
                >
                    <Smartphone className="text-blue-500" size={32} />
                    <span className="font-bold text-gray-700 dark:text-gray-300">Apps Edit</span>
                </div>
                 <div 
                    onClick={() => setView('admin_manage')}
                    className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-purple-100 dark:border-purple-800 hover:scale-[1.02] transition-transform"
                >
                    <Users className="text-purple-500" size={32} />
                    <span className="font-bold text-gray-700 dark:text-gray-300">Manage Admin</span>
                </div>
                 <div 
                    onClick={() => setView('security')}
                    className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-red-100 dark:border-red-800 hover:scale-[1.02] transition-transform"
                >
                    <Shield className="text-red-500" size={32} />
                    <span className="font-bold text-gray-700 dark:text-gray-300">Security</span>
                </div>
                 <div 
                    onClick={() => setView('manage_bonuses')}
                    className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer border border-amber-100 dark:border-amber-800 hover:scale-[1.02] transition-transform"
                >
                    <Gift className="text-amber-500" size={32} />
                    <span className="font-bold text-gray-700 dark:text-gray-300">Manage Bonus</span>
                </div>
            </div>
        </div>
    );

  if (!isOpen) return null;

  const renderView = () => {
      switch (view) {
          case 'dashboard':
              return (
                  <div className="relative h-full w-full bg-gray-50 dark:bg-dark-card overflow-hidden">
                      {/* --- TOP TOUCH ZONE (Invisible Trigger) --- */}
                      <div 
                        className="absolute top-0 left-0 right-0 h-8 z-40 cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-center group opacity-0 hover:opacity-100"
                        onClick={() => setShowTop(true)}
                        title="Pull down for Control Center"
                      >
                         <div className="w-20 h-1 bg-gray-400/50 rounded-full"></div>
                      </div>

                      {/* --- BOTTOM TOUCH ZONE (Invisible Trigger) --- */}
                      <div 
                        className="absolute bottom-0 left-0 right-0 h-8 z-40 cursor-pointer hover:bg-black/5 transition-colors flex items-center justify-center group opacity-0 hover:opacity-100"
                        onClick={() => setShowBottom(true)}
                        title="Pull up for Broadcast Center"
                      >
                        <div className="w-20 h-1 bg-gray-400/50 rounded-full"></div>
                      </div>


                      {/* --- TOP DRAWER (Control Center) --- */}
                      <div 
                        className={`absolute top-0 left-0 right-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-b-3xl shadow-2xl transition-transform duration-300 ease-out border-b border-white/20 flex flex-col ${showTop ? 'translate-y-0' : '-translate-y-full'}`}
                        style={{ height: '380px' }}
                      >
                         <div className="p-6 flex-1">
                             <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white">
                                 <LayoutGrid className="text-primary animate-pulse" /> System Control Center
                             </h3>
                             
                             <div className="grid grid-cols-3 gap-3">
                                 {/* 1. App Maintenance Toggle */}
                                 <div className="flex flex-col gap-2">
                                     <button 
                                        onClick={toggleMaintenance}
                                        className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all w-full h-28 border border-white/10 relative overflow-hidden ${
                                            adminState.maintenanceMode 
                                            ? 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg shadow-red-500/30 ring-2 ring-red-300' 
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                        }`}
                                     >
                                        <div className={`p-2 rounded-full ${adminState.maintenanceMode ? 'bg-white/20' : 'bg-white dark:bg-gray-700'}`}>
                                            <Power size={24} />
                                        </div>
                                        <span className="font-bold text-xs text-center leading-tight">App<br/>System</span>
                                        {adminState.maintenanceMode && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white animate-ping"></span>}
                                     </button>
                                     <div className={`text-[10px] font-bold text-center uppercase tracking-wider ${adminState.maintenanceMode ? 'text-red-500' : 'text-green-500'}`}>
                                         {adminState.maintenanceMode ? 'Locked' : 'Online'}
                                     </div>
                                 </div>

                                 {/* 2. Task Maintenance Toggle */}
                                 <div className="flex flex-col gap-2">
                                     <button 
                                        onClick={toggleTaskMaintenance}
                                        className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all w-full h-28 border border-white/10 relative overflow-hidden ${
                                            adminState.maintenanceTask 
                                            ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30 ring-2 ring-orange-300' 
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                        }`}
                                     >
                                        <div className={`p-2 rounded-full ${adminState.maintenanceTask ? 'bg-white/20' : 'bg-white dark:bg-gray-700'}`}>
                                            <Briefcase size={24} />
                                        </div>
                                        <span className="font-bold text-xs text-center leading-tight">Task<br/>Manager</span>
                                        {adminState.maintenanceTask && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white animate-ping"></span>}
                                     </button>
                                      <div className={`text-[10px] font-bold text-center uppercase tracking-wider ${adminState.maintenanceTask ? 'text-orange-500' : 'text-green-500'}`}>
                                         {adminState.maintenanceTask ? 'Paused' : 'Active'}
                                     </div>
                                 </div>

                                 {/* 3. Withdraw Maintenance Toggle */}
                                 <div className="flex flex-col gap-2">
                                     <button 
                                        onClick={toggleWithdrawalMaintenance}
                                        className={`p-3 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all w-full h-28 border border-white/10 relative overflow-hidden ${
                                            adminState.maintenanceWithdraw 
                                            ? 'bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30 ring-2 ring-purple-300' 
                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                        }`}
                                     >
                                        <div className={`p-2 rounded-full ${adminState.maintenanceWithdraw ? 'bg-white/20' : 'bg-white dark:bg-gray-700'}`}>
                                            <Wallet size={24} />
                                        </div>
                                        <span className="font-bold text-xs text-center leading-tight">Payout<br/>System</span>
                                        {adminState.maintenanceWithdraw && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white animate-ping"></span>}
                                     </button>
                                      <div className={`text-[10px] font-bold text-center uppercase tracking-wider ${adminState.maintenanceWithdraw ? 'text-purple-500' : 'text-green-500'}`}>
                                         {adminState.maintenanceWithdraw ? 'Paused' : 'Active'}
                                     </div>
                                 </div>
                             </div>
                         </div>
                         
                         {/* Close Handle */}
                         <div onClick={() => setShowTop(false)} className="h-10 flex items-center justify-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 border-t border-gray-100 dark:border-gray-800">
                             <ChevronUp className="text-gray-400" />
                         </div>
                      </div>

                      {/* --- MAIN CONTENT LAYER (FIXED) --- */}
                      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                          <div className={`pointer-events-auto grid grid-cols-2 gap-4 w-full max-w-sm px-6 transition-all duration-300`}>
                                <DashboardCard 
                                    title="Total Users" 
                                    value={allAccounts.length} 
                                    icon={Users} 
                                    colorClass="bg-blue-50 border-blue-100 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400"
                                    onClick={() => setView('total_users')}
                                    disabled={isDrawerOpen}
                                />
                                <DashboardCard 
                                    title="Active (5m)"
                                    value={activeUsers.length} 
                                    icon={Activity} 
                                    colorClass="bg-green-50 border-green-100 text-green-600 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                                    onClick={() => setView('active_users')}
                                    disabled={isDrawerOpen}
                                />
                                <DashboardCard 
                                    title="Withdrawal Req." 
                                    value={pendingRequests.length} 
                                    icon={DollarSign} 
                                    colorClass="bg-purple-50 border-purple-100 text-purple-600 dark:bg-purple-900/20 dark:border-purple-800 dark:text-purple-400"
                                    onClick={() => setView('withdrawal_requests')}
                                    disabled={isDrawerOpen}
                                />
                                <DashboardCard 
                                    title="Coming Soon" 
                                    value={0} 
                                    icon={Clock} 
                                    colorClass="bg-gray-50 border-gray-100 text-gray-500 dark:bg-gray-800 dark:border-gray-700"
                                    disabled={isDrawerOpen}
                                />
                          </div>
                      </div>

                      {/* --- BOTTOM DRAWER (Broadcast Center) --- */}
                      <div 
                        className={`absolute bottom-0 left-0 right-0 z-50 bg-gradient-to-b from-gray-900 to-black text-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.3)] transition-transform duration-300 ease-out border-t border-white/20 flex flex-col ${showBottom ? 'translate-y-0' : 'translate-y-full'}`}
                      >
                           {/* Close Handle */}
                           <div onClick={() => setShowBottom(false)} className="h-10 flex items-center justify-center cursor-pointer hover:bg-white/10 border-b border-white/10">
                                <ChevronDown className="text-white/50" />
                           </div>

                           <div className="p-6">
                               <div className="flex items-center gap-3 mb-4 text-white/90">
                                   <Megaphone size={24} />
                                   <h3 className="font-bold text-lg">Broadcast Center</h3>
                               </div>

                               <textarea 
                                    value={broadcastMsg}
                                    onChange={e => setBroadcastMsg(e.target.value)}
                                    placeholder="Type notification message..."
                                    className="w-full h-24 bg-white/10 border border-white/20 rounded-xl p-3 text-white placeholder:text-white/40 focus:outline-none focus:border-white/50 mb-4"
                               ></textarea>

                               <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
                                   <button onClick={() => setBroadcastMsg("App is under maintenance.")} className="whitespace-nowrap px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs border border-white/10">+ Maintenance</button>
                                   <button onClick={() => setBroadcastMsg("New Bonus Added! Check it out.")} className="whitespace-nowrap px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs border border-white/10">+ Bonus</button>
                                   <button onClick={() => setBroadcastMsg("New Special Task Available! Check now.")} className="whitespace-nowrap px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs border border-white/10">+ New Task</button>
                               </div>

                               {broadcastStatus && <p className="text-green-400 font-bold text-center text-sm mb-2 animate-pulse">{broadcastStatus}</p>}

                               <button 
                                    onClick={handleSendBroadcast}
                                    disabled={!broadcastMsg.trim()}
                                    className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                               >
                                   <Send size={18} /> Send to All
                               </button>
                           </div>
                      </div>
                  </div>
              );
        
        case 'total_users':
            return <UserListView listUsers={allAccounts} title="Total Users" setView={setView} setSelectedUser={setSelectedUser} />;
        
        case 'active_users':
            return <UserListView listUsers={activeUsers} title="Active Users" setView={setView} setSelectedUser={setSelectedUser} />;

        case 'withdrawal_requests':
            return <RequestListView 
                        listRequests={filteredWithdrawRequests} 
                        title="Withdrawal Requests" 
                        setView={setView} 
                        setSelectedRequest={setSelectedRequest}
                        showTabs={true}
                        activeTab={activeReqTab}
                        setActiveTab={setActiveReqTab}
                    />;

        case 'user_detail':
            if (!selectedUser) return <div onClick={backToDashboard}>No User Selected</div>;
            // Check if user is Admin
            const isAdminUser = adminState.adminDevices.some(ad => ad.deviceId === selectedUser.deviceId);

            return (
                <div className="space-y-4">
                     <div className="flex items-center gap-2 mb-4 shrink-0">
                        <button onClick={backToDashboard} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                            <ArrowLeft size={20} />
                        </button>
                        <h3 className="font-bold text-lg dark:text-white">User Details</h3>
                    </div>
                    <div className="flex flex-col items-center p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                        <img src={selectedUser.photoUrl} className="w-20 h-20 rounded-full mb-3 bg-gray-200" />
                        <h2 className="text-xl font-bold dark:text-white">{selectedUser.name}</h2>
                        <p className="text-gray-400 text-sm font-mono">{selectedUser.uid}</p>
                        <div className="mt-4 text-3xl font-black text-primary">{config.currencySymbol}{selectedUser.points.toFixed(2)}</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 text-center">
                         <div className="p-3 border rounded-xl">
                             <div className="text-xs text-gray-500 uppercase">Referrals</div>
                             <div className="font-bold">{selectedUser.referredUsers.length}</div>
                         </div>
                         <div className="p-3 border rounded-xl">
                             <div className="text-xs text-gray-500 uppercase">Ref. Earn</div>
                             <div className="font-bold">{config.currencySymbol}{selectedUser.totalReferralEarning?.toFixed(2) || '0.00'}</div>
                         </div>
                    </div>

                    {!isAdminUser ? (
                        <Button variant="danger" fullWidth onClick={() => { banUser(selectedUser.deviceId); backToDashboard(); }}>
                            <ShieldAlert size={18} /> Ban User
                        </Button>
                    ) : (
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl text-center text-sm font-bold border border-blue-100 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-400 flex items-center justify-center gap-2">
                            <ShieldCheck size={16} /> Admin Account (Protected)
                        </div>
                    )}
                </div>
            );

        case 'request_detail':
            if (!selectedRequest) return null;
            return (
                <div className="space-y-4">
                     <div className="flex items-center gap-2 mb-4 shrink-0">
                        <button onClick={() => setView('withdrawal_requests')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                            <ArrowLeft size={20} />
                        </button>
                        <h3 className="font-bold text-lg dark:text-white">Withdraw Request</h3>
                    </div>
                    <div className="p-5 border rounded-xl bg-gray-50 dark:bg-gray-800 space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Amount</span>
                            <span className="font-bold text-xl">{config.currencySymbol}{selectedRequest.amount}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-gray-500">Method</span>
                            <span className="font-bold uppercase">{selectedRequest.method}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Number</span>
                            <span className="font-bold font-mono">{selectedRequest.wallet.number}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">User UID</span>
                            <span className="font-mono text-xs">{selectedRequest.uid}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Status</span>
                            <span className={`font-bold text-xs px-2 py-0.5 rounded ${
                                selectedRequest.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                selectedRequest.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                            }`}>{selectedRequest.status}</span>
                        </div>
                    </div>
                    
                    {selectedRequest.status === 'Pending' && (
                        <div className="grid grid-cols-2 gap-3">
                             <Button variant="danger" onClick={() => { handleWithdrawalAction(selectedRequest.id, 'Rejected'); setView('withdrawal_requests'); }}>
                                Reject
                             </Button>
                             <Button onClick={() => { handleWithdrawalAction(selectedRequest.id, 'Approved'); setView('withdrawal_requests'); }}>
                                Approve
                             </Button>
                        </div>
                    )}
                </div>
            );

        case 'settings':
            return <SettingsView setView={setView} />;
            
        case 'security':
            return <SecurityView 
                setView={setView} 
                updateAdminCredentials={updateAdminCredentials}
                adminState={adminState}
            />;

        case 'manage_bonuses':
             return <ManageBonusesView 
                setView={setView} 
                adminState={adminState} 
                addDynamicBonus={addDynamicBonus} 
                deleteDynamicBonus={deleteDynamicBonus}
                refreshData={refreshData}
                getAllAccounts={getAllAccounts}
                handleBonusRequestAction={handleBonusRequestAction}
             />;

        case 'admin_manage':
             return (
                 <div className="space-y-4">
                     <div className="flex items-center gap-2 mb-4 shrink-0">
                        <button onClick={() => setView('settings')} className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                            <ArrowLeft size={20} />
                        </button>
                        <h3 className="font-bold text-lg dark:text-white">Manage Admins</h3>
                    </div>
                    <div className="space-y-2">
                        {adminState.adminDevices.map((admin, idx) => (
                             <div key={idx} className="p-3 border rounded-xl flex justify-between items-center">
                                 <div>
                                     <div className="font-bold dark:text-white">Admin {idx + 1} <span className="text-xs font-normal text-gray-400">({admin.role})</span></div>
                                     <div className="text-[10px] text-gray-400 font-mono">{admin.uid}</div>
                                 </div>
                                 {admin.role !== 'Primary' && (
                                     <button onClick={() => removeAdminDevice(admin.deviceId)} className="text-red-500 text-xs font-bold border border-red-200 p-2 rounded-lg hover:bg-red-50">Remove</button>
                                 )}
                                 {admin.role === 'Primary' && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Primary</span>}
                             </div>
                        ))}
                    </div>
                 </div>
             );
        
        case 'apps_edit':
             return <AppsEditView setView={setView} adminState={adminState} updateAppConfig={updateAppConfig} sendBroadcastNotification={sendBroadcastNotification} />;

          default:
              return <div>View not found</div>;
      }
  };

  return createPortal(
    <div className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        // onClick DISABLED
      ></div>
      <div className={`relative bg-white dark:bg-dark-card w-full max-w-md rounded-2xl shadow-2xl h-[85vh] flex flex-col transform transition-transform duration-300 overflow-hidden ${isOpen ? 'scale-100' : 'scale-95'}`}>
        
        {/* Header with Close Button */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-dark-card shrink-0">
             <div className="flex items-center gap-2 text-primary font-bold">
                 <ShieldCheck /> Admin Panel
             </div>
             <div className="flex gap-2">
                 {/* Settings Button moved here with DISABLED logic */}
                 <button 
                    onClick={() => setView('settings')} 
                    disabled={isDrawerOpen}
                    className={`p-1.5 rounded-full transition-colors ${
                        isDrawerOpen 
                        ? 'bg-gray-100 text-gray-400 opacity-30 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600' 
                        : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300'
                    }`}
                 >
                    <Settings size={20} />
                 </button>
                 <button onClick={onClose} className="p-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-500 transition-colors">
                    <X size={20} />
                 </button>
             </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar relative">
            {renderView()}
        </div>

      </div>
    </div>,
    document.body
  );
};

export default AdminModal;
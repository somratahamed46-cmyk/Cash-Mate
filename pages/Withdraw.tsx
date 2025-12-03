import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/Modal';
import { Wallet, Plus, Trash2, History, ChevronDown } from 'lucide-react';
import { CONSTANTS } from '../types';

const Withdraw = () => {
  const { currentUser, addWallet, deleteWallet, selectWallet, requestWithdrawal, adminState } = useApp();
  
  const config = adminState.appConfig;

  const [showAddModal, setShowAddModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showWalletsModal, setShowWalletsModal] = useState(false);
  
  // Form State
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletMethod, setNewWalletMethod] = useState<'nagad' | 'bkash'>('bkash');
  const [newWalletNumber, setNewWalletNumber] = useState('');
  
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [message, setMessage] = useState<{ text: string, type: 'error' | 'success' } | null>(null);

  if (!currentUser) return null;

  const handleAddWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWalletNumber.length !== 10) { 
        alert("Enter the last 10 digits"); 
        return; 
    }
    addWallet(newWalletName, newWalletMethod, '0' + newWalletNumber);
    setNewWalletName('');
    setNewWalletNumber('');
    setShowAddModal(false);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const result = requestWithdrawal(Number(withdrawAmount));
    setMessage({ text: result.message, type: result.success ? 'success' : 'error' });
    if (result.success) setWithdrawAmount('');
  };

  const allWallets = [...currentUser.wallets.bkash, ...currentUser.wallets.nagad];
  const selectedWalletInfo = currentUser.selectedWallet 
    ? allWallets.find(w => w.id === currentUser.selectedWallet?.id) 
    : null;

  return (
    <div className="space-y-4 animate-fade-in">
        <div className="flex items-center gap-2 mb-2">
            <Wallet className="text-primary" size={20} />
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Withdraw Points</h2>
        </div>

        {/* Withdrawal Form */}
        <Card>
            <form onSubmit={handleWithdraw} className="space-y-4">
                
                {/* Wallet Selector Dropdown */}
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Payment Method</label>
                    <div 
                        onClick={() => setShowWalletsModal(true)}
                        className={`w-full p-3 mt-1 rounded-lg border flex justify-between items-center cursor-pointer transition-colors ${
                            selectedWalletInfo 
                            ? 'bg-white dark:bg-dark-card border-primary/50 ring-1 ring-primary/20' 
                            : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-primary'
                        }`}
                    >
                        {selectedWalletInfo ? (
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs ${selectedWalletInfo.method === 'bkash' ? 'bg-pink-500' : 'bg-orange-500'}`}>
                                    {selectedWalletInfo.method === 'bkash' ? 'B' : 'N'}
                                </div>
                                <div>
                                    <div className="font-bold text-sm text-gray-800 dark:text-white uppercase">{selectedWalletInfo.method}</div>
                                    <div className="text-xs text-gray-500">{selectedWalletInfo.number}</div>
                                </div>
                            </div>
                        ) : (
                            <span className="text-gray-400 text-sm">Select Wallet</span>
                        )}
                        <ChevronDown size={18} className="text-gray-400" />
                    </div>
                </div>

                {/* Amount Input */}
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase">Amount ({config.currencySymbol})</label>
                    <input 
                        type="number" 
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder={`Min ${config.minWithdrawPoints}`}
                        className="w-full p-3 mt-1 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                {message && (
                    <div className={`p-3 rounded text-xs ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {message.text}
                    </div>
                )}

                <Button fullWidth disabled={!selectedWalletInfo}>
                    Request Withdrawal
                </Button>
            </form>

            <div className="mt-4 flex justify-center">
                <button onClick={() => setShowHistoryModal(true)} className="text-xs flex items-center gap-1 text-gray-500 hover:text-primary">
                    <History size={12} /> View History ({currentUser.withdrawals.length})
                </button>
            </div>
        </Card>

        {/* Add Wallet Modal */}
        <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Wallet" closeAction="back">
            <form onSubmit={handleAddWallet} className="space-y-4">
                <input 
                    type="text" 
                    placeholder="Account Name" 
                    value={newWalletName}
                    onChange={e => setNewWalletName(e.target.value)}
                    required
                    className="w-full p-3 rounded-lg border dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                />
                <select 
                    value={newWalletMethod} 
                    onChange={e => setNewWalletMethod(e.target.value as any)}
                    className="w-full p-3 rounded-lg border dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                >
                    <option value="bkash">Bkash</option>
                    <option value="nagad">Nagad</option>
                </select>
                <div className="flex items-center border rounded-lg overflow-hidden dark:border-gray-700">
                    <span className="bg-gray-100 dark:bg-gray-700 px-3 py-3 text-gray-500">+880</span>
                    <input 
                        type="number" 
                        placeholder="1XXXXXXXXX" 
                        value={newWalletNumber}
                        onChange={e => setNewWalletNumber(e.target.value)}
                        required
                        className="w-full p-3 dark:bg-gray-800 dark:text-white outline-none"
                    />
                </div>
                <Button fullWidth>Save Wallet</Button>
            </form>
        </Modal>

        {/* View/Select Wallets Modal */}
        <Modal isOpen={showWalletsModal} onClose={() => setShowWalletsModal(false)} title="Select Payment Method" closeAction="back">
            <div className="space-y-3">
                
                <Button variant="secondary" fullWidth onClick={() => { setShowWalletsModal(false); setShowAddModal(true); }} className="mb-2 border-dashed border-2">
                    <Plus size={16} /> Add New Wallet
                </Button>

                {allWallets.length === 0 && <p className="text-center text-gray-500 py-4 text-sm">No wallets added yet.</p>}
                
                {allWallets.map(wallet => (
                    <div 
                        key={wallet.id}
                        onClick={() => { selectWallet(wallet.id, wallet.method); setShowWalletsModal(false); }}
                        className={`p-3 rounded-lg border flex justify-between items-center cursor-pointer transition-all ${
                            currentUser.selectedWallet?.id === wallet.id 
                            ? 'border-primary bg-primary/5 ring-1 ring-primary/20' 
                            : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                             <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs ${wallet.method === 'bkash' ? 'bg-pink-500' : 'bg-orange-500'}`}>
                                    {wallet.method === 'bkash' ? 'B' : 'N'}
                             </div>
                             <div>
                                <div className="font-bold text-sm text-gray-800 dark:text-white uppercase">{wallet.method}</div>
                                <div className="text-xs text-gray-500">{wallet.number}</div>
                            </div>
                        </div>
                        <button 
                            onClick={(e) => { e.stopPropagation(); deleteWallet(wallet.id, wallet.method); }}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </Modal>

        {/* History Modal */}
        <Modal isOpen={showHistoryModal} onClose={() => setShowHistoryModal(false)} title="Withdrawal History" closeAction="back">
             <div className="space-y-3">
                {currentUser.withdrawals.length === 0 && <p className="text-center text-gray-500">No history yet.</p>}
                {[...currentUser.withdrawals].reverse().map(req => (
                    <div key={req.id} className="flex justify-between items-center p-3 border-b border-gray-100 dark:border-gray-700">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                                req.status === 'Approved' ? 'bg-green-500' : 
                                req.status === 'Rejected' ? 'bg-red-500' : 'bg-yellow-500'
                            }`}></div>
                            <span className="font-bold dark:text-white">{config.currencySymbol}{req.amount}</span>
                        </div>
                        <div className="text-right">
                            <div className={`text-xs font-bold ${
                                req.status === 'Approved' ? 'text-green-500' : 
                                req.status === 'Rejected' ? 'text-red-500' : 'text-yellow-500'
                            }`}>{req.status}</div>
                            <div className="text-[10px] text-gray-400">{new Date(req.date).toLocaleString()}</div>
                        </div>
                    </div>
                ))}
             </div>
        </Modal>
    </div>
  );
};

export default Withdraw;
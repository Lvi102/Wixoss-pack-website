import React, { useState } from 'react';
import { 
  User, 
  ShieldCheck, 
  ArrowRightLeft, 
  Copy, 
  Check, 
  RefreshCw, 
  KeyRound, 
  Plus, 
  Trash2, 
  Trophy, 
  AlertCircle,
  X,
  CreditCard,
  Sliders,
  Sparkles,
  Zap
} from 'lucide-react';
import { UserAccount } from '../types/account';
import { 
  AVATAR_OPTIONS, 
  SELECTOR_TITLES, 
  SELECTOR_TITLE_TIERS,
  issueNewTransferNumber, 
  transferAccountByNumber, 
  createNewAccount, 
  switchAccount, 
  deleteAccount, 
  getAllAccounts, 
  saveActiveAccount,
  formatAccountNumber,
  formatTransferPin,
  calculateLevelAndExp
} from '../utils/accountManager';
import { getStoredHoloEnabled, applyHoloAnimationSpeed } from '../utils/holoAnimationManager';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: UserAccount;
  onAccountChange: (account: UserAccount) => void;
}

type AccountTab = 'profile' | 'transfer' | 'switch' | 'settings';

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  account,
  onAccountChange
}) => {
  const [activeTab, setActiveTab] = useState<AccountTab>('profile');
  
  // Profile edit state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState(account.username);
  const [editAvatarId, setEditAvatarId] = useState(account.avatarId);
  const [editTitle, setEditTitle] = useState(account.title);

  // Transfer Input State
  const [transferInputNumber, setTransferInputNumber] = useState('');
  const [transferInputPin, setTransferInputPin] = useState('');
  const [transferMessage, setTransferMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Copy feedback states
  const [copiedAccNum, setCopiedAccNum] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  // New Account state
  const [newAccName, setNewAccName] = useState('');

  // Visual Effects settings
  const [isHoloFoilEnabled, setIsHoloFoilEnabled] = useState<boolean>(() => getStoredHoloEnabled());

  const handleToggleHoloFoil = () => {
    if (isHoloFoilEnabled) {
      applyHoloAnimationSpeed('off');
      setIsHoloFoilEnabled(false);
    } else {
      applyHoloAnimationSpeed('2min');
      setIsHoloFoilEnabled(true);
    }
  };

  if (!isOpen) return null;

  const currentAvatar = AVATAR_OPTIONS.find(a => a.id === account.avatarId) || AVATAR_OPTIONS[0];
  const { level, exp, nextLevelExp, progressPercent } = calculateLevelAndExp(account.stats, account.collection);
  const allAccountsList = Object.values(getAllAccounts());

  const handleCopy = (text: string, type: 'acc' | 'pin' | 'all') => {
    navigator.clipboard.writeText(text);
    if (type === 'acc') {
      setCopiedAccNum(true);
      setTimeout(() => setCopiedAccNum(false), 2000);
    } else if (type === 'pin') {
      setCopiedPin(true);
      setTimeout(() => setCopiedPin(false), 2000);
    } else if (type === 'all') {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleSaveProfile = () => {
    const updated: UserAccount = {
      ...account,
      username: editUsername.trim() || 'Selector',
      avatarId: editAvatarId,
      title: editTitle
    };
    saveActiveAccount(updated);
    onAccountChange(updated);
    setIsEditingProfile(false);
  };

  const handleIssueNewPin = () => {
    const updated = issueNewTransferNumber(account);
    onAccountChange(updated);
  };

  const handleExecuteTransferByNumber = (e: React.FormEvent) => {
    e.preventDefault();
    setTransferMessage(null);
    const result = transferAccountByNumber(transferInputNumber, transferInputPin);
    if (result.success && result.account) {
      onAccountChange(result.account);
      setTransferMessage({
        type: 'success',
        text: `Data Transfer Successful! Switched to account "${result.account.username}" (ID: ${result.account.accountNumber}).`
      });
      setTransferInputNumber('');
      setTransferInputPin('');
    } else {
      setTransferMessage({
        type: 'error',
        text: result.error || 'Failed to transfer data. Please check account number and PIN.'
      });
    }
  };

  const handleCreateNewAccount = () => {
    if (!newAccName.trim()) return;
    const newAcc = createNewAccount(newAccName.trim(), 'piruluk');
    onAccountChange(newAcc);
    setNewAccName('');
    setActiveTab('profile');
  };

  const handleSwitch = (accId: string) => {
    const switched = switchAccount(accId);
    if (switched) {
      onAccountChange(switched);
    }
  };

  const handleDelete = (accId: string) => {
    if (window.confirm('Are you sure you want to delete this account profile from this device? Make sure you have backed up your Transfer Number if you want to recover it later.')) {
      const nextAcc = deleteAccount(accId);
      onAccountChange(nextAcc);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-[#131318] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER BAR */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-[#171722] via-[#14141C] to-[#1E1428] border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${currentAvatar.gradient} flex items-center justify-center font-black text-xl shadow-lg border border-white/20`}>
              {currentAvatar.iconLetter}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white tracking-wide">{account.username}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                  Lv. {level} / 999
                </span>
              </div>
              <div className="flex items-center space-x-2 text-xs text-white/60 mt-0.5">
                <span className="text-white/40">{account.title}</span>
                <span>•</span>
                <span className="font-mono text-fuchsia-400 flex items-center gap-1 font-semibold">
                  <CreditCard className="w-3 h-3 text-fuchsia-400" />
                  ID: {account.accountNumber}
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex border-b border-white/[0.08] bg-[#0D0D11] px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'profile'
                ? 'border-fuchsia-500 text-fuchsia-400'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Profile & Stats
          </button>

          <button
            onClick={() => setActiveTab('transfer')}
            className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'transfer'
                ? 'border-fuchsia-500 text-fuchsia-400'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Data Transfer (Number)
          </button>

          <button
            onClick={() => setActiveTab('switch')}
            className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'switch'
                ? 'border-fuchsia-500 text-fuchsia-400'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Profiles ({allAccountsList.length})
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 px-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'settings'
                ? 'border-fuchsia-500 text-fuchsia-400'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Settings & Accessibility
          </button>
        </div>

        {/* TAB CONTENTS */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-[#131318]">
          
          {/* ================= TAB 1: PROFILE & STATS ================= */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              {/* LEVEL & EXP BAR */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span className="font-bold text-white">Selector Level {level} <span className="text-white/40 font-normal">/ 999</span></span>
                    <span className="text-white/40">({account.title})</span>
                  </div>
                  <span className="font-mono text-white/60">
                    {level >= 999 ? 'MAX LEVEL' : `${exp} / ${nextLevelExp} EXP (${progressPercent}%)`}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-amber-400 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* STATS OVERVIEW GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                  <div className="text-xl font-extrabold text-white font-mono">{account.stats.totalPacksOpened || 0}</div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-white/40 mt-1">Packs Opened</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                  <div className="text-xl font-extrabold text-white font-mono">{account.stats.totalBoxesOpened || 0}</div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-white/40 mt-1">Boxes Opened</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                  <div className="text-xl font-extrabold text-fuchsia-400 font-mono">{Object.keys(account.collection).length}</div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-white/40 mt-1">Unique Cards</div>
                </div>
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 text-center">
                  <div className="text-xl font-extrabold text-amber-400 font-mono">{Object.values(account.collection).reduce((a: number, b: number) => a + b, 0)}</div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-white/40 mt-1">Total Cards Owned</div>
                </div>
              </div>

              {/* EDIT PROFILE SECTION */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white/70">Selector Customization</h3>
                  {!isEditingProfile ? (
                    <button
                      onClick={() => setIsEditingProfile(true)}
                      className="text-xs font-bold text-fuchsia-400 hover:text-fuchsia-300 underline"
                    >
                      Edit Profile
                    </button>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setIsEditingProfile(false)}
                        className="px-2.5 py-1 rounded text-xs text-white/60 hover:text-white bg-white/5"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        className="px-3 py-1 rounded text-xs font-bold bg-fuchsia-600 text-white hover:bg-fuchsia-500"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>

                {isEditingProfile ? (
                  <div className="space-y-4 pt-2 border-t border-white/5">
                    <div>
                      <label className="text-xs text-white/60 block mb-1">Display Name</label>
                      <input
                        type="text"
                        value={editUsername}
                        onChange={e => setEditUsername(e.target.value)}
                        maxLength={24}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-fuchsia-500"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs text-white/60 block">Selector Title</label>
                        <span className="text-[10px] text-fuchsia-300">Unlocked based on Level</span>
                      </div>
                      <select
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-fuchsia-500"
                      >
                        {SELECTOR_TITLE_TIERS.map(tier => {
                          const isUnlocked = level >= tier.minLevel;
                          return (
                            <option 
                              key={tier.title} 
                              value={tier.title}
                              disabled={!isUnlocked}
                              className={!isUnlocked ? 'text-white/30 bg-[#12121c]' : 'text-white bg-[#1a1a28]'}
                            >
                              {tier.title} ({tier.description}){isUnlocked ? '' : ' 🔒'}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-white/60 block mb-2">Choose Avatar LRIG</label>
                      <div className="grid grid-cols-4 gap-2">
                        {AVATAR_OPTIONS.map(av => (
                          <button
                            key={av.id}
                            type="button"
                            onClick={() => setEditAvatarId(av.id)}
                            className={`p-2 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                              editAvatarId === av.id
                                ? 'bg-fuchsia-950/50 border-fuchsia-500 shadow-[0_0_12px_rgba(217,70,239,0.3)]'
                                : 'bg-white/[0.02] border-white/5 hover:border-white/20'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${av.gradient} flex items-center justify-center font-bold text-sm`}>
                              {av.iconLetter}
                            </div>
                            <span className="text-[10px] text-white/70 font-semibold truncate w-full text-center">{av.name.split(' ')[0]}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3 text-xs text-white/50">
                    <span>Avatar: <strong className="text-white">{currentAvatar.name}</strong></span>
                    <span>•</span>
                    <span>LRIG Quote: <em className="text-fuchsia-300">"{currentAvatar.quote}"</em></span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 2: NUMERIC DATA TRANSFER ================= */}
          {activeTab === 'transfer' && (
            <div className="space-y-6">
              
              {/* ACTIVE ACCOUNT TRANSFER NUMBER ISSUANCE */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#191924] via-[#14141E] to-[#20142A] border border-fuchsia-500/30 space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-fuchsia-400" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-white">Your Data Transfer Number (引き継ぎID)</h3>
                  </div>
                  <button
                    onClick={handleIssueNewPin}
                    className="text-xs font-bold text-fuchsia-400 hover:text-fuchsia-300 flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10"
                    title="Generate a new Transfer PIN (AAA 000000)"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reissue PIN
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Account Number Box */}
                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-white/40">Account Number (ID)</span>
                    <div className="flex items-center justify-between">
                      <span className="text-base sm:text-lg font-black font-mono tracking-wider text-fuchsia-400">
                        {account.accountNumber}
                      </span>
                      <button
                        onClick={() => handleCopy(account.accountNumber, 'acc')}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                        title="Copy Account Number"
                      >
                        {copiedAccNum ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Transfer Numeric PIN Box */}
                  <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-white/40">Transfer PIN (AAA 000000)</span>
                    <div className="flex items-center justify-between">
                      <span className="text-base sm:text-lg font-black font-mono tracking-widest text-amber-400">
                        {account.numericTransferPin}
                      </span>
                      <button
                        onClick={() => handleCopy(account.numericTransferPin, 'pin')}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                        title="Copy PIN"
                      >
                        {copiedPin ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-white/50">
                    Issued on: {new Date(account.transferCodeIssuedAt || account.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleCopy(`WIXOSS Account ID: ${account.accountNumber} | Transfer PIN: ${account.numericTransferPin}`, 'all')}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-fuchsia-600/30 text-fuchsia-300 border border-fuchsia-500/40 hover:bg-fuchsia-600 hover:text-white flex items-center gap-1.5 transition-all"
                  >
                    {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedAll ? 'Copied ID & PIN!' : 'Copy ID & PIN'}
                  </button>
                </div>

                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    Keep your <strong>Account Number (ID: {account.accountNumber})</strong> and <strong>Transfer PIN (AAA 000000)</strong> safe. You can use them anytime below to restore or transfer this account across devices.
                  </span>
                </div>
              </div>

              {/* RESTORE / TRANSFER INPUT FORM */}
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">Transfer Account by Number (データ引き継ぎ)</h3>
                </div>
                <p className="text-xs text-white/60">
                  Enter an existing Account Number (format: AA000-00000-AAA00) and its Transfer PIN (format: AAA 000000) to load and switch into that account.
                </p>

                {transferMessage && (
                  <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                    transferMessage.type === 'success' 
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {transferMessage.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                    <span>{transferMessage.text}</span>
                  </div>
                )}

                <form onSubmit={handleExecuteTransferByNumber} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-white/50 block mb-1">
                        Account Number (ID) (AA000-00000-AAA00)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. WX104-83921-SEL42"
                        maxLength={17}
                        value={transferInputNumber}
                        onChange={e => setTransferInputNumber(formatAccountNumber(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white font-mono text-sm uppercase placeholder:text-white/20 focus:outline-none focus:border-fuchsia-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-white/50 block mb-1">
                        Transfer PIN (AAA 000000)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. WIX 492015"
                        maxLength={10}
                        value={transferInputPin}
                        onChange={e => setTransferInputPin(formatTransferPin(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white font-mono text-sm uppercase placeholder:text-white/20 focus:outline-none focus:border-fuchsia-500"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white hover:brightness-110 active:scale-[0.99] transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <ArrowRightLeft className="w-4 h-4" />
                    Transfer & Load Account
                  </button>
                </form>
              </div>

            </div>
          )}

          {/* ================= TAB 3: PROFILES SWITCHER ================= */}
          {activeTab === 'switch' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">Local Account Profiles</h3>
                  <p className="text-xs text-white/50">Manage or switch between different player profiles on this device.</p>
                </div>
              </div>

              {/* LIST OF ACCOUNTS */}
              <div className="space-y-2.5">
                {allAccountsList.map(acc => {
                  const av = AVATAR_OPTIONS.find(a => a.id === acc.avatarId) || AVATAR_OPTIONS[0];
                  const isActive = acc.id === account.id;
                  const accCardsCount = Object.keys(acc.collection || {}).length;

                  return (
                    <div
                      key={acc.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                        isActive
                          ? 'bg-fuchsia-950/30 border-fuchsia-500/50 shadow-[0_0_15px_rgba(217,70,239,0.15)]'
                          : 'bg-white/[0.02] border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${av.gradient} flex items-center justify-center font-bold text-lg shrink-0 shadow-md`}>
                          {av.iconLetter}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white text-sm">{acc.username}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/10 text-white/70">
                              Lv. {acc.level}
                            </span>
                            {isActive && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-white/50 font-mono mt-0.5 flex items-center gap-2">
                            <span>ID: {acc.accountNumber}</span>
                            <span>•</span>
                            <span>{accCardsCount} unique cards</span>
                            <span>•</span>
                            <span>{acc.stats?.totalPacksOpened || 0} packs</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {!isActive ? (
                          <button
                            onClick={() => handleSwitch(acc.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-all"
                          >
                            Switch
                          </button>
                        ) : (
                          <span className="text-xs text-fuchsia-400 font-bold px-2">Current</span>
                        )}

                        {allAccountsList.length > 1 && (
                          <button
                            onClick={() => handleDelete(acc.id)}
                            className="p-1.5 rounded-lg text-white/30 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete Profile"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CREATE NEW ACCOUNT */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5 text-fuchsia-400" />
                  Create New Selector Profile
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="New Account Name (e.g. Draft Master)"
                    value={newAccName}
                    onChange={e => setNewAccName(e.target.value)}
                    maxLength={20}
                    className="flex-1 px-3 py-2 rounded-lg bg-black/40 border border-white/15 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-fuchsia-500"
                  />
                  <button
                    onClick={handleCreateNewAccount}
                    disabled={!newAccName.trim()}
                    className="px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider bg-fuchsia-600 text-white disabled:opacity-40 hover:bg-fuchsia-500 transition-all shrink-0"
                  >
                    Create Profile
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* ================= TAB 4: SETTINGS & ACCESSIBILITY ================= */}
          {activeTab === 'settings' && (
            <div className="space-y-5 animate-fade-in">
              <div className="border-b border-white/[0.08] pb-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-fuchsia-400" />
                  Visual Effects & Accessibility
                </h3>
                <p className="text-xs text-white/50 mt-1">
                  Adjust animations and visual effects for reduced motion, sensory preferences, or maximum device performance.
                </p>
              </div>


              {/* HOLOGRAPHIC FOIL SHIMMER ANIMATION */}
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Holographic Foil Card Shimmer
                    </span>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      isHoloFoilEnabled 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                        : 'bg-zinc-800 text-white/40'
                    }`}>
                      {isHoloFoilEnabled ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p className="text-xs text-white/60 leading-relaxed max-w-md">
                    Enables dynamic rainbow diffraction and prismatic glitter sweeps across Super Rare (SR), LRIG Rare (LR), and Secret cards.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isHoloFoilEnabled}
                  onClick={handleToggleHoloFoil}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-200 ease-in-out focus:outline-none ${
                    isHoloFoilEnabled ? 'bg-amber-500 border-amber-400' : 'bg-zinc-800 border-white/20'
                  }`}
                  title="Toggle Holographic Foil Shimmer"
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out mt-[2px] ml-[2px] ${
                      isHoloFoilEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* ACCESSIBILITY COMPLIANCE NOTE */}
              <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-500/30 text-blue-200/80 text-[11px] leading-relaxed flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-blue-400 shrink-0" />
                <span>
                  The simulator automatically syncs with system-level <code>prefers-reduced-motion</code> settings. Disabling 3D animations removes camera shaking, shockwaves, and rotating bursts.
                </span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

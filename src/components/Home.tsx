import React, { useState } from 'react';
import { 
  LogOut, Award, Coins, ShoppingBag, History, 
  CheckCircle, XCircle, AlertCircle, Sparkles, Filter, Search, ShieldCheck 
} from 'lucide-react';
import { Member, Reward, RedemptionRequest } from '../types';
import Leaderboard from './Leaderboard';

interface HomeProps {
  member: Member;
  rewards: Reward[];
  requests: RedemptionRequest[];
  members: Member[];
  onRedeem: (rewardId: string) => void;
  onLogout: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info' | 'reward') => void;
}

export default function Home({ 
  member, 
  rewards, 
  requests, 
  members,
  onRedeem, 
  onLogout, 
  showToast 
}: HomeProps) {
  const [activeTab, setActiveTab] = useState<'rewards' | 'history' | 'leaderboard'>('rewards');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  // Filter rewards
  const categories = ['الكل', ...Array.from(new Set(rewards.map(r => r.category)))];

  const filteredRewards = rewards.filter(reward => {
    const matchesSearch = reward.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          reward.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'الكل' || reward.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Personal requests
  const myRequests = requests
    .filter(req => req.memberUid === member.uid)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Handle open redemption confirmation
  const handleOpenRedeem = (reward: Reward) => {
    if (member.points < reward.pointsRequired) {
      showToast(`نقاطك الحالية غير كافية لاستبدال ${reward.name}`, 'error');
      return;
    }
    if (reward.stock <= 0) {
      showToast('عذراً، هذه المكافأة غير متوفرة حالياً بالكامل', 'error');
      return;
    }
    setSelectedReward(reward);
    setIsConfirming(true);
  };

  const handleConfirmRedeem = () => {
    if (selectedReward) {
      onRedeem(selectedReward.id);
      setIsConfirming(false);
      setSelectedReward(null);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl bg-neutral-900 border border-gold-500/10 overflow-hidden shadow-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Glow effect */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-gold-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-gold-600/5 rounded-full blur-3xl" />

        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="bg-gold-500/10 text-gold-400 text-xs font-bold px-3 py-1 rounded-full border border-gold-500/20 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>عضو معتمد</span>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            أهلاً بك، <span className="text-gold-400 glow-gold">{member.name}</span>
          </h1>
          <p className="text-xs text-neutral-400 font-medium">
            تصفح المتجر، شحن الألعاب، واستبدل نقاطك التراكمية بهدايا فورية وحصرية.
          </p>
        </div>

        {/* Points Display Widget */}
        <div className="bg-gradient-to-br from-neutral-950 to-neutral-900 border border-gold-500/25 rounded-2xl p-4 md:p-6 min-w-[200px] shadow-lg shadow-gold-500/5 flex items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <span className="text-[10px] text-neutral-400 font-bold block uppercase tracking-wider">
              رصيدك الحالي من النقاط
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl md:text-4xl font-black text-gold-400 tracking-tight">
                {member.points.toLocaleString()}
              </span>
              <span className="text-xs text-gold-500 font-bold">نقطة</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center">
            <Coins className="w-6 h-6 text-gold-400 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-neutral-800 gap-1.5 pb-px">
        <button
          id="tab-rewards"
          onClick={() => setActiveTab('rewards')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'rewards'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5 rounded-t-xl'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>المكافآت المتاحة</span>
        </button>

        <button
          id="tab-history"
          onClick={() => setActiveTab('history')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer relative ${
            activeTab === 'history'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5 rounded-t-xl'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <History className="w-4 h-4" />
          <span>طلباتي السابقة</span>
          {myRequests.filter(r => r.status === 'pending').length > 0 && (
            <span className="absolute top-2 left-2 bg-gold-500 text-black text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center">
              {myRequests.filter(r => r.status === 'pending').length}
            </span>
          )}
        </button>

        <button
          id="tab-leaderboard"
          onClick={() => setActiveTab('leaderboard')}
          className={`px-5 py-3.5 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5 rounded-t-xl'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>المتصدرين</span>
        </button>

        <div className="mr-auto">
          <button
            id="home-logout-btn"
            onClick={onLogout}
            className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 border border-neutral-800 hover:bg-red-950/20 hover:border-red-500/30 text-neutral-400 hover:text-red-400 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'rewards' && (
        <div className="space-y-6">
          {/* Filter & Search Bar */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-1.5 md:pb-0 scrollbar-none">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/10'
                      : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Reward Search input */}
            <div className="relative w-full md:w-80">
              <input
                id="rewards-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن شدات، بطاقات هدايا، إلخ..."
                className="w-full pl-4 pr-11 py-3 bg-neutral-900 border border-neutral-800 focus:border-gold-500/60 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none"
              />
              <Search className="w-4 h-4 text-neutral-500 absolute top-3.5 right-4" />
            </div>
          </div>

          {/* Rewards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredRewards.map(reward => {
              const hasEnoughPoints = member.points >= reward.pointsRequired;
              
              return (
                <div
                  key={reward.id}
                  id={`reward-card-${reward.id}`}
                  className="bg-neutral-900/60 border border-neutral-800 hover:border-gold-500/30 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:translate-y-[-4px] shadow-lg group"
                >
                  {/* Image container */}
                  <div className="relative h-44 bg-neutral-950 overflow-hidden">
                    <img
                      src={reward.image}
                      alt={reward.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent" />
                    <span className="absolute top-3 right-3 bg-black/80 border border-gold-500/20 text-gold-400 text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-sm">
                      {reward.category}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-white text-base leading-tight">
                        {reward.name}
                      </h3>
                      <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                        {reward.description}
                      </p>
                    </div>

                    <div className="space-y-3.5 pt-2">
                      {/* Price & Stock */}
                      <div className="flex items-center justify-between border-t border-neutral-800/60 pt-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-gold-400 font-extrabold text-lg">
                            {reward.pointsRequired.toLocaleString()}
                          </span>
                          <span className="text-neutral-400 text-[10px] font-bold">نقطة</span>
                        </div>
                        <span className="text-[10px] font-semibold text-neutral-500">
                          المتوفر: <span className="text-neutral-300 font-mono">{reward.stock}</span>
                        </span>
                      </div>

                      {/* Redeem Button */}
                      <button
                        id={`redeem-btn-${reward.id}`}
                        onClick={() => handleOpenRedeem(reward)}
                        className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold transition-all duration-300 cursor-pointer flex items-center justify-center gap-1.5 ${
                          hasEnoughPoints && reward.stock > 0
                            ? 'bg-gradient-to-r from-gold-600 to-gold-400 text-black shadow-md shadow-gold-500/5 hover:from-gold-500 hover:to-gold-300'
                            : 'bg-neutral-800 border border-neutral-700/60 text-neutral-500 cursor-not-allowed'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>استبدال المكافأة</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredRewards.length === 0 && (
              <div className="col-span-full bg-neutral-900/40 border border-neutral-800 rounded-2xl py-12 px-4 text-center">
                <p className="text-neutral-400 text-sm">عذراً، لا توجد مكافآت مطابقة لبحثك في الوقت الحالي.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-neutral-900/50 border border-neutral-800/60 rounded-2xl p-6 backdrop-blur-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white">سجل استبدال المكافآت</h2>
            <p className="text-xs text-neutral-400 mt-1">تتبع حالة طلبات الشحن والأكواد المستردة أولاً بأول</p>
          </div>

          <div className="space-y-4">
            {myRequests.map((req) => (
              <div
                key={req.id}
                id={`request-row-${req.id}`}
                className="bg-neutral-950 border border-neutral-800 hover:border-neutral-700/60 rounded-xl p-4 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Reward details */}
                  <div className="flex items-center gap-3">
                    <img
                      src={req.rewardImage}
                      alt={req.rewardName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-lg object-cover bg-neutral-900 border border-neutral-800"
                    />
                    <div>
                      <h4 className="font-bold text-white text-sm">{req.rewardName}</h4>
                      <p className="text-[10px] text-neutral-500 mt-1 flex items-center gap-2">
                        <span>رقم الطلب: <span className="font-mono text-neutral-400">{req.id}</span></span>
                        <span>•</span>
                        <span>بتاريخ: <span className="text-neutral-400">{new Date(req.createdAt).toLocaleDateString('ar-SA')}</span></span>
                      </p>
                    </div>
                  </div>

                  {/* Cost & Status */}
                  <div className="flex flex-wrap items-center sm:justify-end gap-3.5 border-t border-neutral-800/60 sm:border-t-0 pt-3 sm:pt-0">
                    <div className="text-right pl-2">
                      <span className="text-gold-400 font-extrabold text-sm">{req.pointsSpent.toLocaleString()}</span>
                      <span className="text-neutral-500 text-[10px] pr-1">نقطة</span>
                    </div>

                    <div>
                      {req.status === 'pending' && (
                        <span className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>قيد المراجعة</span>
                        </span>
                      )}
                      {req.status === 'approved' && (
                        <span className="bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>تم التسليم</span>
                        </span>
                      )}
                      {req.status === 'rejected' && (
                        <span className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>مرفوض</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status response details (e.g. Code details / rejection reason) */}
                {(req.adminNotes || req.status === 'approved') && (
                  <div className="mt-3.5 p-3 bg-neutral-900 border border-neutral-800/80 rounded-lg text-xs leading-relaxed text-neutral-300">
                    {req.status === 'approved' ? (
                      <div>
                        <span className="font-bold text-green-400 block mb-1">تفاصيل التسليم والشحن:</span>
                        <div className="font-mono text-white bg-black/80 p-2 rounded border border-neutral-800 text-center select-all cursor-pointer font-bold mt-1 text-sm">
                          {req.adminNotes || "تم شحن حسابك بنجاح تلقائياً"}
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span className="font-bold text-red-400 block mb-0.5">سبب الرفض:</span>
                        <span>{req.adminNotes || "يرجى مراجعة الدعم الفني لمزيد من التفاصيل"}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {myRequests.length === 0 && (
              <div className="text-center py-12 text-neutral-500 text-xs">
                لا توجد لديك طلبات استبدال سابقة حتى الآن.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className="max-w-2xl mx-auto">
          <Leaderboard members={members} currentMemberUid={member.uid} />
        </div>
      )}

      {/* Confirmation Modal */}
      {isConfirming && selectedReward && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-gold-500/30 rounded-2xl max-w-md w-full p-6 text-right shadow-2xl relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-gold-500/5 rounded-full blur-2xl" />
            
            <h3 className="text-xl font-bold text-white mb-2">تأكيد عملية الاستبدال</h3>
            <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
              هل أنت متأكد من رغبتك في استبدال هذه المكافأة؟ سيتم خصم النقاط من رصيدك فوراً وإرسال الطلب للإدارة للموافقة والشحن.
            </p>

            <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-4 space-y-3 mb-6">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>المكافأة المطلوبة:</span>
                <span className="font-bold text-white">{selectedReward.name}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>تكلفة النقاط:</span>
                <span className="font-bold text-gold-400">{selectedReward.pointsRequired.toLocaleString()} نقطة</span>
              </div>
              <div className="flex items-center justify-between text-xs text-neutral-400 border-t border-neutral-800/60 pt-3">
                <span>رصيدك بعد الاستبدال:</span>
                <span className="font-bold text-green-400">{(member.points - selectedReward.pointsRequired).toLocaleString()} نقطة</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                id="confirm-redeem-yes"
                onClick={handleConfirmRedeem}
                className="flex-1 py-3 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-black text-xs font-bold rounded-xl transition-all shadow cursor-pointer"
              >
                تأكيد واستبدال
              </button>
              <button
                id="confirm-redeem-no"
                onClick={() => {
                  setIsConfirming(false);
                  setSelectedReward(null);
                }}
                className="flex-1 py-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                إلغاء الطلب
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

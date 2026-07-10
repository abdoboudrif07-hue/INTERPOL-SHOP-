import React, { useState, useEffect } from 'react';
import { ShieldAlert, Sparkles, Coins, HelpCircle, Laptop, Landmark, Globe } from 'lucide-react';
import { Member, Reward, RedemptionRequest, ToastNotification } from './types';
import { DEFAULT_MEMBERS, DEFAULT_REWARDS, DEFAULT_REQUESTS } from './data/seedData';
import Login from './components/Login';
import Home from './components/Home';
import AdminPanel from './components/AdminPanel';
import InterpolLogo from './components/InterpolLogo';

export default function App() {
  // Database States loaded from localStorage or seeded
  const [members, setMembers] = useState<Member[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [requests, setRequests] = useState<RedemptionRequest[]>([]);
  
  // Authentication & Navigation
  const [userRole, setUserRole] = useState<'admin' | 'member' | null>(null);
  const [currentMemberUid, setCurrentMemberUid] = useState<string | null>(null);

  // Animated Toast Notifications State
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // 1. Initial Loading and Seeding Database
  useEffect(() => {
    // Check for old seeded data to automatically wipe it once and show a clean empty store
    const storedMembers = localStorage.getItem('interpol_members');
    let loadedMembers = storedMembers ? JSON.parse(storedMembers) : null;
    
    const hasOldSeed = loadedMembers && loadedMembers.some((m: any) => m.uid === '1001');
    
    if (hasOldSeed || !storedMembers) {
      setMembers([]);
      setRewards([]);
      setRequests([]);
      localStorage.setItem('interpol_members', JSON.stringify([]));
      localStorage.setItem('interpol_rewards', JSON.stringify([]));
      localStorage.setItem('interpol_requests', JSON.stringify([]));
    } else {
      setMembers(loadedMembers || []);
      
      const storedRewards = localStorage.getItem('interpol_rewards');
      setRewards(storedRewards ? JSON.parse(storedRewards) : []);
      
      const storedRequests = localStorage.getItem('interpol_requests');
      setRequests(storedRequests ? JSON.parse(storedRequests) : []);
    }
  }, []);

  // Sync state helpers to update localStorage
  const saveMembers = (updatedMembers: Member[]) => {
    setMembers(updatedMembers);
    localStorage.setItem('interpol_members', JSON.stringify(updatedMembers));
  };

  const saveRewards = (updatedRewards: Reward[]) => {
    setRewards(updatedRewards);
    localStorage.setItem('interpol_rewards', JSON.stringify(updatedRewards));
  };

  const saveRequests = (updatedRequests: RedemptionRequest[]) => {
    setRequests(updatedRequests);
    localStorage.setItem('interpol_requests', JSON.stringify(updatedRequests));
  };

  // 2. Toast notification triggers
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'reward') => {
    const newToast: ToastNotification = {
      id: Math.random().toString(36).substring(2, 9),
      message,
      type
    };
    setToasts(prev => [...prev, newToast]);

    // Auto delete toast after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 4000);
  };

  // 3. User Authentication handlers
  const handleLogin = (role: 'admin' | 'member', memberUid?: string) => {
    setUserRole(role);
    if (memberUid) {
      setCurrentMemberUid(memberUid);
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentMemberUid(null);
    showToast('تم تسجيل الخروج بنجاح. رافقتك السلامة!', 'info');
  };

  // 4. Shop Redemption Flow (Member-side)
  const handleRedeemReward = (rewardId: string) => {
    if (!currentMemberUid) return;

    const memberIndex = members.findIndex(m => m.uid === currentMemberUid);
    const rewardIndex = rewards.findIndex(r => r.id === rewardId);

    if (memberIndex === -1 || rewardIndex === -1) return;

    const member = members[memberIndex];
    const reward = rewards[rewardIndex];

    // Double check constraints
    if (member.points < reward.pointsRequired) {
      showToast('خطأ: نقاطك غير كافية لإتمام هذه العملية', 'error');
      return;
    }
    if (reward.stock <= 0) {
      showToast('خطأ: المكافأة المطلوبة نفذت بالكامل من المخزون', 'error');
      return;
    }

    // Deduct points from member
    const updatedMembers = [...members];
    updatedMembers[memberIndex] = {
      ...member,
      points: member.points - reward.pointsRequired
    };

    // Decrease reward stock by 1
    const updatedRewards = [...rewards];
    updatedRewards[rewardIndex] = {
      ...reward,
      stock: reward.stock - 1
    };

    // Create redemption request
    const newRequest: RedemptionRequest = {
      id: `req-${Math.floor(100 + Math.random() * 900)}`,
      memberUid: member.uid,
      memberName: member.name,
      rewardId: reward.id,
      rewardName: reward.name,
      rewardImage: reward.image,
      pointsSpent: reward.pointsRequired,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    const updatedRequests = [newRequest, ...requests];

    // Save databases
    saveMembers(updatedMembers);
    saveRewards(updatedRewards);
    saveRequests(updatedRequests);

    showToast(`تم إرسال طلب استبدال ${reward.name} بنجاح! سيتم مراجعته فوراً.`, 'reward');
  };

  const handleDeleteRequest = (requestId: string) => {
    const updated = requests.filter(r => r.id !== requestId);
    saveRequests(updated);
  };

  // 5. Administration Handlers
  const handleAddMember = (newMember: Member) => {
    const updated = [...members, newMember];
    saveMembers(updated);
  };

  const handleUpdateMember = (uid: string, updatedFields: Partial<Member>) => {
    const updated = members.map(m => m.uid === uid ? { ...m, ...updatedFields } : m);
    saveMembers(updated);
  };

  const handleDeleteMember = (uid: string) => {
    const updated = members.filter(m => m.uid !== uid);
    saveMembers(updated);
  };

  const handleAddReward = (newReward: Reward) => {
    const updated = [...rewards, newReward];
    saveRewards(updated);
  };

  const handleUpdateReward = (id: string, updatedFields: Partial<Reward>) => {
    const updated = rewards.map(r => r.id === id ? { ...r, ...updatedFields } : r);
    saveRewards(updated);
  };

  const handleDeleteReward = (id: string) => {
    const updated = rewards.filter(r => r.id !== id);
    saveRewards(updated);
  };

  // Process Requests (Approve / Reject)
  const handleProcessRequest = (requestId: string, status: 'approved' | 'rejected', notes?: string) => {
    const reqIndex = requests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return;

    const request = requests[reqIndex];
    const updatedRequests = [...requests];

    updatedRequests[reqIndex] = {
      ...request,
      status,
      statusUpdatedAt: new Date().toISOString(),
      adminNotes: notes || (status === 'approved' ? 'تم الشحن والتسليم بنجاح' : 'تم الرفض لعدم مطابقة الشروط')
    };

    saveRequests(updatedRequests);

    // If request is REJECTED, automatically refund points to the member & put reward back in stock!
    if (status === 'rejected') {
      const memberIndex = members.findIndex(m => m.uid === request.memberUid);
      if (memberIndex !== -1) {
        const member = members[memberIndex];
        const updatedMembers = [...members];
        updatedMembers[memberIndex] = {
          ...member,
          points: member.points + request.pointsSpent
        };
        saveMembers(updatedMembers);
      }

      // Restore stock
      const rewardIndex = rewards.findIndex(r => r.id === request.rewardId);
      if (rewardIndex !== -1) {
        const reward = rewards[rewardIndex];
        const updatedRewards = [...rewards];
        updatedRewards[rewardIndex] = {
          ...reward,
          stock: reward.stock + 1
        };
        saveRewards(updatedRewards);
      }
    }
  };

  // Find currently logged-in member details
  const loggedInMember = currentMemberUid ? members.find(m => m.uid === currentMemberUid) : null;

  return (
    <div className="min-h-screen bg-[#050505] text-neutral-100 flex flex-col justify-between">
      {/* Absolute Header with visual brand elements */}
      <header className="border-b border-gold-500/10 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-gold-500/30 flex items-center justify-center shadow-lg shadow-gold-500/5 overflow-hidden">
              <InterpolLogo size={36} />
            </div>
            <div>
              <span className="text-lg font-black tracking-widest text-white block">
                INTERPOL <span className="text-gold-500">SHOP</span>
              </span>
              <span className="text-[9px] text-neutral-500 block font-bold leading-tight">
                إنتربول شوب • نظام المكافآت والشحن الفوري
              </span>
            </div>
          </div>

          {userRole && (
            <div className="flex items-center gap-3">
              {userRole === 'admin' ? (
                <span className="bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                  <span>لوحة المدير</span>
                </span>
              ) : (
                loggedInMember && (
                  <div className="flex items-center gap-2">
                    <div className="hidden sm:flex flex-col text-left items-end">
                      <span className="text-xs font-bold text-neutral-200">{loggedInMember.name}</span>
                      <span className="text-[10px] text-neutral-500 font-mono">UID: {loggedInMember.uid}</span>
                    </div>
                    <div className="bg-gold-500/10 border border-gold-500/20 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-gold-400" />
                      <span className="text-gold-400 font-black text-xs">{loggedInMember.points.toLocaleString()} ن</span>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Body Stage */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!userRole ? (
          <Login 
            members={members} 
            onLogin={handleLogin} 
            showToast={showToast} 
          />
        ) : userRole === 'admin' ? (
          <AdminPanel
            members={members}
            rewards={rewards}
            requests={requests}
            onAddMember={handleAddMember}
            onUpdateMember={handleUpdateMember}
            onDeleteMember={handleDeleteMember}
            onAddReward={handleAddReward}
            onUpdateReward={handleUpdateReward}
            onDeleteReward={handleDeleteReward}
            onProcessRequest={handleProcessRequest}
            onDeleteRequest={handleDeleteRequest}
            onLogout={handleLogout}
            showToast={showToast}
          />
        ) : (
          loggedInMember && (
            <Home
              member={loggedInMember}
              rewards={rewards}
              requests={requests}
              members={members}
              onRedeem={handleRedeemReward}
              onLogout={handleLogout}
              showToast={showToast}
            />
          )
        )}
      </main>

      {/* Luxury Arabic/English Footer */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-8 text-center text-xs text-neutral-600 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 space-y-4">
          <div className="flex items-center justify-center gap-2 text-neutral-500">
            <ShieldAlert className="w-4.5 h-4.5 text-gold-500/40" />
            <span className="font-bold">بوابة شحن إنتربول الرسمية الآمنة</span>
          </div>
          <p className="max-w-md mx-auto leading-relaxed">
            جميع البيانات والمشتركين والأرصدة محفوظة بشكل آمن ومحلي بالكامل داخل متصفحك عبر تقنية التخزين الآمن دون نقلها لجهات خارجية.
          </p>
          <div className="flex items-center justify-center gap-4 text-[10px] text-neutral-500 font-bold border-t border-neutral-900 pt-4">
            <span className="flex items-center gap-1"><Laptop className="w-3.5 h-3.5" /> <span>متوافق مع الهواتف والحاسوب</span></span>
            <span>•</span>
            <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> <span>واجهة عربية فاخرة بنسبة 100%</span></span>
          </div>
          <p className="text-[10px] text-neutral-700 font-mono">
            © 2026 INTERPOL SHOP. All security rights reserved.
          </p>
        </div>
      </footer>

      {/* Real-time Toasts Layer */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map(toast => (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`p-4 rounded-xl shadow-2xl border text-right transition-all transform duration-300 translate-y-0 flex items-start gap-3 backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-green-950/80 border-green-500/30 text-green-300'
                : toast.type === 'error'
                ? 'bg-red-950/80 border-red-500/30 text-red-300'
                : toast.type === 'reward'
                ? 'bg-amber-950/80 border-gold-500/40 text-gold-300 glow-gold'
                : 'bg-neutral-900/95 border-neutral-800 text-neutral-200'
            }`}
          >
            <div className="flex-grow">
              <p className="text-xs font-bold leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="text-neutral-500 hover:text-white transition-colors cursor-pointer text-xs font-black pr-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

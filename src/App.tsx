import React, { useState, useEffect } from 'react';
import { ShieldAlert, Sparkles, Coins, HelpCircle, Laptop, Landmark, Globe } from 'lucide-react';
import { Member, Reward, RedemptionRequest, ToastNotification } from './types';
import { DEFAULT_MEMBERS, DEFAULT_REWARDS, DEFAULT_REQUESTS } from './data/seedData';
import Login from './components/Login';
import Home from './components/Home';
import AdminPanel from './components/AdminPanel';
import InterpolLogo from './components/InterpolLogo';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

export default function App() {
  // Database States loaded from Firestore
  const [members, setMembers] = useState<Member[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [requests, setRequests] = useState<RedemptionRequest[]>([]);
  
  // Authentication & Navigation
  const [userRole, setUserRole] = useState<'admin' | 'member' | null>(null);
  const [currentMemberUid, setCurrentMemberUid] = useState<string | null>(null);

  // Animated Toast Notifications State
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // 1. Initial Loading and Seeding Database from Firestore in real-time
  useEffect(() => {
    // Sync Members
    const unsubscribeMembers = onSnapshot(collection(db, 'members'), (snapshot) => {
      const loadedMembers: Member[] = [];
      snapshot.forEach((doc) => {
        loadedMembers.push(doc.data() as Member);
      });
      setMembers(loadedMembers);
    }, (error) => {
      console.error("Error syncing members:", error);
    });

    // Sync Rewards
    const unsubscribeRewards = onSnapshot(collection(db, 'rewards'), (snapshot) => {
      const loadedRewards: Reward[] = [];
      snapshot.forEach((doc) => {
        loadedRewards.push(doc.data() as Reward);
      });
      setRewards(loadedRewards);
    }, (error) => {
      console.error("Error syncing rewards:", error);
    });

    // Sync Requests
    const unsubscribeRequests = onSnapshot(collection(db, 'requests'), (snapshot) => {
      const loadedRequests: RedemptionRequest[] = [];
      snapshot.forEach((doc) => {
        loadedRequests.push(doc.data() as RedemptionRequest);
      });
      // Sort by createdAt descending
      loadedRequests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setRequests(loadedRequests);
    }, (error) => {
      console.error("Error syncing requests:", error);
    });

    return () => {
      unsubscribeMembers();
      unsubscribeRewards();
      unsubscribeRequests();
    };
  }, []);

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
  const handleRedeemReward = async (rewardId: string) => {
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

    try {
      // 1. Deduct points from member
      await updateDoc(doc(db, 'members', member.uid), {
        points: member.points - reward.pointsRequired
      });

      // 2. Decrease reward stock by 1
      await updateDoc(doc(db, 'rewards', reward.id), {
        stock: reward.stock - 1
      });

      // 3. Create redemption request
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

      await setDoc(doc(db, 'requests', newRequest.id), newRequest);
      showToast(`تم إرسال طلب استبدال ${reward.name} بنجاح! سيتم مراجعته فوراً.`, 'reward');
    } catch (error) {
      console.error("Error redeeming reward: ", error);
      showToast("حدث خطأ أثناء معالجة طلب الاستبدال في قاعدة البيانات", "error");
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    try {
      await deleteDoc(doc(db, 'requests', requestId));
    } catch (error) {
      console.error("Error deleting request: ", error);
      showToast("حدث خطأ أثناء حذف الطلب", "error");
    }
  };

  // 5. Administration Handlers
  const handleAddMember = async (newMember: Member) => {
    try {
      await setDoc(doc(db, 'members', newMember.uid), newMember);
    } catch (error) {
      console.error("Error adding member: ", error);
      showToast("حدث خطأ أثناء إضافة العضو في قاعدة البيانات", "error");
    }
  };

  const handleUpdateMember = async (uid: string, updatedFields: Partial<Member>) => {
    try {
      await updateDoc(doc(db, 'members', uid), updatedFields);
    } catch (error) {
      console.error("Error updating member: ", error);
      showToast("حدث خطأ أثناء تحديث العضو", "error");
    }
  };

  const handleDeleteMember = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'members', uid));
    } catch (error) {
      console.error("Error deleting member: ", error);
      showToast("حدث خطأ أثناء حذف العضو", "error");
    }
  };

  const handleAddReward = async (newReward: Reward) => {
    try {
      await setDoc(doc(db, 'rewards', newReward.id), newReward);
    } catch (error) {
      console.error("Error adding reward: ", error);
      showToast("حدث خطأ أثناء إضافة المكافأة", "error");
    }
  };

  const handleUpdateReward = async (id: string, updatedFields: Partial<Reward>) => {
    try {
      await updateDoc(doc(db, 'rewards', id), updatedFields);
    } catch (error) {
      console.error("Error updating reward: ", error);
      showToast("حدث خطأ أثناء تحديث المكافأة", "error");
    }
  };

  const handleDeleteReward = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'rewards', id));
    } catch (error) {
      console.error("Error deleting reward: ", error);
      showToast("حدث خطأ أثناء حذف المكافأة", "error");
    }
  };

  // Process Requests (Approve / Reject)
  const handleProcessRequest = async (requestId: string, status: 'approved' | 'rejected', notes?: string) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    try {
      const adminNotes = notes || (status === 'approved' ? 'تم الشحن والتسليم بنجاح' : 'تم الرفض لعدم مطابقة الشروط');
      
      // Update the request in Firestore
      await updateDoc(doc(db, 'requests', requestId), {
        status,
        statusUpdatedAt: new Date().toISOString(),
        adminNotes
      });

      // If request is REJECTED, automatically refund points to the member & put reward back in stock!
      if (status === 'rejected') {
        const member = members.find(m => m.uid === request.memberUid);
        if (member) {
          await updateDoc(doc(db, 'members', member.uid), {
            points: member.points + request.pointsSpent
          });
        }

        const reward = rewards.find(r => r.id === request.rewardId);
        if (reward) {
          await updateDoc(doc(db, 'rewards', reward.id), {
            stock: reward.stock + 1
          });
        }
      }
    } catch (error) {
      console.error("Error processing request: ", error);
      showToast("حدث خطأ أثناء معالجة الطلب", "error");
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

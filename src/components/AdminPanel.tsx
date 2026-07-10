import React, { useState } from 'react';
import { 
  Users, Gift, ListChecks, Plus, Edit, Trash, Search, ArrowUpRight, 
  ArrowDownLeft, Check, X, Shield, RefreshCw, BarChart3, Coins, Database, Lock 
} from 'lucide-react';
import { Member, Reward, RedemptionRequest } from '../types';

interface AdminPanelProps {
  members: Member[];
  rewards: Reward[];
  requests: RedemptionRequest[];
  onAddMember: (member: Member) => void;
  onUpdateMember: (uid: string, updatedFields: Partial<Member>) => void;
  onDeleteMember: (uid: string) => void;
  onAddReward: (reward: Reward) => void;
  onUpdateReward: (id: string, updatedFields: Partial<Reward>) => void;
  onDeleteReward: (id: string) => void;
  onProcessRequest: (requestId: string, status: 'approved' | 'rejected', notes?: string) => void;
  onDeleteRequest: (requestId: string) => void;
  onLogout: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function AdminPanel({
  members,
  rewards,
  requests,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onAddReward,
  onUpdateReward,
  onDeleteReward,
  onProcessRequest,
  onDeleteRequest,
  onLogout,
  showToast
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'members' | 'rewards' | 'requests' | 'stats'>('requests');
  
  // Member Search / Manage State
  const [memberSearch, setMemberSearch] = useState('');
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [newMemberUid, setNewMemberUid] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberCode, setNewMemberCode] = useState('');
  const [newMemberPoints, setNewMemberPoints] = useState(0);

  // Edit Member State
  const [editingMemberUid, setEditingMemberUid] = useState<string | null>(null);
  const [editMemberName, setEditMemberName] = useState('');
  const [editMemberCode, setEditMemberCode] = useState('');
  const [editMemberPoints, setEditMemberPoints] = useState(0);

  // Points adjustment state (add/deduct)
  const [adjustPointsUid, setAdjustPointsUid] = useState<string | null>(null);
  const [adjustPointsValue, setAdjustPointsValue] = useState(0);
  const [adjustPointsType, setAdjustPointsType] = useState<'add' | 'deduct'>('add');

  // Reward Management State
  const [isAddRewardOpen, setIsAddRewardOpen] = useState(false);
  const [rewardId, setRewardId] = useState('');
  const [rewardName, setRewardName] = useState('');
  const [rewardPoints, setRewardPoints] = useState(100);
  const [rewardCategory, setRewardCategory] = useState('شحن ألعاب');
  const [rewardDesc, setRewardDesc] = useState('');
  const [rewardImage, setRewardImage] = useState('');
  const [rewardStock, setRewardStock] = useState(10);

  // Edit Reward State
  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [editRewardName, setEditRewardName] = useState('');
  const [editRewardPoints, setEditRewardPoints] = useState(100);
  const [editRewardCategory, setEditRewardCategory] = useState('');
  const [editRewardDesc, setEditRewardDesc] = useState('');
  const [editRewardImage, setEditRewardImage] = useState('');
  const [editRewardStock, setEditRewardStock] = useState(10);

  // Request notes processing state
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState<'approved' | 'rejected' | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  // Filtering members based on UID search or Name search
  const filteredMembers = members.filter(m => 
    m.uid.includes(memberSearch.trim()) || 
    m.name.toLowerCase().includes(memberSearch.toLowerCase())
  );

  // Helper to normalize Arabic/Persian numerals and remove zero-width or special spacing characters
  const normalizeInput = (str: string): string => {
    if (!str) return '';
    let result = str.trim();
    
    const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    const persianNumerals = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    
    for (let i = 0; i < 10; i++) {
      result = result.replace(new RegExp(arabicNumerals[i], 'g'), String(i));
      result = result.replace(new RegExp(persianNumerals[i], 'g'), String(i));
    }
    
    // Clean any zero-width spaces or special non-breaking spaces
    result = result.replace(/[\u200B-\u200D\uFEFF]/g, '');
    result = result.replace(/\u00A0/g, ' ');
    
    return result.trim();
  };

  // --- Handlers for Member Management ---
  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUid = normalizeInput(newMemberUid);
    const cleanName = newMemberName.trim();
    const cleanCode = normalizeInput(newMemberCode);

    if (!cleanUid || !cleanName || !cleanCode) {
      showToast('الرجاء تعبئة جميع الحقول المطلوبة للعضو الجديد', 'error');
      return;
    }

    // Check duplicate UID
    if (members.some(m => normalizeInput(m.uid).toLowerCase() === cleanUid.toLowerCase())) {
      showToast('معرف العضو هذا (UID) مستخدم بالفعل لنظام آخر', 'error');
      return;
    }

    const member: Member = {
      uid: cleanUid,
      name: cleanName,
      code: cleanCode,
      points: Number(newMemberPoints) || 0,
      createdAt: new Date().toISOString()
    };

    onAddMember(member);
    setIsAddMemberOpen(false);
    
    // Clear form
    setNewMemberUid('');
    setNewMemberName('');
    setNewMemberCode('');
    setNewMemberPoints(0);
    showToast('تم إضافة العضو بنجاح في قاعدة البيانات', 'success');
  };

  const startEditMember = (member: Member) => {
    setEditingMemberUid(member.uid);
    setEditMemberName(member.name);
    setEditMemberCode(member.code);
    setEditMemberPoints(member.points);
  };

  const handleSaveMember = () => {
    if (editingMemberUid) {
      const cleanName = editMemberName.trim();
      const cleanCode = normalizeInput(editMemberCode);

      if (!cleanName || !cleanCode) {
        showToast('الرجاء إدخال اسم العضو والرمز السري الخاص به', 'error');
        return;
      }
      onUpdateMember(editingMemberUid, {
        name: cleanName,
        code: cleanCode,
        points: Number(editMemberPoints) || 0
      });
      setEditingMemberUid(null);
      showToast('تم تحديث بيانات العضو وحفظ التغييرات', 'success');
    }
  };

  const handleAdjustPoints = () => {
    if (adjustPointsUid) {
      const member = members.find(m => m.uid === adjustPointsUid);
      if (!member) return;

      let newPoints = member.points;
      if (adjustPointsType === 'add') {
        newPoints += Number(adjustPointsValue);
      } else {
        newPoints = Math.max(0, newPoints - Number(adjustPointsValue));
      }

      onUpdateMember(adjustPointsUid, { points: newPoints });
      setAdjustPointsUid(null);
      setAdjustPointsValue(0);
      showToast('تم تعديل رصيد النقاط بنجاح للعضو', 'success');
    }
  };

  // --- Handlers for Reward Management ---
  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rewardId.trim() || !rewardName.trim() || !rewardPoints) {
      showToast('يرجى تعبئة الحقول الأساسية للمكافأة', 'error');
      return;
    }

    if (rewards.some(r => r.id === rewardId.trim())) {
      showToast('معرف المكافأة هذا مستخدم بالفعل', 'error');
      return;
    }

    // Default image if blank
    const imgUrl = rewardImage.trim() || 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=600&auto=format&fit=crop';

    const reward: Reward = {
      id: rewardId.trim(),
      name: rewardName.trim(),
      pointsRequired: Number(rewardPoints),
      category: rewardCategory,
      description: rewardDesc.trim() || 'لا يوجد وصف متاح لمكافأة الشحن هذه.',
      image: imgUrl,
      stock: Number(rewardStock) || 1
    };

    onAddReward(reward);
    setIsAddRewardOpen(false);

    // Clear form
    setRewardId('');
    setRewardName('');
    setRewardPoints(100);
    setRewardDesc('');
    setRewardImage('');
    setRewardStock(10);
    showToast('تم إضافة المكافأة الجديدة إلى المتجر بنجاح', 'success');
  };

  const startEditReward = (reward: Reward) => {
    setEditingRewardId(reward.id);
    setEditRewardName(reward.name);
    setEditRewardPoints(reward.pointsRequired);
    setEditRewardCategory(reward.category);
    setEditRewardDesc(reward.description);
    setEditRewardImage(reward.image);
    setEditRewardStock(reward.stock);
  };

  const handleSaveReward = () => {
    if (editingRewardId) {
      onUpdateReward(editingRewardId, {
        name: editRewardName.trim(),
        pointsRequired: Number(editRewardPoints),
        category: editRewardCategory,
        description: editRewardDesc.trim(),
        image: editRewardImage.trim(),
        stock: Number(editRewardStock)
      });
      setEditingRewardId(null);
      showToast('تم تحديث بيانات المكافأة بنجاح', 'success');
    }
  };

  // --- Handlers for Processing Requests ---
  const startProcessRequest = (reqId: string, status: 'approved' | 'rejected') => {
    setProcessingRequestId(reqId);
    setProcessingStatus(status);
    setAdminNotes(status === 'approved' ? 'كود الشحن الرقمي الخاص بك: ' : 'نعتذر، لم يتم تلبية الطلب بسبب ');
  };

  const handleConfirmProcessRequest = () => {
    if (processingRequestId && processingStatus) {
      onProcessRequest(processingRequestId, processingStatus, adminNotes.trim());
      setProcessingRequestId(null);
      setProcessingStatus(null);
      setAdminNotes('');
      showToast(
        processingStatus === 'approved' 
          ? 'تمت الموافقة على الطلب وإرسال الكود للمشترك' 
          : 'تم رفض طلب الاستبدال وإرجاع النقاط للعضو بنجاح', 
        'success'
      );
    }
  };

  // --- Statistics calculations ---
  const totalPointsInEcosystem = members.reduce((sum, m) => sum + m.points, 0);
  const pendingRequestsCount = requests.filter(r => r.status === 'pending').length;
  const approvedRequestsCount = requests.filter(r => r.status === 'approved').length;
  const rejectedRequestsCount = requests.filter(r => r.status === 'rejected').length;

  return (
    <div className="space-y-8 pb-20">
      {/* Admin Title Banner */}
      <div className="bg-neutral-900 border border-gold-500/10 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
            <Shield className="w-6 h-6 text-gold-500" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-white">لوحة تحكم المدير العام</h1>
            <p className="text-xs text-neutral-400 mt-1">
              إضافة المشتركين، شحن النقاط، وتحديث قائمة المكافآت وإدارة الطلبات النشطة.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="admin-logout-btn"
            onClick={onLogout}
            className="px-4 py-2 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex border-b border-neutral-800 gap-1 overflow-x-auto pb-px">
        <button
          id="admin-tab-requests"
          onClick={() => setActiveTab('requests')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'requests'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <ListChecks className="w-4 h-4" />
          <span>طلبات الاستبدال الشحن</span>
          {pendingRequestsCount > 0 && (
            <span className="bg-gold-500 text-black text-[9px] font-black px-1.5 py-0.5 rounded-full">
              {pendingRequestsCount}
            </span>
          )}
        </button>

        <button
          id="admin-tab-members"
          onClick={() => setActiveTab('members')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'members'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>إدارة الأعضاء (UID)</span>
        </button>

        <button
          id="admin-tab-rewards"
          onClick={() => setActiveTab('rewards')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'rewards'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>إدارة المكافآت بالمتجر</span>
        </button>

        <button
          id="admin-tab-stats"
          onClick={() => setActiveTab('stats')}
          className={`px-5 py-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'stats'
              ? 'border-gold-500 text-gold-400 bg-gold-500/5'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>التقارير والإحصائيات</span>
        </button>
      </div>

      {/* --- Tab Content: Redemption Requests --- */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">إدارة طلبات استبدال النقاط والمكافآت</h2>
              <p className="text-xs text-neutral-400 mt-0.5">وافق على طلبات الشحن وأرسل الأكواد، أو ارفض لإرجاع رصيد النقاط تلقائياً</p>
            </div>
          </div>

          <div className="space-y-4">
            {requests
              .sort((a, b) => (a.status === 'pending' ? -1 : b.status === 'pending' ? 1 : 0))
              .map(req => (
                <div
                  key={req.id}
                  id={`admin-req-card-${req.id}`}
                  className={`border rounded-xl p-4 transition-all ${
                    req.status === 'pending'
                      ? 'bg-neutral-900 border-gold-500/20 shadow-md shadow-gold-500/5'
                      : 'bg-neutral-950 border-neutral-800'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* User and Reward Info */}
                    <div className="flex items-start gap-3">
                      <img
                        src={req.rewardImage}
                        alt={req.rewardName}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover bg-neutral-900 border border-neutral-800"
                      />
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-white text-sm">{req.rewardName}</h4>
                          <span className="text-[10px] bg-neutral-900 text-neutral-400 px-2 py-0.5 rounded border border-neutral-800">
                            ID: {req.id}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400 mt-2">
                          <span className="font-semibold text-gold-400">العضو: {req.memberName}</span>
                          <span>|</span>
                          <span className="font-mono text-neutral-500">معرف (UID): {req.memberUid}</span>
                          <span>|</span>
                          <span>بتاريخ: {new Date(req.createdAt).toLocaleString('ar-SA')}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons or status */}
                    <div className="flex items-center gap-4 justify-between md:justify-end border-t border-neutral-800/60 md:border-t-0 pt-3 md:pt-0">
                      <div className="text-right">
                        <span className="text-gold-400 font-extrabold text-sm">{req.pointsSpent.toLocaleString()}</span>
                        <span className="text-[10px] text-neutral-500 pr-1">نقطة</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {req.status === 'pending' ? (
                          <>
                            <button
                              id={`approve-btn-${req.id}`}
                              onClick={() => startProcessRequest(req.id, 'approved')}
                              className="px-3.5 py-2 bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-black border border-green-500/20 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>موافقة وشحن</span>
                            </button>
                            <button
                              id={`reject-btn-${req.id}`}
                              onClick={() => startProcessRequest(req.id, 'rejected')}
                              className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>رفض مع إرجاع النقاط</span>
                            </button>
                          </>
                        ) : (
                          <div>
                            {req.status === 'approved' ? (
                              <span className="bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-bold px-3 py-1 rounded-full">
                                تم تسليم الشحنة بنجاح
                              </span>
                            ) : (
                              <span className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold px-3 py-1 rounded-full">
                                تم رفض الطلب وإرجاع النقاط
                              </span>
                            )}
                          </div>
                        )}

                        <button
                          id={`delete-btn-${req.id}`}
                          onClick={() => {
                            onDeleteRequest(req.id);
                            showToast('تم حذف الطلب بنجاح من السجلات', 'success');
                          }}
                          className="p-2 bg-neutral-900 hover:bg-red-500/20 text-neutral-500 hover:text-red-400 border border-neutral-800 rounded-lg text-xs transition-all cursor-pointer"
                          title="حذف الطلب نهائياً"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Notes Details */}
                  {req.adminNotes && (
                    <div className="mt-3 p-3 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-300 font-mono">
                      <span className="font-bold text-neutral-400 block mb-1">تفاصيل وملاحظات الإدارة:</span>
                      {req.adminNotes}
                    </div>
                  )}
                </div>
              ))}

            {requests.length === 0 && (
              <div className="text-center py-12 text-neutral-500 text-xs">
                لا توجد طلبات استبدال حالية في قاعدة البيانات.
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- Tab Content: Members Management --- */}
      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">إدارة المشتركين والأعضاء</h2>
              <p className="text-xs text-neutral-400 mt-0.5">البحث عن عضو، تعديل بياناته، أو خصم/إضافة النقاط مباشرة</p>
            </div>

            <button
              id="admin-add-member-btn"
              onClick={() => setIsAddMemberOpen(true)}
              className="px-4 py-2.5 bg-gold-500 text-black text-xs font-extrabold rounded-xl transition-all shadow hover:bg-gold-400 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عضو جديد</span>
            </button>
          </div>

          {/* Search bar inside members */}
          <div className="relative max-w-md">
            <input
              id="admin-members-search"
              type="text"
              placeholder="ابحث عن عضو بـ UID أو الاسم المكتوب..."
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              className="w-full pl-4 pr-11 py-3 bg-neutral-900 border border-neutral-800 focus:border-gold-500/60 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none"
            />
            <Search className="w-4 h-4 text-neutral-500 absolute top-3.5 right-4" />
          </div>

          {/* Members Table */}
          <div className="bg-neutral-900 border border-neutral-800/80 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-neutral-950 border-b border-neutral-800 text-neutral-400 font-bold">
                    <th className="p-4">UID (المعرف)</th>
                    <th className="p-4">الاسم الكامل</th>
                    <th className="p-4">الكود السري</th>
                    <th className="p-4">النقاط الحالية</th>
                    <th className="p-4 text-left">التحكم والعمليات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {filteredMembers.map(member => (
                    <tr key={member.uid} className="hover:bg-neutral-950/40 transition-colors">
                      {/* UID */}
                      <td className="p-4 font-mono font-bold text-gold-500">{member.uid}</td>
                      
                      {/* Name */}
                      <td className="p-4">
                        {editingMemberUid === member.uid ? (
                          <input
                            id={`edit-name-input-${member.uid}`}
                            type="text"
                            value={editMemberName}
                            onChange={(e) => setEditMemberName(e.target.value)}
                            className="bg-neutral-950 border border-neutral-800 focus:border-gold-500/60 rounded px-2 py-1 text-xs text-white"
                          />
                        ) : (
                          <span className="font-bold text-white">{member.name}</span>
                        )}
                      </td>

                      {/* Secret Code */}
                      <td className="p-4 font-mono">
                        {editingMemberUid === member.uid ? (
                          <input
                            id={`edit-code-input-${member.uid}`}
                            type="text"
                            value={editMemberCode}
                            onChange={(e) => setEditMemberCode(e.target.value)}
                            className="bg-neutral-950 border border-neutral-800 focus:border-gold-500/60 rounded px-2 py-1 text-xs text-white text-center w-16"
                          />
                        ) : (
                          <span className="text-neutral-400 font-bold">{member.code}</span>
                        )}
                      </td>

                      {/* Points */}
                      <td className="p-4">
                        {editingMemberUid === member.uid ? (
                          <input
                            id={`edit-points-input-${member.uid}`}
                            type="number"
                            value={editMemberPoints}
                            onChange={(e) => setEditMemberPoints(Number(e.target.value))}
                            className="bg-neutral-950 border border-neutral-800 focus:border-gold-500/60 rounded px-2 py-1 text-xs text-white w-20"
                          />
                        ) : (
                          <span className="text-white font-extrabold text-sm">
                            {member.points.toLocaleString()}
                          </span>
                        )}
                      </td>

                      {/* Operations */}
                      <td className="p-4 text-left flex items-center justify-end gap-2.5">
                        {editingMemberUid === member.uid ? (
                          <>
                            <button
                              id={`save-member-${member.uid}`}
                              onClick={handleSaveMember}
                              className="px-2.5 py-1.5 bg-green-500 text-black rounded font-bold text-[11px] cursor-pointer"
                            >
                              حفظ
                            </button>
                            <button
                              id={`cancel-member-${member.uid}`}
                              onClick={() => setEditingMemberUid(null)}
                              className="px-2.5 py-1.5 bg-neutral-800 text-neutral-300 rounded font-bold text-[11px] cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </>
                        ) : (
                          <>
                            {/* Fast points adjustments */}
                            <button
                              id={`adjust-add-${member.uid}`}
                              onClick={() => {
                                setAdjustPointsUid(member.uid);
                                setAdjustPointsType('add');
                                setAdjustPointsValue(100);
                              }}
                              className="p-1.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded text-gold-500 hover:text-gold-400 cursor-pointer"
                              title="إضافة نقاط سريعة"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`adjust-deduct-${member.uid}`}
                              onClick={() => {
                                setAdjustPointsUid(member.uid);
                                setAdjustPointsType('deduct');
                                setAdjustPointsValue(100);
                              }}
                              className="p-1.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 rounded text-red-500 hover:text-red-400 cursor-pointer"
                              title="خصم نقاط سريع"
                            >
                              <ArrowDownLeft className="w-3.5 h-3.5" />
                            </button>

                            <span className="text-neutral-700">|</span>

                            <button
                              id={`edit-member-btn-${member.uid}`}
                              onClick={() => startEditMember(member)}
                              className="p-1.5 hover:bg-neutral-800 rounded text-blue-400 hover:text-blue-300 cursor-pointer"
                              title="تعديل بيانات العضو"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`delete-member-btn-${member.uid}`}
                              onClick={() => {
                                if (confirm(`هل أنت متأكد من رغبتك في حذف العضو: ${member.name} نهائياً؟`)) {
                                  onDeleteMember(member.uid);
                                  showToast('تم حذف العضو من السجلات بالكامل', 'info');
                                }
                              }}
                              className="p-1.5 hover:bg-red-950/40 rounded text-red-500 hover:text-red-400 cursor-pointer"
                              title="حذف العضو نهائياً"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-neutral-500">
                        لا يوجد أي عضو مسجل يطابق معايير البحث.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Tab Content: Rewards Management --- */}
      {activeTab === 'rewards' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">إدارة مكافآت المتجر</h2>
              <p className="text-xs text-neutral-400 mt-0.5">تعديل أسعار المكافآت، إضافة كروت شحن جديدة، أو ضبط المخزون المتاح</p>
            </div>

            <button
              id="admin-add-reward-btn"
              onClick={() => setIsAddRewardOpen(true)}
              className="px-4 py-2.5 bg-gold-500 text-black text-xs font-extrabold rounded-xl transition-all shadow hover:bg-gold-400 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة مكافأة جديدة</span>
            </button>
          </div>

          {/* Rewards management table */}
          <div className="bg-neutral-900 border border-neutral-800/80 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-neutral-950 border-b border-neutral-800 text-neutral-400 font-bold">
                    <th className="p-4">الصورة</th>
                    <th className="p-4">اسم المكافأة / الوصف</th>
                    <th className="p-4">القسم</th>
                    <th className="p-4">النقاط المطلوبة</th>
                    <th className="p-4">المخزون الحالي</th>
                    <th className="p-4 text-left">خيارات التحكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {rewards.map(reward => (
                    <tr key={reward.id} className="hover:bg-neutral-950/40 transition-colors">
                      {/* Image Preview */}
                      <td className="p-4">
                        <img
                          src={reward.image}
                          alt={reward.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-10 object-cover rounded bg-neutral-950 border border-neutral-800"
                        />
                      </td>

                      {/* Name / Description */}
                      <td className="p-4 max-w-sm">
                        {editingRewardId === reward.id ? (
                          <div className="space-y-1">
                            <input
                              id={`edit-reward-name-${reward.id}`}
                              type="text"
                              value={editRewardName}
                              onChange={(e) => setEditRewardName(e.target.value)}
                              className="bg-neutral-950 border border-neutral-800 focus:border-gold-500 px-2 py-1 text-xs text-white w-full"
                            />
                            <textarea
                              id={`edit-reward-desc-${reward.id}`}
                              value={editRewardDesc}
                              onChange={(e) => setEditRewardDesc(e.target.value)}
                              className="bg-neutral-950 border border-neutral-800 focus:border-gold-500 px-2 py-1 text-[10px] text-neutral-300 w-full"
                              rows={2}
                            />
                          </div>
                        ) : (
                          <div>
                            <span className="font-bold text-white block text-sm">{reward.name}</span>
                            <span className="text-neutral-400 text-[10px] line-clamp-1 mt-0.5">{reward.description}</span>
                          </div>
                        )}
                      </td>

                      {/* Category */}
                      <td className="p-4">
                        {editingRewardId === reward.id ? (
                          <select
                            id={`edit-reward-cat-${reward.id}`}
                            value={editRewardCategory}
                            onChange={(e) => setEditRewardCategory(e.target.value)}
                            className="bg-neutral-950 border border-neutral-800 focus:border-gold-500 px-1 py-1 text-xs text-white rounded"
                          >
                            <option value="شحن ألعاب">شحن ألعاب</option>
                            <option value="بطاقات هدايا">بطاقات هدايا</option>
                            <option value="ترفيه">ترفيه</option>
                            <option value="مكافآت أخرى">مكافآت أخرى</option>
                          </select>
                        ) : (
                          <span className="text-neutral-300 font-bold">{reward.category}</span>
                        )}
                      </td>

                      {/* Points Required */}
                      <td className="p-4">
                        {editingRewardId === reward.id ? (
                          <input
                            id={`edit-reward-points-${reward.id}`}
                            type="number"
                            value={editRewardPoints}
                            onChange={(e) => setEditRewardPoints(Number(e.target.value))}
                            className="bg-neutral-950 border border-neutral-800 focus:border-gold-500 px-2 py-1 text-xs text-white w-20 text-center"
                          />
                        ) : (
                          <span className="text-gold-400 font-black">{reward.pointsRequired.toLocaleString()} ن</span>
                        )}
                      </td>

                      {/* Stock */}
                      <td className="p-4">
                        {editingRewardId === reward.id ? (
                          <input
                            id={`edit-reward-stock-${reward.id}`}
                            type="number"
                            value={editRewardStock}
                            onChange={(e) => setEditRewardStock(Number(e.target.value))}
                            className="bg-neutral-950 border border-neutral-800 focus:border-gold-500 px-2 py-1 text-xs text-white w-16 text-center"
                          />
                        ) : (
                          <span className="text-white font-mono font-bold">{reward.stock}</span>
                        )}
                      </td>

                      {/* Operations */}
                      <td className="p-4 text-left flex items-center justify-end gap-2 h-14 mt-2">
                        {editingRewardId === reward.id ? (
                          <>
                            <button
                              id={`save-reward-btn-${reward.id}`}
                              onClick={handleSaveReward}
                              className="px-2.5 py-1.5 bg-green-500 text-black rounded font-bold text-[10px] cursor-pointer"
                            >
                              حفظ
                            </button>
                            <button
                              id={`cancel-reward-btn-${reward.id}`}
                              onClick={() => setEditingRewardId(null)}
                              className="px-2.5 py-1.5 bg-neutral-800 text-neutral-300 rounded font-bold text-[10px] cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              id={`edit-reward-btn-${reward.id}`}
                              onClick={() => startEditReward(reward)}
                              className="p-1.5 hover:bg-neutral-800 rounded text-blue-400 hover:text-blue-300 cursor-pointer"
                              title="تعديل المكافأة"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              id={`delete-reward-btn-${reward.id}`}
                              onClick={() => {
                                if (confirm(`هل أنت متأكد من رغبتك في حذف المكافأة: ${reward.name} نهائياً؟`)) {
                                  onDeleteReward(reward.id);
                                  showToast('تم إزالة المكافأة من قائمة المتجر', 'info');
                                }
                              }}
                              className="p-1.5 hover:bg-red-950/40 rounded text-red-500 hover:text-red-400 cursor-pointer"
                              title="حذف المكافأة"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- Tab Content: Stats and Reports --- */}
      {activeTab === 'stats' && (
        <div className="space-y-8">
          {/* Bento Stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-400 font-bold block">إجمالي الأعضاء المسجلين</span>
                <span className="text-2xl font-black text-white mt-1 block">{members.length}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-gold-500/10 flex items-center justify-center border border-gold-500/20">
                <Users className="w-5 h-5 text-gold-500" />
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-400 font-bold block">النقاط النشطة بالنظام</span>
                <span className="text-2xl font-black text-gold-400 mt-1 block">{totalPointsInEcosystem.toLocaleString()} ن</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                <Coins className="w-5 h-5 text-yellow-500" />
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-400 font-bold block">طلبات الشحن المسلمة</span>
                <span className="text-2xl font-black text-green-400 mt-1 block">{approvedRequestsCount}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center border border-green-500/20">
                <Check className="w-5 h-5 text-green-500" />
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-400 font-bold block">الطلبات قيد المراجعة</span>
                <span className="text-2xl font-black text-amber-500 mt-1 block">{pendingRequestsCount}</span>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                <RefreshCw className="w-5 h-5 text-amber-500 animate-spin" />
              </div>
            </div>
          </div>

          {/* Database System Meta */}
          <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-gold-500" />
              <span>حالة وتخزين البيانات</span>
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed mb-4">
              نظراً لعدم تفعيل خدمة خادم السحابة الخارجية Firebase (بطلب وتأكيد من العميل)، يتم حفظ جميع المشتركين، الأرصدة، وسجل الحركات محلياً وبشكل آمن على متصفح العميل <span className="text-gold-400 font-mono">localStorage</span>. تظل البيانات محفوظة ومستقرة تماماً ولا تضيع طالما لم يقم المستخدم بمسح ذاكرة التخزين المؤقت للمتصفح.
            </p>

            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-white block">إعادة ضبط مصنع قاعدة البيانات</span>
                <span className="text-[10px] text-neutral-500 mt-0.5 block">سيقوم هذا الإجراء بإعادة تعيين الأعضاء والمكافآت إلى الحالات الافتراضية المجهزة مسبقاً.</span>
              </div>
              <button
                id="db-reset-btn"
                onClick={() => {
                  if (confirm('تنبيه! سيتم مسح التعديلات الأخيرة واستعادة البيانات الأولية، هل تريد المتابعة؟')) {
                    localStorage.removeItem('interpol_members');
                    localStorage.removeItem('interpol_rewards');
                    localStorage.removeItem('interpol_requests');
                    window.location.reload();
                  }
                }}
                className="px-4 py-2 bg-red-500/15 hover:bg-red-500 hover:text-black border border-red-500/30 text-red-400 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                مسح وإعادة ضبط
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- Modals for Administration --- */}

      {/* Add Member Modal */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-gold-500/20 rounded-2xl max-w-md w-full p-6 text-right relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">إضافة عضو مشترك جديد</h3>
            
            <form onSubmit={handleCreateMember} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 block pr-1">معرف العضو (UID - فريد)</label>
                <input
                  id="new-member-uid"
                  type="text"
                  placeholder="مثال: 1006"
                  value={newMemberUid}
                  onChange={(e) => setNewMemberUid(e.target.value)}
                  className="w-full pl-3 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 block pr-1">اسم العضو الكامل</label>
                <input
                  id="new-member-name"
                  type="text"
                  placeholder="مثال: فيصل الشمري"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full pl-3 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400 block pr-1">الكود السري (PIN)</label>
                  <input
                    id="new-member-code"
                    type="text"
                    placeholder="رمز الدخول"
                    value={newMemberCode}
                    onChange={(e) => setNewMemberCode(e.target.value)}
                    className="w-full pl-3 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-center text-white focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400 block pr-1">رصيد النقاط الأولي</label>
                  <input
                    id="new-member-points"
                    type="number"
                    value={newMemberPoints}
                    onChange={(e) => setNewMemberPoints(Number(e.target.value))}
                    className="w-full pl-3 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-center text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  id="submit-new-member"
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-black text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  حفظ العضو الجديد
                </button>
                <button
                  id="cancel-new-member"
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="flex-1 py-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fast Points Adjust Modal */}
      {adjustPointsUid && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-gold-500/20 rounded-2xl max-w-sm w-full p-6 text-right relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">تعديل سريع للنقاط</h3>
            <p className="text-xs text-neutral-400 mb-4">
              العضو المستهدف: <span className="text-gold-500 font-bold">{members.find(m => m.uid === adjustPointsUid)?.name}</span>
            </p>

            <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-800 mb-4">
              <button
                type="button"
                onClick={() => setAdjustPointsType('add')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  adjustPointsType === 'add' ? 'bg-gold-500 text-black' : 'text-neutral-400'
                }`}
              >
                شحن / إضافة نقاط
              </button>
              <button
                type="button"
                onClick={() => setAdjustPointsType('deduct')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                  adjustPointsType === 'deduct' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-neutral-400'
                }`}
              >
                خصم نقاط
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 pr-1">عدد النقاط المحددة</label>
                <input
                  id="adjust-points-value-input"
                  type="number"
                  value={adjustPointsValue}
                  onChange={(e) => setAdjustPointsValue(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-center text-white focus:outline-none"
                  min={1}
                />
              </div>

              <div className="flex gap-3">
                <button
                  id="save-adjust-points-btn"
                  onClick={handleAdjustPoints}
                  className="flex-1 py-2.5 bg-gold-500 text-black text-xs font-bold rounded-xl hover:bg-gold-400 cursor-pointer"
                >
                  تعديل الرصيد
                </button>
                <button
                  id="cancel-adjust-points-btn"
                  onClick={() => setAdjustPointsUid(null)}
                  className="flex-1 py-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs font-bold rounded-xl cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Reward Modal */}
      {isAddRewardOpen && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-gold-500/20 rounded-2xl max-w-md w-full p-6 text-right relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-4">إضافة مكافأة جديدة بالمتجر</h3>
            
            <form onSubmit={handleCreateReward} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400 block pr-1">معرف المكافأة (ID)</label>
                  <input
                    id="new-reward-id"
                    type="text"
                    placeholder="مثال: pubg-1000"
                    value={rewardId}
                    onChange={(e) => setRewardId(e.target.value)}
                    className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400 block pr-1">القسم</label>
                  <select
                    id="new-reward-category"
                    value={rewardCategory}
                    onChange={(e) => setRewardCategory(e.target.value)}
                    className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="شحن ألعاب">شحن ألعاب</option>
                    <option value="بطاقات هدايا">بطاقات هدايا</option>
                    <option value="ترفيه">ترفيه</option>
                    <option value="مكافآت أخرى">مكافآت أخرى</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 block pr-1">اسم المكافأة</label>
                <input
                  id="new-reward-name"
                  type="text"
                  placeholder="مثال: 1000 شدة ببجي موبايل"
                  value={rewardName}
                  onChange={(e) => setRewardName(e.target.value)}
                  className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400 block pr-1">النقاط المطلوبة</label>
                  <input
                    id="new-reward-points"
                    type="number"
                    value={rewardPoints}
                    onChange={(e) => setRewardPoints(Number(e.target.value))}
                    className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-center text-white focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400 block pr-1">المخزون المتوفر</label>
                  <input
                    id="new-reward-stock"
                    type="number"
                    value={rewardStock}
                    onChange={(e) => setRewardStock(Number(e.target.value))}
                    className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-center text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 block pr-1">رابط صورة المكافأة (Unsplash/Web)</label>
                <input
                  id="new-reward-image"
                  type="text"
                  placeholder="https://..."
                  value={rewardImage}
                  onChange={(e) => setRewardImage(e.target.value)}
                  className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-left text-white focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 block pr-1">تفاصيل وصف المكافأة</label>
                <textarea
                  id="new-reward-desc"
                  placeholder="وصف دقيق لطريقة التفعيل واستلام الشحنة..."
                  value={rewardDesc}
                  onChange={(e) => setRewardDesc(e.target.value)}
                  className="w-full pl-3 pr-3.5 py-2 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none"
                  rows={2}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  id="submit-new-reward"
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-black text-xs font-bold rounded-xl cursor-pointer"
                >
                  إضافة للمتجر
                </button>
                <button
                  id="cancel-new-reward"
                  type="button"
                  onClick={() => setIsAddRewardOpen(false)}
                  className="flex-1 py-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs font-bold rounded-xl cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Process Request Modal (Approve or Reject with custom notes) */}
      {processingRequestId && processingStatus && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-gold-500/20 rounded-2xl max-w-md w-full p-6 text-right relative shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">
              {processingStatus === 'approved' ? 'تأكيد شحن وتسليم الطلب' : 'تأكيد رفض الطلب وإرجاع النقاط'}
            </h3>
            <p className="text-xs text-neutral-400 mb-4">
              يرجى إدخال تفاصيل وملاحظات التسليم أو كود بطاقة الشحن الرقمي الخاص بالمشترك، لكي تظهر له في سجل طلباته.
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400 pr-1">
                  {processingStatus === 'approved' ? 'أكواد الشحن / ملاحظات التسليم للعميل' : 'سبب الرفض (سيتم إبلاغ العميل به)'}
                </label>
                <textarea
                  id="process-notes-input"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-xs text-white focus:outline-none leading-relaxed"
                  placeholder={processingStatus === 'approved' ? 'مثال: كود البطاقة هو AX88-BB90-CLP09' : 'مثال: رصيد العضو غير كافي أو خطأ في إدخال الـ UID'}
                />
              </div>

              <div className="flex gap-3">
                <button
                  id="confirm-process-btn"
                  onClick={handleConfirmProcessRequest}
                  className={`flex-1 py-3 text-xs font-bold rounded-xl text-black cursor-pointer ${
                    processingStatus === 'approved' 
                      ? 'bg-gradient-to-r from-green-600 to-green-400 hover:from-green-500 hover:to-green-300' 
                      : 'bg-gradient-to-r from-red-600 to-red-400 text-white hover:from-red-500 hover:to-red-300'
                  }`}
                >
                  {processingStatus === 'approved' ? 'تأكيد الشحن الفوري' : 'تأكيد الرفض والإرجاع'}
                </button>
                <button
                  id="cancel-process-btn"
                  onClick={() => {
                    setProcessingRequestId(null);
                    setProcessingStatus(null);
                    setAdminNotes('');
                  }}
                  className="flex-1 py-3 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs font-bold rounded-xl cursor-pointer"
                >
                  تراجع
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

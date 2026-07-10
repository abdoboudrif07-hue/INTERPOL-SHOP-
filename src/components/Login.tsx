import React, { useState } from 'react';
import { KeyRound, User, ChevronLeft } from 'lucide-react';
import { Member } from '../types';
import InterpolLogo from './InterpolLogo';

interface LoginProps {
  members: Member[];
  onLogin: (role: 'admin' | 'member', memberUid?: string) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export default function Login({ members, onLogin, showToast }: LoginProps) {
  const [uid, setUid] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUid = normalizeInput(uid);
    const cleanCode = normalizeInput(code);

    if (!cleanUid || !cleanCode) {
      showToast('الرجاء إدخال معرف العضو والكود الخاص بك', 'error');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      // Check for Admin credentials
      if (cleanUid.toLowerCase() === 'admin' && cleanCode === 'top1') {
        setIsLoading(false);
        onLogin('admin');
        showToast('مرحباً بك في لوحة الإدارة العامة لإنتربول شوب', 'success');
        return;
      }

      // Check for normal member
      const member = members.find(m => normalizeInput(m.uid).toLowerCase() === cleanUid.toLowerCase());
      if (member) {
        if (normalizeInput(member.code) === cleanCode) {
          setIsLoading(false);
          onLogin('member', member.uid);
          showToast(`مرحباً بك مجدداً، ${member.name}`, 'success');
        } else {
          setIsLoading(false);
          showToast('الكود السري المدخل غير صحيح', 'error');
        }
      } else {
        setIsLoading(false);
        showToast('لم يتم العثور على عضو بهذا المعرف (UID)', 'error');
      }
    }, 600);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4 py-8">
      <div className="w-full max-w-md bg-neutral-900/80 border border-gold-500/20 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-md">
        {/* Header decoration */}
        <div className="h-1.5 bg-gradient-to-r from-gold-700 via-gold-400 to-gold-700 w-full" />
        
        <div className="p-8">
          {/* Logo Badge */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-neutral-950 border border-gold-500/30 flex items-center justify-center shadow-lg shadow-gold-500/10 mb-3 relative overflow-hidden">
              <InterpolLogo size={70} />
              <div className="absolute inset-0 rounded-full border border-gold-500/20 animate-pulse pointer-events-none" />
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-widest text-center">
              INTERPOL <span className="text-gold-500">SHOP</span>
            </h1>
            <p className="text-xs text-neutral-400 mt-2 tracking-wide font-medium">
              بوابة الشحن والمكافآت الرقمية الحصرية
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="uid-input" className="block text-sm font-semibold text-gold-400/90 pr-1">
                معرف العضو (UID)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-neutral-400">
                  <User className="w-5 h-5 text-neutral-400" />
                </div>
                <input
                  id="uid-input"
                  type="text"
                  value={uid}
                  onChange={(e) => setUid(e.target.value)}
                  placeholder="مثال: 1001 أو admin"
                  className="w-full pl-4 pr-11 py-3.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-gold-500 transition-all text-right text-base font-semibold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="code-input" className="block text-sm font-semibold text-gold-400/90 pr-1">
                الكود السري (PIN / Code)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-neutral-400">
                  <KeyRound className="w-5 h-5 text-neutral-400" />
                </div>
                <input
                  id="code-input"
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="••••"
                  className="w-full pl-4 pr-11 py-3.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-xl text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-gold-500 transition-all text-center tracking-widest font-mono text-lg"
                />
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-gold-600 to-gold-400 hover:from-gold-500 hover:to-gold-300 text-black font-extrabold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg shadow-gold-500/10 hover:shadow-gold-500/20 active:scale-[0.98] flex items-center justify-center gap-2 text-base cursor-pointer"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>تسجيل الدخول الآمن</span>
                  <ChevronLeft className="w-5 h-5 text-black" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

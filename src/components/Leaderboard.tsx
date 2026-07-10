import React, { useState } from 'react';
import { Crown, Trophy, Search, Sparkles } from 'lucide-react';
import { Member } from '../types';

interface LeaderboardProps {
  members: Member[];
  currentMemberUid?: string;
}

export default function Leaderboard({ members, currentMemberUid }: LeaderboardProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Sort members by points descending
  const sortedMembers = [...members].sort((a, b) => b.points - a.points);

  const filteredMembers = sortedMembers.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.uid.includes(searchQuery)
  );

  return (
    <div className="bg-neutral-900/60 border border-gold-500/10 rounded-2xl p-6 backdrop-blur-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gold-500" />
            <span>لوحة الشرف والترتيب العام</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            ترتيب الأعضاء بناءً على إجمالي نقاطهم النشطة في المتجر
          </p>
        </div>

        {/* Search input inside leaderboard */}
        <div className="relative max-w-xs w-full">
          <input
            id="leaderboard-search"
            type="text"
            placeholder="بحث عن عضو..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3 pr-9 py-1.5 bg-neutral-950 border border-neutral-800 focus:border-gold-500 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none"
          />
          <Search className="w-4 h-4 text-neutral-500 absolute top-2 right-2.5" />
        </div>
      </div>

      {/* Podium Top 3 */}
      {filteredMembers.length >= 3 && searchQuery === '' && (
        <div className="grid grid-cols-3 gap-3 items-end mb-8 pt-4 pb-2 px-2">
          {/* Second Place */}
          <div className="flex flex-col items-center bg-neutral-950/40 border border-neutral-800 rounded-xl p-3 text-center h-28 justify-end relative">
            <div className="absolute top-[-14px] bg-slate-400 text-black font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center">
              2
            </div>
            <p className="text-xs font-bold text-neutral-200 truncate w-full">{sortedMembers[1]?.name}</p>
            <p className="text-xs font-semibold text-neutral-400 mt-1">{sortedMembers[1]?.points.toLocaleString()} ن</p>
            <span className="text-[10px] text-neutral-500 mt-0.5 font-mono">UID: {sortedMembers[1]?.uid}</span>
          </div>

          {/* First Place - Crown */}
          <div className="flex flex-col items-center bg-gold-950/20 border-2 border-gold-500/30 rounded-xl p-4 text-center h-34 justify-end relative shadow-lg shadow-gold-500/5 glow-gold">
            <div className="absolute top-[-18px] bg-gradient-to-r from-gold-600 to-gold-400 text-black font-black text-sm w-8 h-8 rounded-full flex items-center justify-center shadow">
              <Crown className="w-4 h-4 text-black" />
            </div>
            <p className="text-sm font-black text-gold-400 truncate w-full">{sortedMembers[0]?.name}</p>
            <p className="text-sm font-bold text-gold-300 mt-1 flex items-center gap-1 justify-center">
              <Sparkles className="w-3 h-3 text-gold-500 animate-spin" />
              <span>{sortedMembers[0]?.points.toLocaleString()} ن</span>
            </p>
            <span className="text-[10px] text-gold-500 mt-0.5 font-mono">UID: {sortedMembers[0]?.uid}</span>
          </div>

          {/* Third Place */}
          <div className="flex flex-col items-center bg-neutral-950/40 border border-neutral-800 rounded-xl p-3 text-center h-24 justify-end relative">
            <div className="absolute top-[-14px] bg-amber-700 text-white font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center">
              3
            </div>
            <p className="text-xs font-bold text-neutral-200 truncate w-full">{sortedMembers[2]?.name}</p>
            <p className="text-xs font-semibold text-neutral-400 mt-1">{sortedMembers[2]?.points.toLocaleString()} ن</p>
            <span className="text-[10px] text-neutral-500 mt-0.5 font-mono">UID: {sortedMembers[2]?.uid}</span>
          </div>
        </div>
      )}

      {/* Leaderboard Table List */}
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {filteredMembers.map((member, idx) => {
          // Find actual ranking overall
          const rank = sortedMembers.findIndex(m => m.uid === member.uid) + 1;
          const isCurrentUser = member.uid === currentMemberUid;

          return (
            <div
              key={member.uid}
              id={`leaderboard-row-${member.uid}`}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                isCurrentUser
                  ? 'bg-gold-500/10 border-gold-500/40'
                  : 'bg-neutral-950/80 border-neutral-800/60 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Rank Number / Icon */}
                <div className="w-7 h-7 flex items-center justify-center font-bold text-sm">
                  {rank === 1 ? (
                    <Crown className="w-5 h-5 text-gold-400" />
                  ) : rank === 2 ? (
                    <Trophy className="w-4.5 h-4.5 text-slate-400" />
                  ) : rank === 3 ? (
                    <Trophy className="w-4.5 h-4.5 text-amber-600" />
                  ) : (
                    <span className="text-neutral-500 font-mono">#{rank}</span>
                  )}
                </div>

                {/* Member Info */}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-bold text-sm ${isCurrentUser ? 'text-gold-400' : 'text-neutral-200'}`}>
                      {member.name}
                    </span>
                    {isCurrentUser && (
                      <span className="bg-gold-500 text-black text-[9px] font-black px-1.5 py-0.2 rounded-full">
                        أنت
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-neutral-500 font-mono block">UID: {member.uid}</span>
                </div>
              </div>

              {/* Points */}
              <div className="text-left">
                <span className={`font-extrabold text-sm ${isCurrentUser ? 'text-gold-400' : 'text-white'}`}>
                  {member.points.toLocaleString()}
                </span>
                <span className="text-[10px] text-neutral-400 pr-1">نقطة</span>
              </div>
            </div>
          );
        })}

        {filteredMembers.length === 0 && (
          <div className="text-center py-8 text-neutral-500 text-xs">
            لا توجد نتائج مطابقة لبحثك.
          </div>
        )}
      </div>
    </div>
  );
}

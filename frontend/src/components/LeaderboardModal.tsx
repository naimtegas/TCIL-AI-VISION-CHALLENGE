import React, { useEffect, useState } from 'react';
import { getLeaderboardEntries, clearLeaderboard } from '../services/leaderboardStorage';
import type { LeaderboardEntry } from '../types';
import { Trophy, Trash2, X } from 'lucide-react';
import tegasLogo from '../assets/tegas-logo.png';

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(getLeaderboardEntries());
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEntries(getLeaderboardEntries());
      setConfirmClear(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClear = () => {
    clearLeaderboard();
    setEntries([]);
    setConfirmClear(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}M ${secs}S`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/80 p-4 overflow-y-auto font-sans">
      <div className="relative w-full max-w-2xl bg-white p-6 border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A] my-8 max-h-[90vh] flex flex-col text-[#0A0A0A]">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 bg-white hover:bg-slate-100 text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] cursor-pointer transition-none"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header with TEGAS Logo */}
        <div className="flex items-center gap-3 border-b-2 border-[#0A0A0A] pb-3 mb-4">
          <img
            src={tegasLogo}
            alt="TEGAS"
            className="h-10 w-auto object-contain shrink-0"
          />
          <div>
            <div className="text-[10px] font-mono text-[#E31B23] font-bold uppercase tracking-widest">
              LOCAL EXHIBITION SCORES
            </div>
            <h2 className="text-xl md:text-2xl font-black text-[#0A0A0A] uppercase tracking-tight">
              SESSION LEADERBOARD
            </h2>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="mb-4 p-2.5 bg-[#F8FAFC] border-2 border-[#0A0A0A] text-xs font-mono text-slate-700 font-bold">
          RECORDED ON THIS LOCAL KIOSK // ZERO EXTERNAL CLOUD LOGGING
        </div>

        {/* Entries Table */}
        <div className="flex-1 overflow-y-auto border-2 border-[#0A0A0A] mb-4">
          {entries.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              <Trophy className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-bold text-[#0A0A0A] mb-1">NO SCORES RECORDED YET</p>
              <p>Complete a mission tier to record the first exhibition score!</p>
            </div>
          ) : (
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#FFD100] border-b-2 border-[#0A0A0A] text-[#0A0A0A] font-black uppercase sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">RANK</th>
                  <th className="py-2.5 px-3">PARTICIPANT</th>
                  <th className="py-2.5 px-3">TIER</th>
                  <th className="py-2.5 px-3 text-right">TIME</th>
                  <th className="py-2.5 px-3 text-right">SCORE</th>
                </tr>
              </thead>
              <tbody className="divide-y border-slate-200">
                {entries.map((entry, idx) => (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-black">
                      <span
                        className={`inline-block px-2 py-0.5 border border-[#0A0A0A] ${
                          idx === 0
                            ? 'bg-[#FFD100] text-[#0A0A0A]'
                            : idx === 1
                            ? 'bg-[#00A8B5] text-white'
                            : idx === 2
                            ? 'bg-[#E31B23] text-white'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#0A0A0A]">
                      {entry.nickname}
                    </td>
                    <td className="py-2.5 px-3 uppercase text-[11px] font-bold text-slate-600">
                      {entry.difficulty}
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600 font-medium">
                      {formatTime(entry.timeTakenSeconds)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-sm text-[#E31B23]">
                      {entry.score} PTS
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t-2 border-slate-200 font-mono text-xs">
          {entries.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-slate-500 hover:text-[#E31B23] flex items-center gap-1.5 cursor-pointer font-bold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>CLEAR LOCAL SCORES</span>
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-2">
              <span className="text-[#E31B23] font-bold">Confirm clear?</span>
              <button
                type="button"
                onClick={handleClear}
                className="px-2 py-1 bg-[#E31B23] text-white font-bold cursor-pointer border border-[#0A0A0A]"
              >
                YES, RESET
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 bg-white text-slate-700 border border-slate-300 cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2 bg-[#0A0A0A] hover:bg-[#E31B23] text-white font-bold uppercase cursor-pointer border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A]"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};

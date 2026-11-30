import React from 'react';
import { X } from 'lucide-react';
import tegasLogo from '../assets/tegas-logo.png';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/80 p-4 overflow-y-auto font-sans">
      <div className="relative w-full max-w-2xl bg-white p-6 border-2 border-[#0A0A0A] shadow-[8px_8px_0px_#0A0A0A] my-8 max-h-[90vh] overflow-y-auto text-[#0A0A0A]">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 bg-white hover:bg-slate-100 text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A] cursor-pointer transition-none"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header with TEGAS Logo */}
        <div className="flex items-center gap-3 border-b-2 border-[#0A0A0A] pb-4 mb-5">
          <img
            src={tegasLogo}
            alt="TEGAS"
            className="h-10 w-auto object-contain shrink-0"
          />
          <div>
            <div className="text-[10px] font-mono text-[#E31B23] font-black uppercase tracking-widest">
              TEGAS SARAWAK STEM EDUCATION BRIEF
            </div>
            <h2 className="text-xl md:text-2xl font-black text-[#0A0A0A] uppercase tracking-tight">
              HOW COMPUTER VISION WORKS
            </h2>
          </div>
        </div>

        {/* Informational Cards */}
        <div className="space-y-3 mb-6 text-xs">
          {/* Card 1 */}
          <div className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A] flex gap-3">
            <div className="w-8 h-8 bg-[#FFD100] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0 text-[#0A0A0A] font-mono font-black text-xs shadow-[2px_2px_0px_#0A0A0A]">
              01
            </div>
            <div>
              <h3 className="font-mono font-bold text-[#0A0A0A] uppercase mb-1">
                RGB SENSORS CAPTURE RAW NUMERICAL MATRICES
              </h3>
              <p className="text-slate-700 leading-relaxed font-medium">
                Cameras do not possess biological understanding. Incoming photons strike sensor
                photodiodes, generating a 2D matrix of discrete pixels with Red, Green, and Blue
                (RGB) values between 0 and 255.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A] flex gap-3">
            <div className="w-8 h-8 bg-[#E31B23] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0 text-white font-mono font-black text-xs shadow-[2px_2px_0px_#0A0A0A]">
              02
            </div>
            <div>
              <h3 className="font-mono font-bold text-[#0A0A0A] uppercase mb-1">
                FEATURE EXTRACTION & EDGE RECOGNITION
              </h3>
              <p className="text-slate-700 leading-relaxed font-medium">
                Computer vision models detect basic visual primitives (edges, gradients, corners)
                before composing them into complex shapes like elongated bodies, rounded contours, and
                mechanical hinges.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-4 bg-[#F8FAFC] border-2 border-[#0A0A0A] flex gap-3">
            <div className="w-8 h-8 bg-[#00A8B5] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0 text-white font-mono font-black text-xs shadow-[2px_2px_0px_#0A0A0A]">
              03
            </div>
            <div>
              <h3 className="font-mono font-bold text-[#0A0A0A] uppercase mb-1">
                PROBABILISTIC CLASSIFICATION (NOT CERTAINTY)
              </h3>
              <p className="text-slate-700 leading-relaxed font-medium">
                Vision models output probability distributions (e.g. 92% pencil, 5% marker). They
                do not know with absolute truth what an item is; they find the closest statistical
                match from their training data.
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-4 bg-[#FFFBEB] border-2 border-[#0A0A0A] flex gap-3">
            <div className="w-8 h-8 bg-[#0A0A0A] border-2 border-[#0A0A0A] flex items-center justify-center shrink-0 text-[#FFD100] font-mono font-black text-xs shadow-[2px_2px_0px_#0A0A0A]">
              04
            </div>
            <div>
              <h3 className="font-mono font-bold text-[#0A0A0A] uppercase mb-1">
                WHY MACHINES MAKE MISTAKES
              </h3>
              <p className="text-slate-800 leading-relaxed font-medium">
                Unusual angles, harsh glare, shadows, and occlusions confuse artificial models
                easily. Learning these edge cases is a core principle in modern robotics and AI safety.
              </p>
            </div>
          </div>
        </div>

        {/* Footer info box */}
        <div className="p-3 bg-[#F4F6F9] border-2 border-[#0A0A0A] flex items-center justify-between text-xs font-mono">
          <span className="text-[#0A0A0A] font-bold">
            TEGAS EXHIBITION STEM WORKSTATION
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#0A0A0A] text-white font-bold uppercase cursor-pointer hover:bg-[#E31B23]"
          >
            DISMISS
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Camera, CheckCircle2 } from 'lucide-react';

export const ScannerVisual: React.FC = () => {
  return (
    <div className="relative w-full max-w-md mx-auto aspect-square bg-white border-2 border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] p-5 flex flex-col justify-between font-mono">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-[#E31B23]" />
          <span className="font-black text-[#0A0A0A] uppercase tracking-wider">
            TEGAS OPTICAL RECOGNITION
          </span>
        </div>
        <span className="px-1.5 py-0.5 bg-[#FFD100] border border-[#0A0A0A] text-[10px] font-bold text-[#0A0A0A]">
          REAL-TIME
        </span>
      </div>

      {/* Central Visual: Clean Educational Lens Frame */}
      <div className="my-auto flex flex-col items-center justify-center p-4">
        <div className="relative w-44 h-44 bg-[#F8FAFC] border-2 border-[#0A0A0A] flex flex-col items-center justify-center">
          {/* TEGAS Tri-Color Brackets */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#E31B23]" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#FFD100]" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#00A8B5]" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#0A0A0A]" />

          <Camera className="w-14 h-14 text-[#0A0A0A] mb-2" />

          {/* Clean Real Bounding Box Tag */}
          <div className="px-2 py-0.5 bg-[#0A0A0A] text-white text-[10px] font-bold tracking-wider uppercase">
            TARGET: IDENTIFIED
          </div>

          <div className="absolute -bottom-3 px-2 py-0.5 bg-[#FFD100] border border-[#0A0A0A] text-[10px] font-black text-[#0A0A0A]">
            CONFIDENCE: 96.4%
          </div>
        </div>

        {/* Feature Tags with TEGAS Color Identity */}
        <div className="mt-5 flex flex-wrap justify-center gap-1.5 max-w-xs text-[10px] font-bold">
          <span className="px-2 py-0.5 bg-white border border-[#E31B23] text-[#E31B23]">
            • RED HUE ANALYSIS
          </span>
          <span className="px-2 py-0.5 bg-white border border-[#FFD100] text-[#0A0A0A] bg-[#FFD100]/20">
            • GEOMETRIC SILHOUETTE
          </span>
          <span className="px-2 py-0.5 bg-white border border-[#00A8B5] text-[#00A8B5]">
            • EDGE CONTOURS
          </span>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="flex items-center justify-between border-t-2 border-[#0A0A0A] pt-2 text-[10px] font-bold text-slate-700">
        <span>SARAWAK STEM EDUCATION</span>
        <span className="text-[#00A8B5] flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          SYSTEM OPERATIONAL
        </span>
      </div>
    </div>
  );
};

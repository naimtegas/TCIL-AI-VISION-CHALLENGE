import { ShieldCheck } from 'lucide-react';
import tegasLogo from '../assets/tegas-logo.png';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t-2 border-[#0A0A0A] bg-white py-6 px-4 mt-auto font-sans text-xs text-[#0A0A0A]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex items-center gap-3">
          <img
            src={tegasLogo}
            alt="TEGAS Logo"
            className="h-10 w-auto object-contain shrink-0"
          />
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2 font-black text-sm text-[#0A0A0A]">
              <span>TEGAS AI VISION CHALLENGE</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-[#FFD100] border border-[#0A0A0A] text-[#0A0A0A] font-bold">
                SARAWAK STEM
              </span>
            </div>
            <p className="text-[11px] text-slate-600 font-medium">
              Tabung Ekonomi Gagasan Anak Bumiputera Sarawak • Educational Exhibition Platform
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 text-[11px] font-mono">
          <span className="flex items-center gap-1.5 bg-[#F4F6F9] px-2.5 py-1 border border-[#0A0A0A]">
            <ShieldCheck className="w-4 h-4 text-[#00A8B5]" />
            <span>DATA PRIVACY: IN-MEMORY EPHEMERAL // NO DATA STORED</span>
          </span>

          <span className="px-2.5 py-1 bg-[#E31B23] text-white font-bold">
            EXHIBITION WORKSTATION
          </span>
        </div>
      </div>
    </footer>
  );
};

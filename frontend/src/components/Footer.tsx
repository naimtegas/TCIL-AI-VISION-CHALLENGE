import { ShieldCheck } from 'lucide-react';
import tegasLogo from '../assets/tegas-logo.png';

interface FooterProps {
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isDemoMode, onToggleDemoMode }) => {
  return (
    <footer className="w-full border-t-2 border-[#0A0A0A] bg-white py-5 px-4 mt-auto font-sans text-xs text-[#0A0A0A]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex items-center gap-3">
          <img
            src={tegasLogo}
            alt="TEGAS Logo"
            className="h-9 w-auto object-contain shrink-0"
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

        <div className="flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-mono">
          <span className="flex items-center gap-1.5 bg-[#F4F6F9] px-2.5 py-1 border border-[#0A0A0A]">
            <ShieldCheck className="w-4 h-4 text-[#00A8B5]" />
            <span>PRIVACY: PHOTOS NOT STORED</span>
          </span>

          <button
            type="button"
            onClick={onToggleDemoMode}
            title="Facilitator control: toggle simulated demo mode"
            className={`px-2.5 py-1 border border-[#0A0A0A] font-bold cursor-pointer transition-none ${
              isDemoMode
                ? 'bg-[#FFD100] text-[#0A0A0A]'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isDemoMode ? 'DEMO MODE: ON' : 'LIVE AI'}
          </button>
        </div>
      </div>
    </footer>
  );
};

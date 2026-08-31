import React from 'react';
import { Film, Code2 } from 'lucide-react';

interface HeaderProps {
  onOpenArchModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenArchModal }) => {
  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 p-0.5 shadow-lg shadow-amber-500/20 flex items-center justify-center text-zinc-950 font-black">
            <Film className="w-5 h-5 text-zinc-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white font-sans">
                AutoGrade Studio
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                v1.0 MVP
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-normal hidden sm:block">
              Auto Color Correction, Cinematic Grading & 60 FPS Frame Rate Converter
            </p>
          </div>
        </div>

        {/* Right Actions: Architecture / Pseudocode modal button */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenArchModal}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition shadow-sm cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Logika & Arsitektur</span>
            <span className="sm:hidden">Logika</span>
          </button>
        </div>
      </div>
    </header>
  );
};



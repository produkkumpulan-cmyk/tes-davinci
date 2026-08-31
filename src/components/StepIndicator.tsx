import React from 'react';
import { WizardStep } from '../types';
import { Upload, Scan, Wand2, Palette, Gauge, Download, CheckCircle2 } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: WizardStep;
  completedSteps: number[];
  onStepClick: (step: WizardStep) => void;
}

const STEPS: { step: WizardStep; title: string; subtitle: string; icon: React.FC<{ className?: string }> }[] = [
  { step: 1, title: 'Upload', subtitle: 'Pilih Video', icon: Upload },
  { step: 2, title: 'Analisis', subtitle: 'Histogram & WB', icon: Scan },
  { step: 3, title: 'Color Correction', subtitle: 'Exposure & Tone', icon: Wand2 },
  { step: 4, title: 'Color Grading', subtitle: 'Mood Sinematik', icon: Palette },
  { step: 5, title: 'Frame Rate', subtitle: 'Interpolasi 60 FPS', icon: Gauge },
  { step: 6, title: 'Export', subtitle: 'Download Hasil', icon: Download },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
  completedSteps,
  onStepClick,
}) => {
  return (
    <div className="w-full bg-zinc-900/90 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-3 shadow-xl mb-6">
      <div className="flex items-center justify-between overflow-x-auto no-scrollbar gap-2 sm:gap-4 px-1 py-1">
        {STEPS.map((s, index) => {
          const isCurrent = currentStep === s.step;
          const isCompleted = completedSteps.includes(s.step);
          const isClickable = isCompleted || s.step < currentStep;
          const Icon = s.icon;

          return (
            <React.Fragment key={s.step}>
              <button
                onClick={() => isClickable && onStepClick(s.step)}
                disabled={!isClickable && !isCurrent}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left whitespace-nowrap min-w-fit ${
                  isCurrent
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow-lg shadow-amber-500/20'
                    : isCompleted
                    ? 'bg-zinc-800/70 hover:bg-zinc-800 text-zinc-200 cursor-pointer border border-zinc-700/50'
                    : 'text-zinc-500 opacity-60 cursor-not-allowed'
                }`}
              >
                {/* Step Number / Icon Badge */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold transition ${
                    isCurrent
                      ? 'bg-zinc-950 text-amber-400'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Icon className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className="flex flex-col">
                  <div className="text-[10px] font-mono uppercase tracking-wider opacity-75">
                    Step {s.step}
                  </div>
                  <div className="text-xs font-semibold leading-tight">
                    {s.title}
                  </div>
                </div>
              </button>

              {/* Connecting line */}
              {index < STEPS.length - 1 && (
                <div
                  className={`h-0.5 w-4 sm:w-8 rounded-full hidden lg:block transition ${
                    completedSteps.includes(s.step) ? 'bg-amber-500/60' : 'bg-zinc-800'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { WizardStep, VideoMetadata, VideoAnalysisStats, ColorCorrectionParams, ColorGradingPreset } from './types';
import { Header } from './components/Header';
import { StepIndicator } from './components/StepIndicator';
import { Step1Upload } from './components/Step1Upload';
import { Step2Analysis } from './components/Step2Analysis';
import { Step3ColorCorrection } from './components/Step3ColorCorrection';
import { Step4ColorGrading } from './components/Step4ColorGrading';
import { Step5FrameRate } from './components/Step5FrameRate';
import { Step6Export } from './components/Step6Export';
import { TechArchitectureModal } from './components/TechArchitectureModal';
import { COLOR_GRADING_PRESETS } from './utils/colorAlgorithms';
import { calculateAutoColorCorrection } from './utils/videoAnalysis';

export default function App() {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [analysisStats, setAnalysisStats] = useState<VideoAnalysisStats | null>(null);
  const [correctionParams, setCorrectionParams] = useState<ColorCorrectionParams | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<ColorGradingPreset>(COLOR_GRADING_PRESETS[0]);
  const [isInterpolated, setIsInterpolated] = useState(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState(false);

  const markStepComplete = (step: number) => {
    setCompletedSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
  };

  const handleVideoSelected = (meta: VideoMetadata) => {
    setMetadata(meta);
    markStepComplete(1);
    // Reset downstream analysis if changing video
    setAnalysisStats(null);
    setCorrectionParams(null);
    setIsInterpolated(false);
    setCompletedSteps([1]);
  };

  const handleAnalysisComplete = (stats: VideoAnalysisStats) => {
    setAnalysisStats(stats);
    const params = calculateAutoColorCorrection(stats);
    setCorrectionParams(params);

    // Auto select recommended preset
    const recPreset = COLOR_GRADING_PRESETS.find((p) => p.id === stats.recommendedPresetId);
    if (recPreset) {
      setSelectedPreset(recPreset);
    }

    markStepComplete(2);
  };

  const handleResetCorrectionToAuto = () => {
    if (analysisStats) {
      const autoParams = calculateAutoColorCorrection(analysisStats);
      setCorrectionParams(autoParams);
    }
  };

  const handleResetWorkflow = () => {
    setCurrentStep(1);
    setMetadata(null);
    setAnalysisStats(null);
    setCorrectionParams(null);
    setIsInterpolated(false);
    setCompletedSteps([]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top Header */}
      <Header onOpenArchModal={() => setIsArchModalOpen(true)} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col">
        {/* Step Wizard Indicator (Steps 1 to 6) */}
        <StepIndicator
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={(step) => setCurrentStep(step)}
        />

        {/* Dynamic Wizard Steps */}
        <div className="flex-1">
          {currentStep === 1 && (
            <Step1Upload
              metadata={metadata}
              onVideoSelected={handleVideoSelected}
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && metadata && (
            <Step2Analysis
              metadata={metadata}
              analysisStats={analysisStats}
              onAnalysisComplete={handleAnalysisComplete}
              onPrev={() => setCurrentStep(1)}
              onNext={() => {
                markStepComplete(2);
                setCurrentStep(3);
              }}
            />
          )}

          {currentStep === 3 && metadata && analysisStats && correctionParams && (
            <Step3ColorCorrection
              metadata={metadata}
              analysisStats={analysisStats}
              correctionParams={correctionParams}
              onUpdateParams={(updated) => setCorrectionParams(updated)}
              onResetToAuto={handleResetCorrectionToAuto}
              onPrev={() => setCurrentStep(2)}
              onNext={() => {
                markStepComplete(3);
                setCurrentStep(4);
              }}
            />
          )}

          {currentStep === 4 && metadata && analysisStats && correctionParams && (
            <Step4ColorGrading
              metadata={metadata}
              analysisStats={analysisStats}
              correctionParams={correctionParams}
              selectedPreset={selectedPreset}
              onSelectPreset={(preset) => setSelectedPreset(preset)}
              onPrev={() => setCurrentStep(3)}
              onNext={() => {
                markStepComplete(4);
                setCurrentStep(5);
              }}
            />
          )}

          {currentStep === 5 && metadata && analysisStats && correctionParams && (
            <Step5FrameRate
              metadata={metadata}
              analysisStats={analysisStats}
              correctionParams={correctionParams}
              selectedPreset={selectedPreset}
              isInterpolated={isInterpolated}
              onInterpolationComplete={() => {
                setIsInterpolated(true);
                markStepComplete(5);
              }}
              onPrev={() => setCurrentStep(4)}
              onNext={() => {
                markStepComplete(5);
                setCurrentStep(6);
              }}
            />
          )}

          {currentStep === 6 && metadata && analysisStats && correctionParams && (
            <Step6Export
              metadata={metadata}
              analysisStats={analysisStats}
              correctionParams={correctionParams}
              selectedPreset={selectedPreset}
              onPrev={() => setCurrentStep(5)}
              onResetWorkflow={handleResetWorkflow}
            />
          )}
        </div>
      </main>

      {/* Architecture, Pseudocode and Tech Stack Modal */}
      <TechArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />
    </div>
  );
}

import { useState, useEffect, useMemo, useCallback } from 'react';
import initialReport from '../../scripts/last-run-report.json';

export function usePipeline() {
  const [currentReport, setCurrentReport] = useState(initialReport);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  
  // Pipeline-ın yekun nəticəsini simulyasiya bitənə qədər gizli saxlamaq üçün yeni state
  const [finalPipelineStatus, setFinalPipelineStatus] = useState('SUCCESS');

  const stats = useMemo(() => {
    if (!currentReport || !currentReport.steps) return { totalDuration: 0, passedCount: 0 };
    
    const totalDuration = currentReport.steps.reduce((acc, step) => acc + step.durationMs, 0);
    const passedCount = currentReport.steps.filter(step => step.status === 'PASSED').length;

    return { totalDuration, passedCount };
  }, [currentReport]);

  const handleRunSimulation = useCallback(() => {
    const isPipelineSuccess = Math.random() > 0.3; // 70% uğur, 30% uğursuzluq şansı
    const failAtStepIndex = isPipelineSuccess ? -1 : Math.floor(Math.random() * 4);

    setFinalPipelineStatus(isPipelineSuccess ? 'SUCCESS' : 'FAILED');

    //  Başlanğıcda BÜTÜN addımları 'PENDING' (Gözləyir) edirik!
    // Saniyələri isə random təyin edirik.
    const resetSteps = currentReport.steps.map((step, index) => {
      const randomDuration = Math.floor(Math.random() * 2000) + 1000;
      return {
        ...step,
        durationMs: randomDuration,
        status: 'PENDING', 
        // Bu addımın gələcəkdə nə olacağını arxa planda gizli saxlayırıq:
        targetStatus: (failAtStepIndex === -1 || index < failAtStepIndex) ? 'PASSED' : (index === failAtStepIndex ? 'FAILED' : 'SKIPPED')
      };
    });

    setCurrentReport({
      ...currentReport,
      status: 'RUNNING', // Simulyasiya gedərkən yuxarıda 'RUNNING' yazsın
      timestamp: new Date().toISOString(),
      steps: resetSteps
    });

    setIsRunning(true);
    setActiveStepIndex(0);
  }, [currentReport]);

  // 🕒 Saniyə-saniyə addımları idarə edən mühərrik
  useEffect(() => {
    if (!isRunning || activeStepIndex < 0 || activeStepIndex >= currentReport.steps.length) {
      if (isRunning && activeStepIndex >= currentReport.steps.length) {
        setIsRunning(false);
        setCurrentReport(prev => ({ ...prev, status: finalPipelineStatus }));
      }
      return;
    }

    const currentStep = currentReport.steps[activeStepIndex];
    const currentStepDuration = currentStep.durationMs;

    // Bu addımın vaxtı bitəndə işə düşəcək mexanizm:
    const timer = setTimeout(() => {
      
      // Addımın hədəf statusunu real olaraq tətbiq edirik
      const updatedSteps = currentReport.steps.map((step, idx) => {
        if (idx === activeStepIndex) {
          return { ...step, status: step.targetStatus };
        }
        return step;
      });

      setCurrentReport(prev => ({ ...prev, steps: updatedSteps }));

      // Əgər bu addım FAILED (Uğursuz) oldusa, pipeline-ı dərhal dayandır!
      if (currentStep.targetStatus === 'FAILED') {
        setIsRunning(false);
        setCurrentReport(prev => ({ 
          ...prev, 
          status: 'FAILED',
          steps: updatedSteps.map((step, idx) => idx > activeStepIndex ? { ...step, status: 'SKIPPED' } : step)
        }));
        setActiveStepIndex(-1);
      } else {
        // Uğurludursa, növbəti addıma keç
        setActiveStepIndex(prev => prev + 1);
      }

    }, currentStepDuration);

    return () => clearTimeout(timer);
  }, [isRunning, activeStepIndex, currentReport.steps, finalPipelineStatus]);

  return { report: currentReport, isRunning, activeStepIndex, stats, handleRunSimulation };
}
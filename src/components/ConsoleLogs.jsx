import { useEffect, useState, useRef } from 'react';
import '../styles/console.css';

export default function ConsoleLogs({ activeStepIndex, isRunning, reportStatus, steps }) {
  const [logs, setLogs] = useState([]);
  const bodyRef = useRef(null);

  // İlk başlanğıc loqunu useEffect daxilində state-i sinxron dəyişmədən idarə edirik
  useEffect(() => {
    if (activeStepIndex === -1 && !isRunning) {
      setLogs([{ text: "$ pipeline --status=waiting\nSistem hazırdır. Simulyasiyanı başladın...", type: "system" }]);
    }
  }, []); // Sırf ilk renderdə işləyir və ESLint xətası vermir

  // Addımlar dəyişdikcə terminala canlı yazılar əlavə edən əsas effekt
  useEffect(() => {
    if (activeStepIndex === 0 && isRunning) {
      setLogs([{ text: "🚀 CI/CD Boru kəməri başladıldı...", type: "system" }]);
      return;
    }

    if (activeStepIndex >= 0 && activeStepIndex < steps.length) {
      const currentStep = steps[activeStepIndex];
      
      setLogs(prev => [
        ...prev,
        { text: `[SYSTEM] ${activeStepIndex + 1}. Mərhələ başladıldı: ${currentStep.name}...`, type: "info" },
        { text: `[EXEC] ${currentStep.name.toLowerCase()}.js skripti icra olunur (Gözləmə müddəti: ${currentStep.durationMs}ms)`, type: "info" }
      ]);

      const timeout = setTimeout(() => {
        if (currentStep.status === 'FAILED') {
          setLogs(prev => [
            ...prev,
            { text: `❌ XƏTA: ${currentStep.name} mərhələsində kritik xəta tapıldı! Boru kəməri dayandırıldı.`, type: "fail" }
          ]);
        } else {
          setLogs(prev => [
            ...prev,
            { text: `✅ UĞURLU: ${currentStep.name} mərhələsi tamamlandı!`, type: "success" }
          ]);
        }
      }, currentStep.durationMs);

      return () => clearTimeout(timeout);
    }

    if (!isRunning && activeStepIndex >= steps.length && steps.length > 0) {
      setLogs(prev => [
        ...prev,
        { text: `\n=== HESABAT ===\nPipeline icrası tamamlandı. Yekun Status: ${reportStatus}`, type: reportStatus === 'SUCCESS' ? 'success' : 'fail' }
      ]);
    }
  }, [activeStepIndex, isRunning, steps, reportStatus]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="console-wrapper">
      <div className="console-header">
        <span className="console-dot" style={{ backgroundColor: '#f87171' }}></span>
        <span className="console-dot" style={{ backgroundColor: '#fbbf24' }}></span>
        <span className="console-dot" style={{ backgroundColor: '#34d399' }}></span>
        <span style={{ color: '#9ca3af', fontSize: '0.75rem', marginLeft: '0.5rem', fontFamily: 'monospace' }}>bash - pipeline.log</span>
      </div>
      
      <div className="console-body" ref={bodyRef}>
        {logs.map((log, index) => (
          <p key={index} className={`log-line log-${log.type}`}>
            {log.text}
          </p>
        ))}
      </div>
    </div>
  );
}
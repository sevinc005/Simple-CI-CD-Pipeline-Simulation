import '../styles/stepcard.css';

export default function StepCard({ step, index, activeStepIndex, isRunning }) {
  const isActive = isRunning && index === activeStepIndex;
  const isPassed = step.status === 'PASSED';
  const isFailed = step.status === 'FAILED';
  const isSkipped = step.status === 'SKIPPED';

  let cardClass = "step-card";
  if (isActive) cardClass += " active";
  else if (isPassed) cardClass += " passed";
  else if (isFailed) cardClass += " failed"; // Bizim CSS-də qırmızı stil üçün

  return (
    <div className={cardClass} style={{ opacity: (isActive || isPassed || isFailed) ? 1 : 0.4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{step.name}</span>
        {isActive && <span style={{ width: '12px', height: '12px', backgroundColor: '#818cf8', borderRadius: '50%' }} />}
        {isPassed && <span style={{ color: '#4ade80', fontSize: '0.875rem', fontWeight: '900' }}>✓ PASSED</span>}
        {isFailed && <span style={{ color: '#f87171', fontSize: '0.875rem', fontWeight: '900' }}>❌ FAILED</span>}
        {isSkipped && <span style={{ color: '#9ca3af', fontSize: '0.875rem', fontWeight: '500' }}>Buraxıldı</span>}
      </div>
      <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: 0 }}>
        Müddət: <span style={{ fontFamily: 'monospace', color: '#e5e7eb' }}>{step.durationMs}ms</span>
      </p>
    </div>
  );
}
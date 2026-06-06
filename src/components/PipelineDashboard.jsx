import StepCard from './StepCard';
import { usePipeline } from '../hooks/usePipeline';
import '../styles/main.css';
import '../styles/dashboard.css';
import '../styles/stepcard.css';
import ConsoleLogs from './ConsoleLogs';

export default function PipelineDashboard() {
  const { report, isRunning, activeStepIndex, stats, handleRunSimulation } = usePipeline();

  return (
    <div className="dashboard-container">
      <div className="main-wrapper">

        <header className="dashboard-header">
          <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: '#ffffff', margin: '0 0 0.5rem 0' }}>
              CI/CD Pipeline Simulator
            </h1>
            <p style={{ color: '#9ca3af', margin: 0 }}>
              Son İcra Zamanı: {new Date(report.timestamp).toLocaleString()}
            </p>
          </div>

          <button
            onClick={handleRunSimulation}
            disabled={isRunning}
            style={{
              padding: '1rem 2rem',
              borderRadius: '0.75rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              cursor: isRunning ? 'not-allowed' : 'pointer',
              backgroundColor: isRunning ? '#374151' : '#4f46e5',
              color: isRunning ? '#9ca3af' : '#ffffff',
              border: 'none',
              transition: 'background-color 0.2s'
            }}
          >
            {isRunning ? 'Boru Kəməri Aktivdir...' : 'Simulyasiyanı Başlat'}
          </button>
        </header>

        <main>
          <section className="stats-grid">
            <div className="stat-card">
              <span style={{ color: '#9ca3af', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Ümumi Status</span>
              <div style={{ fontSize: '1.875rem', fontWeight: '900', marginTop: '0.5rem', color: report.status === 'SUCCESS' ? '#4ade80' : '#f87171' }}>
                {report.status}
              </div>
            </div>
            <div className="stat-card">
              <span style={{ color: '#9ca3af', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Uğurlu Mərhələlər</span>
              <div style={{ fontSize: '1.875rem', fontWeight: '900', marginTop: '0.5rem', color: '#ffffff' }}>
                {stats.passedCount} / {report.steps.length}
              </div>
            </div>
            <div className="stat-card">
              <span style={{ color: '#9ca3af', fontSize: '0.875rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Ümumi Zaman</span>
              <div style={{ fontSize: '1.875rem', fontWeight: '900', marginTop: '0.5rem', color: '#818cf8' }}>
                {(stats.totalDuration / 1000).toFixed(2)} saniyə
              </div>
            </div>
          </section>

          <section className="steps-section">
            <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#ffffff', marginTop: 0, marginBottom: '1.5rem' }}>Boru Kəməri Addımları</h2>
            <div className="steps-grid">
              {report.steps.map((step, index) => (
                <StepCard
                  key={step.name}
                  step={step}
                  index={index}
                  activeStepIndex={activeStepIndex}
                  isRunning={isRunning}
                  reportStatus={report.status}
                />
              ))}
            </div>
          </section>
          <ConsoleLogs 
  activeStepIndex={activeStepIndex} 
  isRunning={isRunning} 
  reportStatus={report.status} 
  steps={report.steps} 
/>
        </main>

      </div>
    </div>
  );
}
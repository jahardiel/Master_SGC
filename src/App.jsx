import React, { Component, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ModuleHub } from './components/ModuleHub';
import { SampleTraceabilityModule } from './components/SampleTraceabilityModule';
import { Dashboard } from './components/Dashboard';
import { InventoryModule } from './components/InventoryModule';
import { CalibrationModule } from './components/CalibrationModule';
import { AcquisitionModule } from './components/AcquisitionModule';
import { MaintenanceModule } from './components/MaintenanceModule';
import { VerificationModule } from './components/VerificationModule';
import { EquipmentResume } from './components/EquipmentResume';
import { LabelGenerator } from './components/LabelGenerator';
import { AdminModule } from './components/AdminModule';
import { ClientsServicesModule } from './components/ClientsServicesModule';
import { SgcDocumentsModule } from './components/SgcDocumentsModule';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    localStorage.clear();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0b0f19',
          color: '#f1f5f9',
          padding: '2rem',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <div style={{
            maxWidth: '520px',
            backgroundColor: 'rgba(18, 26, 43, 0.95)',
            padding: '2rem',
            borderRadius: '16px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            textAlign: 'center',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
          }}>
            <h3 style={{ color: '#38bdf8', marginTop: 0, fontSize: '1.2rem' }}>🧪 LSMCH - Notificación del Sistema</h3>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Se detectó una actualización o inconsistencia en la memoria local del navegador. Haz clic a continuación para restaurar el sistema oficialmente.
            </p>
            <pre style={{
              backgroundColor: '#1a263e',
              padding: '0.75rem',
              borderRadius: '8px',
              color: '#ef4444',
              fontSize: '0.78rem',
              overflowX: 'auto',
              textAlign: 'left'
            }}>
              {this.state.error?.toString()}
            </pre>
            <button
              onClick={this.handleReset}
              style={{
                marginTop: '1.25rem',
                backgroundColor: '#0284c7',
                color: '#fff',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              🔄 Restablecer Sistema LSMCH UTP
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const MainContent = () => {
  const { activeSystemModule, activeModule } = useApp();
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const currentModule = activeSystemModule || 'clients-services';

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <Navbar onOpenQRScanner={() => setIsScannerOpen(true)} />

      <div className="main-layout">
        {/* Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Module Content Area */}
        <main className="content-area">
          {currentModule === 'hub' && <ModuleHub />}
          {currentModule === 'samples' && <SampleTraceabilityModule />}
          {currentModule === 'clients-services' && <ClientsServicesModule />}
          {currentModule === 'sgc-documents' && <SgcDocumentsModule />}
          {currentModule === 'equipments' && (
            <>
              {activeModule === 'dashboard' && <Dashboard />}
              {activeModule === 'inventory' && <InventoryModule />}
              {activeModule === 'calibration' && <CalibrationModule defaultTab="program" />}
              {activeModule === 'calibration-reports' && <CalibrationModule defaultTab="reports" />}
              {activeModule === 'acquisitions' && <AcquisitionModule />}
              {activeModule === 'verification' && <VerificationModule />}
              {activeModule === 'maintenance' && <MaintenanceModule />}
              {activeModule === 'resume' && <EquipmentResume />}
              {activeModule === 'labels' && (
                <LabelGenerator
                  isScannerOpen={isScannerOpen}
                  onCloseScanner={() => setIsScannerOpen(false)}
                />
              )}
              {activeModule === 'admin' && <AdminModule />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainContent />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;

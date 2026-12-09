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
import { LabAssaysModule } from './components/LabAssaysModule';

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

  handleReload = () => {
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
          backgroundColor: '#f8fafc',
          color: '#0f172a',
          padding: '2rem',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <div style={{
            maxWidth: '520px',
            backgroundColor: '#ffffff',
            padding: '2rem',
            borderRadius: '16px',
            border: '1px solid rgba(2, 132, 199, 0.25)',
            textAlign: 'center',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.08)'
          }}>
            <h3 style={{ color: '#0284c7', marginTop: 0, fontSize: '1.2rem' }}>🧪 LSMCH - Notificación del Sistema</h3>
            <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.5 }}>
              Se produjo un error inesperado al mostrar esta vista. Tus datos en la base de datos están seguros; haz clic abajo para recargar la página.
            </p>
            <pre style={{
              backgroundColor: '#fef2f2',
              padding: '0.75rem',
              borderRadius: '8px',
              color: '#dc2626',
              fontSize: '0.78rem',
              overflowX: 'auto',
              textAlign: 'left'
            }}>
              {this.state.error?.toString()}
            </pre>
            <button
              onClick={this.handleReload}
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
              🔄 Recargar Página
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
          {currentModule === 'lab-assays' && <LabAssaysModule />}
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

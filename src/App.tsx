import { ShareConsentDialog } from './components/ShareConsentDialog';
import { ToastContainer } from './components/ToastContainer';
import { VaaniCareProvider, useVaaniCare } from './context/VaaniCareContext';
import { AppShell } from './layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { DoctorPortalPage } from './pages/DoctorPortalPage';
import { HealthHistoryPage } from './pages/HealthHistoryPage';
import { MyMedicinesPage } from './pages/MyMedicinesPage';
import { PrescriptionScannerPage } from './pages/PrescriptionScannerPage';
import { SettingsPage } from './pages/SettingsPage';
import { VoiceAssistantPage } from './pages/VoiceAssistantPage';

function VaaniCareRouter() {
  const { activePage } = useVaaniCare();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'voice':
        return <VoiceAssistantPage />;
      case 'scanner':
        return <PrescriptionScannerPage />;
      case 'medicines':
        return <MyMedicinesPage />;
      case 'history':
        return <HealthHistoryPage />;
      case 'doctor':
        return <DoctorPortalPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  return (
    <AppShell>
      {renderPage()}
      <ShareConsentDialog />
      <ToastContainer />
    </AppShell>
  );
}

export default function App() {
  return (
    <VaaniCareProvider>
      <VaaniCareRouter />
    </VaaniCareProvider>
  );
}

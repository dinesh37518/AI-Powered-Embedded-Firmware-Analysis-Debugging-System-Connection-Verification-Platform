import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SemiconProvider } from '@/state/SemiconStore';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { CreateProjectPage } from '@/pages/CreateProjectPage';
import { ProjectOverviewPage } from '@/pages/ProjectOverviewPage';
import { UploadPage } from '@/pages/UploadPage';
import { FirmwareWorkspacePage } from '@/pages/FirmwareWorkspacePage';
import { McuLibraryPage } from '@/pages/McuLibraryPage';
import { ConnectionsPage } from '@/pages/ConnectionsPage';
import { SchematicsPage } from '@/pages/SchematicsPage';
import { VisualInspectionPage } from '@/pages/VisualInspectionPage';
import { EvidenceGraphPage } from '@/pages/EvidenceGraphPage';
import { ClarificationPage } from '@/pages/ClarificationPage';
import { CorrectionStudioPage } from '@/pages/CorrectionStudioPage';
import { VerificationCentrePage } from '@/pages/VerificationCentrePage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';

export const AppRoutes: React.FC = () => (
  <AppShell>
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/new" element={<CreateProjectPage />} />
      <Route path="/projects/:projectId" element={<ProjectOverviewPage />} />
      <Route path="/projects/:projectId/upload" element={<UploadPage />} />
      <Route path="/mcu-library" element={<McuLibraryPage />} />
      <Route path="/workspace/firmware" element={<FirmwareWorkspacePage />} />
      <Route path="/workspace/connections" element={<ConnectionsPage />} />
      <Route path="/workspace/schematics" element={<SchematicsPage />} />
      <Route path="/workspace/visual" element={<VisualInspectionPage />} />
      <Route path="/workspace/evidence-graph" element={<EvidenceGraphPage />} />
      <Route path="/workspace/clarification" element={<ClarificationPage />} />
      <Route path="/workspace/corrections" element={<CorrectionStudioPage />} />
      <Route path="/workspace/verification" element={<VerificationCentrePage />} />
      <Route path="/workspace/reports" element={<ReportsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </AppShell>
);

export const App: React.FC = () => (
  <SemiconProvider>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </SemiconProvider>
);

export default App;

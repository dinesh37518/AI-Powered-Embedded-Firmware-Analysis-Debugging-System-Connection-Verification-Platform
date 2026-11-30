import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/auth/AuthProvider';
import { ProtectedRoute, PublicOnlyRoute } from '@/auth/ProtectedRoute';
import { SemiconProvider } from '@/state/SemiconStore';
import { AppShell } from '@/components/layout/AppShell';
import { SignInPage } from '@/pages/auth/SignInPage';
import { SignUpPage } from '@/pages/auth/SignUpPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { CreateProjectPage } from '@/pages/CreateProjectPage';
import { ProjectOverviewPage } from '@/pages/ProjectOverviewPage';
import { EngineeringFilesPage } from '@/pages/EngineeringFilesPage';
import { UploadPage } from '@/pages/UploadPage';
import { FirmwareWorkspacePage } from '@/pages/FirmwareWorkspacePage';
import { McuLibraryPage } from '@/pages/McuLibraryPage';
import { McuDetailPage } from '@/pages/McuDetailPage';
import { McuComparePage } from '@/pages/McuComparePage';
import { McuUnsupportedPage } from '@/pages/McuUnsupportedPage';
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
  <Routes>
    {/* Public Authentication Routes */}
    <Route
      path="/auth/sign-in"
      element={
        <PublicOnlyRoute>
          <SignInPage />
        </PublicOnlyRoute>
      }
    />
    <Route
      path="/auth/sign-up"
      element={
        <PublicOnlyRoute>
          <SignUpPage />
        </PublicOnlyRoute>
      }
    />
    <Route
      path="/auth/forgot-password"
      element={
        <PublicOnlyRoute>
          <ForgotPasswordPage />
        </PublicOnlyRoute>
      }
    />
    <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

    {/* Protected SemiconAI Engineering Workspace Routes */}
    <Route
      path="/*"
      element={
        <ProtectedRoute>
          <AppShell>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/new" element={<CreateProjectPage />} />
              <Route path="/projects/:projectId" element={<ProjectOverviewPage />} />
              <Route path="/projects/:projectId/files" element={<EngineeringFilesPage />} />
              <Route path="/projects/:projectId/upload" element={<UploadPage />} />
              <Route path="/workspace/files" element={<EngineeringFilesPage />} />
              <Route path="/mcu-library" element={<McuLibraryPage />} />
              <Route path="/mcu-library/compare" element={<McuComparePage />} />
              <Route path="/mcu-library/unsupported" element={<McuUnsupportedPage />} />
              <Route path="/mcu-library/:deviceId" element={<McuDetailPage />} />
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
        </ProtectedRoute>
      }
    />
  </Routes>
);

export const App: React.FC = () => (
  <AuthProvider>
    <SemiconProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SemiconProvider>
  </AuthProvider>
);

export default App;

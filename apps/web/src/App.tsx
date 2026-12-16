import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { IntegrationsLayout } from '@/features/alerts/components/IntegrationsTabs';
import { MfaChallengePage } from '@/features/auth/pages/MfaChallengePage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { MfaSetupPage } from '@/features/auth/pages/MfaSetupPage';
import { SetupPage } from '@/features/auth/pages/SetupPage';
import { SettingsLayout } from '@/features/settings/components/SettingsLayout';
import { RequireAuth } from '@/features/auth/routes/RequireAuth';
import { HomeRedirect } from '@/features/projects/routes/HomeRedirect';
import { AcceptInvitePage } from '@/features/team/pages/AcceptInvitePage';
import { AppShell } from '@/layout/AppShell';

// Signed-in pages load on demand so the sign-in screens do not wait for charts and the dashboard.
const AlertRulesPage = lazy(() => import('@/features/alerts/pages/AlertRulesPage').then((module) => ({ default: module.AlertRulesPage })));
const IntegrationsPage = lazy(() => import('@/features/alerts/pages/IntegrationsPage').then((module) => ({ default: module.IntegrationsPage })));
const SecurityPage = lazy(() => import('@/features/auth/pages/SecurityPage').then((module) => ({ default: module.SecurityPage })));
const McpPage = lazy(() => import('@/features/mcp/pages/McpPage').then((module) => ({ default: module.McpPage })));
const AccountProjectsPage = lazy(() => import('@/features/settings/pages/AccountProjectsPage').then((module) => ({ default: module.AccountProjectsPage })));
const DataPage = lazy(() => import('@/features/settings/pages/DataPage').then((module) => ({ default: module.DataPage })));
const GeneralPage = lazy(() => import('@/features/settings/pages/GeneralPage').then((module) => ({ default: module.GeneralPage })));
const ProfilePage = lazy(() => import('@/features/settings/pages/ProfilePage').then((module) => ({ default: module.ProfilePage })));
const SessionsPage = lazy(() => import('@/features/settings/pages/SessionsPage').then((module) => ({ default: module.SessionsPage })));
const WebhooksPage = lazy(() => import('@/features/webhooks/pages/WebhooksPage').then((module) => ({ default: module.WebhooksPage })));
const DashboardsPage = lazy(() => import('@/features/performance/pages/DashboardsPage').then((module) => ({ default: module.DashboardsPage })));
const PerformancePage = lazy(() => import('@/features/performance/pages/PerformancePage').then((module) => ({ default: module.PerformancePage })));
const IssueDetailPage = lazy(() => import('@/features/issues/pages/IssueDetailPage').then((module) => ({ default: module.IssueDetailPage })));
const IssuesPage = lazy(() => import('@/features/issues/pages/IssuesPage').then((module) => ({ default: module.IssuesPage })));
const ProjectOverviewPage = lazy(() => import('@/features/issues/pages/ProjectOverviewPage').then((module) => ({ default: module.ProjectOverviewPage })));
const ReplaysPage = lazy(() => import('@/features/replays/pages/ReplaysPage').then((module) => ({ default: module.ReplaysPage })));
const ProjectSettingsPage = lazy(() => import('@/features/projects/pages/ProjectSettingsPage').then((module) => ({ default: module.ProjectSettingsPage })));
const ProjectsPage = lazy(() => import('@/features/projects/pages/ProjectsPage').then((module) => ({ default: module.ProjectsPage })));
const SourceMapsPage = lazy(() => import('@/features/projects/pages/SourceMapsPage').then((module) => ({ default: module.SourceMapsPage })));
const TeamPage = lazy(() => import('@/features/team/pages/TeamPage').then((module) => ({ default: module.TeamPage })));

export function App() {
  return (
    <Routes>
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/verify" element={<MfaChallengePage />} />
      <Route path="/security/setup" element={<MfaSetupPage />} />
      <Route path="/invite/:token" element={<AcceptInvitePage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<HomeRedirect />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<ProjectOverviewPage />} />
          <Route path="/projects/:projectId/issues" element={<IssuesPage />} />
          <Route path="/projects/:projectId/issues/:issueId" element={<IssueDetailPage />} />
          <Route path="/projects/:projectId/settings" element={<ProjectSettingsPage />} />
          <Route path="/projects/:projectId/performance" element={<PerformancePage />} />
          <Route path="/projects/:projectId/dashboards" element={<DashboardsPage />} />
          <Route path="/projects/:projectId/replays" element={<ReplaysPage />} />
          <Route path="/projects/:projectId/alerts" element={<AlertRulesPage />} />
          <Route path="/projects/:projectId/source-maps" element={<SourceMapsPage />} />
          <Route path="/integrations" element={<IntegrationsLayout />}>
            <Route index element={<IntegrationsPage />} />
            <Route path="mcp" element={<McpPage />} />
            <Route path="webhooks" element={<WebhooksPage />} />
          </Route>
          <Route path="/settings" element={<SettingsLayout />}>
            <Route index element={<Navigate to="/settings/profile" replace />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="security" element={<SecurityPage />} />
            <Route path="sessions" element={<SessionsPage />} />
            <Route path="account" element={<GeneralPage />} />
            <Route path="account/projects" element={<AccountProjectsPage />} />
            <Route path="account/team" element={<TeamPage />} />
            <Route path="account/data" element={<DataPage />} />
          </Route>
          <Route path="/team" element={<Navigate to="/settings/account/team" replace />} />
          <Route path="/security" element={<Navigate to="/settings/security" replace />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

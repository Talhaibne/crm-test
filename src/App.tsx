import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { MainLayout } from "@/components/layout/MainLayout";
import KAMPage from "./pages/KAMPage";
import ActivitiesPage from "./pages/ActivitiesPage";
import ClientsPage from "./pages/ClientsPage";
import HelpdeskPage from "./pages/HelpdeskPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import TargetsPage from "./pages/TargetsPage";
import KAMDashboard from "./pages/dashboards/KAMDashboard";
import SupervisorDashboard from "./pages/dashboards/SupervisorDashboard";
import BackOfficeDashboard from "./pages/dashboards/BackOfficeDashboard";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import NotFound from "./pages/NotFound";
import FacebookMessagesPage from "./pages/FacebookMessagesPage";
import KamReport from "./pages/KamReport";
import SupervisorReport from "./pages/SupervisorReport";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardRouter />} />
              <Route path="/kam" element={<KAMPage />} />
              <Route path="/targets" element={<TargetsPage />} />
              <Route path="/queue" element={<BackOfficeDashboard />} />
              <Route path="/activities" element={<ActivitiesPage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/helpdesk" element={<HelpdeskPage />} />
              <Route path="/facebook-messages" element={<FacebookMessagesPage />} />
              <Route path="/kamreport" element={<KamReport />} />
              <Route path="/supervisorreport" element={<SupervisorReport />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/help" element={<PlaceholderPage title="Help" />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

function DashboardRouter() {
  const { currentUser } = useAuth();
  
  switch (currentUser?.role) {
    case 'kam':
      return <KAMDashboard />;
    case 'helpdesk':
      return <HelpdeskPage />;
    case 'supervisor':
      return <SupervisorDashboard />;
    case 'back_office':
      return <BackOfficeDashboard />;
    case 'boss':
    case 'super_admin':
      return <AdminDashboard />;
    default:
      return <KAMDashboard />;
  }
}

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="page-container">
      <h1 className="page-title">{title}</h1>
      <p className="text-muted-foreground">This page is coming soon.</p>
    </div>
  );
}

export default App;

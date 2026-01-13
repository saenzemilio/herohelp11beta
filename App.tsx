import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { BottomNav } from "@/components/BottomNav";
import { LoginScreen } from "@/screens/LoginScreen";
import { AuthCallback } from "@/pages/AuthCallback";
import { ResetPassword } from "@/pages/ResetPassword";
import { RoleSelection } from "@/pages/RoleSelection";
import { ClientDashboard } from "@/screens/client/ClientDashboard";
import { ClientRequests } from "@/screens/client/ClientRequests";
import { ClientProfile } from "@/screens/client/ClientProfile";
import { ClientMessages } from "@/screens/client/ClientMessages";
import { TechnicianDashboard } from "@/screens/technician/TechnicianDashboard";
import { AdminDashboard } from "@/screens/admin/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="animate-pulse text-muted-foreground">Loading...</div>
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated, role, isLoading, needsRoleSelection, setRoleSelected, profile } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show role selection for new OAuth users
  if (isAuthenticated && needsRoleSelection) {
    return (
      <RoleSelection 
        onRoleSelected={setRoleSelected}
        userName={profile?.name || undefined}
      />
    );
  }

  return (
    <Routes>
      {/* Auth routes - always accessible */}
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/auth/reset-password" element={<ResetPassword />} />

      {/* Unauthenticated routes */}
      {!isAuthenticated && (
        <>
          <Route path="/" element={<LoginScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      )}

      {/* Authenticated routes */}
      {isAuthenticated && role && (
        <>
          {/* Client Routes */}
          <Route 
            path="/client" 
            element={role === 'client' ? <ClientDashboard /> : <Navigate to={`/${role}`} />} 
          />
          <Route 
            path="/client/requests" 
            element={role === 'client' ? <ClientRequests /> : <Navigate to={`/${role}`} />} 
          />
          <Route 
            path="/client/messages" 
            element={role === 'client' ? <ClientMessages /> : <Navigate to={`/${role}`} />} 
          />
          <Route 
            path="/client/profile" 
            element={role === 'client' ? <ClientProfile /> : <Navigate to={`/${role}`} />} 
          />
          <Route 
            path="/client/*" 
            element={role === 'client' ? <ClientDashboard /> : <Navigate to={`/${role}`} />} 
          />

          {/* Technician Routes */}
          <Route 
            path="/technician" 
            element={role === 'technician' ? <TechnicianDashboard /> : <Navigate to={`/${role}`} />} 
          />
          <Route 
            path="/technician/*" 
            element={role === 'technician' ? <TechnicianDashboard /> : <Navigate to={`/${role}`} />} 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={role === 'admin' ? <AdminDashboard /> : <Navigate to={`/${role}`} />} 
          />
          <Route 
            path="/admin/*" 
            element={role === 'admin' ? <AdminDashboard /> : <Navigate to={`/${role}`} />} 
          />

          {/* Default redirect based on role */}
          <Route 
            path="/" 
            element={<Navigate to={`/${role}`} replace />} 
          />

          <Route path="*" element={<NotFound />} />
        </>
      )}

      {/* Loading state for authenticated users without role yet */}
      {isAuthenticated && !role && (
        <Route path="*" element={<LoadingScreen />} />
      )}
    </Routes>
  );
}

function AppContent() {
  const { isAuthenticated, role, needsRoleSelection } = useAuth();

  return (
    <>
      <Routes>
        {/* Auth routes - always accessible */}
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/auth/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<AppRoutes />} />
      </Routes>
      {isAuthenticated && role && !needsRoleSelection && <BottomNav />}
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

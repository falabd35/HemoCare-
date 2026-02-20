import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { BLEProvider } from "@/contexts/BLEContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useEffect } from "react";
import ResetPasswordPage from "./pages/ResetPasswordPage";

import AuthPage from "./pages/AuthPage";
import OnboardingPage from "./pages/OnboardingPage";
import PatientHome from "./pages/PatientHome";
import RecordsPage from "./pages/RecordsPage";
import ProfilePage from "./pages/ProfilePage";
import ProfileEditPage from "./pages/ProfileEditPage";
import AddDosePage from "./pages/AddDosePage";
import DosesListPage from "./pages/DosesListPage";
import AddBleedingPage from "./pages/AddBleedingPage";
import BleedingListPage from "./pages/BleedingListPage";
import AddSymptomPage from "./pages/AddSymptomPage";
import SymptomsListPage from "./pages/SymptomsListPage";
import AddActivityPage from "./pages/AddActivityPage";
import ActivityListPage from "./pages/ActivityListPage";
import EmergencyPage from "./pages/EmergencyPage";
import FactorInfoPage from "./pages/FactorInfoPage";
import HospitalsPage from "./pages/HospitalsPage";
import ChatbotPage from "./pages/ChatbotPage";
import WearablePage from "./pages/WearablePage";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorPatientView from "./pages/DoctorPatientView";
import DoctorPatientsList from "./pages/DoctorPatientsList";
import DoctorActivePatientsPage from "./pages/DoctorActivePatientsPage";
import DoctorProfilePage from "./pages/DoctorProfilePage";
import DoctorPatientDetailPage from "./pages/DoctorPatientDetailPage";
import DoctorAppointmentsPage from "./pages/DoctorAppointmentsPage";
import DoctorAddAppointmentPage from "./pages/DoctorAddAppointmentPage";
import DoctorAddPatientPage from "./pages/DoctorAddPatientPage";
import DoctorProfileEditPage from "./pages/DoctorProfileEditPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, role, loading, signOut } = useAuth();

  // Sign out users who are authenticated but have no role
  // Use a delay to avoid racing with role fetch
  useEffect(() => {
    if (!loading && user && !role) {
      const timeout = setTimeout(() => {
        signOut();
      }, 3000);
      return () => clearTimeout(timeout);
    }
  }, [user, role, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-3 bg-accent/20 rounded-full flex items-center justify-center animate-pulse">
            <span className="text-xl">🩸</span>
          </div>
          <p className="text-muted-foreground text-sm">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (user && !role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-3 bg-accent/20 rounded-full flex items-center justify-center animate-pulse">
            <span className="text-xl">🩸</span>
          </div>
          <p className="text-muted-foreground text-sm">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated routes
  if (!user) {
    const hasOnboarded = localStorage.getItem("hemocare_onboarded") === "true";
    return (
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<Navigate to={hasOnboarded ? "/auth" : "/onboarding"} replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
        {/* ── Doctor home ── */}
        <Route path="/" element={
          role === "doctor"
            ? <DoctorDashboard />
            : <Navigate to="/patient" replace />
        } />
        <Route path="/doctor/patients" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorPatientsList />
          </ProtectedRoute>
        } />
        <Route path="/doctor/patients/active" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorActivePatientsPage />
          </ProtectedRoute>
        } />
        <Route path="/doctor/profile" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/doctor/profile/edit" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorProfileEditPage />
          </ProtectedRoute>
        } />
        <Route path="/doctor/patient/:patientId" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorPatientDetailPage />
          </ProtectedRoute>
        } />
        <Route path="/doctor/appointments" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorAppointmentsPage />
          </ProtectedRoute>
        } />
        <Route path="/doctor/appointments/add" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorAddAppointmentPage />
          </ProtectedRoute>
        } />
        <Route path="/doctor/patients/add" element={
          <ProtectedRoute requiredRole="doctor">
            <DoctorAddPatientPage />
          </ProtectedRoute>
        } />

        {/* ── Patient routes ── */}
        <Route path="/patient" element={
          <ProtectedRoute requiredRole="patient">
            <PatientHome />
          </ProtectedRoute>
        } />
        <Route path="/records" element={
          <ProtectedRoute requiredRole="patient">
            <RecordsPage />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute requiredRole="patient">
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/profile/edit" element={
          <ProtectedRoute requiredRole="patient">
            <ProfileEditPage />
          </ProtectedRoute>
        } />
        <Route path="/doses" element={
          <ProtectedRoute requiredRole="patient">
            <DosesListPage />
          </ProtectedRoute>
        } />
        <Route path="/doses/add" element={
          <ProtectedRoute requiredRole="patient">
            <AddDosePage />
          </ProtectedRoute>
        } />
        <Route path="/bleeding" element={
          <ProtectedRoute requiredRole="patient">
            <BleedingListPage />
          </ProtectedRoute>
        } />
        <Route path="/bleeding/add" element={
          <ProtectedRoute requiredRole="patient">
            <AddBleedingPage />
          </ProtectedRoute>
        } />
        <Route path="/symptoms" element={
          <ProtectedRoute requiredRole="patient">
            <SymptomsListPage />
          </ProtectedRoute>
        } />
        <Route path="/symptoms/add" element={
          <ProtectedRoute requiredRole="patient">
            <AddSymptomPage />
          </ProtectedRoute>
        } />
        <Route path="/activity" element={
          <ProtectedRoute requiredRole="patient">
            <ActivityListPage />
          </ProtectedRoute>
        } />
        <Route path="/activity/add" element={
          <ProtectedRoute requiredRole="patient">
            <AddActivityPage />
          </ProtectedRoute>
        } />
        <Route path="/emergency" element={
          <ProtectedRoute requiredRole="patient">
            <EmergencyPage />
          </ProtectedRoute>
        } />
        <Route path="/factor-info" element={
          <ProtectedRoute requiredRole="patient">
            <FactorInfoPage />
          </ProtectedRoute>
        } />
        <Route path="/hospitals" element={
          <ProtectedRoute requiredRole="patient">
            <HospitalsPage />
          </ProtectedRoute>
        } />
        <Route path="/chatbot" element={
          <ProtectedRoute requiredRole="patient">
            <ChatbotPage />
          </ProtectedRoute>
        } />
        <Route path="/wearable" element={
          <ProtectedRoute requiredRole="patient">
            <WearablePage />
          </ProtectedRoute>
        } />

        {/* ── Default redirect based on role ── */}
        <Route path="*" element={
          role === "doctor"
            ? <Navigate to="/" replace />
            : <Navigate to="/patient" replace />
        } />
      </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <BLEProvider>
            <AppRoutes />
          </BLEProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

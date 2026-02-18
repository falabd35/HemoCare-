import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import PageTransition from "@/components/layout/PageTransition";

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
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppRoutes() {
  const { user, role, loading } = useAuth();

  const location = useLocation();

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

  if (!user) {
    const hasOnboarded = localStorage.getItem("hemocare_onboarded") === "true";
    return (
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="*" element={<Navigate to={hasOnboarded ? "/auth" : "/onboarding"} replace />} />
        </Routes>
      </AnimatePresence>
    );
  }

  if (role === "doctor") {
    return (
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<DoctorDashboard />} />
          <Route path="/doctor/patients" element={<DoctorPatientsList />} />
          <Route path="/doctor/patients/active" element={<DoctorActivePatientsPage />} />
          <Route path="/doctor/profile" element={<DoctorProfilePage />} />
          <Route path="/doctor/patient/:patientId" element={<DoctorPatientDetailPage />} />
          <Route path="/doctor/appointments" element={<DoctorAppointmentsPage />} />
          <Route path="/doctor/appointments/add" element={<DoctorAddAppointmentPage />} />
          <Route path="/doctor/patients/add" element={<DoctorAddPatientPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PatientHome />} />
        <Route path="/records" element={<RecordsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/edit" element={<ProfileEditPage />} />
        <Route path="/doses" element={<DosesListPage />} />
        <Route path="/doses/add" element={<AddDosePage />} />
        <Route path="/bleeding" element={<BleedingListPage />} />
        <Route path="/bleeding/add" element={<AddBleedingPage />} />
        <Route path="/symptoms" element={<SymptomsListPage />} />
        <Route path="/symptoms/add" element={<AddSymptomPage />} />
        <Route path="/activity" element={<ActivityListPage />} />
        <Route path="/activity/add" element={<AddActivityPage />} />
        <Route path="/emergency" element={<EmergencyPage />} />
        <Route path="/factor-info" element={<FactorInfoPage />} />
        <Route path="/hospitals" element={<HospitalsPage />} />
        <Route path="/chatbot" element={<ChatbotPage />} />
        <Route path="/wearable" element={<WearablePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

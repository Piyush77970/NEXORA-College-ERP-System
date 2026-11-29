import { useEffect, type FC } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { NexoraToaster } from '@/components/ui';
import { ProtectedRoute, getDashboardPathForRole } from '@/components/auth/ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AIAssistant } from '@/components/ai/AIAssistant';
import { useAuthStore } from '@/stores/authStore';

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import SignedOutPage from '@/pages/auth/SignedOutPage';
import TermsPage from '@/pages/auth/TermsPage';
import PrivacyPage from '@/pages/auth/PrivacyPage';

// Student Pages
import OnboardingPage from '@/pages/student/OnboardingPage';
import StudentDashboard from '@/pages/student/Dashboard';
import Profile from '@/pages/student/Profile';
import Academics from '@/pages/student/Academics';
import Attendance from '@/pages/student/Attendance';
import Examination from '@/pages/student/Examination';
import Assignments from '@/pages/student/Assignments';
import Resources from '@/pages/student/Resources';
import Fees from '@/pages/student/Fees';
import Library from '@/pages/student/Library';
import Notices from '@/pages/student/Notices';
import Timetable from '@/pages/student/Timetable';
import Settings from '@/pages/student/Settings';

// Faculty Pages
import FacultyDashboard from '@/pages/faculty/FacultyDashboard';
import FacultyStudents from '@/pages/faculty/FacultyStudents';
import FacultyAttendance from '@/pages/faculty/FacultyAttendance';
import FacultyAssignments from '@/pages/faculty/FacultyAssignments';
import FacultyResources from '@/pages/faculty/FacultyResources';
import FacultyMarksEntry from '@/pages/faculty/FacultyMarksEntry';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminAccounts from '@/pages/admin/AdminAccounts';
import AdminStudents from '@/pages/admin/AdminStudents';
import AdminFaculty from '@/pages/admin/AdminFaculty';
import AdminDepartments from '@/pages/admin/AdminDepartments';
import AdminFees from '@/pages/admin/AdminFees';
import AdminNotices from '@/pages/admin/AdminNotices';
import AdminReports from '@/pages/admin/AdminReports';
import AdminSettings from '@/pages/admin/AdminSettings';

// Fallback 404 Page
import NotFoundPage from '@/pages/NotFoundPage';

const RootRedirect: FC = () => {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardPathForRole(user.role)} replace />;
};

function App() {
  const initAuth = useAuthStore((state) => state.initAuth);

  useEffect(() => {
    const unsubscribe = initAuth();
    return () => {
      unsubscribe();
    };
  }, [initAuth]);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Root Redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Public / Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/signed-out" element={<SignedOutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />

          {/* Student Onboarding Route */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute allowedRoles={['student', 'parent']} requireOnboarding={false}>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* Student / Parent Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student', 'parent', 'guest']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="academics" element={<Academics />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="examination" element={<Examination />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="resources" element={<Resources />} />
            <Route path="fees" element={<Fees />} />
            <Route path="library" element={<Library />} />
            <Route path="notices" element={<Notices />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Faculty Protected Routes */}
          <Route
            path="/faculty"
            element={
              <ProtectedRoute allowedRoles={['faculty', 'hod']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<FacultyDashboard />} />
            <Route path="students" element={<FacultyStudents />} />
            <Route path="attendance" element={<FacultyAttendance />} />
            <Route path="assignments" element={<FacultyAssignments />} />
            <Route path="resources" element={<FacultyResources />} />
            <Route path="marks" element={<FacultyMarksEntry />} />
          </Route>

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute
                allowedRoles={[
                  'admin',
                  'principal',
                  'accountant',
                  'librarian',
                  'placement_officer',
                ]}
              >
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="accounts" element={<AdminAccounts />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="faculty" element={<AdminFaculty />} />
            <Route path="departments" element={<AdminDepartments />} />
            <Route path="fees" element={<AdminFees />} />
            <Route path="notices" element={<AdminNotices />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <AIAssistant />
        <NexoraToaster />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;

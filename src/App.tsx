import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
// Components
import { AuthProvider, useAuth } from './contexts/AuthContext';
import DashboardLayout from './components/DashboardLayout';
import ErrorBoundary from './components/ErrorBoundary';
// test
// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import TestSeriesPage from './pages/TestSeriesPage';
import TestSeriesDetailsPage from './pages/TestSeriesDetailsPage';
import FreeResourcesPage from './pages/FreeResourcesPage';
import ResultPage from './pages/ResultPage';
import AboutPage from './pages/AboutPage';
import NotFound from './pages/NotFound';
import TermsPage from './pages/TermsPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import RefundPolicyPage from './pages/RefundPolicyPage';
import SLAPage from './pages/SLAPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ContactPage from './pages/ContactPage';

// Lazy Loaded Pages
const StudentDashboard = React.lazy(() => import('./pages/student/StudentDashboard'));
const StudentTestsPage = React.lazy(() => import('./pages/student/StudentTestsPage'));
const StudentMarketPage = React.lazy(() => import('./pages/student/StudentMarketPage'));
const StudentAnalyticsPage = React.lazy(() => import('./pages/student/StudentAnalyticsPage'));
const StudentTestAttemptPage = React.lazy(() => import('./pages/student/StudentTestAttemptPage'));
const StudentPYQsPage = React.lazy(() => import('./pages/student/StudentPYQsPage'));
const StudentResourceCenterPage = React.lazy(() => import('./pages/student/StudentResourceCenterPage'));
const StudentMyResourcesPage = React.lazy(() => import('./pages/student/StudentMyResourcesPage'));
const StudentCommunityPage = React.lazy(() => import('./pages/student/StudentCommunityPage'));
const StudentNoticesPage = React.lazy(() => import('./pages/student/StudentNoticesPage'));
const PYQsDiscoveryPage = React.lazy(() => import('./pages/PYQsDiscoveryPage'));
const PYQDetailsPage = React.lazy(() => import('./pages/PYQDetailsPage'));
const StudentTestResultsPage = React.lazy(() => import('./pages/student/StudentTestResultsPage'));
const StudentTestResultDetailPage = React.lazy(() => import('./pages/student/StudentTestResultDetailPage'));

const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AdminTestsPage = React.lazy(() => import('./pages/admin/AdminTestsPage'));
const AdminResourcesPage = React.lazy(() => import('./pages/admin/AdminResourcesPage'));
const AdminAddResourcePage = React.lazy(() => import('./pages/admin/AdminAddResourcePage'));
const AdminStudentsPage = React.lazy(() => import('./pages/admin/AdminStudentsPage'));
const AdminPaymentsPage = React.lazy(() => import('./pages/admin/AdminPaymentsPage'));
const AdminSettingsPage = React.lazy(() => import('./pages/admin/AdminSettingsPage'));
const QuestionBank = React.lazy(() => import('./pages/admin/QuestionBank'));
const AdminChaptersPage = React.lazy(() => import('./pages/admin/AdminChaptersPage'));
const TestSeriesManagement = React.lazy(() => import('./pages/admin/TestSeriesManagement'));
const TestCreationWizard = React.lazy(() => import('./pages/admin/TestCreationWizard'));
const AdminSubjectsPage = React.lazy(() => import('./pages/admin/AdminSubjectsPage'));
const AdminExamsPage = React.lazy(() => import('./pages/admin/AdminExamsPage'));
const AdminInquiriesPage = React.lazy(() => import('./pages/admin/AdminInquiriesPage'));
const AdminTeamPage = React.lazy(() => import('./pages/admin/AdminTeamPage'));
const AdminNoticesPage = React.lazy(() => import('./pages/admin/AdminNoticesPage'));
// ── OMR Feature (New Additions) ──────────────────────────────────────────────
const OMRTestCreationWizard = React.lazy(() => import('./pages/admin/OMRTestCreationWizard'));
const StudentTestModeSelect = React.lazy(() => import('./pages/student/StudentTestModeSelect'));
const StudentOMRAttemptPage = React.lazy(() => import('./pages/student/StudentOMRAttemptPage'));
const StudentOMRPrintPage = React.lazy(() => import('./pages/student/StudentOMRPrintPage'));
const StudentOMRUploadPage = React.lazy(() => import('./pages/student/StudentOMRUploadPage'));

// ── Courses & LMS System (New Additions) ────────────────────────────────────
const CoursesDiscoveryPage = React.lazy(() => import('./pages/CoursesDiscoveryPage'));
const CourseDetailsPage = React.lazy(() => import('./pages/CourseDetailsPage'));
const CertificateVerificationPage = React.lazy(() => import('./pages/CertificateVerificationPage'));
const StudentCoursesPage = React.lazy(() => import('./pages/student/StudentCoursesPage'));
const StudentBatchesPage = React.lazy(() => import('./pages/student/StudentBatchesPage'));
const StudentCoursePlayerPage = React.lazy(() => import('./pages/student/StudentCoursePlayerPage'));
const AdminCoursesPage = React.lazy(() => import('./pages/admin/AdminCoursesPage'));
const CourseCreationWizard = React.lazy(() => import('./pages/admin/CourseCreationWizard'));
const CourseEnrollmentsPage = React.lazy(() => import('./pages/admin/CourseEnrollmentsPage'));
const AdminResourcePackagesPage = React.lazy(() => import('./pages/admin/AdminResourcePackagesPage'));
const AdminCommunityPage = React.lazy(() => import('./pages/admin/AdminCommunityPage'));
const AdminLiveClassesPage = React.lazy(() => import('./pages/admin/AdminLiveClassesPage'));
const VirtualClassroomPage = React.lazy(() => import('./pages/classroom/VirtualClassroomPage'));


import WhatsAppWidget from './components/WhatsAppWidget';
import './App.css';

// Scroll to top component
const ScrollToTop = () => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Loading Component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-[#070D1E]">
    <Loader2 className="animate-spin text-blue-500" size={40} />
  </div>
);

// Protected Route Wrapper
const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: ('student' | 'admin')[] }) => {
  const auth = useAuth();

  if (!auth) return <PageLoader />;

  const { currentUser, loading, userRole } = auth;

  if (loading) return <PageLoader />;

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && userRole && !allowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on actual role if they try to access unauthorized area
    return <Navigate to={userRole === 'admin' ? '/admin-dashboard' : '/dashboard'} replace />;
  }

  // If roles are loaded but userRole is null (shouldn't happen for auth'd user based on our context logic), 
  // we might want to wait or handle it. But our context defaults to 'student' in fail-safe.

  return <Outlet />;
};

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToTop />
        <AuthProvider>
          <div className="app-container">
            <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/test-series" element={<TestSeriesPage />} />
              <Route path="/test-series/:id" element={<TestSeriesDetailsPage />} />
              <Route path="/courses" element={<CoursesDiscoveryPage />} />
              <Route path="/courses/:slug" element={<CourseDetailsPage />} />
              <Route path="/batches" element={<CoursesDiscoveryPage />} />
              <Route path="/batches/:slug" element={<CourseDetailsPage />} />
              <Route path="/verify/:certificateId" element={<CertificateVerificationPage />} />
              <Route path="/pyqs" element={<PYQsDiscoveryPage />} />
              <Route path="/pyqs/:id" element={<PYQDetailsPage />} />
              <Route path="/resources" element={<FreeResourcesPage />} />
              <Route path="/results" element={<ResultPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/sla" element={<SLAPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route element={<ProtectedRoute allowedRoles={['student']} />}>
                {/* Dashboard Layout Routes */}
                <Route element={<DashboardLayout role="student"><Outlet /></DashboardLayout>}>
                  <Route path="/dashboard" element={<StudentDashboard />} />
                  <Route path="/dashboard/courses" element={<StudentCoursesPage />} />
                  <Route path="/dashboard/batches" element={<StudentBatchesPage />} />
                  <Route path="/dashboard/tests" element={<StudentTestsPage />} />
                  <Route path="/dashboard/market" element={<StudentMarketPage />} />
                  <Route path="/dashboard/pyqs" element={<StudentPYQsPage />} />
                  <Route path="/dashboard/resources" element={<StudentResourceCenterPage />} />
                  <Route path="/dashboard/my-resources" element={<StudentMyResourcesPage />} />
                  <Route path="/dashboard/community" element={<StudentCommunityPage />} />
                  <Route path="/dashboard/notices" element={<StudentNoticesPage />} />
                  <Route path="/dashboard/analytics" element={<StudentAnalyticsPage />} />
                  <Route path="/dashboard/results" element={<StudentTestResultsPage />} />
                  <Route path="/dashboard/results/:attemptId" element={<StudentTestResultDetailPage />} />
                </Route>
                {/* Full Screen Learning LMS Player Route */}
                <Route path="/dashboard/courses/:courseId/learn" element={<StudentCoursePlayerPage />} />
                <Route path="/dashboard/batches/:courseId/learn" element={<StudentCoursePlayerPage />} />
                {/* Full Screen Test Route */}
                <Route path="/dashboard/attempt/:testId" element={<StudentTestAttemptPage />} />
                {/* OMR Feature Routes (New) */}
                <Route path="/dashboard/attempt/:testId/mode" element={<StudentTestModeSelect />} />
                <Route path="/dashboard/omr-attempt/:testId" element={<StudentOMRAttemptPage />} />
                <Route path="/dashboard/print-omr/:testId" element={<StudentOMRPrintPage />} />
                <Route path="/dashboard/omr-scan" element={<StudentOMRUploadPage />} />
                {/* Full Screen Interactive Virtual Classroom Route */}
                <Route path="/dashboard/live/:classId" element={<VirtualClassroomPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                {/* Full Screen Virtual Classroom Host Route */}
                <Route path="/admin-dashboard/live-classes/:classId/host" element={<VirtualClassroomPage />} />
                <Route element={<DashboardLayout role="admin"><Outlet /></DashboardLayout>}>
                  <Route path="/admin-dashboard" element={<AdminDashboard />} />
                  <Route path="/admin-dashboard/live-classes" element={<AdminLiveClassesPage />} />
                  <Route path="/admin-dashboard/courses" element={<AdminCoursesPage />} />
                  <Route path="/admin-dashboard/batches" element={<AdminCoursesPage />} />
                  <Route path="/admin-dashboard/courses/create" element={<CourseCreationWizard />} />
                  <Route path="/admin-dashboard/courses/:courseId/edit" element={<CourseCreationWizard />} />
                  <Route path="/admin-dashboard/courses/:courseId/enrollments" element={<CourseEnrollmentsPage />} />
                  <Route path="/admin-dashboard/batches/create" element={<CourseCreationWizard />} />
                  <Route path="/admin-dashboard/batches/:courseId/edit" element={<CourseCreationWizard />} />
                  <Route path="/admin-dashboard/batches/:courseId/enrollments" element={<CourseEnrollmentsPage />} />
                  <Route path="/admin-dashboard/test-series" element={<TestSeriesManagement />} />
                  <Route path="/admin-dashboard/create-test" element={<TestCreationWizard />} />
                  <Route path="/admin-dashboard/tests" element={<AdminTestsPage />} />
                  <Route path="/admin-dashboard/question-bank" element={<QuestionBank />} />
                  <Route path="/admin-dashboard/chapters" element={<AdminChaptersPage />} />
                  <Route path="/admin-dashboard/subjects" element={<AdminSubjectsPage />} />
                  <Route path="/admin-dashboard/exams" element={<AdminExamsPage />} />
                  <Route path="/admin-dashboard/pyqs" element={<Navigate to="/admin-dashboard/resource-packages" replace />} />
                  <Route path="/admin-dashboard/pyqs/new" element={<Navigate to="/admin-dashboard/resource-packages" replace />} />
                  <Route path="/admin-dashboard/resources" element={<AdminResourcesPage />} />
                  <Route path="/admin-dashboard/resources/new" element={<AdminAddResourcePage />} />
                  <Route path="/admin-dashboard/resource-packages" element={<AdminResourcePackagesPage />} />
                  <Route path="/admin-dashboard/community" element={<AdminCommunityPage />} />
                  <Route path="/admin-dashboard/students" element={<AdminStudentsPage />} />
                  <Route path="/admin-dashboard/payments" element={<AdminPaymentsPage />} />
                  <Route path="/admin-dashboard/settings" element={<AdminSettingsPage />} />
                  <Route path="/admin-dashboard/inquiries" element={<AdminInquiriesPage />} />
                  <Route path="/admin-dashboard/team" element={<AdminTeamPage />} />
                  <Route path="/admin-dashboard/notices" element={<AdminNoticesPage />} />
                  {/* OMR Test Creation Route (New) */}
                  <Route path="/admin-dashboard/create-omr-test" element={<OMRTestCreationWizard />} />
                </Route>
              </Route>


              {/* 404 Route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          <WhatsAppWidget />
        </div>
      </AuthProvider>
    </Router>
    </ErrorBoundary>
  );
}

export default App;

import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { JobDetailPage } from './pages/JobDetailPage';
import { JobListingsPage } from './pages/JobListingsPage';
import { CategoryPage } from './pages/CategoryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { DisclaimerPage } from './pages/DisclaimerPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { CareerGuidancePage } from './pages/CareerGuidancePage';
import { GuideArticlePage } from './pages/GuideArticlePage';

const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const LegacyJobRedirect: React.FC = () => {
  const { jobSlug } = useParams<{ jobSlug: string }>();
  const clean = (jobSlug || '').trim().replace(/\/+$/, '');
  return <Navigate to={clean ? `/${clean}/` : '/latest-jobs/'} replace />;
};

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Home */}
          <Route path="/" element={<HomePage />} />

          {/* Job Listings & Categories */}
          <Route path="/latest-jobs" element={<JobListingsPage />} />
          <Route path="/category/:categorySlug" element={<CategoryPage />} />

          {/* Consolidate legacy /jobs/:slug -> /:slug/ without duplicate rendering */}
          <Route path="/jobs" element={<Navigate to="/latest-jobs/" replace />} />
          <Route path="/jobs/:jobSlug" element={<LegacyJobRedirect />} />

          {/* Editorial Guides Hub & Standalone Articles */}
          <Route path="/guidance" element={<CareerGuidancePage />} />
          <Route path="/guidance/:guideSlug" element={<GuideArticlePage />} />

          {/* Informational & Legal Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/anti-fraud" element={<Navigate to="/disclaimer/" replace />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Code-Split Private Admin Dashboard */}
          <Route
            path="/admin"
            element={
              <Suspense
                fallback={
                  <div className="max-w-xl mx-auto py-24 text-center text-sm text-slate-500">
                    Loading Careerping Administrator Portal...
                  </div>
                }
              >
                <AdminDashboard />
              </Suspense>
            }
          />

          {/* Clean root job route: /:jobSlug/ */}
          <Route path="/:jobSlug" element={<JobDetailPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;

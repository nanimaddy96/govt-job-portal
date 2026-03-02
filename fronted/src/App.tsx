import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import ExploreJobs from "./pages/ExploreJobs";
import Dashboard from "./pages/Dashboard";
import JobDetail from "./pages/JobDetail";
import SavedJobs from "./pages/SavedJobs";
import AppliedJobs from "./pages/AppliedJobs";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";
import GovernmentSelection from "./pages/GovernmentSelection";
import CategoriesPage from "./pages/CategoriesPage";
import StateSelect from "./pages/StateSelect";
import CategoryJobs from "./pages/CategoryJobs";
import AdminAddJob from "./pages/AdminAddJob";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "@/pages/Profile/Profile";
import Settings from "@/pages/Settings";
import AdminUsers from "./pages/AdminUsers";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import HelpCenter from "./pages/HelpCenter";
import Contact from "./pages/Contact";
import Terms from "./pages/Terms";
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>

          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/explore" element={<ExploreJobs />} />
          <Route path="/job/:id" element={<JobDetail />} />

          {/* Government Selection Flow */}
          <Route
            path="/government-selection"
            element={
              <ProtectedRoute>
                <GovernmentSelection />
              </ProtectedRoute>
            }
          />

          <Route
            path="/state/select"
            element={
              <ProtectedRoute>
                <StateSelect />
              </ProtectedRoute>
            }
          />

          {/* Categories */}
          <Route
  path="/categories/:level/:stateName?"
  element={
    <ProtectedRoute>
      <CategoriesPage />
    </ProtectedRoute>
  }
/>
<Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
<Route
  path="/settings"
  element={
    <ProtectedRoute>
      <Settings />
    </ProtectedRoute>
  }
/>
          {/* Jobs */}
          <Route
            path="/jobs/central/:categoryId"
            element={
              <ProtectedRoute>
                <CategoryJobs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/jobs/state/:stateId/:categoryId"
            element={
              <ProtectedRoute>
                <CategoryJobs />
              </ProtectedRoute>
            }
          />

          {/* User */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <SavedJobs />
              </ProtectedRoute>
            }
          />

          <Route
            path="/applied"
            element={
              <ProtectedRoute>
                <AppliedJobs />
              </ProtectedRoute>
            }
          />

          <Route
  path="/admin/users"
  element={
    <ProtectedRoute adminOnly>
      <AdminUsers />
    </ProtectedRoute>
  }
/>
<Route path="/privacy-policy" element={<PrivacyPolicy />} />
<Route path="/help-center" element={<HelpCenter />} />
<Route path="/contact" element={<Contact />} />
<Route path="/terms" element={<Terms />} />
          {/* 404 */}
          <Route path="*" element={<NotFound />} />


        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
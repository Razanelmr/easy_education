import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Tutoring from "./pages/Tutoring";
import Training from "./pages/Training";
import Workshops from "./pages/Workshops";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminTeachers from "./pages/admin/Teachers";
import AdminRegistrations from "./pages/admin/Registrations";
import AdminDashboard from "./pages/admin/Dashboard";
import { useEffect } from "react";
import { initializeLanguage } from "./lib/i18n";
import AdminGroups from "./pages/admin/groups";
import AdminEducationLevels from "./pages/admin/AdminEducationLevels";
import AdminTrainings from "./pages/admin/AdminTrainings";

function PublicRouter() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/tutoring" component={Tutoring} />
      <Route path="/training" component={Training} />
      <Route path="/workshops" component={Workshops} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AdminRouter() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/teachers" component={AdminTeachers} />
        <Route path="/admin/registrations" component={AdminRegistrations} />
        <Route path="/admin/groups" component={AdminGroups} />
        <Route path="/admin/AdminEducationLevels" component={AdminEducationLevels} />
        <Route path="/admin/AdminTraining" component={AdminTrainings} />
        <Route component={AdminDashboard} />
      </Switch>
    </AdminLayout>
  );
}

function AppContent() {
  useEffect(() => {
    initializeLanguage();
  }, []);

  return (
    <Switch>
      {/* Admin routes - no header/footer */}
      <Route path="/admin/:rest*" component={AdminRouter} />
      <Route path="/admin" component={AdminRouter} />
      {/* Public routes with header/footer */}
      <Route>
        {() => (
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">
              <PublicRouter />
            </main>
            <Footer />
          </div>
        )}
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <AppContent />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

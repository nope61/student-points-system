import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import StudentProfile from "./pages/StudentProfile";
import ModificationHistory from "./pages/ModificationHistory";
import Students from "./pages/Students";
import Lottery from "./pages/Lottery";
import StudentView from "./pages/StudentView";
import StudentLogin from "./pages/StudentLogin";
import StudentDashboard from "./pages/StudentDashboard";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/students"} component={Students} />
      <Route path={"/student/:id"} component={StudentProfile} />
      <Route path={"/lottery"} component={Lottery} />
      <Route path={"/student-view"} component={StudentView} />
      <Route path={"/student-login"} component={StudentLogin} />
      <Route path={"/student-dashboard"} component={StudentDashboard} />
      <Route path={"/modification-history"} component={ModificationHistory} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

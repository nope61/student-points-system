import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import StudentProfile from "./pages/StudentProfile";
import ModificationHistory from "./pages/ModificationHistory";
import KeyShop from "./pages/KeyShop";
import GachaPage from "./pages/GachaPage";
import BadgeCollection from "./pages/BadgeCollection";
import BadgeEncyclopedia from "@/pages/BadgeEncyclopedia";
import Leaderboard from "@/pages/Leaderboard";
import BadgeCrafting from "@/pages/BadgeCrafting";
import KeyCrafting from "@/pages/KeyCrafting";
import AchievementsPage from "@/pages/AchievementsPage";
import RewardsPage from "@/pages/RewardsPage";
import AdminSettings from "./pages/AdminSettings";
import BadgeImageManagement from "./pages/BadgeImageManagement";
import Students from "./pages/Students";
import AdminDashboard from "./pages/AdminDashboard";
import AchievementManagement from "./pages/AchievementManagement";
import RewardManagement from "./pages/RewardManagement";

import StudentView from "./pages/StudentView";
import StudentLogin from "./pages/StudentLogin";
import StudentDashboard from "./pages/StudentDashboard";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/students"} component={Students} />
      <Route path={"/student/:id"} component={StudentProfile} />

      <Route path={"/student-view"} component={StudentView} />
      <Route path={"/student-login"} component={StudentLogin} />
      <Route path={"/student-dashboard"} component={StudentDashboard} />
      <Route path={"/modification-history"} component={ModificationHistory} />
      <Route path={"/key-shop/:studentId"} component={KeyShop} />
      <Route path={"/gacha/:studentId"} component={GachaPage} />
      <Route path={"/badge-collection/:studentId"} component={BadgeCollection} />
      <Route path="/badge-encyclopedia/:studentId" component={BadgeEncyclopedia} />
      <Route path="/student/:studentId/leaderboard" component={Leaderboard} />
      <Route path="/student/:studentId/badge-crafting" component={BadgeCrafting} />
      <Route path="/student/:studentId/key-crafting" component={KeyCrafting} />
      <Route path="/student/:id/achievements" component={AchievementsPage} />
      <Route path="/student/:id/rewards" component={RewardsPage} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/badge-images" component={BadgeImageManagement} />
      <Route path="/admin/achievements" component={AchievementManagement} />
      <Route path="/admin/rewards" component={RewardManagement} />
      <Route path="/404" component={NotFound} />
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

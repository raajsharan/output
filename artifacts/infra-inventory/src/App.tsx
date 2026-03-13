import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Layouts & Pages
import { AppLayout } from "@/components/layout/app-layout";
import Login from "@/pages/auth/login";
import Dashboard from "@/pages/dashboard";
import AddAsset from "@/pages/assets/add";
import ViewAssets from "@/pages/assets/list";
import Config from "@/pages/config";
import BrandingSettings from "@/pages/settings/branding";
import VisibilitySettings from "@/pages/settings/visibility";
import DbCheck from "@/pages/settings/db-check";
import UsersList from "@/pages/users";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/add-asset" component={AddAsset} />
        <Route path="/view-assets" component={ViewAssets} />
        <Route path="/config" component={Config} />
        <Route path="/settings/branding" component={BrandingSettings} />
        <Route path="/settings/visibility" component={VisibilitySettings} />
        <Route path="/settings/db-check" component={DbCheck} />
        <Route path="/users" component={UsersList} />
        
        {/* 404 inside protected area */}
        <Route>
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <h1 className="text-4xl font-display font-bold text-white mb-2">404</h1>
            <p className="text-muted-foreground">Page not found</p>
          </div>
        </Route>
      </Switch>
    </AppLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      {/* All other routes go through ProtectedRoutes which checks auth */}
      <Route path="/:rest*" component={ProtectedRoutes} />
      <Route path="/" component={ProtectedRoutes} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

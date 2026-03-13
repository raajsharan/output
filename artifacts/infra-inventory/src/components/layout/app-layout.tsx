import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useBranding, useVisibility } from "@/hooks/use-settings";
import { 
  LayoutDashboard, Server, PlusCircle, Settings, Users, 
  Database, LogOut, Menu, X, MonitorCog, Shield, Image as ImageIcon 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading: userLoading } = useAuth();
  const { data: branding } = useBranding();
  const { data: visibility } = useVisibility();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on navigate
  useEffect(() => { setIsMobileMenuOpen(false); }, [location]);

  if (userLoading) return <div className="h-screen w-full flex items-center justify-center bg-background"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div></div>;
  if (!user) {
    window.location.href = '/login';
    return <div className="h-screen w-full flex items-center justify-center bg-background"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div></div>;
  }

  const isAdmin = user.role === 'admin';
  const v = visibility || {
    show_dashboard: true, show_add_asset: true, show_view_assets: true, 
    show_inventory_config: true, show_settings: true
  };

  const navItems = [
    { href: '/', icon: LayoutDashboard, label: 'Dashboard', show: isAdmin || v.show_dashboard },
    { href: '/view-assets', icon: Server, label: 'View Assets', show: isAdmin || v.show_view_assets },
    { href: '/add-asset', icon: PlusCircle, label: 'Add Asset', show: isAdmin || (v.show_add_asset && user.role !== 'read_only') },
    { href: '/config', icon: MonitorCog, label: 'Inventory Config', show: isAdmin || (v.show_inventory_config && user.role !== 'read_only') },
  ];

  const settingItems = [
    { href: '/settings/branding', icon: ImageIcon, label: 'Branding' },
    { href: '/settings/db-check', icon: Database, label: 'DB Connectivity' },
    { href: '/settings/visibility', icon: Shield, label: 'Visibility & Access' },
  ];

  const appName = branding?.app_name || "Infra Inventory";

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 border-r border-sidebar-border bg-sidebar transition-transform duration-300 md:translate-x-0 flex flex-col",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border bg-sidebar/50">
          {branding?.logo_url ? (
            <img src={branding.logo_url} alt="Logo" className="h-8 w-auto mr-3" />
          ) : (
            <div className="h-8 w-8 rounded bg-primary/20 flex items-center justify-center mr-3 text-primary">
              <Server size={18} />
            </div>
          )}
          <span className="font-display font-bold truncate text-white">{appName}</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-3">Main Menu</div>
          {navItems.filter(i => i.show).map(item => {
            const Icon = item.icon;
            const active = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                active ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(37,99,235,0.2)]" : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}>
                <Icon size={18} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}

          {(isAdmin || v.show_settings) && (
            <>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-6 mb-2 px-3">Settings</div>
              {settingItems.map(item => {
                const Icon = item.icon;
                const active = location === item.href;
                return (
                  <Link key={item.href} href={item.href} className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                    active ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(37,99,235,0.2)]" : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}>
                    <Icon size={18} />
                    <span className="font-medium text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </>
          )}

          {isAdmin && (
            <>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-6 mb-2 px-3">Admin</div>
              <Link href="/users" className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                location === '/users' ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}>
                <Users size={18} />
                <span className="font-medium text-sm">User Management</span>
              </Link>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-sidebar-border bg-sidebar/50">
          <div className="flex items-center gap-3 px-2 py-2 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold uppercase shrink-0">
              {user.name.substring(0,2)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate capitalize">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start text-muted-foreground hover:text-white" onClick={() => logout()}>
            <LogOut size={16} /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-30 flex items-center px-4 md:px-8 justify-between">
          <div className="flex items-center">
            <button className="md:hidden mr-4 p-2 text-muted-foreground hover:text-white rounded-lg hover:bg-white/5" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-lg font-display font-semibold hidden md:block capitalize">
              {location === '/' ? 'Dashboard' : location.replace('/', '').replace('-', ' ')}
            </h1>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-x-hidden relative">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}
    </div>
  );
}

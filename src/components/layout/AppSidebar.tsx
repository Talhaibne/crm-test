import { Users, Building2, BarChart3, Settings, HelpCircle, LayoutDashboard, ClipboardList, Inbox, Crosshair, MessagesSquareIcon } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";

const allNavItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, roles: ['kam', 'helpdesk', 'back_office', 'supervisor', 'boss', 'super_admin'] },
  { title: "KAM Management", url: "/kam", icon: Users, roles: ['back_office', 'supervisor', 'boss', 'super_admin'] },
  { title: "Targets", url: "/targets", icon: Crosshair, roles: ['supervisor', 'boss', 'super_admin'] },
  { title: "Back Office Queue", url: "/queue", icon: Inbox, roles: ['super_admin'] },
  { title: "Activities", url: "/activities", icon: ClipboardList, roles: ['kam', 'supervisor', 'boss', 'super_admin'] },
  { title: "Clients", url: "/clients", icon: Building2, roles: ['kam', 'back_office', 'supervisor', 'boss', 'super_admin'] },
  { title: "Social", url: "/facebook-messages", icon: MessagesSquareIcon, roles: ['kam', 'back_office', 'supervisor', 'boss', 'super_admin', 'helpdesk'] },
  { title: "Reports", url: "/reports", icon: BarChart3, roles: ['boss', 'super_admin'] },
  { title: "Report", url: "/kamreport", icon: BarChart3, roles: ['kam'] },
  { title: "Report", url: "/supervisorreport", icon: BarChart3, roles: ['supervisor'] },
];

const settingsNavItems = [
  { title: "Settings", url: "/settings", icon: Settings, roles: ['super_admin'] },
  { title: "Help", url: "/help", icon: HelpCircle, roles: ['kam', 'helpdesk', 'back_office', 'supervisor', 'boss', 'super_admin'] },
];

export function AppSidebar() {
  const { currentUser } = useAuth();
  const userRole = currentUser?.role || 'kam';

  const mainNavItems = allNavItems.filter(item => item.roles.includes(userRole));
  const supportNavItems = settingsNavItems.filter(item => item.roles.includes(userRole));

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">CRM</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="font-semibold text-sidebar-foreground">Sales CRM</h1>
            <p className="text-xs text-sidebar-muted">Enterprise Edition</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-sidebar-muted uppercase tracking-wider px-2 py-2">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-3 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="text-xs font-medium text-sidebar-muted uppercase tracking-wider px-2 py-2">
            Support
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {supportNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-3 px-3 py-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium text-muted-foreground">
              {currentUser?.name?.split(' ').map(n => n[0]).join('') || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0 hidden sm:block">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{currentUser?.name}</p>
            <p className="text-xs text-sidebar-muted truncate capitalize">{currentUser?.role?.replace('_', ' ')}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LayoutDashboard, Send, Layers, Database, Search, ListTree, Server, TerminalSquare, Info, Hexagon } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, SidebarFooter,
} from "@/components/ui/sidebar";
import { useStore } from "@/lib/store";

const items = [
  { title: "Overview", url: "/", icon: LayoutDashboard },
  { title: "API Explorer", url: "/api-explorer", icon: Send },
  { title: "Pagination Manager", url: "/pagination", icon: Layers },
  { title: "Dataset", url: "/dataset", icon: Database },
  { title: "Search Engine", url: "/search", icon: Search },
  { title: "Inverted Index", url: "/inverted-index", icon: ListTree },
  { title: "Server-side Search", url: "/server-search", icon: Server },
  { title: "Execution Logs", url: "/logs", icon: TerminalSquare },
  { title: "Project Information", url: "/about", icon: Info },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { merged } = useStore();
  const current = items.find((i) => i.url === path);
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <div className="flex items-center gap-2 px-1 py-1.5">
              <div className="grid size-8 shrink-0 place-items-center rounded-md bg-gradient-primary text-primary-foreground">
                <Hexagon className="size-4" />
              </div>
              <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                <div className="truncate text-sm font-semibold">Unix API Explorer</div>
                <div className="truncate font-mono text-[10px] text-muted-foreground">BCS515C · Pagination & Search</div>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Modules</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={path === item.url} tooltip={item.title}>
                        <Link to={item.url}>
                          <item.icon />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="group-data-[collapsible=icon]:hidden">
            <div className="rounded-md border border-border p-2 font-mono text-[10px] text-muted-foreground">
              mock_api.py <span className="text-success">● running</span> :8080
            </div>
          </SidebarFooter>
        </Sidebar>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-12 items-center gap-3 border-b border-border bg-background/80 px-3 backdrop-blur">
            <SidebarTrigger />
            <span className="truncate font-mono text-xs text-muted-foreground">~/unix-api-explorer/{current?.title.toLowerCase().replace(/ /g, "-") ?? ""}</span>
            <span className="ml-auto shrink-0 rounded-md border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              dataset: {merged.length > 0 ? `${merged.length} merged` : "not fetched"}
            </span>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}

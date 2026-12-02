import { BookOpen, Video, LayoutDashboard, LogOut, Settings, ChevronsUpDown, Home } from "lucide-react";
import { Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";

const menuItems = [
  { title: "Mes cours", url: "/teacher", icon: BookOpen },
  { title: "Lives", url: "/teacher/lives", icon: Video },
];

export default function TeacherLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, clearSession } = useAuth();

  const currentTitle = menuItems.find((item) => item.url === location.pathname)?.title || "Dashboard";

  return (
    <SidebarProvider>
      <Sidebar>
        {/* EN-TÊTE : Logo (On utilise un onClick au lieu du Link pour éviter asChild) */}
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                onClick={() => navigate("/teacher")}
                className="cursor-pointer"
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <LayoutDashboard className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold text-base">Cours-Alygne</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        {/* CONTENU : Menu principal (On utilise onClick au lieu de Link) */}
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={location.pathname === item.url}
                      className="w-full gap-3 cursor-pointer"
                      onClick={() => navigate(item.url)}
                    >
                      <item.icon className="size-5" />
                      <span className="text-sm">{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* PIED DE PAGE : Profil utilisateur */}
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
                      {user?.name?.charAt(0) || "P"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{user?.name || "Professeur"}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email || "prof@exemple.com"}
                    </span>
                  </div>
                  <ChevronsUpDown className="ml-auto size-4" />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                  side="bottom"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="p-0 font-normal">
                      <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                        <Avatar className="h-8 w-8 rounded-lg">
                          <AvatarFallback className="rounded-lg">
                            {user?.name?.charAt(0) || "P"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 text-left text-sm leading-tight">
                          <span className="truncate font-semibold">{user?.name || "Professeur"}</span>
                          <span className="truncate text-xs">{user?.email || "prof@exemple.com"}</span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem>
                    <Link to="/teacher/profile" className="flex items-center w-full">
                      <Settings className="mr-2 h-4 w-4" />
                      Profile
                    </Link>

                  </DropdownMenuItem>

                  {/* <DropdownMenuSeparator /> */}

                  <DropdownMenuItem>
                    <Link to="/" className="flex items-center w-full">
                      <Home className="mr-2 h-4 w-4" />
                      Accueil
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={clearSession} className="text-red-500">
                    <LogOut className="mr-2 h-4 w-4" />
                    Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      {/* CONTENU PRINCIPAL */}
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4 bg-background">
          <SidebarTrigger className="-ml-1" />
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="text-muted-foreground">Espace Enseignant</span>
            <span className="text-muted-foreground">/</span>
            <span>{currentTitle}</span>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-6 p-4 md:p-6 bg-muted/10">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
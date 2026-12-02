import { Link, useNavigate, useLocation } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { Button } from "../ui/button";
import {
  Avatar,
  AvatarFallback
} from "../ui/avatar";
import { LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "../ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { logout } from "@/services/authService";
import { useEffect, useState } from "react";
import { Sun, Moon, BookOpen } from "lucide-react";


export default function Navbar() {

  const navigate = useNavigate();
  const { user, isAuthenticated, refreshToken, clearSession } = useAuth();

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") ?? "light"
  );

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    localStorage.setItem("theme", theme);
  }, [theme]);

  const { pathname } = useLocation();
  const targetPath = pathname === "/" ? "/student" : "/";


  function getInitials(name) {
    const words = name.trim().split(" ");

    const first = words[0][0] || "";
    const second = words[1]?.[0] || "";

    return (first + second).toUpperCase();
  }

  async function handleLogout() {
    try {
      await logout(refreshToken);
    } catch (error) {
      console.error("Échec de la déconnexion côté serveur", error);
    } finally {
      clearSession();
      navigate("/");
    }
  }


  return (
    <header className="border-b">
      <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2 font-bold">
          <GraduationCap />
          Cours-Alygne
        </Link>


        <div className="flex items-center gap-3">

          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label="Changer de thème"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </Button>

          {/* Authentification */}
          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="cursor-pointer">
                <Avatar>
                  <AvatarFallback>
                    {getInitials(user?.name ?? "")}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56">

                <DropdownMenuGroup>
                  <DropdownMenuLabel>
                    <p className="font-semibold">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                  </DropdownMenuLabel>

                  <DropdownMenuItem>
                    <Link to="/student/profile" className="flex items-center cursor-pointer">
                      <UserRound />
                      Mon profil
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to={targetPath} className="flex items-center cursor-pointer">
                      <BookOpen className="mr-2 h-4 w-4" />
                      {pathname === "/" ? "Dashboard" : "Catalogue"}
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  onClick={handleLogout}
                >
                  <LogOut />
                  Se déconnecter
                </DropdownMenuItem>

              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link to="/login" className="text-sm">
                Connexion
              </Link>

              <Link to="/register">
                <Button>Inscription</Button>
              </Link>
            </>
          )}

        </div>

      </nav>
    </header>
  );
}
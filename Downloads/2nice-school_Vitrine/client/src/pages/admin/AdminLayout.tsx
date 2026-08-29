import React from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LayoutDashboard, Users, FileText, MessageSquare, LogOut, ArrowLeft, CalendarClock, GraduationCap } from "lucide-react";
import { useLocation, Link } from "wouter";
import { schoolSettings } from "@shared/types";

// Liste des emails autorisés à accéder à l'admin
const ALLOWED_ADMIN_EMAILS = [
  "2niceschool@gmail.com",
  "2nice.nouvelleville@gmail.com",   // ← Remplace par ton email Gmail
  // "autre@email.com",     // Tu peux en ajouter d'autres
];

const adminMenuItems = [
  { icon: LayoutDashboard, label: "Tableau de bord", path: "/admin" },
  { icon: Users, label: "Professeurs", path: "/admin/teachers" },
  { icon: CalendarClock, label: "Groups", path: "/admin/groups" },
  { icon: FileText, label: "Inscriptions", path: "/admin/registrations" },
  { icon: GraduationCap, label: "Formation", path: "/admin/AdminTraining" },
  { icon: GraduationCap, label: "Niveaux scolaires", path: "/admin/AdminEducationLevels" },
  
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, signInWithGoogle } = useAuth();
  const [location, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-8 w-8 border-4 border-red-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Pas connecté
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-6 p-8 max-w-md w-full text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600 text-white text-3xl font-bold">
            2N
          </div>
          <h1 className="text-2xl font-semibold">Connexion requise</h1>
          <p className="text-gray-600">
            Vous devez vous connecter pour accéder au panneau d'administration.
          </p>

          <Button
            onClick={signInWithGoogle}
            size="lg"
            className="w-full bg-red-600 hover:bg-red-700 flex items-center gap-3"
          >
            <img
              src="https://www.google.com/images/branding/googleg/1x/googleg_standard_color_128dp.png"
              alt="Google"
              className="w-5 h-5"
            />
            Se connecter avec Google
          </Button>
        </div>
      </div>
    );
  }

  // Vérification email autorisé
  const isAdmin = ALLOWED_ADMIN_EMAILS.includes(user.email?.toLowerCase() || "");

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-6 p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-semibold text-red-600">Accès refusé</h1>
          <p className="text-gray-600">
            Cet email n'est pas autorisé à accéder au panneau d'administration.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Connecté avec : <strong>{user.email}</strong>
          </p>

          <div className="flex gap-3">
            <Button variant="outline" onClick={logout}>
              Changer de compte
            </Button>
            <Link href="/">
              <Button>Retour à l'accueil</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Utilisateur autorisé → Affichage du dashboard
  return (
    <SidebarProvider>
      <div className="min-h-screen w-full">
        <Sidebar>
          <SidebarHeader className="p-4 border-b">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 text-white font-bold text-xs">
                2N
              </div>
              <div>
                <p className="font-semibold text-sm">2Nice School</p>
                <p className="text-xs text-gray-500">Administration</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-2">
            <SidebarMenu>
              {adminMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      isActive={isActive}
                      onClick={() => setLocation(item.path)}
                      className="w-full"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-2 border-t">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setLocation("/")}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Retour au site</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton className="w-full">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={user.photoURL || ""} />
                        <AvatarFallback>
                          {user.email?.[0]?.toUpperCase() || "A"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate">{user.email}</span>
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="top" align="start">
                    <DropdownMenuItem onClick={logout}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex-1">
          <header className="flex h-14 items-center gap-4 border-b px-6 lg:hidden">
            <SidebarTrigger />
            <span className="font-semibold">Administration</span>
          </header>
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
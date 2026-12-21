import { usePushTapHandler } from "@/hooks/usePushTapHandler";
import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CrossfadeRoutes from "@/components/CrossfadeRoutes";
import { SidebarProvider, useSidebar } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { AnimatedLogoTrigger } from "@/components/AnimatedLogoTrigger";
import SplashScreen from "@/components/SplashScreen";
import InstallationCinematic from "@/components/InstallationCinematic";
import WelcomeEnergetic from "@/components/WelcomeEnergetic";
import { useAuth } from "@/hooks/useAuth";
import Index from "./pages/Index";
import RepertoirioMusical from "./pages/RepertoirioMusical";
import MinisterialAgenda from "./pages/MinisterialAgenda";
import DirectorReplacements from "./pages/DirectorReplacements";
import Communication from "./pages/Communication";
import Integrantes from "./pages/Integrantes";
import MemberProfile from "./pages/MemberProfile";
import WorshipGroups from "./pages/WorshipGroups";
import Recomendaciones from "./pages/Recomendaciones";
import EventosEspeciales from "./pages/EventosEspeciales";
import SpiritualModule from "./pages/SpiritualModule";
import AdminDashboard from "./pages/AdminDashboard";
import Notificaciones from "./pages/Notificaciones";
import BirthdayModulePage from "./pages/BirthdayModule";
import AboutMinistry from "./pages/AboutMinistry";
import Statutes from "./pages/Statutes";
import VocalTraining from "./pages/VocalTraining";
import MusicalTraining from "./pages/MusicalTraining";
import DanceTraining from "./pages/DanceTraining";
import PersonalAssistant from "./pages/PersonalAssistant";
import MiOutfit from "./pages/MiOutfit";
import Inventory from "./pages/Inventory";
import Finance from "./pages/Finance";
import Polls from "./pages/Polls";
import Votings from "./pages/Votings";

import ScheduledNotifications from "./pages/ScheduledNotifications";
import Settings from "./pages/Settings";
import GroupRehearsal from "./pages/GroupRehearsal";
import RehearsalSession from "./pages/RehearsalSession";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import { AuthProvider } from "./hooks/useAuth";
import { ThemeProvider } from "./hooks/useTheme";
import { ProtectedRoute } from "./components/ProtectedRoute";
import NotificationOverlay from "./components/notifications/NotificationOverlay";
import OverlayManager from "./components/notifications/OverlayManager";
import WomensDayOverlay from "./components/notifications/WomensDayOverlay";
import { useWomensDayTheme } from "./hooks/useWomensDayTheme";
import { useSwipeGesture } from "./hooks/useSwipeGesture";
import { BirthdayOverlay } from "./components/birthday/BirthdayOverlay";
import DirectorReplacementRequestOverlay from "./components/agenda/DirectorReplacementRequestOverlay";
import DirectorReplacementNotificationOverlay from "./components/agenda/DirectorReplacementNotificationOverlay";
import SongChangeOverlay from "./components/songs/SongChangeOverlay";
import { PendingSongNotifications } from "./components/songs/PendingSongNotifications";
import { SwipeIndicator } from "./components/SwipeIndicator";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { BackgroundSyncProvider } from "./components/BackgroundSyncProvider";
import PollActivityNotice from "./components/polls/PollActivityNotice";
import PinkOctoberOverlay from "./components/notifications/PinkOctoberOverlay";

import { useNativeNotificationSync } from "./hooks/useNativeNotificationSync";
import { usePushRegistration } from "./hooks/usePushRegistration";
import "./App.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Keep data in cache for 30 minutes
      staleTime: 30 * 60 * 1000,
      // Cache persists for 1 hour
      gcTime: 60 * 60 * 1000,
      // Don't retry when offline
      retry: (failureCount, error) => {
        if (!navigator.onLine) return false;
        return failureCount < 2;
      },
      // Use cached data when offline
      networkMode: 'offlineFirst',
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});

function HeaderTrigger() {
  return <AnimatedLogoTrigger />;
}

function SidebarLayout() {
  const { setOpenMobile, isMobile } = useSidebar();

  useSwipeGesture({
    onSwipeRight: () => {
      if (isMobile) {
        setOpenMobile(true);
      }
    },
  });

  return null;
}

// Componente que inicializa los servicios de push dentro de la zona protegida
function PushServicesInitializer() {
  // Registrar dispositivo para push notifications (se ejecuta solo cuando hay usuario autenticado)
  usePushRegistration();
  usePushTapHandler();
  // Activar sincronización de notificaciones nativas iOS
  useNativeNotificationSync();
  return null;
}

function FirstLoginWelcome() {
  const { user, userProfile, loading, needsPasswordChange, isApproved } = useAuth();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (loading || !user || !isApproved || needsPasswordChange) return;
    const key = `arcana_welcomed_${user.id}`;
    try {
      if (localStorage.getItem(key) !== "1") {
        setShow(true);
      }
    } catch {}
  }, [user, loading, isApproved, needsPasswordChange]);

  if (!show || !user) return null;

  const name =
    userProfile?.full_name ||
    (user.user_metadata as any)?.full_name ||
    user.email?.split("@")[0] ||
    null;

  return (
    <WelcomeEnergetic
      userName={name}
      onComplete={() => {
        try { localStorage.setItem(`arcana_welcomed_${user.id}`, "1"); } catch {}
        setShow(false);
      }}
    />
  );
}

function AppContent() {
  const { isWomensDay, showOverlay: showWomensDayOverlay, dismissOverlay, themeStyles } = useWomensDayTheme();


  // Apply Women's Day theme styles
  useEffect(() => {
    if (themeStyles) {
      const root = document.documentElement;
      Object.entries(themeStyles).forEach(([key, value]) => {
        root.style.setProperty(key, value as string);
      });
      return () => {
        Object.keys(themeStyles).forEach((key) => {
          root.style.removeProperty(key);
        });
      };
    }
  }, [themeStyles]);

  return (
    <BrowserRouter>
      {/* Overlays específicos que funcionan independientemente */}
      <BirthdayOverlay />
      <DirectorReplacementRequestOverlay />
      <DirectorReplacementNotificationOverlay />
      <SongChangeOverlay />
      <PendingSongNotifications />
      
      {/* Women's Day Overlay */}
      {showWomensDayOverlay && <WomensDayOverlay onClose={dismissOverlay} />}

      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <PushServicesInitializer />
              <BackgroundSyncProvider />
              <FirstLoginWelcome />
              <SidebarProvider defaultOpen={false}>

                <SidebarLayout />
                <SwipeIndicator />
                {/* OverlayManager dentro de la zona protegida para acceder al usuario */}
                <OverlayManager />
                <PollActivityNotice />
                <PinkOctoberOverlay />
                <OfflineIndicator />
                <div className="flex h-screen w-full bg-gray-50 pt-0">
                  <AppSidebar />
                  <div className="flex-1 flex flex-col">
                    <main className="flex-1 overflow-auto bg-gray-50">
                      <CrossfadeRoutes>
                        <Route path="/" element={<Index />} />
                        <Route path="/repertorio" element={<RepertoirioMusical />} />
                        <Route path="/rehearsals" element={<GroupRehearsal />} />
                        <Route path="/rehearsals/:sessionId" element={<RehearsalSession />} />
                        <Route path="/agenda" element={<MinisterialAgenda />} />
                        <Route path="/director-replacements" element={<DirectorReplacements />} />
                        <Route path="/communication" element={<Communication />} />
                        <Route path="/integrantes" element={<Integrantes />} />
                        <Route path="/member/:id" element={<MemberProfile />} />
                        <Route path="/worship-groups" element={<WorshipGroups />} />
                        <Route path="/recomendaciones" element={<Recomendaciones />} />
                        <Route path="/eventos-especiales" element={<EventosEspeciales />} />
                        <Route path="/spiritual" element={<SpiritualModule />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/notificaciones" element={<Notificaciones />} />
                        <Route path="/cumpleanos" element={<BirthdayModulePage />} />
                        <Route path="/vocal-training" element={<VocalTraining />} />
                        <Route path="/musical-training" element={<MusicalTraining />} />
                        <Route path="/dance-training" element={<DanceTraining />} />
                        <Route path="/personal-assistant" element={<PersonalAssistant />} />
                        <Route path="/mi-outfit" element={<MiOutfit />} />
                        
                        <Route path="/inventario" element={<Inventory />} />
                        <Route path="/finanzas" element={<Finance />} />
                        <Route path="/encuestas" element={<Polls />} />
                        <Route path="/votaciones" element={<Votings />} />
                        <Route path="/scheduled-notifications" element={<ScheduledNotifications />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/about" element={<AboutMinistry />} />
                        <Route path="/statutes" element={<Statutes />} />
                        <Route path="*" element={<NotFound />} />
                      </CrossfadeRoutes>
                    </main>
                  </div>
                </div>
              </SidebarProvider>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

const SPLASH_SHOWN_KEY = 'arcana_splash_shown';
const INSTALL_INTRO_KEY = 'arcana_installed_v1';

function App() {
  // Intro cinematográfica: SOLO la primera vez que se instala la app en el dispositivo.
  const [showInstallIntro, setShowInstallIntro] = useState(() => {
    try {
      return localStorage.getItem(INSTALL_INTRO_KEY) !== '1';
    } catch {
      return false;
    }
  });

  // Splash normal: una vez por sesión del navegador.
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem(SPLASH_SHOWN_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleInstallIntroComplete = () => {
    try { localStorage.setItem(INSTALL_INTRO_KEY, '1'); } catch {}
    // También marcamos el splash de sesión como visto: no duplicamos intros.
    try { sessionStorage.setItem(SPLASH_SHOWN_KEY, '1'); } catch {}
    setShowInstallIntro(false);
    setShowSplash(false);
  };

  const handleSplashComplete = () => {
    try { sessionStorage.setItem(SPLASH_SHOWN_KEY, '1'); } catch {}
    setShowSplash(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <NotificationOverlay />
            {showInstallIntro ? (
              <InstallationCinematic onComplete={handleInstallIntroComplete} />
            ) : showSplash ? (
              <SplashScreen onComplete={handleSplashComplete} />
            ) : (
              <AppContent />
            )}
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>

    </QueryClientProvider>
  );
}

export default App;

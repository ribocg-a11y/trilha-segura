import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Redirect, Route, Router, Switch, useLocation } from "wouter";
import { routerBase } from "@/lib/asset-url";
import { syncNavStack } from "@/lib/nav-history";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import LocationAccess from "./components/LocationAccess";
import IdentityGate from "./components/IdentityGate";
import OpeningNotice from "./components/OpeningNotice";
import Home from "./pages/Home";
import Comunicados from "./pages/Comunicados";
import Calendar from "./pages/Calendar";
import CalendarEventPage from "./pages/CalendarEvent";
import Deadlines from "./pages/Deadlines";
import CameraLab from "./pages/CameraLab";
import OfflinePackPage from "./pages/OfflinePack";
import GoldenRules from "./pages/GoldenRules";
import RightOfRefusal from "./pages/RightOfRefusal";
import Fatigue from "./pages/Fatigue";
import Documents from "./pages/Documents";
import DocumentDetail from "./pages/DocumentDetail";
import Systems from "./pages/Systems";
import Mobilizacao from "./pages/Mobilizacao";
import Checklists from "./pages/Checklists";
import ChecklistDetail from "./pages/ChecklistDetail";
import Help from "./pages/Help";
import Emergency from "./pages/Emergency";
import Glossary from "./pages/Glossary";
import Library from "./pages/Library";
import LibraryTheme from "./pages/LibraryTheme";
import History from "./pages/History";
import Routines from "./pages/Routines";
import Profile from "./pages/Profile";
import Editor from "./pages/Editor";
import Admin from "./pages/Admin";
import AdminGate from "./components/AdminGate";
import FrontMap from "./pages/FrontMap";
import FrontCheckin from "./pages/FrontCheckin";

function NavTracker() {
  const [location] = useLocation();
  const [, setNavStack] = useState<string[]>([]);

  useEffect(() => {
    setNavStack(syncNavStack(location));
    window.scrollTo(0, 0);
  }, [location]);

  return null;
}

function AppRouter() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/comunicados"} component={Comunicados} />
      <Route path={"/buscar"}>{() => <Redirect to="/" />}</Route>
      <Route path={"/calendario"} component={Calendar} />
      <Route path={"/calendario/:eventId"} component={CalendarEventPage} />
      <Route path={"/prazos"} component={Deadlines} />
      <Route path={"/checkin"} component={FrontCheckin} />
      <Route path={"/mapa"}>{() => <Redirect to="/admin/mapa" />}</Route>
      <Route path={"/camera-lab"} component={CameraLab} />
      <Route path={"/offline"} component={OfflinePackPage} />
      <Route path={"/regras-de-ouro"} component={GoldenRules} />
      <Route path={"/direito-de-recusa"} component={RightOfRefusal} />
      <Route path={"/fadiga"} component={Fatigue} />
      <Route path={"/documentos"} component={Documents} />
      <Route path={"/documentos/:documentId"} component={DocumentDetail} />
      <Route path={"/sistemas"} component={Systems} />
      <Route path={"/mobilizacao"} component={Mobilizacao} />
      <Route path={"/checklists"} component={Checklists} />
      <Route path={"/checklists/:checklistId"} component={ChecklistDetail} />
      <Route path={"/ajuda"} component={Help} />
      <Route path={"/emergencia"} component={Emergency} />
      <Route path={"/siglas"} component={Glossary} />
      <Route path={"/biblioteca"} component={Library} />
      <Route path={"/biblioteca/:themeId"} component={LibraryTheme} />
      <Route path={"/historico"} component={History} />
      <Route path={"/minhas-rotinas"} component={Routines} />
      <Route path={"/perfil"} component={Profile} />
      <Route path={"/editor"}>{() => <AdminGate><Editor /></AdminGate>}</Route>
      <Route path={"/admin/mapa"}>{() => <AdminGate><FrontMap /></AdminGate>}</Route>
      <Route path={"/admin"}>{() => <AdminGate><Admin /></AdminGate>}</Route>
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-center" offset={16} />
          <IdentityGate>
            <LocationAccess />
            <Router base={routerBase()}>
              <NavTracker />
              <OpeningNotice />
              <AppRouter />
            </Router>
          </IdentityGate>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

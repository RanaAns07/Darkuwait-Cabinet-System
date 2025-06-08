import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { materialConfig } from "./config/cabinetConfig";
import Root from "./Root";
import { useIndexStore } from "./store/indexSlice";
import { getAllDesignModels } from "./api/modelApi"
import { Loader } from "./threejs_components/loader/Loader";
import OrientationLock from "./components/OrientationLock"; 
import AuthModal from "./components/AuthModal";
import AccountPanel from "./components/AccountPanel";
import { getUserData } from "./helpers/jwtHelper";
import Terms from "./components/Terms";
import "./components/Login.css";
import "./components/Terms.css";
import { useModelStore } from "./store/modelSlice";

let flag = false;
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function App() {
  // Authentication state
  const [user, setUser] = useState<any>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showAccountPanel, setShowAccountPanel] = useState<boolean>(false);
  const [pendingPayment, setPendingPayment] = useState<boolean>(false);

  // Redirect to website function
  const handleRedirectToWebsite = () => {
    window.location.href = 'https://dar-kuwait.com';
  };

  // Handler wenn Payment Auth braucht
  const handlePaymentAuthRequired = () => {
    const backupData = {
      models: useModelStore.getState().droppedModel,
      placed: useIndexStore.getState().placedModels
    };
    
    // ✅ DEBUG
    console.log("🔄 BACKUP wird erstellt:", backupData);
    console.log("📦 Models Count:", backupData.models?.length);
    
    sessionStorage.setItem('paymentBackup', JSON.stringify(backupData));
    
    setPendingPayment(true);
    setShowAuthModal(true);
  };

  // Person-Icon Click Handler
  const handlePersonIconClick = () => {
    if (user) {
      setShowAccountPanel(true);
    } else {
      setShowAuthModal(true);
    }
  };

  // Login Success Handler
  const handleLoginSuccess = (userData: any) => {
    setUser(userData);
    setShowAuthModal(false);
    
    if (pendingPayment) {
      setPendingPayment(false);
      
      const backup = sessionStorage.getItem('paymentBackup');
      
      // ✅ DEBUG
      console.log("🔍 BACKUP gefunden:", !!backup);
      console.log("📦 BACKUP Inhalt:", backup);
      
      if (backup) {
        const data = JSON.parse(backup);
        
        console.log("🔄 RESTORE wird ausgeführt:", data);
        console.log("📦 Models beim Restore:", data.models?.length);
        
        const setDroppedModel = useModelStore.getState().setDroppedModel;
        const setPlacedModels = useIndexStore.getState().setPlacedModels;
        
        setDroppedModel(data.models);
        setPlacedModels(data.placed);
        
        // ✅ Nach Restore prüfen
        setTimeout(() => {
          const currentModels = useModelStore.getState().droppedModel;
          console.log("✅ Models nach Restore:", currentModels?.length);
        }, 100);
        
        sessionStorage.removeItem('paymentBackup');
      }
      
      setTimeout(() => {
        const event = new CustomEvent('retryPayment');
        window.dispatchEvent(event);
      }, 100);
    }
  };

  // Logout Handler
  const handleLogout = () => {
    document.cookie = "jwt=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setUser(null);
    setShowAccountPanel(false);
  };

  useEffect(() => {
    const checkAuth = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const urlUserId = urlParams.get('userid');
      
      const userData = getUserData();
      
      if (userData) {
        const token = document.cookie
          .split("; ")
          .find(row => row.startsWith("jwt="))
          ?.split("=")[1];
        
        if (!urlUserId || urlUserId !== userData.sub) {
          window.location.href = window.location.pathname + "?userid=" + userData.sub;
          return;
        }
        
        setUser({
          token,
          userId: userData.sub,
          name: (userData as any).name || (userData as any).userName || userData.sub
        });
      } else if (urlUserId) {
        window.location.href = window.location.pathname;
        return;
      }
      
      setIsAuthChecking(false);
    };

    checkAuth();
  }, []);

  // PWA stuff
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });
  }, []);

  const setCABINET_ITEMS = useIndexStore((select: any) => select.setCABINET_ITEMS);
  const setMATERIAL_ITEMS = useIndexStore((select: any) => select.setMATERIAL_ITEMS);
  const [isInitialLoading, setIsInitialLoading] = useState(false);

  const cabinetConfig = async () => {
    setIsInitialLoading(true);
    try {
      const designModels = await getAllDesignModels();
      const materialList = await materialConfig();
      
      setMATERIAL_ITEMS(materialList);
      setCABINET_ITEMS(designModels);
      
      return designModels;
    } catch (error) {
      console.error("Error in cabinetConfig:", error);
    } finally {
      setIsInitialLoading(false);
    }
  };

  // Lade Daten sofort
  useEffect(() => {
    if (flag === false) {
      flag = true;
      cabinetConfig();
    }
  }, []);

  // Event Listener für Payment Auth
  useEffect(() => {
    window.addEventListener('paymentAuthRequired', handlePaymentAuthRequired);
    return () => {
      window.removeEventListener('paymentAuthRequired', handlePaymentAuthRequired);
    };
  }, []);

  // Loading Screen
  if (isAuthChecking) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-slate-700 mb-2">Loading...</h2>
          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
            <div className="bg-[#286d7c] h-full w-1/2 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      {/* Person-Icon oben rechts */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000
      }}>
        <button 
          onClick={handlePersonIconClick}
          style={{
            background: '#286d7c',
            border: 'none',
            borderRadius: '50%',
            width: '50px',
            height: '50px',
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        </button>
      </div>

      {/* AuthModal */}
      {showAuthModal && (
        <AuthModal 
          onRedirect={handleRedirectToWebsite}
          onClose={() => {
            setShowAuthModal(false);
            setPendingPayment(false);
          }}
          onLoginSuccess={handleLoginSuccess}
          showPaymentMessage={pendingPayment}
        />
      )}

      {/* Account Panel */}
      {showAccountPanel && (
        <AccountPanel 
          user={user}
          onClose={() => setShowAccountPanel(false)}
          onLogout={handleLogout}
        />
      )}
      
      <Routes>
        <Route path="/terms" element={<Terms />} />
        <Route path="/" element={
          <OrientationLock>
            <Root isInitialLoading={isInitialLoading} />
          </OrientationLock>  
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
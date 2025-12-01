import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { io } from 'socket.io-client';

// Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import IdentityModule from './pages/IdentityModule';
import ThreatPredictionModule from './pages/ThreatPredictionModule';
import DeepfakeDefenseModule from './pages/DeepfakeDefenseModule';
import DataCloakingModule from './pages/DataCloakingModule';
import PaymentsModule from './pages/PaymentsModule';
import AIFirewallModule from './pages/AIFirewallModule';
import DeviceMeshModule from './pages/DeviceMeshModule';
import DigitalDNAModule from './pages/DigitalDNAModule';
import ShadowMonitorModule from './pages/ShadowMonitorModule';
import PolicyTranslatorModule from './pages/PolicyTranslatorModule';
import IdentityContinuityModule from './pages/IdentityContinuityModule';
import TrustEngineModule from './pages/TrustEngineModule';
import EncryptionModule from './pages/EncryptionModule';
import EnterpriseModule from './pages/EnterpriseModule';

// Hooks
import { useAuth } from './hooks/useAuth';
import { useWebSocket } from './hooks/useWebSocket';

// Utils
import { cn } from './utils/cn';

const queryClient = new QueryClient();

function App() {
  const { user, login, logout } = useAuth();
  const { socket, isConnected } = useWebSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);

  // Listen for real-time alerts
  useEffect(() => {
    if (socket && user) {
      socket.emit('subscribe-threats');
      
      socket.on('threat-alert', (threats) => {
        setAlerts(prev => [...threats, ...prev].slice(0, 5));
      });

      return () => {
        socket.off('threat-alert');
      };
    }
  }, [socket, user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 max-w-md w-full mx-4">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-white mb-2">
              🔐 Personal Quantum Shield
            </h1>
            <p className="text-gray-300">Advanced Cybersecurity OS</p>
          </div>
          <LoginForm onLogin={login} />
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-900 text-white">
          <Toaster position="top-right" />
          
          <div className="flex">
            <Sidebar 
              open={sidebarOpen} 
              setOpen={setSidebarOpen}
              user={user}
              alerts={alerts}
            />
            
            <div className="flex-1 flex flex-col lg:ml-64">
              <Header 
                user={user}
                alerts={alerts}
                onLogout={logout}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
              />
              
              <main className="flex-1 overflow-y-auto bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/identity" element={<IdentityModule />} />
                    <Route path="/threat-prediction" element={<ThreatPredictionModule />} />
                    <Route path="/deepfake-defense" element={<DeepfakeDefenseModule />} />
                    <Route path="/data-cloaking" element={<DataCloakingModule />} />
                    <Route path="/payments" element={<PaymentsModule />} />
                    <Route path="/ai-firewall" element={<AIFirewallModule />} />
                    <Route path="/device-mesh" element={<DeviceMeshModule />} />
                    <Route path="/digital-dna" element={<DigitalDNAModule />} />
                    <Route path="/shadow-monitor" element={<ShadowMonitorModule />} />
                    <Route path="/policy-translator" element={<PolicyTranslatorModule />} />
                    <Route path="/identity-continuity" element={<IdentityContinuityModule />} />
                    <Route path="/trust-engine" element={<TrustEngineModule />} />
                    <Route path="/encryption" element={<EncryptionModule />} />
                    <Route path="/enterprise" element={<EnterpriseModule />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </div>
              </main>
            </div>
          </div>

          {/* Real-time Status Indicator */}
          <div className={cn(
            "fixed bottom-4 right-4 z-50 px-3 py-2 rounded-full text-sm font-medium transition-all",
            isConnected ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"
          )}>
            <div className="flex items-center space-x-2">
              <div className={cn(
                "w-2 h-2 rounded-full",
                isConnected ? "bg-green-400" : "bg-red-400"
              )} />
              <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
            </div>
          </div>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

const LoginForm = ({ onLogin }) => {
  const [email, setEmail] = useState('admin@pqs.com');
  const [password, setPassword] = useState('pqs2025!');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="Enter your email"
          required
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="Enter your password"
          required
        />
      </div>
      
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-all transform hover:scale-105"
      >
        Access Quantum Shield
      </button>
    </form>
  );
};

export default App;
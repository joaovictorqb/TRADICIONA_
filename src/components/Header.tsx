import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Truck, 
  History, 
  Settings, 
  LayoutDashboard, 
  Volume2, 
  VolumeX, 
  PlusCircle, 
  Wifi, 
  WifiOff, 
  CheckCircle2, 
  AlertCircle,
  RefreshCw,
  Printer
} from 'lucide-react';
import { OrderPlatform, SystemSettings, Order } from '../types/index.ts';
import { soundManager } from '../utils/audio.ts';

interface HeaderProps {
  activeTab: 'dashboard' | 'kanban' | 'expedition' | 'history' | 'settings';
  setActiveTab: (tab: 'dashboard' | 'kanban' | 'expedition' | 'history' | 'settings') => void;
  orders: Order[];
  settings: SystemSettings;
  onUpdateSettings: (newSettings: Partial<SystemSettings>) => void;
  onSimulateOrder: (platform: OrderPlatform, type: string) => Promise<void>;
  isRealtimeConnected: boolean;
  realtimeStatus?: 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED';
  onManualRefresh: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  orders,
  settings,
  onUpdateSettings,
  onSimulateOrder,
  isRealtimeConnected,
  realtimeStatus = isRealtimeConnected ? 'CONNECTED' : 'DISCONNECTED',
  onManualRefresh
}) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [showSimMenu, setShowSimMenu] = useState(false);

  const newOrdersCount = orders.filter(o => o.status === 'NOVO').length;
  const inPrepCount = orders.filter(o => o.status === 'EM_PREPARACAO').length;
  const readyCount = orders.filter(o => o.status === 'PRONTO' || o.status === 'EXPEDICAO').length;

  const toggleSound = () => {
    const nextVal = !settings.soundAlertsEnabled;
    onUpdateSettings({ soundAlertsEnabled: nextVal });
    soundManager.setEnabled(nextVal);
    if (nextVal) {
      soundManager.playStatusChange();
    }
  };

  const handleSimulate = async (platform: OrderPlatform, type: string) => {
    setIsSimulating(true);
    setShowSimMenu(false);
    try {
      await onSimulateOrder(platform, type);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <header className="bg-black border-b border-zinc-800 sticky top-0 z-40 text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo & Live indicator */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center shadow-lg shadow-red-950 font-black text-lg text-white tracking-tighter">
              TA
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg tracking-tight uppercase text-zinc-100">
                  {settings.restaurantName || "Tradição Amazonense"}
                </h1>
                <span className="bg-red-600/30 text-red-400 text-xs px-2 py-0.5 rounded font-mono font-bold border border-red-500/40 shrink-0">
                  DELIVERY
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="truncate max-w-[200px] sm:max-w-md font-medium text-zinc-300">Central de Pedidos & Expedição</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-zinc-600"></span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  {realtimeStatus === 'CONNECTED' ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      TEMPO REAL
                    </span>
                  ) : realtimeStatus === 'RECONNECTING' ? (
                    <span className="text-amber-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                      RECONECTANDO...
                    </span>
                  ) : (
                    <span className="text-amber-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                      POLLING (BACKUP)
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="hidden md:flex items-center gap-1 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-zinc-800 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('kanban')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all relative ${
                activeTab === 'kanban'
                  ? 'bg-red-600 text-white shadow-lg shadow-red-950/50'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Pedidos</span>
              {newOrdersCount > 0 && (
                <span className="bg-white text-red-600 text-[10px] font-black px-1.5 py-0.2 rounded-full animate-bounce">
                  {newOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('expedition')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all relative ${
                activeTab === 'expedition'
                  ? 'bg-zinc-800 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>Expedição</span>
              {readyCount > 0 && (
                <span className="bg-emerald-500 text-black text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  {readyCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'history'
                  ? 'bg-zinc-800 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Histórico</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'settings'
                  ? 'bg-zinc-800 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Configurações</span>
            </button>
          </nav>

          {/* Quick Actions & Status */}
          <div className="flex items-center gap-2">
            
            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              title={settings.soundAlertsEnabled ? "Som Ativado (Clique para mutar)" : "Som Desativado (Clique para ativar)"}
              className={`p-2 rounded-lg border transition-colors ${
                settings.soundAlertsEnabled
                  ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {settings.soundAlertsEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Manual Refresh */}
            <button
              onClick={onManualRefresh}
              title="Atualizar lista agora"
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Quick Simulate Order Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowSimMenu(!showSimMenu)}
                disabled={isSimulating}
                className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold shadow-md shadow-red-950 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Simular Pedido</span>
              </button>

              {showSimMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-2 py-1.5 text-[11px] font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                    Simular Pedido Externo
                  </div>
                  <div className="py-1 space-y-1">
                    <button
                      onClick={() => handleSimulate('WHATSAPP', 'BURGER')}
                      className="w-full text-left px-2.5 py-2 text-xs rounded-lg hover:bg-zinc-800 flex items-center justify-between text-zinc-200"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        WhatsApp (Catálogo / Bot)
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono">#Oficial</span>
                    </button>

                    <button
                      onClick={() => handleSimulate('IFOOD', 'BURGER')}
                      className="w-full text-left px-2.5 py-2 text-xs rounded-lg hover:bg-zinc-800 flex items-center justify-between text-zinc-200"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                        iFood (Burger Artesanal)
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">#Novo</span>
                    </button>

                    <button
                      onClick={() => handleSimulate('IFOOD', 'PIZZA')}
                      className="w-full text-left px-2.5 py-2 text-xs rounded-lg hover:bg-zinc-800 flex items-center justify-between text-zinc-200"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                        iFood (Pizza Marguerita)
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">#Novo</span>
                    </button>

                    <button
                      onClick={() => handleSimulate('99FOOD', 'BURGER')}
                      className="w-full text-left px-2.5 py-2 text-xs rounded-lg hover:bg-zinc-800 flex items-center justify-between text-zinc-200"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                        99Food (Combo Smash)
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">#Novo</span>
                    </button>

                    <button
                      onClick={() => handleSimulate('AIQFOME', 'ACAI')}
                      className="w-full text-left px-2.5 py-2 text-xs rounded-lg hover:bg-zinc-800 flex items-center justify-between text-zinc-200"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                        Aiqfome (Açaí 700ml)
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">#Novo</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-zinc-800 text-xs">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-red-500 font-bold' : 'text-zinc-400'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dash</span>
          </button>
          <button
            onClick={() => setActiveTab('kanban')}
            className={`flex flex-col items-center gap-1 relative ${activeTab === 'kanban' ? 'text-red-500 font-bold' : 'text-zinc-400'}`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Pedidos</span>
            {newOrdersCount > 0 && (
              <span className="absolute -top-1 right-2 bg-red-600 text-white text-[9px] px-1 rounded-full">
                {newOrdersCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('expedition')}
            className={`flex flex-col items-center gap-1 relative ${activeTab === 'expedition' ? 'text-red-500 font-bold' : 'text-zinc-400'}`}
          >
            <Truck className="w-4 h-4" />
            <span>Expedição</span>
            {readyCount > 0 && (
              <span className="absolute -top-1 right-2 bg-emerald-500 text-black text-[9px] px-1 rounded-full font-bold">
                {readyCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'history' ? 'text-red-500 font-bold' : 'text-zinc-400'}`}
          >
            <History className="w-4 h-4" />
            <span>Histórico</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'settings' ? 'text-red-500 font-bold' : 'text-zinc-400'}`}
          >
            <Settings className="w-4 h-4" />
            <span>Config</span>
          </button>
        </div>

      </div>
    </header>
  );
};

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { KanbanView } from './components/KanbanView.tsx';
import { ExpeditionView } from './components/ExpeditionView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { OrderDetailsModal } from './components/OrderDetailsModal.tsx';
import { PrintSlipModal } from './components/PrintSlipModal.tsx';
import { Order, OrderStatus, OrderPlatform, SystemSettings } from './types/index.ts';
import { initialSettings, initialOrders } from './server/db.ts';
import { soundManager } from './utils/audio.ts';
import { useSupabaseRealtime } from './hooks/useSupabaseRealtime.ts';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'kanban' | 'expedition' | 'history' | 'settings'>('kanban');
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [settings, setSettings] = useState<SystemSettings>(initialSettings);
  const [selectedOrderForDetails, setSelectedOrderForDetails] = useState<Order | null>(null);
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState<Order | null>(null);

  // Fetch initial orders & settings
  const fetchInitialData = useCallback(async () => {
    try {
      const [ordersRes, settingsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/settings')
      ]);

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData);
      }

      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSettings(settingsData);
        soundManager.setEnabled(settingsData.soundAlertsEnabled ?? true);
      }
    } catch (err) {
      console.warn('Using local fallback state:', err);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // Real-time listener: Supabase Subscriptions (with automatic SSE & adaptive polling fallback)
  const handleRealtimeNewOrder = useCallback((newOrder: Order) => {
    setOrders(prev => {
      const exists = prev.some(o => o.id === newOrder.id || (o.externalOrderId === newOrder.externalOrderId && o.platform === newOrder.platform));
      if (exists) return prev;
      return [newOrder, ...prev];
    });
  }, []);

  const handleRealtimeUpdateOrder = useCallback((updatedOrder: Order) => {
    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    setSelectedOrderForDetails(curr => curr?.id === updatedOrder.id ? updatedOrder : curr);
    setSelectedOrderForPrint(curr => curr?.id === updatedOrder.id ? updatedOrder : curr);
  }, []);

  const handleRealtimeSettingsUpdate = useCallback((newSettings: SystemSettings) => {
    setSettings(newSettings);
    soundManager.setEnabled(newSettings.soundAlertsEnabled ?? true);
  }, []);

  const { realtimeStatus, activeChannelType } = useSupabaseRealtime({
    onNewOrder: handleRealtimeNewOrder,
    onUpdateOrder: handleRealtimeUpdateOrder,
    onCancelOrder: handleRealtimeUpdateOrder,
    onSettingsUpdate: handleRealtimeSettingsUpdate
  });

  // Secondary Polling Heartbeat
  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetch('/api/orders')
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data) setOrders(data);
        })
        .catch(() => {});
    }, realtimeStatus === 'CONNECTED' ? 20000 : 6000);

    return () => clearInterval(pollInterval);
  }, [realtimeStatus]);

  // Update order status handler
  const handleUpdateStatus = async (id: string, newStatus: OrderStatus, actor?: string, note?: string) => {
    try {
      const res = await fetch(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, actor, note })
      });

      if (!res.ok) {
        const err = await res.json();
        alert(`Não foi possível alterar o status: ${err.error || 'Erro desconhecido'}`);
        return;
      }

      const data = await res.json();
      if (data.order) {
        setOrders(prev => prev.map(o => o.id === id ? data.order : o));
        if (newStatus === 'CANCELADO' || newStatus === 'REJEITADO') {
          soundManager.playWarningAlert();
        } else {
          soundManager.playStatusChange();
        }
      }
    } catch (err: any) {
      alert(`Falha de rede ao atualizar status: ${err.message}`);
    }
  };

  // Update Settings handler
  const handleUpdateSettings = async (newSettings: Partial<SystemSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings)
    });

    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
    }
  };

  // Integration Test Handler
  const handleTestIntegration = async (platform: OrderPlatform) => {
    const res = await fetch(`/api/integrations/${platform}/test`, {
      method: 'POST'
    });
    return res.json();
  };

  // Simulate Order Handler
  const handleSimulateOrder = async (platform: OrderPlatform, type: string) => {
    const res = await fetch('/api/simulate-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform, itemType: type })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.order) {
        setOrders(prev => [data.order, ...prev.filter(o => o.id !== data.order.id)]);
        soundManager.playNewOrderChime();
      }
    }
  };

  // Confirm Print Handler
  const handleConfirmPrint = async (orderId: string, paperWidth: '58mm' | '80mm', targetSection: 'TODOS' | 'COZINHA' | 'EXPEDICAO' | 'CLIENTE') => {
    const res = await fetch(`/api/orders/${orderId}/print`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paperWidth, targetSection, triggeredBy: 'MANUAL' })
    });

    if (res.ok) {
      const data = await res.json();
      if (data.order) {
        setOrders(prev => prev.map(o => o.id === orderId ? data.order : o));
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col font-sans antialiased selection:bg-red-600 selection:text-white">
      
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        orders={orders}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onSimulateOrder={handleSimulateOrder}
        isRealtimeConnected={realtimeStatus === 'CONNECTED'}
        realtimeStatus={realtimeStatus}
        onManualRefresh={fetchInitialData}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        
        {activeTab === 'dashboard' && (
          <DashboardView
            orders={orders}
            settings={settings}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onOpenDetails={(order) => setSelectedOrderForDetails(order)}
          />
        )}

        {activeTab === 'kanban' && (
          <KanbanView
            orders={orders}
            onUpdateStatus={handleUpdateStatus}
            onOpenPrint={(order) => setSelectedOrderForPrint(order)}
            onOpenDetails={(order) => setSelectedOrderForDetails(order)}
          />
        )}

        {activeTab === 'expedition' && (
          <ExpeditionView
            orders={orders}
            onUpdateStatus={handleUpdateStatus}
            onOpenPrint={(order) => setSelectedOrderForPrint(order)}
            onOpenDetails={(order) => setSelectedOrderForDetails(order)}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            orders={orders}
            onOpenPrint={(order) => setSelectedOrderForPrint(order)}
            onOpenDetails={(order) => setSelectedOrderForDetails(order)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onTestIntegration={handleTestIntegration}
            onSimulateOrder={handleSimulateOrder}
          />
        )}

      </main>

      {/* Order Details Modal */}
      <OrderDetailsModal
        order={selectedOrderForDetails}
        onClose={() => setSelectedOrderForDetails(null)}
        onUpdateStatus={handleUpdateStatus}
        onOpenPrint={(order) => {
          setSelectedOrderForDetails(null);
          setSelectedOrderForPrint(order);
        }}
      />

      {/* Thermal Print Slip Modal */}
      <PrintSlipModal
        order={selectedOrderForPrint}
        settings={settings}
        onClose={() => setSelectedOrderForPrint(null)}
        onConfirmPrint={handleConfirmPrint}
      />

      {/* Minimal Footer */}
      <footer className="border-t border-zinc-900 py-3 text-center text-xs text-zinc-600 print:hidden select-none">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2">
          <span>Central de Pedidos Delivery • Food Service OS</span>
          <span className="font-mono text-[11px]">iFood • 99Food • Aiqfome Adapter Engine v2.4</span>
        </div>
      </footer>

    </div>
  );
}

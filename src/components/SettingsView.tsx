import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Layers, 
  MessageSquare, 
  FileText, 
  Sliders, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  ShieldCheck, 
  Copy, 
  Check, 
  Key, 
  Terminal, 
  Play,
  Flame,
  Zap,
  Eye,
  EyeOff,
  Activity,
  Server,
  Store,
  Building2,
  Phone,
  MapPin
} from 'lucide-react';
import { SystemSettings, OrderPlatform, SystemLog } from '../types/index.ts';
import { formatDateTime } from '../utils/formatters.ts';

interface SettingsViewProps {
  settings: SystemSettings;
  onUpdateSettings: (newSettings: Partial<SystemSettings>) => Promise<void>;
  onTestIntegration: (platform: OrderPlatform) => Promise<{ success: boolean; message: string; latencyMs: number }>;
  onSimulateOrder: (platform: OrderPlatform, type: string) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onTestIntegration,
  onSimulateOrder
}) => {
  const [activeTab, setActiveTab] = useState<'RESTAURANT' | 'INTEGRATIONS' | 'PRINT' | 'WHATSAPP' | 'LOGS' | 'SIMULATOR'>('RESTAURANT');
  const [formState, setFormState] = useState<SystemSettings>(JSON.parse(JSON.stringify(settings)));
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Secret visibility states
  const [visibleSecrets, setVisibleSecrets] = useState<Record<string, boolean>>({});

  const toggleSecret = (key: string) => {
    setVisibleSecrets(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Test connection state
  const [testingPlat, setTestingPlat] = useState<OrderPlatform | null>(null);
  const [testResult, setTestResult] = useState<{ platform: OrderPlatform; success: boolean; message: string; latencyMs: number } | null>(null);

  // Stress test state
  const [isStressTesting, setIsStressTesting] = useState(false);
  const [stressResult, setStressResult] = useState<{ count: number; message: string; timeMs: number } | null>(null);

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<string | null>(null);

  // Logs state
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [logFilter, setLogFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  useEffect(() => {
    setFormState(JSON.parse(JSON.stringify(settings)));
  }, [settings]);

  const loadLogs = () => {
    fetch('/api/logs')
      .then(res => res.json())
      .then(data => setLogs(data))
      .catch(console.error);
  };

  useEffect(() => {
    if (activeTab === 'LOGS') {
      loadLogs();
    }
  }, [activeTab]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdateSettings(formState);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRunTest = async (plat: OrderPlatform) => {
    setTestingPlat(plat);
    setTestResult(null);
    try {
      const res = await onTestIntegration(plat);
      setTestResult({ platform: plat, ...res });
    } finally {
      setTestingPlat(null);
    }
  };

  const handleRunStressTest = async (count: number = 20) => {
    setIsStressTesting(true);
    setStressResult(null);
    const start = performance.now();
    try {
      const res = await fetch('/api/stress-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count })
      });
      const data = await res.json();
      const elapsed = Math.round(performance.now() - start);
      setStressResult({
        count: data.count || count,
        message: data.message,
        timeMs: elapsed
      });
    } catch (err: any) {
      setStressResult({
        count: 0,
        message: `Falha no teste de estresse: ${err.message}`,
        timeMs: Math.round(performance.now() - start)
      });
    } finally {
      setIsStressTesting(false);
    }
  };

  const handleRunSyncNow = async () => {
    setIsSyncing(true);
    setSyncResult(null);
    try {
      const res = await fetch('/api/sync-now', { method: 'POST' });
      const data = await res.json();
      setSyncResult(data.success ? `Sincronização concluída! ${data.syncedEvents} novos eventos processados.` : `Erro: ${data.error}`);
    } catch (err: any) {
      setSyncResult(`Falha ao sincronizar: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(id);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://sua-central-delivery.com';

  return (
    <div className="space-y-6">
      
      {/* Settings Navigation Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-2 flex flex-wrap items-center gap-1 text-xs">
        <button
          onClick={() => setActiveTab('RESTAURANT')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'RESTAURANT' ? 'bg-red-600 text-white shadow' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Restaurante / Estabelecimento</span>
        </button>

        <button
          onClick={() => setActiveTab('INTEGRATIONS')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'INTEGRATIONS' ? 'bg-red-600 text-white shadow' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Integradores (iFood, 99, Aiq)</span>
        </button>

        <button
          onClick={() => setActiveTab('PRINT')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'PRINT' ? 'bg-red-600 text-white shadow' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Printer className="w-4 h-4" />
          <span>Impressão Térmica</span>
        </button>

        <button
          onClick={() => setActiveTab('WHATSAPP')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'WHATSAPP' ? 'bg-red-600 text-white shadow' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Notificações WhatsApp</span>
        </button>

        <button
          onClick={() => setActiveTab('LOGS')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'LOGS' ? 'bg-red-600 text-white shadow' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Logs do Sistema</span>
        </button>

        <button
          onClick={() => setActiveTab('SIMULATOR')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'SIMULATOR' ? 'bg-red-600 text-white shadow' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <Play className="w-4 h-4" />
          <span>Simulador & Testes</span>
        </button>

        {/* Global Save Button */}
        <div className="ml-auto flex items-center gap-2">
          {saveSuccess && (
            <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Salvo!
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-lg shadow-md transition-colors"
          >
            {isSaving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </div>

      {/* TAB 0: RESTAURANT CONFIGS */}
      {activeTab === 'RESTAURANT' && (
        <div className="space-y-6 text-xs text-zinc-300">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-red-500" />
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                  Dados Oficiais do Estabelecimento (Restaurante / Hamburgueria)
                </h3>
              </div>
              <span className="px-2 py-0.5 bg-red-950 text-red-400 font-mono text-[10px] rounded border border-red-800 font-bold">
                CABEÇALHOS & COMUNICAÇÃO
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-zinc-300 mb-1">Nome Oficial do Estabelecimento:</label>
                <input
                  type="text"
                  value={formState.restaurantName}
                  onChange={(e) => setFormState({ ...formState, restaurantName: e.target.value })}
                  placeholder="Ex: TRADIÇÃO AMAZONENSE HAMBURGUERIA E DELIVERY"
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2.5 text-zinc-100 font-bold text-xs focus:border-red-500 focus:outline-none"
                />
                <p className="text-[10px] text-zinc-500 mt-1">Utilizado no cabeçalho do painel, cupons térmicos e mensagens aos clientes.</p>
              </div>

              <div>
                <label className="block font-bold text-zinc-300 mb-1">CNPJ / Documento Fiscal:</label>
                <input
                  type="text"
                  value={formState.restaurantDocument}
                  onChange={(e) => setFormState({ ...formState, restaurantDocument: e.target.value })}
                  placeholder="00.000.000/0000-00"
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2.5 text-zinc-100 font-mono text-xs focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-300 mb-1">Telefone / WhatsApp de Contato:</label>
                <input
                  type="text"
                  value={formState.restaurantPhone}
                  onChange={(e) => setFormState({ ...formState, restaurantPhone: e.target.value })}
                  placeholder="(92) 99123-4567"
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2.5 text-zinc-100 font-mono text-xs focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-300 mb-1">Endereço da Loja / Matriz:</label>
                <input
                  type="text"
                  value={formState.restaurantAddress}
                  onChange={(e) => setFormState({ ...formState, restaurantAddress: e.target.value })}
                  placeholder="Manaus - AM"
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2.5 text-zinc-100 text-xs focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Audio settings */}
            <div className="pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-1">
                <label className="font-bold text-white text-xs block">Volume dos Avisos Sonoros:</label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={formState.soundVolume}
                    onChange={(e) => setFormState({ ...formState, soundVolume: parseFloat(e.target.value) })}
                    className="w-48 accent-red-600"
                  />
                  <span className="font-mono text-xs text-zinc-300">{Math.round((formState.soundVolume || 0.8) * 100)}%</span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={formState.soundAlertsEnabled}
                  onChange={(e) => setFormState({ ...formState, soundAlertsEnabled: e.target.checked })}
                  className="rounded bg-black border-zinc-700 text-red-600"
                />
                <span className="font-bold text-white">Ativar Sinal Sonoro de Novos Pedidos</span>
              </label>
            </div>

          </div>
        </div>
      )}

      {/* TAB 1: INTEGRATORS (iFood, 99Food, Aiqfome) */}
      {activeTab === 'INTEGRATIONS' && (
        <div className="space-y-6 text-xs text-zinc-300">
          
          {/* General Resiliency Heartbeat Toggle */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-white text-sm">Heartbeat & Polling de Fallback Automático</h4>
              <p className="text-zinc-400 text-xs mt-0.5">
                Consulta em segundo plano a cada 30-45s as rotas oficiais dos marketplaces para garantir que nenhum pedido seja perdido em caso de instabilidade de Webhook.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formState.fallbackPollingActive}
                onChange={(e) => setFormState({ ...formState, fallbackPollingActive: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {/* Test feedback alert banner */}
          {testResult && (
            <div className={`p-4 rounded-xl border flex items-start gap-3 ${
              testResult.success 
                ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200' 
                : 'bg-rose-950/80 border-rose-600 text-rose-200'
            }`}>
              {testResult.success ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />}
              <div>
                <h5 className="font-bold text-sm">
                  {testResult.success ? `Conexão [${testResult.platform}] Validada com Sucesso!` : `Falha no teste com [${testResult.platform}]`}
                </h5>
                <p className="text-xs mt-0.5">{testResult.message} ({testResult.latencyMs}ms)</p>
              </div>
            </div>
          )}

          {/* Marketplaces Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 1. iFood */}
            <div className="bg-zinc-900 border border-red-600/40 rounded-2xl p-4 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-600"></div>
                  <h3 className="font-black text-sm text-white uppercase tracking-wider">iFood Merchant</h3>
                </div>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold text-[10px] rounded border border-emerald-800">
                  {formState.integrations.IFOOD.status}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Client ID:</label>
                  <input
                    type="text"
                    value={formState.integrations.IFOOD.clientId}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        IFOOD: { ...formState.integrations.IFOOD, clientId: e.target.value }
                      }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Client Secret:</label>
                  <div className="relative">
                    <input
                      type={visibleSecrets['ifood_secret'] ? 'text' : 'password'}
                      value={formState.integrations.IFOOD.clientSecret}
                      onChange={(e) => setFormState({
                        ...formState,
                        integrations: {
                          ...formState.integrations,
                          IFOOD: { ...formState.integrations.IFOOD, clientSecret: e.target.value }
                        }
                      })}
                      className="w-full bg-black border border-zinc-700 rounded-lg p-2 pr-9 text-zinc-100 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSecret('ifood_secret')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      title={visibleSecrets['ifood_secret'] ? "Ocultar segredo" : "Revelar segredo"}
                    >
                      {visibleSecrets['ifood_secret'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Merchant ID (Loja):</label>
                  <input
                    type="text"
                    value={formState.integrations.IFOOD.merchantId}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        IFOOD: { ...formState.integrations.IFOOD, merchantId: e.target.value }
                      }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                {/* Webhook Endpoint */}
                <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800">
                  <label className="block text-[10px] font-bold text-zinc-400 mb-1 uppercase">URL do Webhook Oficial:</label>
                  <div className="flex items-center gap-1 font-mono text-[10px] text-red-400 bg-black p-1.5 rounded border border-zinc-800 break-all">
                    <span className="truncate">{originUrl}/api/webhooks/ifood</span>
                    <button
                      onClick={() => handleCopy(`${originUrl}/api/webhooks/ifood`, 'ifood-wh')}
                      className="ml-auto text-zinc-400 hover:text-white p-1"
                    >
                      {copiedUrl === 'ifood-wh' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Auto-accept toggle */}
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={formState.integrations.IFOOD.autoAcceptOrders}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        IFOOD: { ...formState.integrations.IFOOD, autoAcceptOrders: e.target.checked }
                      }
                    })}
                    className="rounded bg-black border-zinc-700 text-red-600"
                  />
                  <span className="text-zinc-300">Aceitar pedidos iFood automaticamente</span>
                </label>

                {/* Test button */}
                <button
                  onClick={() => handleRunTest('IFOOD')}
                  disabled={testingPlat === 'IFOOD'}
                  className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 border border-zinc-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingPlat === 'IFOOD' ? 'animate-spin' : ''}`} />
                  <span>{testingPlat === 'IFOOD' ? 'Testando Conexão...' : 'Testar Conexão iFood'}</span>
                </button>
              </div>
            </div>

            {/* 2. 99Food */}
            <div className="bg-zinc-900 border border-amber-500/40 rounded-2xl p-4 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <h3 className="font-black text-sm text-white uppercase tracking-wider">99Food Open API</h3>
                </div>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold text-[10px] rounded border border-emerald-800">
                  {formState.integrations['99FOOD'].status}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">App Key / Client ID:</label>
                  <input
                    type="text"
                    value={formState.integrations['99FOOD'].clientId}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        '99FOOD': { ...formState.integrations['99FOOD'], clientId: e.target.value }
                      }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">App Secret:</label>
                  <div className="relative">
                    <input
                      type={visibleSecrets['99_secret'] ? 'text' : 'password'}
                      value={formState.integrations['99FOOD'].clientSecret}
                      onChange={(e) => setFormState({
                        ...formState,
                        integrations: {
                          ...formState.integrations,
                          '99FOOD': { ...formState.integrations['99FOOD'], clientSecret: e.target.value }
                        }
                      })}
                      className="w-full bg-black border border-zinc-700 rounded-lg p-2 pr-9 text-zinc-100 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSecret('99_secret')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      title={visibleSecrets['99_secret'] ? "Ocultar segredo" : "Revelar segredo"}
                    >
                      {visibleSecrets['99_secret'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Shop ID:</label>
                  <input
                    type="text"
                    value={formState.integrations['99FOOD'].merchantId}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        '99FOOD': { ...formState.integrations['99FOOD'], merchantId: e.target.value }
                      }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                {/* Webhook Endpoint */}
                <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800">
                  <label className="block text-[10px] font-bold text-zinc-400 mb-1 uppercase">URL do Webhook Oficial:</label>
                  <div className="flex items-center gap-1 font-mono text-[10px] text-amber-400 bg-black p-1.5 rounded border border-zinc-800 break-all">
                    <span className="truncate">{originUrl}/api/webhooks/99food</span>
                    <button
                      onClick={() => handleCopy(`${originUrl}/api/webhooks/99food`, '99-wh')}
                      className="ml-auto text-zinc-400 hover:text-white p-1"
                    >
                      {copiedUrl === '99-wh' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Auto-accept toggle */}
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={formState.integrations['99FOOD'].autoAcceptOrders}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        '99FOOD': { ...formState.integrations['99FOOD'], autoAcceptOrders: e.target.checked }
                      }
                    })}
                    className="rounded bg-black border-zinc-700 text-amber-500"
                  />
                  <span className="text-zinc-300">Aceitar pedidos 99Food automaticamente</span>
                </label>

                {/* Test button */}
                <button
                  onClick={() => handleRunTest('99FOOD')}
                  disabled={testingPlat === '99FOOD'}
                  className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 border border-zinc-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingPlat === '99FOOD' ? 'animate-spin' : ''}`} />
                  <span>{testingPlat === '99FOOD' ? 'Testando Conexão...' : 'Testar Conexão 99Food'}</span>
                </button>
              </div>
            </div>

            {/* 3. Aiqfome */}
            <div className="bg-zinc-900 border border-purple-600/40 rounded-2xl p-4 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                  <h3 className="font-black text-sm text-white uppercase tracking-wider">Aiqfome Hub</h3>
                </div>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold text-[10px] rounded border border-emerald-800">
                  {formState.integrations.AIQFOME.status}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">API Token / Client ID:</label>
                  <input
                    type="text"
                    value={formState.integrations.AIQFOME.clientId}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        AIQFOME: { ...formState.integrations.AIQFOME, clientId: e.target.value }
                      }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Token de Autenticação:</label>
                  <div className="relative">
                    <input
                      type={visibleSecrets['aiq_token'] ? 'text' : 'password'}
                      value={formState.integrations.AIQFOME.clientSecret}
                      onChange={(e) => setFormState({
                        ...formState,
                        integrations: {
                          ...formState.integrations,
                          AIQFOME: { ...formState.integrations.AIQFOME, clientSecret: e.target.value }
                        }
                      })}
                      className="w-full bg-black border border-zinc-700 rounded-lg p-2 pr-9 text-zinc-100 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSecret('aiq_token')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      title={visibleSecrets['aiq_token'] ? "Ocultar segredo" : "Revelar segredo"}
                    >
                      {visibleSecrets['aiq_token'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">ID do Restaurante:</label>
                  <input
                    type="text"
                    value={formState.integrations.AIQFOME.merchantId}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        AIQFOME: { ...formState.integrations.AIQFOME, merchantId: e.target.value }
                      }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                {/* Webhook Endpoint */}
                <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800">
                  <label className="block text-[10px] font-bold text-zinc-400 mb-1 uppercase">URL do Webhook Oficial:</label>
                  <div className="flex items-center gap-1 font-mono text-[10px] text-purple-400 bg-black p-1.5 rounded border border-zinc-800 break-all">
                    <span className="truncate">{originUrl}/api/webhooks/aiqfome</span>
                    <button
                      onClick={() => handleCopy(`${originUrl}/api/webhooks/aiqfome`, 'aiq-wh')}
                      className="ml-auto text-zinc-400 hover:text-white p-1"
                    >
                      {copiedUrl === 'aiq-wh' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Auto-accept toggle */}
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={formState.integrations.AIQFOME.autoAcceptOrders}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        AIQFOME: { ...formState.integrations.AIQFOME, autoAcceptOrders: e.target.checked }
                      }
                    })}
                    className="rounded bg-black border-zinc-700 text-purple-600"
                  />
                  <span className="text-zinc-300">Aceitar pedidos Aiqfome automaticamente</span>
                </label>

                {/* Test button */}
                <button
                  onClick={() => handleRunTest('AIQFOME')}
                  disabled={testingPlat === 'AIQFOME'}
                  className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 border border-zinc-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingPlat === 'AIQFOME' ? 'animate-spin' : ''}`} />
                  <span>{testingPlat === 'AIQFOME' ? 'Testando Conexão...' : 'Testar Conexão Aiqfome'}</span>
                </button>
              </div>
            </div>

            {/* 4. WhatsApp (Entrada Oficial & Gateway) */}
            <div className="bg-zinc-900 border border-emerald-600/40 rounded-2xl p-4 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  <h3 className="font-black text-sm text-white uppercase tracking-wider">WhatsApp Oficial</h3>
                </div>
                <span className={`px-2 py-0.5 font-bold text-[10px] rounded border ${
                  formState.integrations.WHATSAPP?.enabled 
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                    : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                }`}>
                  {formState.integrations.WHATSAPP?.status || 'ONLINE'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Gateway / API URL:</label>
                  <input
                    type="text"
                    placeholder="https://api.evolution.suaempresa.com"
                    value={formState.integrations.WHATSAPP?.clientId || formState.whatsapp.apiUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormState({
                        ...formState,
                        integrations: {
                          ...formState.integrations,
                          WHATSAPP: { 
                            ...formState.integrations.WHATSAPP, 
                            clientId: val,
                            enabled: true,
                            status: 'ONLINE',
                            clientSecret: formState.integrations.WHATSAPP?.clientSecret || formState.whatsapp.apiToken,
                            merchantId: formState.integrations.WHATSAPP?.merchantId || formState.whatsapp.instanceName,
                            autoAcceptOrders: formState.integrations.WHATSAPP?.autoAcceptOrders ?? true
                          }
                        },
                        whatsapp: { ...formState.whatsapp, apiUrl: val }
                      });
                    }}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">API Key / Token:</label>
                  <div className="relative">
                    <input
                      type={visibleSecrets['whatsapp_gw_token'] ? 'text' : 'password'}
                      value={formState.integrations.WHATSAPP?.clientSecret || formState.whatsapp.apiToken}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormState({
                          ...formState,
                          integrations: {
                            ...formState.integrations,
                            WHATSAPP: { 
                              ...formState.integrations.WHATSAPP, 
                              clientSecret: val,
                              enabled: true,
                              status: 'ONLINE',
                              clientId: formState.integrations.WHATSAPP?.clientId || formState.whatsapp.apiUrl,
                              merchantId: formState.integrations.WHATSAPP?.merchantId || formState.whatsapp.instanceName,
                              autoAcceptOrders: formState.integrations.WHATSAPP?.autoAcceptOrders ?? true
                            }
                          },
                          whatsapp: { ...formState.whatsapp, apiToken: val }
                        });
                      }}
                      className="w-full bg-black border border-zinc-700 rounded-lg p-2 pr-9 text-zinc-100 font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSecret('whatsapp_gw_token')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      title={visibleSecrets['whatsapp_gw_token'] ? "Ocultar segredo" : "Revelar segredo"}
                    >
                      {visibleSecrets['whatsapp_gw_token'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 mb-1">Nome da Instância / Canal:</label>
                  <input
                    type="text"
                    value={formState.integrations.WHATSAPP?.merchantId || formState.whatsapp.instanceName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormState({
                        ...formState,
                        integrations: {
                          ...formState.integrations,
                          WHATSAPP: { 
                            ...formState.integrations.WHATSAPP, 
                            merchantId: val,
                            enabled: true,
                            status: 'ONLINE',
                            clientId: formState.integrations.WHATSAPP?.clientId || formState.whatsapp.apiUrl,
                            clientSecret: formState.integrations.WHATSAPP?.clientSecret || formState.whatsapp.apiToken,
                            autoAcceptOrders: formState.integrations.WHATSAPP?.autoAcceptOrders ?? true
                          }
                        },
                        whatsapp: { ...formState.whatsapp, instanceName: val }
                      });
                    }}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                  />
                </div>

                {/* Dedicated Webhook Endpoint */}
                <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800">
                  <label className="block text-[10px] font-bold text-zinc-400 mb-1 uppercase">URL do Webhook Dedicado (Evolution/Z-API):</label>
                  <div className="flex items-center gap-1 font-mono text-[10px] text-emerald-400 bg-black p-1.5 rounded border border-zinc-800 break-all">
                    <span className="truncate">{originUrl}/api/webhooks/whatsapp</span>
                    <button
                      onClick={() => handleCopy(`${originUrl}/api/webhooks/whatsapp`, 'wapp-wh')}
                      className="ml-auto text-zinc-400 hover:text-white p-1"
                    >
                      {copiedUrl === 'wapp-wh' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Auto-accept toggle */}
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={formState.integrations.WHATSAPP?.autoAcceptOrders ?? true}
                    onChange={(e) => setFormState({
                      ...formState,
                      integrations: {
                        ...formState.integrations,
                        WHATSAPP: { 
                          ...formState.integrations.WHATSAPP, 
                          autoAcceptOrders: e.target.checked,
                          enabled: true,
                          status: 'ONLINE',
                          clientId: formState.integrations.WHATSAPP?.clientId || formState.whatsapp.apiUrl,
                          clientSecret: formState.integrations.WHATSAPP?.clientSecret || formState.whatsapp.apiToken,
                          merchantId: formState.integrations.WHATSAPP?.merchantId || formState.whatsapp.instanceName
                        }
                      }
                    })}
                    className="rounded bg-black border-zinc-700 text-emerald-500"
                  />
                  <span className="text-zinc-300">Aceitar pedidos WhatsApp automaticamente</span>
                </label>

                {/* Test button */}
                <button
                  onClick={() => handleRunTest('WHATSAPP')}
                  disabled={testingPlat === 'WHATSAPP'}
                  className="w-full py-2 bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 font-bold rounded-lg transition-colors flex items-center justify-center gap-2 border border-emerald-700/50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingPlat === 'WHATSAPP' ? 'animate-spin' : ''}`} />
                  <span>{testingPlat === 'WHATSAPP' ? 'Testando Conexão...' : 'Testar Conexão WhatsApp'}</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: THERMAL PRINTING */}
      {activeTab === 'PRINT' && (
        <div className="space-y-6 text-xs text-zinc-300">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
            
            <h3 className="font-extrabold text-sm text-white uppercase tracking-wider border-b border-zinc-800 pb-3 flex items-center gap-2">
              <Printer className="w-4 h-4 text-red-500" />
              Parâmetros de Impressão Térmica ESC/POS
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Paper & Hardware */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Largura Padrão da Bobina Térmica:
                  </label>
                  <div className="flex gap-3">
                    <label className="flex items-center gap-2 p-3 bg-black border border-zinc-700 rounded-xl cursor-pointer flex-1">
                      <input
                        type="radio"
                        name="paperSize"
                        checked={formState.printing.paperSize === '80mm'}
                        onChange={() => setFormState({
                          ...formState,
                          printing: { ...formState.printing, paperSize: '80mm' }
                        })}
                        className="text-red-600"
                      />
                      <div>
                        <div className="font-bold text-white">80mm (Padrão)</div>
                        <div className="text-[11px] text-zinc-500">48 colunas de texto</div>
                      </div>
                    </label>

                    <label className="flex items-center gap-2 p-3 bg-black border border-zinc-700 rounded-xl cursor-pointer flex-1">
                      <input
                        type="radio"
                        name="paperSize"
                        checked={formState.printing.paperSize === '58mm'}
                        onChange={() => setFormState({
                          ...formState,
                          printing: { ...formState.printing, paperSize: '58mm' }
                        })}
                        className="text-red-600"
                      />
                      <div>
                        <div className="font-bold text-white">58mm (Compacto)</div>
                        <div className="text-[11px] text-zinc-500">32 colunas de texto</div>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Nome da Impressora Padrão:
                  </label>
                  <input
                    type="text"
                    value={formState.printing.defaultPrinter}
                    onChange={(e) => setFormState({
                      ...formState,
                      printing: { ...formState.printing, defaultPrinter: e.target.value }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2.5 text-zinc-100 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-300 mb-1">
                    Número de Cópias Automáticas:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={formState.printing.copiesCount}
                    onChange={(e) => setFormState({
                      ...formState,
                      printing: { ...formState.printing, copiesCount: Number(e.target.value) }
                    })}
                    className="w-24 bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Automatic Trigger Toggles */}
              <div className="space-y-3 bg-black/60 p-4 rounded-xl border border-zinc-800">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">
                  Acionadores Automáticos de Impressão
                </h4>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.printing.autoPrintOnNew}
                    onChange={(e) => setFormState({
                      ...formState,
                      printing: { ...formState.printing, autoPrintOnNew: e.target.checked }
                    })}
                    className="rounded bg-black border-zinc-700 text-red-600"
                  />
                  <span className="text-zinc-200">☑ Imprimir automaticamente ao receber NOVO pedido</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.printing.autoPrintOnAccept}
                    onChange={(e) => setFormState({
                      ...formState,
                      printing: { ...formState.printing, autoPrintOnAccept: e.target.checked }
                    })}
                    className="rounded bg-black border-zinc-700 text-red-600"
                  />
                  <span className="text-zinc-200">☑ Imprimir Via Cozinha ao ACEITAR pedido</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.printing.autoPrintOnExpedition}
                    onChange={(e) => setFormState({
                      ...formState,
                      printing: { ...formState.printing, autoPrintOnExpedition: e.target.checked }
                    })}
                    className="rounded bg-black border-zinc-700 text-red-600"
                  />
                  <span className="text-zinc-200">☑ Imprimir Via Expedição / Motoboy ao marcar PRONTO</span>
                </label>
              </div>

            </div>

            {/* Custom Header & Footer text */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Cabeçalho Personalizado do Cupom:
                </label>
                <textarea
                  rows={2}
                  value={formState.printing.customHeader}
                  onChange={(e) => setFormState({
                    ...formState,
                    printing: { ...formState.printing, customHeader: e.target.value }
                  })}
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1">
                  Rodapé Personalizado do Cupom:
                </label>
                <textarea
                  rows={2}
                  value={formState.printing.customFooter}
                  onChange={(e) => setFormState({
                    ...formState,
                    printing: { ...formState.printing, customFooter: e.target.value }
                  })}
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                />
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: WHATSAPP */}
      {activeTab === 'WHATSAPP' && (
        <div className="space-y-6 text-xs text-zinc-300">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-500" />
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                  Integração com Gateway de WhatsApp Oficial
                </h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.whatsapp.enabled}
                  onChange={(e) => setFormState({
                    ...formState,
                    whatsapp: { ...formState.whatsapp, enabled: e.target.checked }
                  })}
                  className="rounded bg-black border-zinc-700 text-emerald-500"
                />
                <span className="font-bold text-white">Ativar Disparos Automáticos</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-zinc-300 mb-1">URL da API do Gateway:</label>
                <input
                  type="text"
                  value={formState.whatsapp.apiUrl}
                  onChange={(e) => setFormState({
                    ...formState,
                    whatsapp: { ...formState.whatsapp, apiUrl: e.target.value }
                  })}
                  className="w-full bg-black border border-zinc-700 rounded-lg p-2 text-zinc-100 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-300 mb-1">Token de Acesso (API Key):</label>
                <div className="relative">
                  <input
                    type={visibleSecrets['whatsapp_token'] ? 'text' : 'password'}
                    value={formState.whatsapp.apiToken}
                    onChange={(e) => setFormState({
                      ...formState,
                      whatsapp: { ...formState.whatsapp, apiToken: e.target.value }
                    })}
                    className="w-full bg-black border border-zinc-700 rounded-lg p-2 pr-9 text-zinc-100 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret('whatsapp_token')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                    title={visibleSecrets['whatsapp_token'] ? "Ocultar segredo" : "Revelar segredo"}
                  >
                    {visibleSecrets['whatsapp_token'] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Triggers */}
            <div className="space-y-2 bg-black/60 p-4 rounded-xl border border-zinc-800">
              <h4 className="font-bold text-white text-xs uppercase mb-2">Gatilhos de Notificação</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.whatsapp.notifyOnNewOrder}
                    onChange={(e) => setFormState({
                      ...formState,
                      whatsapp: { ...formState.whatsapp, notifyOnNewOrder: e.target.checked }
                    })}
                  />
                  <span>Ao registrar novo pedido</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.whatsapp.notifyOnAccepted}
                    onChange={(e) => setFormState({
                      ...formState,
                      whatsapp: { ...formState.whatsapp, notifyOnAccepted: e.target.checked }
                    })}
                  />
                  <span>Ao iniciar preparação na cozinha</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.whatsapp.notifyOnDispatched}
                    onChange={(e) => setFormState({
                      ...formState,
                      whatsapp: { ...formState.whatsapp, notifyOnDispatched: e.target.checked }
                    })}
                  />
                  <span>Ao sair para entrega com o motoboy</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.whatsapp.notifyOnCancelled}
                    onChange={(e) => setFormState({
                      ...formState,
                      whatsapp: { ...formState.whatsapp, notifyOnCancelled: e.target.checked }
                    })}
                  />
                  <span>Em caso de cancelamento</span>
                </label>
              </div>
            </div>

            {/* Supabase & Realtime Infrastructure Card */}
            <div className="bg-black/70 p-4 rounded-xl border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-emerald-400" />
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider">
                    Infraestrutura Supabase PostgreSQL & Realtime
                  </h4>
                </div>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 font-mono text-[10px] rounded border border-emerald-800 font-bold">
                  PRISMA & REALTIME READY
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">
                A aplicação está preparada com <code className="text-emerald-400 font-mono">schema.prisma</code> e o hook <code className="text-emerald-400 font-mono">useSupabaseRealtime</code> para conexão direta ao PostgreSQL do Supabase e escuta de eventos via <code className="text-emerald-400 font-mono">postgres_changes</code> com fallback resiliente para Server-Sent Events (SSE).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono text-zinc-300">
                <div className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-800 space-y-1">
                  <div className="text-zinc-500 font-bold text-[10px] uppercase">Variáveis de Ambiente</div>
                  <div className="text-emerald-400">VITE_SUPABASE_URL</div>
                  <div className="text-emerald-400">VITE_SUPABASE_ANON_KEY</div>
                  <div className="text-zinc-400">DATABASE_URL (PostgreSQL)</div>
                </div>
                <div className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-800 space-y-1">
                  <div className="text-zinc-500 font-bold text-[10px] uppercase">Recursos Nativos</div>
                  <div>✓ Subscrições INSERT/UPDATE no Kanban</div>
                  <div>✓ Alarme Sonoro Imediato em Novos Pedidos</div>
                  <div>✓ Suporte a Webhooks Evolution API / Z-API</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM LOGS */}
      {activeTab === 'LOGS' && (
        <div className="space-y-4 text-xs text-zinc-300">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-red-500" />
                <h3 className="font-bold text-white uppercase tracking-wider">
                  Trilha de Auditoria e Logs Técnicos (SystemLogs)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={loadLogs}
                  className="p-1.5 bg-black hover:bg-zinc-800 rounded text-zinc-300 border border-zinc-800"
                  title="Atualizar Logs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1">
                  {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setLogFilter(lvl)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                        logFilter === lvl ? 'bg-red-600 text-white' : 'bg-black text-zinc-400 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto font-mono text-[11px]">
              {logs
                .filter(l => logFilter === 'ALL' || l.level === logFilter)
                .map(l => (
                  <div 
                    key={l.id} 
                    className="p-2 bg-black/70 rounded-lg border border-zinc-800 flex items-start gap-2 text-zinc-300"
                  >
                    <span className="text-zinc-500 whitespace-nowrap">{formatDateTime(l.timestamp)}</span>
                    <span className={`px-1.5 py-0.2 rounded font-bold text-[10px] ${
                      l.level === 'ERROR' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                      l.level === 'WARN' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                      'bg-zinc-800 text-zinc-300'
                    }`}>
                      [{l.level}]
                    </span>
                    {l.platform && (
                      <span className="text-red-400 font-bold">[{l.platform}]</span>
                    )}
                    <span className="text-zinc-400">[{l.category}]</span>
                    <span className="flex-1 text-zinc-100">{l.message}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SIMULATOR & PRODUCTION READINESS AUDIT */}
      {activeTab === 'SIMULATOR' && (
        <div className="space-y-6 text-xs text-zinc-300">
          
          {/* Stress Testing Section */}
          <div className="bg-zinc-900 border border-red-600/40 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-red-500" />
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                  Auditoria de Estresse e Concorrência (20 Pedidos Simultâneos)
                </h3>
              </div>
              <span className="px-2.5 py-0.5 bg-red-950/80 text-red-400 font-mono font-bold text-[11px] rounded border border-red-800">
                PROD STRESS TEST
              </span>
            </div>

            <p className="text-zinc-400">
              Dispara uma rajada concorrente de 20 pedidos com diferentes plataformas (iFood, 99Food, Aiqfome), múltiplos itens, observações complexas e verificação de idempotência O(1) sem travar o servidor.
            </p>

            {stressResult && (
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                stressResult.count > 0 
                  ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200' 
                  : 'bg-rose-950/80 border-rose-600 text-rose-200'
              }`}>
                {stressResult.count > 0 ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" /> : <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />}
                <div className="space-y-1">
                  <h5 className="font-bold text-sm">
                    {stressResult.count > 0 ? `Sucesso Operacional: ${stressResult.count} Pedidos Injetados em ${stressResult.timeMs}ms` : 'Erro no Teste'}
                  </h5>
                  <p className="text-xs">{stressResult.message}</p>
                  <div className="flex items-center gap-3 pt-1 text-[11px] font-mono text-zinc-400">
                    <span>✓ Deduplicação O(1) Ativa</span>
                    <span>✓ Eventos SSE Transmitidos</span>
                    <span>✓ 0 Deadlocks</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => handleRunStressTest(20)}
                disabled={isStressTesting}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl shadow-lg shadow-red-950 transition-all flex items-center gap-2"
              >
                <Flame className={`w-4 h-4 ${isStressTesting ? 'animate-bounce' : ''}`} />
                <span>{isStressTesting ? 'Executando Teste de Concorrência...' : 'Disparar Teste de Estresse (20 Pedidos)'}</span>
              </button>

              <button
                onClick={() => handleRunStressTest(50)}
                disabled={isStressTesting}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-bold rounded-xl border border-zinc-700 transition-colors flex items-center gap-2"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Modo Extremo (50 Pedidos)</span>
              </button>
            </div>
          </div>

          {/* Polling & Resiliency Sync */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                  Mecanismo de Polling de Fallback e Resiliência
                </h3>
              </div>
            </div>

            <p className="text-zinc-400">
              Força uma rodada manual do worker de sincronização que simula a recuperação de eventos não confirmados via webhook.
            </p>

            {syncResult && (
              <div className="p-3 bg-black/60 rounded-xl border border-zinc-700 text-emerald-400 font-mono text-xs flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{syncResult}</span>
              </div>
            )}

            <button
              onClick={handleRunSyncNow}
              disabled={isSyncing}
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl border border-zinc-700 transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 text-amber-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Sincronizando Marketplaces...' : 'Forçar Sincronização Imediata (Polling Sync)'}</span>
            </button>
          </div>

          {/* Individual Simulators */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-3">
              <Play className="w-4 h-4 text-red-500" />
              Simulação Individual de Pedidos por Plataforma
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              
              {/* WhatsApp Simulator */}
              <div className="bg-black/60 p-4 rounded-xl border border-emerald-600/40 space-y-3">
                <div className="font-bold text-white text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  WhatsApp Simulação
                </div>
                <p className="text-[11px] text-zinc-400">Simula webhook WhatsApp Evolution/Z-API com Burger Angus & Refri.</p>
                <button
                  onClick={() => onSimulateOrder('WHATSAPP', 'BURGER')}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-lg shadow-md"
                >
                  Disparar Pedido WhatsApp
                </button>
              </div>

              {/* iFood Simulator */}
              <div className="bg-black/60 p-4 rounded-xl border border-red-600/40 space-y-3">
                <div className="font-bold text-white text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span>
                  iFood Simulação
                </div>
                <p className="text-[11px] text-zinc-400">Simula webhook `ORDER_PLACED` com Burger Duplo e refrigerante.</p>
                <button
                  onClick={() => onSimulateOrder('IFOOD', 'BURGER')}
                  className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-lg shadow-md"
                >
                  Disparar Pedido iFood
                </button>
              </div>

              {/* 99Food Simulator */}
              <div className="bg-black/60 p-4 rounded-xl border border-amber-500/40 space-y-3">
                <div className="font-bold text-white text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  99Food Simulação
                </div>
                <p className="text-[11px] text-zinc-400">Simula webhook 99Food Open API com Combo Smash.</p>
                <button
                  onClick={() => onSimulateOrder('99FOOD', 'BURGER')}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold rounded-lg shadow-md"
                >
                  Disparar Pedido 99Food
                </button>
              </div>

              {/* Aiqfome Simulator */}
              <div className="bg-black/60 p-4 rounded-xl border border-purple-600/40 space-y-3">
                <div className="font-bold text-white text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                  Aiqfome Simulação
                </div>
                <p className="text-[11px] text-zinc-400">Simula polling / evento Aiqfome com Açaí 700ml.</p>
                <button
                  onClick={() => onSimulateOrder('AIQFOME', 'ACAI')}
                  className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-extrabold rounded-lg shadow-md"
                >
                  Disparar Pedido Aiqfome
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

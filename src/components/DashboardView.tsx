import React from 'react';
import { 
  Flame, 
  Clock, 
  Package, 
  Truck, 
  CheckCircle2, 
  DollarSign, 
  TrendingUp, 
  Layers,
  Activity,
  ArrowRight
} from 'lucide-react';
import { Order, SystemSettings } from '../types/index.ts';
import { formatBRL, formatTimeAgo, getPlatformMeta } from '../utils/formatters.ts';

interface DashboardViewProps {
  orders: Order[];
  settings: SystemSettings;
  onNavigateToTab: (tab: 'kanban' | 'expedition') => void;
  onOpenDetails: (order: Order) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  orders,
  settings,
  onNavigateToTab,
  onOpenDetails
}) => {
  const newOrders = orders.filter(o => o.status === 'NOVO');
  const prepOrders = orders.filter(o => o.status === 'EM_PREPARACAO');
  const readyOrders = orders.filter(o => o.status === 'PRONTO');
  const expOrders = orders.filter(o => o.status === 'EXPEDICAO');
  const finishedOrders = orders.filter(o => o.status === 'FINALIZADO');
  const activeOrders = orders.filter(o => !['FINALIZADO', 'CANCELADO', 'REJEITADO'].includes(o.status));

  const totalRevenue = orders
    .filter(o => o.status !== 'CANCELADO' && o.status !== 'REJEITADO')
    .reduce((sum, o) => sum + o.total, 0);

  const averageTicket = orders.length > 0 ? (totalRevenue / orders.length) : 0;

  // Platform counters
  const ifoodCount = orders.filter(o => o.platform === 'IFOOD').length;
  const food99Count = orders.filter(o => o.platform === '99FOOD').length;
  const aiqfomeCount = orders.filter(o => o.platform === 'AIQFOME').length;
  const balcaoCount = orders.filter(o => o.platform === 'BALCAO').length;

  return (
    <div className="space-y-6">
      
      {/* Top Operational Metrics Bar using responsive CSS Grid repeat(auto-fit, minmax(200px, 1fr)) */}
      <div 
        className="grid gap-3 w-full"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}
      >
        
        {/* Novos */}
        <div 
          onClick={() => onNavigateToTab('kanban')}
          className="bg-zinc-900 border border-red-600/60 rounded-xl p-4 shadow-md cursor-pointer hover:bg-zinc-850 transition-colors overflow-hidden min-h-[110px] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-red-400 truncate">
              Novos Pedidos
            </span>
            <Flame className="w-4 h-4 text-red-500 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="font-black font-mono text-2xl text-white truncate">
              {newOrders.length}
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
              Aguardando confirmação
            </p>
          </div>
        </div>

        {/* Preparação */}
        <div 
          onClick={() => onNavigateToTab('kanban')}
          className="bg-zinc-900 border border-amber-500/60 rounded-xl p-4 shadow-md cursor-pointer hover:bg-zinc-850 transition-colors overflow-hidden min-h-[110px] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400 truncate">
              Em Produção
            </span>
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="font-black font-mono text-2xl text-white truncate">
              {prepOrders.length}
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
              Cozinha / Montagem
            </p>
          </div>
        </div>

        {/* Prontos */}
        <div 
          onClick={() => onNavigateToTab('expedition')}
          className="bg-zinc-900 border border-emerald-500/60 rounded-xl p-4 shadow-md cursor-pointer hover:bg-zinc-850 transition-colors overflow-hidden min-h-[110px] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 truncate">
              Prontos
            </span>
            <Package className="w-4 h-4 text-emerald-500 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="font-black font-mono text-2xl text-white truncate">
              {readyOrders.length}
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
              Aguardando motoboy
            </p>
          </div>
        </div>

        {/* Expedição */}
        <div 
          onClick={() => onNavigateToTab('expedition')}
          className="bg-zinc-900 border border-blue-500/60 rounded-xl p-4 shadow-md cursor-pointer hover:bg-zinc-850 transition-colors overflow-hidden min-h-[110px] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-400 truncate">
              Em Rota / Despachados
            </span>
            <Truck className="w-4 h-4 text-blue-500 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="font-black font-mono text-2xl text-white truncate">
              {expOrders.length}
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
              Com os entregadores
            </p>
          </div>
        </div>

        {/* Faturamento */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-md overflow-hidden min-h-[110px] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-300 truncate">
              Faturamento Hoje
            </span>
            <DollarSign className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="font-black font-mono text-xl sm:text-2xl text-emerald-400 truncate">
              {formatBRL(totalRevenue)}
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
              {orders.length} pedidos registrados
            </p>
          </div>
        </div>

        {/* Ticket Médio */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 shadow-md overflow-hidden min-h-[110px] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-300 truncate">
              Ticket Médio
            </span>
            <TrendingUp className="w-4 h-4 text-zinc-400 shrink-0" />
          </div>
          <div className="mt-2">
            <div className="font-black font-mono text-xl sm:text-2xl text-white truncate">
              {formatBRL(averageTicket)}
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
              Média por pedido
            </p>
          </div>
        </div>

      </div>

      {/* Main Operational Split: Active Queue + Channels Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Active Queue (2 cols) */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Activity className="w-4 h-4 text-red-500 shrink-0" />
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider truncate">
                Fila de Pedidos em Andamento ({activeOrders.length})
              </h3>
            </div>
            <button
              onClick={() => onNavigateToTab('kanban')}
              className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 shrink-0"
            >
              <span>Abrir Kanban</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {activeOrders.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">
              Nenhum pedido em andamento no momento. Fila limpa!
            </div>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
              {activeOrders.map(order => {
                const platform = getPlatformMeta(order.platform);
                return (
                  <div
                    key={order.id}
                    onClick={() => onOpenDetails(order)}
                    className="p-3 bg-black/60 hover:bg-zinc-800/80 border border-zinc-800 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors overflow-hidden"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="px-2.5 py-1 bg-red-600 text-white font-mono font-black text-sm rounded-lg shrink-0">
                        {order.commandNumber}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-black uppercase ${platform.badgeBg} ${platform.badgeText} shrink-0`}>
                            {platform.label}
                          </span>
                          <span className="font-bold text-xs text-zinc-200 truncate">
                            {order.customer.name}
                          </span>
                          <span className="text-zinc-500 text-xs font-mono shrink-0">
                            #{order.orderNumber}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 truncate max-w-full">
                          {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-xs text-white">
                        {formatBRL(order.total)}
                      </div>
                      <div className="text-[10px] text-zinc-400 font-mono">
                        {formatTimeAgo(order.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Channels & Integrations Health (1 col) */}
        <div className="space-y-4">
          
          {/* Marketplace Integrations Status */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-zinc-800 pb-2.5">
              <Layers className="w-4 h-4 text-red-500 shrink-0" />
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider truncate">
                Status dos Marketplaces
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              {/* iFood */}
              <div className="p-3 bg-black/60 rounded-xl border border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0"></span>
                  <span className="font-bold text-zinc-200 truncate">iFood Merchant</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-zinc-400 font-mono">{ifoodCount} pedidos</span>
                  <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold text-[10px] rounded border border-emerald-800/60">
                    🟢 ONLINE
                  </span>
                </div>
              </div>

              {/* 99Food */}
              <div className="p-3 bg-black/60 rounded-xl border border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span className="font-bold text-zinc-200 truncate">99Food Open API</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-zinc-400 font-mono">{food99Count} pedidos</span>
                  <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold text-[10px] rounded border border-emerald-800/60">
                    🟢 ONLINE
                  </span>
                </div>
              </div>

              {/* Aiqfome */}
              <div className="p-3 bg-black/60 rounded-xl border border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shrink-0"></span>
                  <span className="font-bold text-zinc-200 truncate">Aiqfome Hub</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-zinc-400 font-mono">{aiqfomeCount} pedidos</span>
                  <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold text-[10px] rounded border border-emerald-800/60">
                    🟢 ONLINE
                  </span>
                </div>
              </div>

              {/* Balcão */}
              <div className="p-3 bg-black/60 rounded-xl border border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 shrink-0"></span>
                  <span className="font-bold text-zinc-200 truncate">Balcão / Loja</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-zinc-400 font-mono">{balcaoCount} pedidos</span>
                  <span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 font-bold text-[10px] rounded">
                    ATIVO
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Hardware & Printing Status */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-2.5 overflow-hidden">
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider truncate">
              Impressão Térmica Configurada
            </h4>
            <div className="text-xs text-zinc-400 space-y-1.5">
              <div className="flex justify-between items-center gap-2">
                <span className="truncate">Impressora:</span>
                <span className="font-bold text-zinc-200 truncate">{settings.printing.defaultPrinter}</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span>Largura da Bobina:</span>
                <span className="font-mono text-zinc-200 font-bold">{settings.printing.paperSize}</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span>Impressão Automática:</span>
                <span className={settings.printing.autoPrintOnNew ? "text-emerald-400 font-bold" : "text-zinc-500"}>
                  {settings.printing.autoPrintOnNew ? "✓ ATIVADA" : "DESATIVADA"}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

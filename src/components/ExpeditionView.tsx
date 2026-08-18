import React, { useState } from 'react';
import { 
  Truck, 
  Bike, 
  Clock, 
  MapPin, 
  Phone, 
  Check, 
  Printer, 
  Eye, 
  PackageCheck,
  UserCheck
} from 'lucide-react';
import { Order, OrderStatus } from '../types/index.ts';
import { formatBRL, formatTimeAgo, getPlatformMeta, formatClock } from '../utils/formatters.ts';

interface ExpeditionViewProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: OrderStatus, actor?: string, note?: string) => Promise<void>;
  onOpenPrint: (order: Order) => void;
  onOpenDetails: (order: Order) => void;
}

export const ExpeditionView: React.FC<ExpeditionViewProps> = ({
  orders,
  onUpdateStatus,
  onOpenPrint,
  onOpenDetails
}) => {
  const [tab, setTab] = useState<'READY' | 'DISPATCHED'>('READY');

  const readyOrders = orders.filter(o => o.status === 'PRONTO');
  const dispatchedOrders = orders.filter(o => o.status === 'EXPEDICAO');

  const currentList = tab === 'READY' ? readyOrders : dispatchedOrders;

  return (
    <div className="space-y-4">
      
      {/* Header & Tabs */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-red-500 shrink-0" />
            <h2 className="font-extrabold text-base tracking-tight text-white uppercase">
              Módulo de Expedição & Saída Rápida
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Controle ágil de saída de pacotes, confirmação de código de coleta e entrega a motoboys.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-black p-1 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => setTab('READY')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'READY'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <PackageCheck className="w-4 h-4 shrink-0" />
            <span>Aguardando Saída</span>
            <span className="bg-black/40 text-white px-2 py-0.5 rounded-full font-mono text-[11px]">
              {readyOrders.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('DISPATCHED')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              tab === 'DISPATCHED'
                ? 'bg-blue-600 text-white shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Bike className="w-4 h-4 shrink-0" />
            <span>Em Rota de Entrega</span>
            <span className="bg-black/40 text-white px-2 py-0.5 rounded-full font-mono text-[11px]">
              {dispatchedOrders.length}
            </span>
          </button>
        </div>
      </div>

      {/* Grid of Expedition Cards with Scroll Container */}
      {currentList.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-600 mb-3">
            <Check className="w-8 h-8 text-emerald-500" />
          </div>
          <h3 className="font-extrabold text-sm text-zinc-200 uppercase tracking-wider">
            {tab === 'READY' ? 'Nenhum pedido aguardando motoboy' : 'Nenhum pedido em rota no momento'}
          </h3>
          <p className="text-xs text-zinc-500 max-w-sm mt-1">
            {tab === 'READY' 
              ? 'Todos os pedidos prontos já foram despachados pela expedição.' 
              : 'Assim que os motoboys saírem com os pedidos, eles aparecerão aqui até a entrega.'}
          </p>
        </div>
      ) : (
        <div className="max-h-[calc(100vh-220px)] overflow-y-auto custom-scrollbar pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentList.map(order => {
              const platform = getPlatformMeta(order.platform);
              const readyTime = order.readyAt ? new Date(order.readyAt).getTime() : new Date(order.createdAt).getTime();
              const waitingMinutes = Math.floor((Date.now() - readyTime) / (1000 * 60));
              const isLate = waitingMinutes >= 10;

              return (
                <div
                  key={order.id}
                  className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 shadow-xl flex flex-col justify-between space-y-3 relative overflow-hidden"
                >
                  {/* Big Visual Comanda Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider shrink-0 ${platform.badgeBg} ${platform.badgeText}`}>
                          {platform.label}
                        </span>
                        <span className="text-xs font-mono font-bold text-zinc-400 truncate">
                          #{order.orderNumber}
                        </span>
                      </div>

                      <div className="text-zinc-100 font-bold text-base mt-1 truncate">
                        {order.customer.name}
                      </div>
                    </div>

                    {/* Gigantic Comanda Badge */}
                    <div className="bg-red-600 text-white font-mono font-black text-xl px-3.5 py-1.5 rounded-xl shadow-lg shadow-red-950 flex flex-col items-center shrink-0">
                      <span className="text-[9px] uppercase tracking-wider text-red-200">COMANDA</span>
                      <span>{order.commandNumber}</span>
                    </div>
                  </div>

                  {/* Pickup Code Callout (Crucial for iFood / 99Food Couriers) */}
                  {order.courier?.pickupCode && (
                    <div className="bg-amber-950/80 border border-amber-600/60 p-2 rounded-xl flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-amber-300 uppercase flex items-center gap-1 shrink-0">
                        <UserCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>CÓDIGO DE COLETA:</span>
                      </span>
                      <span className="font-mono font-black text-base text-amber-200 bg-black/60 px-2.5 py-0.5 rounded border border-amber-500/40 shrink-0">
                        {order.courier.pickupCode}
                      </span>
                    </div>
                  )}

                  {/* Courier / Delivery Info */}
                  <div className="bg-black/60 p-3 rounded-xl border border-zinc-800 space-y-1.5 text-xs text-zinc-300">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-500 shrink-0">Entregador:</span>
                      <span className="font-bold text-zinc-200 truncate">
                        {order.courier?.name || (order.deliveryType === 'RETIRADA' ? 'Retirada pelo Cliente' : 'Aguardando Atribuição')}
                      </span>
                    </div>

                    {order.courier?.phone && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-zinc-500 shrink-0">Contato:</span>
                        <span className="font-mono text-zinc-400 truncate">{order.courier.phone}</span>
                      </div>
                    )}

                    {order.courier?.plate && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-zinc-500 shrink-0">Placa Moto:</span>
                        <span className="font-mono font-bold text-zinc-300 shrink-0">{order.courier.plate}</span>
                      </div>
                    )}

                    {order.address && (
                      <div className="pt-1 border-t border-zinc-800 text-[11px] text-zinc-400 flex items-start gap-1">
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                        <span className="wrap-anywhere line-clamp-2">{order.address.formattedAddress}</span>
                      </div>
                    )}
                  </div>

                  {/* Timer & Financial */}
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className={`flex items-center gap-1 font-bold truncate ${isLate ? 'text-rose-400 animate-pulse' : 'text-zinc-400'}`}>
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{tab === 'READY' ? `Pronto há ${waitingMinutes} min` : `Em rota há ${waitingMinutes} min`}</span>
                    </div>

                    <div className="font-mono font-extrabold text-sm text-white shrink-0">
                      {formatBRL(order.total)}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-zinc-800 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPrint(order)}
                      title="Imprimir Cupom"
                      className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 shrink-0"
                    >
                      <Printer className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDetails(order)}
                      title="Detalhes"
                      className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 shrink-0"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {tab === 'READY' ? (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, 'EXPEDICAO', 'EXPEDICAO', 'Entregue ao motoboy')}
                        className="flex-1 py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-950 transition-colors truncate"
                      >
                        <Bike className="w-4 h-4 shrink-0" />
                        <span className="truncate">DESPACHAR (SAIU)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, 'FINALIZADO', 'EXPEDICAO', 'Confirmada entrega ao cliente')}
                        className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 transition-colors truncate"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span className="truncate">CONFIRMAR ENTREGA</span>
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

import React from 'react';
import { 
  Printer, 
  Clock, 
  MapPin, 
  Phone, 
  AlertTriangle, 
  Check, 
  ChevronRight, 
  ArrowRight, 
  Ban, 
  Eye, 
  DollarSign,
  Bike,
  Package
} from 'lucide-react';
import { Order, OrderStatus } from '../types/index.ts';
import { formatBRL, formatTimeAgo, getPlatformMeta, formatClock } from '../utils/formatters.ts';

interface OrderCardProps {
  order: Order;
  onUpdateStatus: (id: string, status: OrderStatus, actor?: string, note?: string) => Promise<void>;
  onOpenPrint: (order: Order) => void;
  onOpenDetails: (order: Order) => void;
  isCompact?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  onUpdateStatus,
  onOpenPrint,
  onOpenDetails,
  isCompact = false
}) => {
  const platform = getPlatformMeta(order.platform);
  const minutesAgo = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60));
  const isUrgent = minutesAgo >= 20 && order.status !== 'FINALIZADO' && order.status !== 'CANCELADO';

  return (
    <div 
      className={`bg-zinc-900 rounded-xl border transition-all duration-200 shadow-md overflow-hidden flex flex-col justify-between ${
        order.status === 'NOVO' 
          ? 'border-red-600 ring-2 ring-red-600/30' 
          : isUrgent 
            ? 'border-amber-500/80' 
            : 'border-zinc-800 hover:border-zinc-700'
      }`}
    >
      {/* Top Header: Platform + Big Comanda Number */}
      <div className="p-3 bg-zinc-950/90 border-b border-zinc-800 rounded-t-xl flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Platform Tag */}
          <span className={`px-2 py-0.5 rounded text-[11px] font-black uppercase tracking-wider shrink-0 ${platform.badgeBg} ${platform.badgeText}`}>
            {platform.label}
          </span>
          <span className="text-xs font-mono font-bold text-zinc-400 truncate">
            #{order.orderNumber}
          </span>
        </div>

        {/* Big Comanda Highlight */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="px-2.5 py-1 bg-red-600 text-white font-mono font-black text-sm sm:text-base rounded-md tracking-wider shadow-sm">
            {order.commandNumber}
          </div>
        </div>
      </div>

      {/* Body: Time, Customer, Delivery Mode */}
      <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
        
        <div className="space-y-2">
          {/* Time & Courier row */}
          <div className="flex items-center justify-between text-xs text-zinc-400 gap-2">
            <div className="flex items-center gap-1.5 font-medium truncate">
              <Clock className={`w-3.5 h-3.5 shrink-0 ${isUrgent ? 'text-amber-400 animate-pulse' : 'text-zinc-500'}`} />
              <span className={`truncate ${isUrgent ? 'text-amber-400 font-bold' : ''}`}>
                {formatTimeAgo(order.createdAt)} ({formatClock(order.createdAt)})
              </span>
            </div>

            {order.deliveryType === 'RETIRADA' ? (
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-950/60 text-blue-400 rounded font-semibold border border-blue-800/40 shrink-0">
                Retirada
              </span>
            ) : (
              <span className="text-[10px] px-1.5 py-0.5 bg-zinc-800 text-zinc-300 rounded font-semibold flex items-center gap-1 shrink-0">
                <Bike className="w-3 h-3 text-red-500 shrink-0" />
                <span>{order.deliveryType === 'DELIVERY_PARCEIRO' ? 'Parceiro' : 'Próprio'}</span>
              </span>
            )}
          </div>

          {/* Customer info */}
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-sm text-zinc-100 truncate max-w-[160px] sm:max-w-[200px]">
              {order.customer.name}
            </div>
            {order.customer.phone && (
              <div className="text-xs text-zinc-400 font-mono flex items-center gap-1 shrink-0">
                <Phone className="w-3 h-3 text-zinc-500" />
                <span className="truncate">{order.customer.phone}</span>
              </div>
            )}
          </div>

          {/* Items List with max-height & internal scroll for long orders */}
          <div className="bg-black/70 rounded-lg p-2.5 space-y-1.5 border border-zinc-800/80 text-xs max-h-36 overflow-y-auto custom-scrollbar">
            {order.items.map((item, idx) => (
              <div key={item.id || idx} className="space-y-0.5 border-b border-zinc-800/40 pb-1 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-2 font-medium text-zinc-200">
                  <span className="font-bold text-red-400 min-w-[22px] shrink-0">
                    {item.quantity}x
                  </span>
                  <span className="flex-1 font-semibold text-zinc-200 wrap-anywhere">
                    {item.name}
                  </span>
                  <span className="font-mono text-zinc-400 text-[11px] shrink-0">
                    {formatBRL(item.totalPrice)}
                  </span>
                </div>

                {/* Options / Complements */}
                {item.options && item.options.length > 0 && (
                  <div className="pl-6 text-[11px] text-zinc-400 space-y-0.5 wrap-anywhere">
                    {item.options.map((opt, i) => (
                      <div key={i} className="flex items-center justify-between gap-1 text-[10px]">
                        <span>+ {opt.quantity ? `${opt.quantity}x ` : ''}{opt.name}</span>
                        {opt.price > 0 && (
                          <span className="text-zinc-500 font-mono shrink-0">({formatBRL(opt.price * (opt.quantity || 1))})</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Kitchen Item Observation */}
                {item.notes && (
                  <div className="pl-6 pt-0.5">
                    <span className="inline-block bg-amber-950/80 text-amber-300 font-bold text-[10px] px-1.5 py-0.5 rounded border border-amber-600/40 wrap-anywhere">
                      Obs: {item.notes}
                    </span>
                  </div>
                )}
              </div>
            ))}

            {/* General Order Notes */}
            {order.notes && (
              <div className="mt-1.5 pt-1.5 border-t border-zinc-800">
                <div className="bg-amber-950/70 text-amber-200 text-[10px] p-1.5 rounded font-medium border border-amber-600/40 flex items-start gap-1 wrap-anywhere">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{order.notes}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Financial & Payment Status */}
        <div className="pt-2">
          <div className="flex items-center justify-between text-xs">
            <div className="truncate">
              <span className="text-zinc-400 text-[11px]">Total: </span>
              <span className="font-extrabold text-sm text-zinc-100 font-mono">
                {formatBRL(order.total)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {order.payment.status === 'ONLINE' ? (
                <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-700/50 text-[10px] font-bold px-2 py-0.5 rounded">
                  PAGO ONLINE
                </span>
              ) : (
                <span className="bg-amber-950/80 text-amber-400 border border-amber-700/50 text-[10px] font-bold px-1.5 py-0.5 rounded truncate max-w-[130px]">
                  {order.payment.changeFor ? `TROCO P/ ${formatBRL(order.payment.changeFor)}` : 'PGTO NO LOCAL'}
                </span>
              )}
            </div>
          </div>
            {/* Action Buttons Toolbar */}
          <div className="pt-2.5 mt-2 border-t border-zinc-800 flex items-center gap-1.5">
            
            {/* Print Action & Status */}
            <button
              type="button"
              onClick={() => onOpenPrint(order)}
              title={order.printStatus === 'FAILED' ? "Falha na impressão anterior - Clique para reimprimir" : "Imprimir Cupom Térmico"}
              className={`p-2 rounded-lg transition-colors border flex items-center justify-center shrink-0 ${
                order.printStatus === 'FAILED'
                  ? 'bg-rose-950 border-rose-700 text-rose-300 animate-pulse'
                  : order.isPrinted
                    ? 'bg-zinc-900 border-zinc-700 text-emerald-400 hover:bg-zinc-800'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700'
              }`}
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* Details Modal */}
            <button
              type="button"
              onClick={() => onOpenDetails(order)}
              title="Ver Detalhes Completos"
              className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors border border-zinc-700 flex items-center justify-center shrink-0"
            >
              <Eye className="w-4 h-4" />
            </button>

            {/* Primary Lifecycle Step Button */}
            {order.status === 'NOVO' && (
              <>
                <button
                  type="button"
                  onClick={() => onUpdateStatus(order.id, 'EM_PREPARACAO', 'OPERADOR', 'Aceito na cozinha')}
                  className="flex-1 py-2 px-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-lg flex items-center justify-center gap-1 shadow-md shadow-red-950 transition-colors truncate"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="truncate">ACEITAR</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateStatus(order.id, 'REJEITADO', 'OPERADOR', 'Rejeitado pelo restaurante')}
                  title="Rejeitar Pedido"
                  className="p-2 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 transition-colors shrink-0"
                >
                  <Ban className="w-4 h-4" />
                </button>
              </>
            )}

            {order.status === 'EM_PREPARACAO' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'PRONTO', 'COZINHA', 'Pedido pronto e embalado')}
                className="flex-1 py-2 px-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-lg flex items-center justify-center gap-1 shadow-md transition-colors truncate"
              >
                <Package className="w-4 h-4 shrink-0" />
                <span className="truncate">MARCAR PRONTO</span>
              </button>
            )}

            {order.status === 'PRONTO' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'EXPEDICAO', 'EXPEDICAO', 'Saiu para entrega com entregador')}
                className="flex-1 py-2 px-2.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-lg flex items-center justify-center gap-1 shadow-md shadow-blue-950 transition-colors truncate"
              >
                <Bike className="w-4 h-4 shrink-0" />
                <span className="truncate">EXPEDIR (SAIU)</span>
              </button>
            )}

            {order.status === 'EXPEDICAO' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(order.id, 'FINALIZADO', 'EXPEDICAO', 'Entregue com sucesso')}
                className="flex-1 py-2 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-lg flex items-center justify-center gap-1 shadow-md shadow-emerald-950 transition-colors truncate"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span className="truncate">FINALIZAR</span>
              </button>
            )}

            {order.status === 'FINALIZADO' && (
              <div className="flex-1 py-1.5 text-center text-xs font-bold text-zinc-400 bg-zinc-950 rounded-lg border border-zinc-800">
                ✓ Concluído
              </div>
            )}

            {(order.status === 'CANCELADO' || order.status === 'REJEITADO') && (
              <div className="flex-1 py-1 px-2 text-center text-[11px] font-bold text-rose-300 bg-rose-950/60 rounded-lg border border-rose-900 truncate" title={order.cancellationReason || 'Cancelado'}>
                {order.cancellationReason ? `✕ ${order.cancellationReason}` : '✕ Cancelado'}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

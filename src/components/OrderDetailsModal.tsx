import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  MapPin, 
  Phone, 
  Clock, 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink,
  Ban,
  Bike,
  Package,
  History,
  FileText,
  User
} from 'lucide-react';
import { Order, OrderStatus } from '../types/index.ts';
import { formatBRL, formatDateTime, getPlatformMeta, getStatusMeta } from '../utils/formatters.ts';

interface OrderDetailsModalProps {
  order: Order | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: OrderStatus, actor?: string, note?: string) => Promise<void>;
  onOpenPrint: (order: Order) => void;
}

export const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  onUpdateStatus,
  onOpenPrint
}) => {
  if (!order) return null;

  const [cancelReason, setCancelReason] = useState('');
  const [showCancelInput, setShowCancelInput] = useState(false);

  const platform = getPlatformMeta(order.platform);
  const statusMeta = getStatusMeta(order.status);

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      alert('Por favor informe o motivo do cancelamento');
      return;
    }
    await onUpdateStatus(order.id, 'CANCELADO', 'OPERADOR', cancelReason);
    setShowCancelInput(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-zinc-900 border border-zinc-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="p-4 bg-black border-b border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 bg-red-600 text-white font-mono font-black text-lg rounded-lg shadow-sm">
              {order.commandNumber}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${platform.badgeBg} ${platform.badgeText}`}>
                  {platform.label}
                </span>
                <span className="font-mono text-xs font-bold text-zinc-300">
                  Pedido #{order.orderNumber}
                </span>
                <span className="text-[11px] font-mono text-zinc-500">
                  (ID: {order.externalOrderId})
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                Recebido em {formatDateTime(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded text-xs font-bold border ${statusMeta.bgClass} ${statusMeta.borderClass}`}>
              {statusMeta.label}
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs text-zinc-300">
          
          {/* Customer & Delivery Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Customer Box */}
            <div className="bg-black/60 p-3.5 rounded-xl border border-zinc-800 space-y-2">
              <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
                <User className="w-3.5 h-3.5 text-red-500" />
                Dados do Cliente
              </h4>
              <div className="space-y-1">
                <div className="font-bold text-sm text-zinc-100">{order.customer.name}</div>
                <div className="flex items-center gap-1 text-zinc-400 font-mono">
                  <Phone className="w-3.5 h-3.5 text-zinc-500" />
                  <span>{order.customer.phone}</span>
                </div>
                {order.customer.document && (
                  <div className="text-zinc-500 font-mono">CPF/Doc: {order.customer.document}</div>
                )}
              </div>
            </div>

            {/* Delivery / Address Box */}
            <div className="bg-black/60 p-3.5 rounded-xl border border-zinc-800 space-y-2">
              <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
                <MapPin className="w-3.5 h-3.5 text-red-500" />
                Entrega / Localização
              </h4>
              {order.deliveryType === 'RETIRADA' ? (
                <div className="text-amber-400 font-bold">
                  Retirada no Balcão pelo Cliente
                </div>
              ) : order.address ? (
                <div className="space-y-1">
                  <div className="text-zinc-200 font-medium">{order.address.formattedAddress}</div>
                  {order.address.reference && (
                    <div className="text-zinc-400">Ref: {order.address.reference}</div>
                  )}
                  {order.customer.deliveryNotes && (
                    <div className="text-amber-400 font-semibold">Obs Entrega: {order.customer.deliveryNotes}</div>
                  )}
                </div>
              ) : (
                <div className="text-zinc-500">Endereço não informado</div>
              )}
            </div>

          </div>

          {/* Items Breakdown */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
              <Package className="w-3.5 h-3.5 text-red-500" />
              Itens do Pedido ({order.items.length})
            </h4>

            <div className="bg-black/80 rounded-xl border border-zinc-800 divide-y divide-zinc-800/60 overflow-hidden">
              {order.items.map((item, idx) => (
                <div key={item.id || idx} className="p-3 space-y-1">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-red-600/20 text-red-400 font-black rounded font-mono">
                        {item.quantity}x
                      </span>
                      <span className="font-bold text-sm text-zinc-100">{item.name}</span>
                    </div>
                    <span className="font-mono font-bold text-zinc-200 text-sm">
                      {formatBRL(item.totalPrice)}
                    </span>
                  </div>

                  {item.options && item.options.length > 0 && (
                    <div className="pl-8 text-zinc-400 space-y-0.5">
                      {item.options.map((opt, i) => (
                        <div key={i} className="flex items-center justify-between text-[11px]">
                          <span>+ {opt.quantity ? `${opt.quantity}x ` : ''}{opt.name}</span>
                          {opt.price > 0 && <span className="font-mono">{formatBRL(opt.price * (opt.quantity || 1))}</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {item.notes && (
                    <div className="pl-8 pt-1">
                      <span className="bg-amber-950/80 text-amber-300 font-bold px-2 py-0.5 rounded text-[11px] border border-amber-600/40">
                        Obs: {item.notes}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary & Payment */}
          <div className="bg-black/60 p-4 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal Itens:</span>
              <span className="font-mono text-zinc-200">{formatBRL(order.subtotal)}</span>
            </div>
            {order.deliveryFee > 0 && (
              <div className="flex justify-between text-zinc-400">
                <span>Taxa de Entrega:</span>
                <span className="font-mono text-zinc-200">{formatBRL(order.deliveryFee)}</span>
              </div>
            )}
            {order.discount > 0 && (
              <div className="flex justify-between text-rose-400">
                <span>Descontos / Benefícios:</span>
                <span className="font-mono">-{formatBRL(order.discount)}</span>
              </div>
            )}
            <div className="pt-2 border-t border-zinc-800 flex justify-between items-center text-sm font-bold">
              <span className="text-white">Total do Pedido:</span>
              <span className="font-mono text-emerald-400 text-base">{formatBRL(order.total)}</span>
            </div>
            <div className="flex justify-between text-[11px] pt-1 text-zinc-400">
              <span>Forma de Pagamento:</span>
              <span className="font-bold text-zinc-200">{order.payment.methodLabel} ({order.payment.status === 'ONLINE' ? 'Pré-pago' : 'Pagar no Local'})</span>
            </div>
            {order.payment.changeFor && (
              <div className="flex justify-between text-[11px] text-amber-400 font-bold">
                <span>Levar Troco para:</span>
                <span className="font-mono">{formatBRL(order.payment.changeFor)} (Troco: {formatBRL(order.payment.changeFor - order.total)})</span>
              </div>
            )}
          </div>

          {/* Status Timeline History */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
              <History className="w-3.5 h-3.5 text-red-500" />
              Histórico de Transições
            </h4>
            <div className="bg-black/60 p-3 rounded-xl border border-zinc-800 space-y-2">
              {order.statusHistory.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px]">
                  <span className="font-mono text-zinc-500 whitespace-nowrap">
                    {formatDateTime(step.timestamp)}
                  </span>
                  <span className="font-bold text-zinc-300 uppercase">
                    [{step.status}]
                  </span>
                  <span className="text-zinc-400">por {step.actor}</span>
                  {step.note && <span className="text-zinc-500 italic">({step.note})</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Print Audit Log */}
          {order.printHistory.length > 0 && (
            <div className="space-y-1">
              <h4 className="font-bold text-zinc-400 uppercase tracking-wider text-[10px]">
                Histórico de Impressões ({order.printHistory.length})
              </h4>
              <div className="text-[11px] text-zinc-500 space-y-1 font-mono">
                {order.printHistory.map((prt, i) => (
                  <div key={i}>
                    • {formatDateTime(prt.timestamp)} - {prt.paperWidth} ({prt.copies}x cópia) - Gatilho: {prt.triggeredBy}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cancellation section */}
          {showCancelInput && (
            <div className="bg-rose-950/40 border border-rose-800 p-3 rounded-xl space-y-2">
              <label className="block font-bold text-rose-300 text-xs">
                Motivo do Cancelamento / Rejeição:
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ex: Item indisponível no estoque, fora do horário, etc."
                className="w-full bg-black border border-rose-700 rounded-lg p-2 text-xs text-white"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="px-3 py-1.5 bg-rose-600 text-white font-bold rounded-lg text-xs"
                >
                  Confirmar Cancelamento
                </button>
                <button
                  onClick={() => setShowCancelInput(false)}
                  className="px-3 py-1.5 bg-zinc-800 text-zinc-300 rounded-lg text-xs"
                >
                  Voltar
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-black border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenPrint(order)}
              className="flex items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl border border-zinc-700 transition-colors"
            >
              <Printer className="w-4 h-4 text-red-500" />
              <span>Imprimir Cupom</span>
            </button>

            {order.status !== 'CANCELADO' && order.status !== 'FINALIZADO' && !showCancelInput && (
              <button
                onClick={() => setShowCancelInput(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-rose-950/60 hover:bg-rose-900 text-rose-300 font-bold text-xs rounded-xl border border-rose-800 transition-colors"
              >
                <Ban className="w-4 h-4" />
                <span>Cancelar Pedido</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {order.status === 'NOVO' && (
              <button
                onClick={() => {
                  onUpdateStatus(order.id, 'EM_PREPARACAO', 'OPERADOR', 'Aceito');
                  onClose();
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-red-950"
              >
                Aceitar Pedido
              </button>
            )}

            {order.status === 'EM_PREPARACAO' && (
              <button
                onClick={() => {
                  onUpdateStatus(order.id, 'PRONTO', 'COZINHA', 'Pronto');
                  onClose();
                }}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl shadow-lg"
              >
                Marcar como Pronto
              </button>
            )}

            {order.status === 'PRONTO' && (
              <button
                onClick={() => {
                  onUpdateStatus(order.id, 'EXPEDICAO', 'EXPEDICAO', 'Despachado');
                  onClose();
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-950"
              >
                Despachar (Expedição)
              </button>
            )}

            {order.status === 'EXPEDICAO' && (
              <button
                onClick={() => {
                  onUpdateStatus(order.id, 'FINALIZADO', 'EXPEDICAO', 'Entregue');
                  onClose();
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-950"
              >
                Finalizar (Entregue)
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

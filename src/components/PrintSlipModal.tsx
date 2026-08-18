import React, { useState } from 'react';
import { X, Printer, Scissors, Sliders, Check } from 'lucide-react';
import { Order, SystemSettings } from '../types/index.ts';
import { generateThermalSlipText, formatBRL, formatDateTime, getPlatformMeta } from '../utils/formatters.ts';

interface PrintSlipModalProps {
  order: Order | null;
  settings: SystemSettings;
  onClose: () => void;
  onConfirmPrint: (orderId: string, paperWidth: '58mm' | '80mm', targetSection: 'TODOS' | 'COZINHA' | 'EXPEDICAO' | 'CLIENTE') => Promise<void>;
}

export const PrintSlipModal: React.FC<PrintSlipModalProps> = ({
  order,
  settings,
  onClose,
  onConfirmPrint
}) => {
  if (!order) return null;

  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>(settings.printing.paperSize || '80mm');
  const [targetSection, setTargetSection] = useState<'TODOS' | 'COZINHA' | 'EXPEDICAO' | 'CLIENTE'>('TODOS');
  const [isPrinting, setIsPrinting] = useState(false);
  const [copies, setCopies] = useState<number>(settings.printing.copiesCount || 1);

  const platform = getPlatformMeta(order.platform);
  const rawSlipText = generateThermalSlipText(order, settings, paperWidth);

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      // Record print log in database
      await onConfirmPrint(order.id, paperWidth, targetSection);

      // Trigger native browser print dialog
      window.print();
    } finally {
      setIsPrinting(false);
    }
  };

  const is58mm = paperWidth === '58mm';

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
      
      {/* Modal Container (hidden in print, replaced by print-only coupon) */}
      <div className="bg-zinc-900 border border-zinc-700 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden print:hidden animate-in fade-in zoom-in-95 my-auto">
        
        {/* Header */}
        <div className="p-4 bg-black border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-red-500 shrink-0" />
            <div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                Impressão de Cupom Térmico (ESC/POS)
              </h3>
              <p className="text-[11px] text-zinc-400">
                Comanda {order.commandNumber} • #{order.orderNumber} ({platform.label})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Toolbar */}
        <div className="p-3 bg-zinc-950 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          
          {/* Paper Size selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-400 font-bold">Largura:</span>
            <div className="flex bg-black p-0.5 rounded-lg border border-zinc-800">
              <button
                type="button"
                onClick={() => setPaperWidth('80mm')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                  paperWidth === '80mm' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                80mm (Padrão)
              </button>
              <button
                type="button"
                onClick={() => setPaperWidth('58mm')}
                className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                  paperWidth === '58mm' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                58mm (Estreito)
              </button>
            </div>
          </div>

          {/* Section */}
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-400 font-bold">Via:</span>
            <select
              value={targetSection}
              onChange={(e) => setTargetSection(e.target.value as any)}
              className="bg-black border border-zinc-700 rounded-lg px-2 py-1 text-zinc-200 text-xs focus:outline-none"
            >
              <option value="TODOS">Completo (Geral)</option>
              <option value="COZINHA">Via Cozinha</option>
              <option value="EXPEDICAO">Via Expedição</option>
              <option value="CLIENTE">Via Cliente</option>
            </select>
          </div>

          {/* Copies */}
          <div className="flex items-center gap-1.5">
            <span className="text-zinc-400 font-bold">Cópias:</span>
            <input
              type="number"
              min={1}
              max={5}
              value={copies}
              onChange={(e) => setCopies(Math.max(1, Number(e.target.value)))}
              className="w-12 bg-black border border-zinc-700 rounded-lg px-2 py-1 text-zinc-200 text-xs text-center focus:outline-none font-mono"
            />
          </div>

        </div>

        {/* Thermal Slip Visual Emulation */}
        <div className="p-4 sm:p-6 bg-zinc-950 flex justify-center max-h-[55vh] overflow-y-auto custom-scrollbar">
          <div 
            className={`bg-[#ffffff] text-black font-mono text-[12px] leading-tight p-3 sm:p-4 shadow-2xl rounded-sm border-t-4 border-zinc-700 select-text wrap-anywhere box-border ${
              is58mm ? 'w-[58mm] max-w-[58mm]' : 'w-[80mm] max-w-[80mm]'
            }`}
            style={{ 
              fontFamily: 'Courier, "Courier New", monospace',
              width: is58mm ? '58mm' : '80mm',
              maxWidth: is58mm ? '58mm' : '80mm'
            }}
          >
            {/* Header */}
            <div className="text-center font-bold pb-2 border-b-2 border-dashed border-black">
              <div className="text-[13px] uppercase font-black tracking-wide">{settings.restaurantName}</div>
              {settings.restaurantPhone && <div className="text-[11px]">TEL: {settings.restaurantPhone}</div>}
              {settings.restaurantDocument && <div className="text-[10px]">CNPJ: {settings.restaurantDocument}</div>}
            </div>

            {/* Comanda Big Highlight */}
            <div className="my-2.5 p-2 bg-black text-white text-center rounded">
              <div className="text-[10px] uppercase font-bold tracking-widest text-zinc-300">COMANDA</div>
              <div className="text-[28px] sm:text-[32px] font-black leading-none tracking-tight">
                {order.commandNumber}
              </div>
            </div>

            {/* Order info */}
            <div className="text-center pb-2 border-b border-dashed border-black text-[11px] space-y-0.5">
              <div className="font-extrabold text-[12px]">
                {platform.label.toUpperCase()} • #{order.orderNumber}
              </div>
              <div className="text-[10px]">EMISSÃO: {formatDateTime(order.createdAt)}</div>
              <div className="text-[10px] font-bold">
                TIPO: {order.deliveryType === 'RETIRADA' ? 'RETIRADA NO BALCÃO' : 'DELIVERY (ENTREGA)'}
              </div>
            </div>

            {/* Customer & Address */}
            <div className="py-2 border-b border-dashed border-black text-[11px] space-y-1">
              <div>
                <strong>CLIENTE:</strong> <span className="font-bold">{order.customer.name.toUpperCase()}</span>
              </div>
              <div>
                <strong>FONE:</strong> <span>{order.customer.phone}</span>
              </div>
              {order.customer.document && (
                <div><strong>DOC:</strong> <span>{order.customer.document}</span></div>
              )}
              {order.address && order.deliveryType !== 'RETIRADA' && (
                <div className="mt-1 pt-1 border-t border-dotted border-zinc-400">
                  <div><strong>ENDEREÇO:</strong></div>
                  <div className="font-bold text-[11px]">{order.address.formattedAddress}</div>
                  {order.address.reference && <div><strong>REF:</strong> {order.address.reference}</div>}
                  {order.customer.deliveryNotes && (
                    <div className="font-bold mt-0.5 text-[11px]">
                      ** OBS ENTREGA: {order.customer.deliveryNotes.toUpperCase()} **
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Items */}
            <div className="py-2 border-b-2 border-dashed border-black space-y-1.5">
              <div className="font-black text-center text-[11px] uppercase tracking-wider">
                === ITENS DO PEDIDO ===
              </div>
              
              {order.items.map((item, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex items-start justify-between gap-1 font-black text-[12px]">
                    <span className="flex-1">{item.quantity}x {item.name}</span>
                    <span className="shrink-0">{formatBRL(item.totalPrice)}</span>
                  </div>
                  
                  {item.options && item.options.length > 0 && (
                    <div className="pl-2 text-[10px] space-y-0.5">
                      {item.options.map((opt, i) => (
                        <div key={i} className="flex justify-between gap-1 text-zinc-800">
                          <span>+ {opt.quantity ? `${opt.quantity}x ` : ''}{opt.name}</span>
                          {opt.price > 0 && <span className="shrink-0">{formatBRL(opt.price * (opt.quantity || 1))}</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {item.notes && (
                    <div className="pl-2 font-black text-[11px] text-black">
                      ** OBS: {item.notes.toUpperCase()} **
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* General Notes */}
            {order.notes && (
              <div className="py-1.5 border-b border-dashed border-black text-[11px]">
                <strong>OBS GERAIS:</strong>
                <div className="font-bold">{order.notes.toUpperCase()}</div>
              </div>
            )}

            {/* Financials */}
            <div className="py-2 border-b-2 border-dashed border-black space-y-0.5 text-[11px]">
              <div className="flex justify-between">
                <span>SUBTOTAL:</span>
                <span>{formatBRL(order.subtotal)}</span>
              </div>
              {order.deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span>TAXA ENTREGA:</span>
                  <span>{formatBRL(order.deliveryFee)}</span>
                </div>
              )}
              {order.discount > 0 && (
                <div className="flex justify-between font-bold">
                  <span>DESCONTO:</span>
                  <span>-{formatBRL(order.discount)}</span>
                </div>
              )}
              
              <div className="flex justify-between font-black text-[14px] pt-1 border-t border-black mt-1">
                <span>TOTAL:</span>
                <span>{formatBRL(order.total)}</span>
              </div>
              
              <div className="flex justify-between text-[11px] pt-0.5 font-bold">
                <span>PAGAMENTO:</span>
                <span>{order.payment.methodLabel.toUpperCase()}</span>
              </div>
              
              <div className="flex justify-between text-[11px]">
                <span>STATUS PGTO:</span>
                <span className="font-bold">{order.payment.status === 'ONLINE' ? 'PAGO ONLINE' : 'PAGAR NO LOCAL'}</span>
              </div>

              {order.payment.changeFor && (
                <div className="flex justify-between text-[11px] font-bold">
                  <span>TROCO PARA:</span>
                  <span>{formatBRL(order.payment.changeFor)} (Troco: {formatBRL(order.payment.changeFor - order.total)})</span>
                </div>
              )}
            </div>

            {/* Courier Pickup Code */}
            {order.courier?.pickupCode && (
              <div className="py-2 border-b border-dashed border-black text-center">
                <div className="text-[10px] font-bold">CÓDIGO DE COLETA MOTOBOY:</div>
                <div className="text-[16px] font-black tracking-widest">{order.courier.pickupCode}</div>
              </div>
            )}

            {/* Custom Footer */}
            <div className="pt-2 text-center text-[10px] space-y-0.5">
              {settings.printing.customFooter ? (
                <div className="whitespace-pre-line font-bold">{settings.printing.customFooter}</div>
              ) : (
                <>
                  <div>Central de Pedidos Delivery</div>
                  <div>Obrigado pela preferência!</div>
                </>
              )}
            </div>

            {/* Cut line */}
            <div className="mt-3 pt-2 border-t border-dotted border-black text-center text-[9px] text-zinc-600 flex items-center justify-center gap-1">
              <Scissors className="w-3 h-3" />
              <span>- - - - CORTE AQUI - - - -</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-black border-t border-zinc-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-bold transition-colors"
          >
            Fechar
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={isPrinting}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black shadow-lg shadow-red-950 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            <span>{isPrinting ? 'Enviando para Impressora...' : 'IMPRIMIR AGORA'}</span>
          </button>
        </div>

      </div>

      {/* Print-Only Pure Thermal Layout (Active exclusively when window.print() is called) */}
      <div 
        id="thermal-print-area" 
        className="hidden print:block text-black font-mono text-[11pt] leading-tight p-0 m-0 bg-white"
        style={{ 
          fontFamily: 'Courier, "Courier New", monospace', 
          width: is58mm ? '58mm' : '80mm',
          maxWidth: is58mm ? '58mm' : '80mm',
          boxSizing: 'border-box'
        }}
      >
        <div className="text-center font-bold pb-1 border-b-2 border-dashed border-black">
          <div className="text-[12pt] uppercase font-black">{settings.restaurantName}</div>
          {settings.restaurantPhone && <div className="text-[9pt]">TEL: {settings.restaurantPhone}</div>}
          {settings.restaurantDocument && <div className="text-[9pt]">CNPJ: {settings.restaurantDocument}</div>}
        </div>

        {/* Comanda Big Highlight in Print */}
        <div className="my-2 p-1.5 bg-black text-white text-center rounded">
          <div className="text-[8pt] uppercase font-bold tracking-wider">COMANDA</div>
          <div className="text-[26pt] font-black leading-none">{order.commandNumber}</div>
        </div>

        <div className="text-center pb-1 border-b border-dashed border-black text-[9pt]">
          <div className="font-black text-[10pt]">{platform.label.toUpperCase()} • #{order.orderNumber}</div>
          <div>DATA: {formatDateTime(order.createdAt)}</div>
          <div>{order.deliveryType === 'RETIRADA' ? 'RETIRADA NO BALCÃO' : 'DELIVERY'}</div>
        </div>

        {/* Customer & Address in Print */}
        <div className="py-1 border-b border-dashed border-black text-[9pt] wrap-anywhere">
          <div><strong>CLIENTE:</strong> {order.customer.name.toUpperCase()}</div>
          <div><strong>FONE:</strong> {order.customer.phone}</div>
          {order.customer.document && <div><strong>DOC:</strong> {order.customer.document}</div>}
          {order.address && order.deliveryType !== 'RETIRADA' && (
            <div className="mt-1">
              <div><strong>ENDEREÇO:</strong> {order.address.formattedAddress}</div>
              {order.address.reference && <div><strong>REF:</strong> {order.address.reference}</div>}
              {order.customer.deliveryNotes && <div><strong>OBS ENTREGA:</strong> {order.customer.deliveryNotes.toUpperCase()}</div>}
            </div>
          )}
        </div>

        {/* Items in Print */}
        <div className="py-1 border-b-2 border-dashed border-black text-[9pt] wrap-anywhere">
          <div className="font-black text-center text-[9pt] pb-0.5">=== ITENS ===</div>
          {order.items.map((item, idx) => (
            <div key={idx} className="mb-1">
              <div className="flex justify-between font-black">
                <span>{item.quantity}x {item.name}</span>
                <span>{formatBRL(item.totalPrice)}</span>
              </div>
              {item.options?.map((opt, i) => (
                <div key={i} className="pl-2 text-[8pt] flex justify-between">
                  <span>+ {opt.quantity ? `${opt.quantity}x ` : ''}{opt.name}</span>
                  {opt.price > 0 && <span>{formatBRL(opt.price * (opt.quantity || 1))}</span>}
                </div>
              ))}
              {item.notes && (
                <div className="pl-2 text-[8pt] font-black">
                  ** OBS: {item.notes.toUpperCase()} **
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Notes in Print */}
        {order.notes && (
          <div className="py-1 border-b border-dashed border-black text-[9pt] wrap-anywhere">
            <strong>OBS GERAIS:</strong> {order.notes.toUpperCase()}
          </div>
        )}

        {/* Financials in Print */}
        <div className="py-1 border-b-2 border-dashed border-black text-[9pt]">
          <div className="flex justify-between">
            <span>SUBTOTAL:</span>
            <span>{formatBRL(order.subtotal)}</span>
          </div>
          {order.deliveryFee > 0 && (
            <div className="flex justify-between">
              <span>TAXA ENTREGA:</span>
              <span>{formatBRL(order.deliveryFee)}</span>
            </div>
          )}
          {order.discount > 0 && (
            <div className="flex justify-between font-bold">
              <span>DESCONTO:</span>
              <span>-{formatBRL(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-black text-[12pt] pt-0.5 border-t border-black">
            <span>TOTAL:</span>
            <span>{formatBRL(order.total)}</span>
          </div>
          <div className="flex justify-between text-[9pt] pt-0.5">
            <span>PAGAMENTO:</span>
            <span>{order.payment.methodLabel.toUpperCase()}</span>
          </div>
          <div className="flex justify-between text-[9pt]">
            <span>STATUS:</span>
            <span>{order.payment.status === 'ONLINE' ? 'PAGO ONLINE' : 'PAGAR NO LOCAL'}</span>
          </div>
          {order.payment.changeFor && (
            <div className="flex justify-between text-[9pt] font-bold">
              <span>TROCO P/:</span>
              <span>{formatBRL(order.payment.changeFor)}</span>
            </div>
          )}
        </div>

        {order.courier?.pickupCode && (
          <div className="py-1 border-b border-dashed border-black text-center text-[9pt]">
            <div>CÓDIGO DE COLETA:</div>
            <div className="text-[13pt] font-black">{order.courier.pickupCode}</div>
          </div>
        )}

        <div className="pt-2 text-center text-[8pt]">
          {settings.printing.customFooter ? (
            <div className="whitespace-pre-line">{settings.printing.customFooter}</div>
          ) : (
            <div>Central de Pedidos Delivery</div>
          )}
        </div>
      </div>

    </div>
  );
};

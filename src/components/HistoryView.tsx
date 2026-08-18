import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Eye, 
  Calendar, 
  DollarSign, 
  FileText,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { Order, OrderPlatform, OrderStatus } from '../types/index.ts';
import { formatBRL, formatDateTime, getPlatformMeta, getStatusMeta } from '../utils/formatters.ts';

interface HistoryViewProps {
  orders: Order[];
  onOpenPrint: (order: Order) => void;
  onOpenDetails: (order: Order) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  orders,
  onOpenPrint,
  onOpenDetails
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState<OrderPlatform | 'TODOS'>('TODOS');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'TODOS'>('TODOS');

  // Filter
  const filtered = orders.filter(o => {
    const matchesPlat = platformFilter === 'TODOS' || o.platform === platformFilter;
    const matchesStatus = statusFilter === 'TODOS' || o.status === statusFilter;
    const term = searchTerm.toLowerCase().trim();

    if (!term) return matchesPlat && matchesStatus;

    const matchesSearch = 
      o.orderNumber.toLowerCase().includes(term) ||
      o.commandNumber.toLowerCase().includes(term) ||
      o.customer.name.toLowerCase().includes(term) ||
      o.customer.phone.toLowerCase().includes(term) ||
      o.displayId.toLowerCase().includes(term);

    return matchesPlat && matchesStatus && matchesSearch;
  });

  const totalFilteredRevenue = filtered
    .filter(o => o.status !== 'CANCELADO' && o.status !== 'REJEITADO')
    .reduce((sum, o) => sum + o.total, 0);

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['ID', 'Plataforma', 'Nº Pedido', 'Comanda', 'Cliente', 'Telefone', 'Status', 'Total', 'Forma Pagamento', 'Data/Hora'];
    const rows = filtered.map(o => [
      o.id,
      o.platform,
      o.orderNumber,
      o.commandNumber,
      `"${o.customer.name}"`,
      o.customer.phone,
      o.status,
      o.total.toFixed(2),
      `"${o.payment.methodLabel}"`,
      o.createdAt
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `relatorio_pedidos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      
      {/* Search and Filters Bar */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Search */}
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar histórico por cliente, comanda, nº pedido ou fone..."
              className="w-full pl-9 pr-4 py-2 bg-black border border-zinc-700 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-lg text-xs font-bold transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Exportar CSV</span>
          </button>
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-zinc-800 text-xs">
          
          {/* Platform Filter */}
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-bold">Plataforma:</span>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value as any)}
              className="bg-black border border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-200 focus:outline-none"
            >
              <option value="TODOS">Todas</option>
              <option value="IFOOD">iFood</option>
              <option value="99FOOD">99Food</option>
              <option value="AIQFOME">Aiqfome</option>
              <option value="BALCAO">Balcão</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-bold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-black border border-zinc-700 rounded-lg px-2.5 py-1.5 text-zinc-200 focus:outline-none"
            >
              <option value="TODOS">Todos os Status</option>
              <option value="NOVO">Novo</option>
              <option value="EM_PREPARACAO">Em Preparação</option>
              <option value="PRONTO">Pronto</option>
              <option value="EXPEDICAO">Expedição</option>
              <option value="FINALIZADO">Finalizado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>

          {/* Financial pill */}
          <div className="ml-auto text-xs text-zinc-400">
            <span>Filtrados: <strong className="text-white">{filtered.length}</strong></span>
            <span className="mx-2">•</span>
            <span>Total: <strong className="text-emerald-400 font-mono">{formatBRL(totalFilteredRevenue)}</strong></span>
          </div>

        </div>

      </div>

      {/* Orders Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 text-zinc-400 uppercase tracking-wider font-bold border-b border-zinc-800">
              <tr>
                <th className="py-3 px-4">Comanda</th>
                <th className="py-3 px-4">Canal & Nº</th>
                <th className="py-3 px-4">Data / Hora</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Itens</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Pagamento</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-zinc-500">
                    Nenhum pedido encontrado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filtered.map(order => {
                  const platform = getPlatformMeta(order.platform);
                  const statusMeta = getStatusMeta(order.status);

                  return (
                    <tr key={order.id} className="hover:bg-zinc-800/40 transition-colors">
                      
                      {/* Comanda */}
                      <td className="py-3 px-4 font-mono font-black text-sm">
                        <span className="px-2 py-0.5 bg-red-600/20 text-red-400 border border-red-600/40 rounded">
                          {order.commandNumber}
                        </span>
                      </td>

                      {/* Canal */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.2 rounded text-[10px] font-black uppercase ${platform.badgeBg} ${platform.badgeText}`}>
                            {platform.label}
                          </span>
                          <span className="font-mono text-zinc-400 font-bold">
                            #{order.orderNumber}
                          </span>
                        </div>
                      </td>

                      {/* Data / Hora */}
                      <td className="py-3 px-4 text-zinc-400 font-mono text-[11px] whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>

                      {/* Cliente */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-zinc-200">{order.customer.name}</div>
                        <div className="text-[11px] text-zinc-500 font-mono">{order.customer.phone}</div>
                      </td>

                      {/* Itens */}
                      <td className="py-3 px-4 text-zinc-300 max-w-xs truncate">
                        {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                      </td>

                      {/* Total */}
                      <td className="py-3 px-4 font-mono font-bold text-white whitespace-nowrap">
                        {formatBRL(order.total)}
                      </td>

                      {/* Pagamento */}
                      <td className="py-3 px-4 text-[11px]">
                        <span className={order.payment.status === 'ONLINE' ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                          {order.payment.methodLabel}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${statusMeta.bgClass} ${statusMeta.borderClass}`}>
                          {statusMeta.label}
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => onOpenPrint(order)}
                          title="Reimprimir Cupom"
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onOpenDetails(order)}
                          title="Detalhes"
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

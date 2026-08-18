import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Flame, 
  CheckCircle2, 
  Clock, 
  Package, 
  Truck, 
  Archive,
  RefreshCcw,
  Sparkles,
  LayoutGrid
} from 'lucide-react';
import { Order, OrderStatus, OrderPlatform } from '../types/index.ts';
import { OrderCard } from './OrderCard.tsx';

interface KanbanViewProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: OrderStatus, actor?: string, note?: string) => Promise<void>;
  onOpenPrint: (order: Order) => void;
  onOpenDetails: (order: Order) => void;
}

export const KanbanView: React.FC<KanbanViewProps> = ({
  orders,
  onUpdateStatus,
  onOpenPrint,
  onOpenDetails
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState<OrderPlatform | 'TODOS'>('TODOS');
  const [mobileActiveCol, setMobileActiveCol] = useState<OrderStatus | 'ALL'>('ALL');

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesPlatform = platformFilter === 'TODOS' || order.platform === platformFilter;
    const term = searchTerm.toLowerCase().trim();
    if (!term) return matchesPlatform;

    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(term) ||
      order.commandNumber.toLowerCase().includes(term) ||
      order.customer.name.toLowerCase().includes(term) ||
      order.customer.phone.toLowerCase().includes(term) ||
      order.displayId.toLowerCase().includes(term);

    return matchesPlatform && matchesSearch;
  });

  const columns: {
    status: OrderStatus;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    borderTop: string;
    badgeBg: string;
    description: string;
  }[] = [
    {
      status: 'NOVO',
      title: 'NOVOS',
      icon: Flame,
      accentColor: 'text-red-500',
      borderTop: 'border-t-4 border-t-red-600',
      badgeBg: 'bg-red-600 text-white',
      description: 'Aguardando aceite'
    },
    {
      status: 'EM_PREPARACAO',
      title: 'PREPARAÇÃO',
      icon: Clock,
      accentColor: 'text-amber-400',
      borderTop: 'border-t-4 border-t-amber-500',
      badgeBg: 'bg-amber-500 text-black font-bold',
      description: 'Em produção na cozinha'
    },
    {
      status: 'PRONTO',
      title: 'PRONTOS',
      icon: Package,
      accentColor: 'text-emerald-400',
      borderTop: 'border-t-4 border-t-emerald-500',
      badgeBg: 'bg-emerald-500 text-black font-bold',
      description: 'Embalados para saída'
    },
    {
      status: 'EXPEDICAO',
      title: 'EXPEDIÇÃO',
      icon: Truck,
      accentColor: 'text-blue-400',
      borderTop: 'border-t-4 border-t-blue-500',
      badgeBg: 'bg-blue-600 text-white',
      description: 'Com o entregador'
    },
    {
      status: 'FINALIZADO',
      title: 'FINALIZADOS',
      icon: CheckCircle2,
      accentColor: 'text-zinc-400',
      borderTop: 'border-t-4 border-t-zinc-600',
      badgeBg: 'bg-zinc-700 text-zinc-200',
      description: 'Concluídos hoje'
    }
  ];

  return (
    <div className="space-y-4">
      
      {/* Control Bar: Search & Platform filter tabs */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
        
        {/* Search Field */}
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar Comanda, Nº Pedido, Cliente, Fone..."
            className="w-full pl-9 pr-8 py-2 bg-black border border-zinc-700 rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-200"
            >
              ✕
            </button>
          )}
        </div>

        {/* Platform Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 custom-scrollbar">
          <span className="text-xs text-zinc-400 font-bold mr-1 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            Canal:
          </span>

          {(['TODOS', 'IFOOD', '99FOOD', 'AIQFOME', 'BALCAO'] as const).map(plat => {
            const isSelected = platformFilter === plat;
            const count = plat === 'TODOS' 
              ? orders.length 
              : orders.filter(o => o.platform === plat).length;

            return (
              <button
                key={plat}
                type="button"
                onClick={() => setPlatformFilter(plat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? plat === 'IFOOD' 
                      ? 'bg-red-600 text-white' 
                      : plat === '99FOOD' 
                        ? 'bg-amber-500 text-black' 
                        : plat === 'AIQFOME' 
                          ? 'bg-purple-600 text-white' 
                          : 'bg-zinc-100 text-black'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span>{plat === 'TODOS' ? 'Todos Canais' : plat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isSelected ? 'bg-black/30 text-current' : 'bg-zinc-900 text-zinc-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Mobile/Tablet Column Selector Tabs (Visible on < lg screens) */}
      <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
        <button
          type="button"
          onClick={() => setMobileActiveCol('ALL')}
          className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
            mobileActiveCol === 'ALL'
              ? 'bg-zinc-200 text-black shadow'
              : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Ver Todas</span>
        </button>

        {columns.map(col => {
          const colCount = filteredOrders.filter(o => o.status === col.status).length;
          const isSelected = mobileActiveCol === col.status;
          return (
            <button
              key={col.status}
              type="button"
              onClick={() => setMobileActiveCol(col.status)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                isSelected
                  ? 'bg-red-600 text-white shadow'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              <span>{col.title}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                isSelected ? 'bg-black/40 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}>
                {colCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Kanban 5 Columns Grid with Vertical Scrolling per Column */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
        {columns.map(col => {
          const colOrders = filteredOrders.filter(o => o.status === col.status);
          const ColIcon = col.icon;
          const isHiddenOnMobile = mobileActiveCol !== 'ALL' && mobileActiveCol !== col.status;

          if (isHiddenOnMobile) return null;

          return (
            <div 
              key={col.status} 
              className={`bg-zinc-950/90 rounded-2xl border border-zinc-800 ${col.borderTop} flex flex-col h-[calc(100vh-210px)] min-h-[500px] max-h-[820px] shadow-lg overflow-hidden`}
            >
              {/* Column Header (Fixed at top of column) */}
              <div className="p-3.5 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/95 backdrop-blur z-10 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <ColIcon className={`w-4 h-4 ${col.accentColor} shrink-0`} />
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-xs tracking-wider text-zinc-100 uppercase truncate">
                      {col.title}
                    </h3>
                    <p className="text-[10px] text-zinc-500 truncate">{col.description}</p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-black shrink-0 ${col.badgeBg}`}>
                  {colOrders.length}
                </span>
              </div>

              {/* Cards Container with independent vertical scrolling */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
                {colOrders.length === 0 ? (
                  <div className="h-36 border border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-zinc-600 text-xs text-center p-4">
                    <span>Nenhum pedido nesta etapa</span>
                  </div>
                ) : (
                  colOrders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onUpdateStatus={onUpdateStatus}
                      onOpenPrint={onOpenPrint}
                      onOpenDetails={onOpenDetails}
                    />
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

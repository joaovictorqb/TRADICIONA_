import { OrderPlatform, OrderStatus, Order, SystemSettings } from '../types/index.ts';

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value || 0);
}

export function formatTimeAgo(isoString: string): string {
  if (!isoString) return '';
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 1) return 'Agora mesmo';
  if (diffMinutes === 1) return 'Há 1 minuto';
  if (diffMinutes < 60) return `Há ${diffMinutes} min`;
  
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours === 1) return 'Há 1 hora';
  return `Há ${diffHours}h ${diffMinutes % 60}m`;
}

export function formatClock(isoString: string): string {
  if (!isoString) return '--:--';
  const date = new Date(isoString);
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(isoString: string): string {
  if (!isoString) return '--';
  const date = new Date(isoString);
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function getPlatformMeta(platform: OrderPlatform): {
  label: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  accentColor: string;
} {
  switch (platform) {
    case 'IFOOD':
      return {
        label: 'iFood',
        badgeBg: 'bg-red-600',
        badgeText: 'text-white',
        borderColor: 'border-red-600',
        accentColor: '#EA1D2C'
      };
    case '99FOOD':
      return {
        label: '99Food',
        badgeBg: 'bg-amber-500',
        badgeText: 'text-black font-black',
        borderColor: 'border-amber-500',
        accentColor: '#FFA800'
      };
    case 'AIQFOME':
      return {
        label: 'Aiqfome',
        badgeBg: 'bg-purple-600',
        badgeText: 'text-white',
        borderColor: 'border-purple-600',
        accentColor: '#7A1C7D'
      };
    case 'WHATSAPP':
      return {
        label: 'WhatsApp',
        badgeBg: 'bg-emerald-600',
        badgeText: 'text-white font-black',
        borderColor: 'border-emerald-500',
        accentColor: '#25D366'
      };
    case 'BALCAO':
      return {
        label: 'Balcão / Loja',
        badgeBg: 'bg-zinc-700',
        badgeText: 'text-white',
        borderColor: 'border-zinc-500',
        accentColor: '#3F3F46'
      };
    default:
      return {
        label: platform,
        badgeBg: 'bg-zinc-800',
        badgeText: 'text-zinc-200',
        borderColor: 'border-zinc-700',
        accentColor: '#27272A'
      };
  }
}

export function getStatusMeta(status: OrderStatus): {
  label: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
} {
  switch (status) {
    case 'NOVO':
      return {
        label: 'Novo Pedido',
        colorClass: 'text-red-500 font-bold',
        bgClass: 'bg-red-950/40 text-red-400',
        borderClass: 'border-red-600/50'
      };
    case 'EM_PREPARACAO':
      return {
        label: 'Em Preparação',
        colorClass: 'text-amber-400 font-bold',
        bgClass: 'bg-amber-950/40 text-amber-300',
        borderClass: 'border-amber-500/50'
      };
    case 'PRONTO':
      return {
        label: 'Pronto / Embalado',
        colorClass: 'text-emerald-400 font-bold',
        bgClass: 'bg-emerald-950/40 text-emerald-300',
        borderClass: 'border-emerald-500/50'
      };
    case 'EXPEDICAO':
      return {
        label: 'Em Rota / Expedição',
        colorClass: 'text-blue-400 font-bold',
        bgClass: 'bg-blue-950/40 text-blue-300',
        borderClass: 'border-blue-500/50'
      };
    case 'FINALIZADO':
      return {
        label: 'Finalizado',
        colorClass: 'text-zinc-400 font-bold',
        bgClass: 'bg-zinc-800 text-zinc-300',
        borderClass: 'border-zinc-700'
      };
    case 'CANCELADO':
      return {
        label: 'Cancelado',
        colorClass: 'text-rose-400 line-through font-bold',
        bgClass: 'bg-rose-950 text-rose-300',
        borderClass: 'border-rose-800'
      };
    case 'REJEITADO':
      return {
        label: 'Rejeitado',
        colorClass: 'text-rose-400 font-bold',
        bgClass: 'bg-rose-950 text-rose-300',
        borderClass: 'border-rose-800'
      };
    case 'ERRO_INTEGRACAO':
      return {
        label: 'Erro de Integração',
        colorClass: 'text-orange-500 font-bold',
        bgClass: 'bg-orange-950 text-orange-300',
        borderClass: 'border-orange-600'
      };
    default:
      return {
        label: status,
        colorClass: 'text-zinc-300',
        bgClass: 'bg-zinc-800 text-zinc-300',
        borderClass: 'border-zinc-700'
      };
  }
}

/**
 * Generates formatted thermal slip text for 58mm (32 chars) or 80mm (48 chars) with proper multi-line wrapping
 */
export function generateThermalSlipText(order: Order, settings: SystemSettings, width: '58mm' | '80mm' = '80mm'): string {
  const lineLength = width === '58mm' ? 32 : 48;
  const hr = '='.repeat(lineLength);
  const subHr = '-'.repeat(lineLength);

  const wrapText = (text: string, maxLen: number): string[] => {
    if (!text) return [];
    const words = text.split(' ');
    const res: string[] = [];
    let current = '';

    for (const w of words) {
      if ((current + ' ' + w).trim().length <= maxLen) {
        current = (current + ' ' + w).trim();
      } else {
        if (current) res.push(current);
        if (w.length > maxLen) {
          let remaining = w;
          while (remaining.length > maxLen) {
            res.push(remaining.slice(0, maxLen));
            remaining = remaining.slice(maxLen);
          }
          current = remaining;
        } else {
          current = w;
        }
      }
    }
    if (current) res.push(current);
    return res;
  };

  const center = (text: string) => {
    const wrapped = wrapText(text, lineLength);
    return wrapped.map(line => {
      const pad = Math.max(0, Math.floor((lineLength - line.length) / 2));
      return ' '.repeat(pad) + line;
    }).join('\n');
  };

  const twoCols = (left: string, right: string) => {
    const space = Math.max(1, lineLength - left.length - right.length);
    if (left.length + right.length + 1 > lineLength) {
      const leftWrapped = wrapText(left, lineLength - right.length - 2);
      if (leftWrapped.length > 0) {
        const first = leftWrapped[0] + ' '.repeat(Math.max(1, lineLength - leftWrapped[0].length - right.length)) + right;
        const rest = leftWrapped.slice(1);
        return [first, ...rest].join('\n');
      }
    }
    return left + ' '.repeat(space) + right;
  };

  const lines: string[] = [];

  // Header
  lines.push(center(settings.restaurantName.toUpperCase()));
  if (settings.restaurantPhone) lines.push(center(`TEL: ${settings.restaurantPhone}`));
  if (settings.restaurantDocument) lines.push(center(`CNPJ: ${settings.restaurantDocument}`));
  lines.push(hr);

  // Big Highlight: Comanda & Order #
  lines.push(center(`*** COMANDA: ${order.commandNumber} ***`));
  lines.push(center(`PEDIDO: ${order.displayId}`));
  lines.push(center(`CANAL: ${order.platform}`));
  lines.push(center(`DATA: ${formatDateTime(order.createdAt)}`));
  lines.push(hr);

  // Customer Data
  wrapText(`CLIENTE: ${order.customer.name.toUpperCase()}`, lineLength).forEach(l => lines.push(l));
  lines.push(`TELEFONE: ${order.customer.phone}`);
  if (order.customer.document) lines.push(`DOC: ${order.customer.document}`);
  
  if (order.deliveryType === 'RETIRADA') {
    lines.push(`TIPO: RETIRADA NO BALCAO`);
  } else if (order.address) {
    lines.push(subHr);
    wrapText(`ENTREGA: ${order.address.formattedAddress}`, lineLength).forEach(l => lines.push(l));
    if (order.address.reference) {
      wrapText(`REF: ${order.address.reference}`, lineLength).forEach(l => lines.push(l));
    }
    if (order.customer.deliveryNotes) {
      wrapText(`OBS ENTREGA: ${order.customer.deliveryNotes}`, lineLength).forEach(l => lines.push(l));
    }
  }

  lines.push(hr);
  lines.push(center('ITENS DO PEDIDO'));
  lines.push(subHr);

  // Items
  order.items.forEach((item) => {
    const itemLine = `${item.quantity}x ${item.name}`;
    const priceStr = formatBRL(item.totalPrice);
    lines.push(twoCols(itemLine, priceStr));

    if (item.options && item.options.length > 0) {
      item.options.forEach(opt => {
        const optLine = `  + ${opt.quantity ? `${opt.quantity}x ` : ''}${opt.name}`;
        const optPrice = opt.price > 0 ? formatBRL(opt.price * (opt.quantity || 1)) : '';
        lines.push(twoCols(optLine, optPrice));
      });
    }

    if (item.notes) {
      wrapText(`  OBS: >> ${item.notes.toUpperCase()} <<`, lineLength).forEach(l => lines.push(l));
    }
  });

  lines.push(hr);

  // Notes
  if (order.notes) {
    lines.push(`OBS GERAIS:`);
    wrapText(`>> ${order.notes.toUpperCase()} <<`, lineLength).forEach(l => lines.push(l));
    lines.push(hr);
  }

  // Financial summary
  lines.push(twoCols('SUBTOTAL:', formatBRL(order.subtotal)));
  if (order.deliveryFee > 0) lines.push(twoCols('TAXA DE ENTREGA:', formatBRL(order.deliveryFee)));
  if (order.discount > 0) lines.push(twoCols('DESCONTO:', `-${formatBRL(order.discount)}`));
  lines.push(subHr);
  lines.push(twoCols('TOTAL DO PEDIDO:', formatBRL(order.total)));
  lines.push(twoCols('PAGAMENTO:', order.payment.methodLabel.toUpperCase()));
  lines.push(twoCols('STATUS PGTO:', order.payment.status === 'ONLINE' ? 'PAGO ONLINE' : 'PAGAR NA ENTREGA'));
  if (order.payment.changeFor) {
    const troco = order.payment.changeFor - order.total;
    lines.push(twoCols('LEVAR TROCO PARA:', formatBRL(order.payment.changeFor)));
    lines.push(twoCols('VALOR DO TROCO:', formatBRL(troco)));
  }

  if (order.courier?.pickupCode) {
    lines.push(subHr);
    lines.push(center(`CODIGO DE COLETA: ${order.courier.pickupCode}`));
  }

  lines.push(hr);
  if (settings.printing.customFooter) {
    settings.printing.customFooter.split('\n').forEach(fLine => {
      lines.push(center(fLine));
    });
  }
  lines.push('\n\n\n'); // Paper feed cut

  return lines.join('\n');
}

import { Order, OrderItem, OrderPlatform, PaymentMethod, PaymentStatus, DeliveryType } from '../../types/index.ts';
import { db } from '../db.ts';

export class OrderNormalizer {
  /**
   * Normalizes an iFood Order Payload to Canonical Order
   */
  public static fromIFood(payload: any): Order {
    const rawId = payload.id || payload.orderId || `ifood-${Date.now()}`;
    const orderNumber = String(payload.displayId || payload.shortReference || payload.orderNumber || rawId.slice(-4));
    const commandNumber = db.getNextCommandNumber();

    const items: OrderItem[] = (payload.items || []).map((item: any, idx: number) => {
      const unitPrice = Number(item.unitPrice || item.price || 0);
      const quantity = Number(item.quantity || 1);
      const options = (item.options || item.subItems || item.complements || []).map((opt: any) => ({
        name: opt.name || opt.title || 'Adicional',
        quantity: opt.quantity || 1,
        price: Number(opt.price || opt.unitPrice || 0)
      }));

      const optionsSum = options.reduce((sum: number, o: any) => sum + (o.price * (o.quantity || 1)), 0);
      const totalPrice = (unitPrice + optionsSum) * quantity;

      return {
        id: item.id || `item-${idx + 1}`,
        name: item.name || item.title || 'Item sem nome',
        quantity,
        unitPrice,
        totalPrice,
        notes: item.observations || item.notes || undefined,
        options: options.length > 0 ? options : undefined
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const deliveryFee = Number(payload.delivery?.deliveryFee || payload.deliveryFee || payload.payments?.deliveryFee || 0);
    const discount = Number(payload.benefits?.value || payload.discount || 0);
    const total = payload.total?.orderAmount ? Number(payload.total.orderAmount) : (subtotal + deliveryFee - discount);

    // Payment mapping
    const rawPaymentMethod = (payload.payments?.methods?.[0]?.method || payload.paymentMethod || 'OUTRO').toUpperCase();
    const isPrepaid = payload.payments?.methods?.[0]?.type === 'PREPAID' || payload.isPrepaid === true || rawPaymentMethod.includes('ONLINE') || rawPaymentMethod.includes('PIX');
    
    let method: PaymentMethod = 'OUTRO';
    if (rawPaymentMethod.includes('CREDIT') || rawPaymentMethod.includes('CREDITO')) method = 'CARTAO_CREDITO';
    else if (rawPaymentMethod.includes('DEBIT') || rawPaymentMethod.includes('DEBITO')) method = 'CARTAO_DEBITO';
    else if (rawPaymentMethod.includes('PIX')) method = 'PIX';
    else if (rawPaymentMethod.includes('MONEY') || rawPaymentMethod.includes('DINHEIRO')) method = 'DINHEIRO';
    else if (rawPaymentMethod.includes('MEAL') || rawPaymentMethod.includes('VALE') || rawPaymentMethod.includes('VR')) method = 'VALE_REFEICAO';

    const paymentStatus: PaymentStatus = isPrepaid ? 'ONLINE' : 'PAGO_NO_LOCAL';

    // Address
    const rawAddr = payload.delivery?.deliveryAddress || payload.deliveryAddress || {};
    const street = rawAddr.streetName || rawAddr.street || 'Endereço';
    const number = rawAddr.streetNumber || rawAddr.number || 'S/N';
    const neighborhood = rawAddr.neighborhood || rawAddr.district || 'Bairro';
    const city = rawAddr.city || 'São Paulo';
    const state = rawAddr.state || 'SP';
    const complement = rawAddr.complement;
    const formattedAddress = rawAddr.formattedAddress || `${street}, ${number}${complement ? ` (${complement})` : ''} - ${neighborhood}, ${city} - ${state}`;

    const deliveryMode = payload.delivery?.deliveredBy === 'IFOOD' ? 'DELIVERY_PARCEIRO' : (payload.orderType === 'TAKEOUT' ? 'RETIRADA' : 'DELIVERY_PROPRIO');

    const now = new Date().toISOString();

    return {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      externalOrderId: String(rawId),
      platform: 'IFOOD',
      orderNumber,
      commandNumber,
      displayId: `IFOOD #${orderNumber}`,
      status: 'NOVO',
      customer: {
        name: payload.customer?.name || 'Cliente iFood',
        phone: payload.customer?.phone?.number || payload.customer?.phone || '(11) 90000-0000',
        document: payload.customer?.documentNumber,
        deliveryNotes: payload.customer?.deliveryNotes
      },
      items,
      subtotal,
      deliveryFee,
      discount,
      total: Math.max(0, total),
      payment: {
        method,
        methodLabel: payload.payments?.methods?.[0]?.name || (isPrepaid ? `${method} (Online/App)` : `${method} (Na Entrega)`),
        status: paymentStatus,
        changeFor: payload.payments?.methods?.[0]?.changeFor,
        isPrepaid
      },
      deliveryType: deliveryMode,
      courier: payload.courier ? {
        name: payload.courier.name,
        phone: payload.courier.phone,
        vehicleType: payload.courier.vehicleType || 'MOTO',
        plate: payload.courier.licensePlate,
        pickupCode: payload.courier.pickupCode
      } : undefined,
      address: {
        street,
        number,
        complement,
        neighborhood,
        city,
        state,
        postalCode: rawAddr.postalCode || '00000-000',
        reference: rawAddr.reference,
        formattedAddress
      },
      notes: payload.notes || payload.observations || payload.customer?.notes,
      createdAt: payload.createdAt || now,
      updatedAt: now,
      statusHistory: [
        { status: 'NOVO', timestamp: now, actor: 'IFOOD_ADAPTER', note: 'Recebido e normalizado do iFood' }
      ],
      printHistory: [],
      isPrinted: false,
      ackConfirmed: false,
      rawPayload: payload
    };
  }

  /**
   * Normalizes a 99Food Order Payload
   */
  public static from99Food(payload: any): Order {
    const rawId = payload.order_id || payload.id || `99f-${Date.now()}`;
    const orderNumber = String(payload.order_sn || payload.order_number || rawId.slice(-4));
    const commandNumber = db.getNextCommandNumber();

    const items: OrderItem[] = (payload.item_list || payload.items || []).map((item: any, idx: number) => {
      const unitPrice = Number(item.price || item.unit_price || 0) / (item.price > 1000 ? 100 : 1);
      const quantity = Number(item.count || item.quantity || 1);
      
      const options = (item.options || item.sub_items || []).map((opt: any) => ({
        name: opt.name || opt.title,
        price: Number(opt.price || 0) / (opt.price > 1000 ? 100 : 1),
        quantity: opt.count || 1
      }));

      const optionsTotal = options.reduce((acc: number, o: any) => acc + (o.price * o.quantity), 0);
      const totalPrice = (unitPrice + optionsTotal) * quantity;

      return {
        id: item.id || `item-99-${idx + 1}`,
        name: item.name || item.food_name || 'Item 99Food',
        quantity,
        unitPrice,
        totalPrice,
        notes: item.remark || item.notes,
        options: options.length > 0 ? options : undefined
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const deliveryFee = Number(payload.shipping_fee || payload.delivery_fee || 0) / (payload.shipping_fee > 1000 ? 100 : 1);
    const discount = Number(payload.discount_amount || payload.discount || 0) / (payload.discount_amount > 1000 ? 100 : 1);
    const total = subtotal + deliveryFee - discount;

    const isPrepaid = payload.pay_type === 'ONLINE' || payload.is_online_paid === true || true;
    const now = new Date().toISOString();

    return {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      externalOrderId: String(rawId),
      platform: '99FOOD',
      orderNumber,
      commandNumber,
      displayId: `99FOOD #${orderNumber}`,
      status: 'NOVO',
      customer: {
        name: payload.receiver_name || payload.customer?.name || 'Cliente 99Food',
        phone: payload.receiver_phone || payload.customer?.phone || '(11) 98888-7777',
        deliveryNotes: payload.delivery_remark
      },
      items,
      subtotal,
      deliveryFee,
      discount,
      total: Math.max(0, total),
      payment: {
        method: 'CARTAO_CREDITO',
        methodLabel: isPrepaid ? 'Cartão de Crédito (App 99Food)' : 'Pagamento no Local',
        status: isPrepaid ? 'ONLINE' : 'PAGO_NO_LOCAL',
        isPrepaid
      },
      deliveryType: payload.delivery_type === 2 ? 'RETIRADA' : 'DELIVERY_PARCEIRO',
      courier: payload.rider_name ? {
        name: payload.rider_name,
        phone: payload.rider_phone,
        vehicleType: 'MOTO',
        pickupCode: payload.pickup_code
      } : undefined,
      address: {
        street: payload.receiver_address || 'Endereço 99Food',
        number: payload.address_number || 'S/N',
        neighborhood: payload.district || 'Bairro',
        city: 'São Paulo',
        state: 'SP',
        postalCode: '00000-000',
        formattedAddress: payload.receiver_address || 'Endereço de entrega 99Food'
      },
      notes: payload.order_remark || payload.remark,
      createdAt: now,
      updatedAt: now,
      statusHistory: [
        { status: 'NOVO', timestamp: now, actor: '99FOOD_ADAPTER', note: 'Recebido via 99Food Open API' }
      ],
      printHistory: [],
      isPrinted: false,
      ackConfirmed: false,
      rawPayload: payload
    };
  }

  /**
   * Normalizes an Aiqfome Order Payload
   */
  public static fromAiqfome(payload: any): Order {
    const rawId = payload.id_pedido || payload.id || `aiq-${Date.now()}`;
    const orderNumber = String(payload.numero || rawId.slice(-4));
    const commandNumber = db.getNextCommandNumber();

    const items: OrderItem[] = (payload.itens || payload.produtos || []).map((item: any, idx: number) => {
      const unitPrice = Number(item.valor_unitario || item.preco || 0);
      const quantity = Number(item.quantidade || 1);
      const options = (item.adicionais || []).map((opt: any) => ({
        name: opt.nome,
        price: Number(opt.valor || 0),
        quantity: opt.quantidade || 1
      }));

      const optionsTotal = options.reduce((sum: number, o: any) => sum + (o.price * o.quantity), 0);
      const totalPrice = (unitPrice + optionsTotal) * quantity;

      return {
        id: `item-aiq-${idx + 1}`,
        name: item.nome || item.descricao || 'Item Aiqfome',
        quantity,
        unitPrice,
        totalPrice,
        notes: item.observacao,
        options: options.length > 0 ? options : undefined
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const deliveryFee = Number(payload.taxa_entrega || 0);
    const discount = Number(payload.desconto || 0);
    const total = subtotal + deliveryFee - discount;

    const rawForma = (payload.forma_pagamento || '').toUpperCase();
    const isPrepaid = rawForma.includes('ONLINE') || rawForma.includes('PIX') || payload.pago_online === true;
    
    let method: PaymentMethod = 'DINHEIRO';
    if (rawForma.includes('PIX')) method = 'PIX';
    else if (rawForma.includes('CARTAO') || rawForma.includes('CREDITO')) method = 'CARTAO_CREDITO';
    else if (rawForma.includes('DEBITO')) method = 'CARTAO_DEBITO';

    const now = new Date().toISOString();

    return {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      externalOrderId: String(rawId),
      platform: 'AIQFOME',
      orderNumber,
      commandNumber,
      displayId: `AIQFOME #${orderNumber}`,
      status: 'NOVO',
      customer: {
        name: payload.cliente?.nome || payload.nome_cliente || 'Cliente Aiqfome',
        phone: payload.cliente?.telefone || payload.telefone || '(11) 97777-6666'
      },
      items,
      subtotal,
      deliveryFee,
      discount,
      total: Math.max(0, total),
      payment: {
        method,
        methodLabel: payload.forma_pagamento || (isPrepaid ? 'Pago Online' : 'Pagar na Entrega'),
        status: isPrepaid ? 'ONLINE' : 'PAGO_NO_LOCAL',
        changeFor: payload.troco_para ? Number(payload.troco_para) : undefined,
        isPrepaid
      },
      deliveryType: payload.tipo_entrega === 'RETIRADA' ? 'RETIRADA' : 'DELIVERY_PROPRIO',
      address: {
        street: payload.endereco?.rua || 'Rua',
        number: payload.endereco?.numero || 'S/N',
        complement: payload.endereco?.complemento,
        neighborhood: payload.endereco?.bairro || 'Bairro',
        city: payload.endereco?.cidade || 'Cidade',
        state: payload.endereco?.estado || 'SP',
        postalCode: payload.endereco?.cep || '00000-000',
        reference: payload.endereco?.ponto_referencia,
        formattedAddress: `${payload.endereco?.rua || 'Rua'}, ${payload.endereco?.numero || 'S/N'} - ${payload.endereco?.bairro || 'Bairro'}`
      },
      notes: payload.observacoes,
      createdAt: now,
      updatedAt: now,
      statusHistory: [
        { status: 'NOVO', timestamp: now, actor: 'AIQFOME_ADAPTER', note: 'Recebido via API Aiqfome' }
      ],
      printHistory: [],
      isPrinted: false,
      ackConfirmed: false,
      rawPayload: payload
    };
  }

  /**
   * Normalizes a WhatsApp Order Payload (Evolution API, Z-API, Baileys, Typebot or WhatsApp Catalog)
   */
  public static fromWhatsApp(payload: any): Order {
    const rawId = payload.orderId || payload.id || payload.key?.id || payload.messageId || `wapp-${Date.now()}`;
    const orderNumber = String(payload.orderNumber || payload.number || String(rawId).slice(-4));
    const commandNumber = db.getNextCommandNumber();

    // Extract customer phone & name
    const rawPhone = payload.phone || payload.customerPhone || payload.sender || payload.key?.remoteJid || '(11) 99999-8888';
    const cleanPhone = String(rawPhone).replace('@s.whatsapp.net', '').replace('@c.us', '').trim();
    const customerName = payload.customerName || payload.name || payload.pushName || payload.customer?.name || 'Cliente WhatsApp';

    // Parse items (supports catalog cart array or message text items)
    let items: OrderItem[] = [];

    if (Array.isArray(payload.items) && payload.items.length > 0) {
      items = payload.items.map((item: any, idx: number) => {
        const unitPrice = Number(item.price || item.unitPrice || item.valor || 0);
        const quantity = Number(item.quantity || item.qtd || 1);
        const options = (item.options || item.adicionais || []).map((opt: any) => ({
          name: opt.name || opt.nome || 'Adicional',
          price: Number(opt.price || opt.valor || 0),
          quantity: opt.quantity || 1
        }));

        const optionsTotal = options.reduce((sum: number, o: any) => sum + (o.price * o.quantity), 0);
        const totalPrice = (unitPrice + optionsTotal) * quantity;

        return {
          id: `item-wapp-${idx + 1}`,
          name: item.name || item.nome || item.title || 'Item WhatsApp',
          quantity,
          unitPrice,
          totalPrice,
          notes: item.notes || item.observacao,
          options: options.length > 0 ? options : undefined
        };
      });
    } else {
      // Default fallback single item if unstructured text
      const defaultPrice = Number(payload.total || payload.orderTotal || 45.00);
      items = [
        {
          id: `item-wapp-1`,
          name: payload.itemName || payload.descricao || 'Pedido do Cardápio WhatsApp',
          quantity: 1,
          unitPrice: defaultPrice,
          totalPrice: defaultPrice,
          notes: payload.text || payload.messageText || undefined
        }
      ];
    }

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const deliveryFee = Number(payload.deliveryFee || payload.taxaEntrega || (payload.deliveryType === 'RETIRADA' ? 0 : 5.00));
    const discount = Number(payload.discount || payload.desconto || 0);
    const total = payload.total ? Number(payload.total) : (subtotal + deliveryFee - discount);

    // Payment mapping
    const rawPayment = (payload.paymentMethod || payload.payment?.method || payload.formaPagamento || 'PIX').toUpperCase();
    let method: PaymentMethod = 'PIX';
    if (rawPayment.includes('CREDITO') || rawPayment.includes('CARTAO')) method = 'CARTAO_CREDITO';
    else if (rawPayment.includes('DEBITO')) method = 'CARTAO_DEBITO';
    else if (rawPayment.includes('DINHEIRO')) method = 'DINHEIRO';
    else if (rawPayment.includes('VALE') || rawPayment.includes('VR')) method = 'VALE_REFEICAO';

    const isPrepaid = payload.isPrepaid === true || payload.paidOnline === true || rawPayment.includes('PIX PAGO');

    // Address
    const rawAddr = payload.address || payload.deliveryAddress || payload.endereco || {};
    const street = rawAddr.street || rawAddr.rua || 'Rua do Cliente WhatsApp';
    const number = rawAddr.number || rawAddr.numero || '100';
    const neighborhood = rawAddr.neighborhood || rawAddr.bairro || 'Centro';
    const city = rawAddr.city || rawAddr.cidade || 'São Paulo';
    const state = rawAddr.state || rawAddr.estado || 'SP';
    const complement = rawAddr.complement || rawAddr.complemento;
    const formattedAddress = rawAddr.formattedAddress || `${street}, ${number}${complement ? ` (${complement})` : ''} - ${neighborhood}, ${city} - ${state}`;

    const now = new Date().toISOString();

    return {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      externalOrderId: String(rawId),
      platform: 'WHATSAPP',
      orderNumber,
      commandNumber,
      displayId: `WHATSAPP #${orderNumber}`,
      status: 'NOVO',
      customer: {
        name: customerName,
        phone: cleanPhone.startsWith('(') ? cleanPhone : `(${cleanPhone.slice(0, 2)}) ${cleanPhone.slice(2, 7)}-${cleanPhone.slice(7)}` || cleanPhone,
        document: payload.document || payload.cpf,
        deliveryNotes: payload.deliveryNotes || payload.obsEntrega
      },
      items,
      subtotal,
      deliveryFee,
      discount,
      total: Math.max(0, total),
      payment: {
        method,
        methodLabel: payload.paymentLabel || (method === 'PIX' ? 'PIX (Chave WhatsApp)' : (method === 'DINHEIRO' ? 'Dinheiro (Na Entrega)' : 'Cartão (Na Entrega)')),
        status: isPrepaid ? 'ONLINE' : 'PAGO_NO_LOCAL',
        changeFor: payload.changeFor || payload.trocoPara ? Number(payload.changeFor || payload.trocoPara) : undefined,
        isPrepaid
      },
      deliveryType: payload.deliveryType === 'RETIRADA' ? 'RETIRADA' : 'DELIVERY_PROPRIO',
      address: {
        street,
        number,
        complement,
        neighborhood,
        city,
        state,
        postalCode: rawAddr.postalCode || rawAddr.cep || '01000-000',
        reference: rawAddr.reference || rawAddr.referencia,
        formattedAddress
      },
      notes: payload.notes || payload.observacoes || payload.text,
      createdAt: now,
      updatedAt: now,
      statusHistory: [
        { status: 'NOVO', timestamp: now, actor: 'WHATSAPP_ADAPTER', note: 'Pedido recebido e estruturado via WhatsApp Gateway' }
      ],
      printHistory: [],
      isPrinted: false,
      ackConfirmed: false,
      rawPayload: payload
    };
  }
}

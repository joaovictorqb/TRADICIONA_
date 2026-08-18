import { useEffect, useState, useRef } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase.ts';
import { Order } from '../types/index.ts';
import { soundManager } from '../utils/audio.ts';

export type RealtimeStatus = 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED';

interface UseSupabaseRealtimeProps {
  onNewOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
  onCancelOrder?: (order: Order) => void;
  onSettingsUpdate?: (settings: any) => void;
}

export function useSupabaseRealtime({
  onNewOrder,
  onUpdateOrder,
  onCancelOrder,
  onSettingsUpdate
}: UseSupabaseRealtimeProps) {
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('DISCONNECTED');
  const [activeChannelType, setActiveChannelType] = useState<'SUPABASE' | 'SSE'>('SSE');
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const client = getSupabaseClient();

    // IF SUPABASE IS CONFIGURED -> Use Supabase Realtime Subscriptions
    if (isSupabaseConfigured && client) {
      setActiveChannelType('SUPABASE');
      setRealtimeStatus('RECONNECTING');

      const channel = client
        .channel('delivery-orders-realtime')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'orders' },
          (payload) => {
            if (!isMountedRef.current) return;
            const newOrder = payload.new as Order;
            if (newOrder && newOrder.id) {
              onNewOrder(newOrder);
              soundManager.playNewOrderChime();
            }
          }
        )
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'orders' },
          (payload) => {
            if (!isMountedRef.current) return;
            const updatedOrder = payload.new as Order;
            if (updatedOrder && updatedOrder.id) {
              onUpdateOrder(updatedOrder);
              if (updatedOrder.status === 'CANCELADO' || updatedOrder.status === 'REJEITADO') {
                onCancelOrder?.(updatedOrder);
                soundManager.playWarningAlert();
              }
            }
          }
        )
        .subscribe((status) => {
          if (!isMountedRef.current) return;
          if (status === 'SUBSCRIBED') {
            setRealtimeStatus('CONNECTED');
          } else if (status === 'TIMED_OUT' || status === 'CLOSED') {
            setRealtimeStatus('RECONNECTING');
          } else if (status === 'CHANNEL_ERROR') {
            setRealtimeStatus('DISCONNECTED');
          }
        });

      return () => {
        isMountedRef.current = false;
        client.removeChannel(channel);
      };
    }

    // FALLBACK: Resilient Server-Sent Events (SSE) Stream
    setActiveChannelType('SSE');
    let eventSource: EventSource | null = null;
    let reconnectTimeout: any = null;

    const connectSSE = () => {
      if (!isMountedRef.current) return;

      try {
        setRealtimeStatus(prev => prev === 'CONNECTED' ? 'RECONNECTING' : 'DISCONNECTED');
        eventSource = new EventSource('/api/events');

        eventSource.onopen = () => {
          if (isMountedRef.current) {
            setRealtimeStatus('CONNECTED');
          }
        };

        eventSource.onmessage = (event) => {
          if (!isMountedRef.current) return;
          try {
            const payload = JSON.parse(event.data);

            if (payload.type === 'NEW_ORDER' || payload.type === 'ORDER_CREATED') {
              const newOrder: Order = payload.data;
              onNewOrder(newOrder);
              soundManager.playNewOrderChime();
            } else if (payload.type === 'ORDER_UPDATED') {
              const updatedOrder: Order = payload.data;
              onUpdateOrder(updatedOrder);
              if (updatedOrder.status === 'CANCELADO' || updatedOrder.status === 'REJEITADO') {
                onCancelOrder?.(updatedOrder);
                soundManager.playWarningAlert();
              }
            } else if (payload.type === 'ORDER_CANCELLED') {
              const cancelledOrder: Order = payload.data;
              onUpdateOrder(cancelledOrder);
              onCancelOrder?.(cancelledOrder);
              soundManager.playWarningAlert();
            } else if (payload.type === 'SETTINGS_UPDATED') {
              onSettingsUpdate?.(payload.data);
            }
          } catch (err) {
            console.error('Erro ao processar evento SSE:', err);
          }
        };

        eventSource.onerror = () => {
          if (!isMountedRef.current) return;
          setRealtimeStatus('RECONNECTING');
          eventSource?.close();
          eventSource = null;
          clearTimeout(reconnectTimeout);
          reconnectTimeout = setTimeout(connectSSE, 3000);
        };
      } catch (err) {
        setRealtimeStatus('DISCONNECTED');
        clearTimeout(reconnectTimeout);
        reconnectTimeout = setTimeout(connectSSE, 5000);
      }
    };

    connectSSE();

    return () => {
      isMountedRef.current = false;
      clearTimeout(reconnectTimeout);
      eventSource?.close();
    };
  }, [onNewOrder, onUpdateOrder, onCancelOrder, onSettingsUpdate]);

  return {
    realtimeStatus,
    activeChannelType,
    isSupabaseActive: activeChannelType === 'SUPABASE'
  };
}

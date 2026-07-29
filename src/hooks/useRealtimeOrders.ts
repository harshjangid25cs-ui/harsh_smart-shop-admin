import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useRealtimeOrders() {
  const [newOrderAlert, setNewOrderAlert] = useState<any>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);

  useEffect(() => {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const channel = supabase
      .channel('new-orders')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders'
        },
        (payload) => {
          const newOrder = payload.new;
          
          // Show browser notification
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('New Order Received!', {
              body: `${newOrder.customer_name} ordered ₹${newOrder.amount}`,
              icon: '/favicon.ico'
            });
          }
          
          // Play sound (optional)
          if (audioEnabled) {
            const audio = new Audio('/notification.mp3');
            audio.play().catch(() => {});
          }
          
          setNewOrderAlert(newOrder);
          
          // Auto dismiss after 5 seconds
          setTimeout(() => setNewOrderAlert(null), 5000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [audioEnabled]);

  const dismissAlert = () => setNewOrderAlert(null);

  return { newOrderAlert, dismissAlert, audioEnabled, setAudioEnabled };
}

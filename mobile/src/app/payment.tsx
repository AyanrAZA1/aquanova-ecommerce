import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ShieldCheck, X } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { toast } from '@/components/Toast';
import { IconButton } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { api, errorMessage } from '@/lib/api';
import { useCartStore } from '@/store/cart';
import { useTheme } from '@/theme';

/**
 * Razorpay Checkout (test mode) inside a WebView - works in Expo dev builds without extra native SDKs.
 * The page posts the payment result back; the backend then verifies the signature with Razorpay.
 */
export default function Payment() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const qc = useQueryClient();
  const clear = useCartStore((s) => s.clear);
  const p = useLocalSearchParams<{ orderId: string; orderNumber: string; razorpayOrderId: string; keyId: string; amount: string; name: string; email: string; phone: string }>();
  const [verifying, setVerifying] = useState(false);
  const done = useRef(false);

  const options = {
    key: p.keyId,
    amount: Number(p.amount),
    currency: 'INR',
    name: 'AquaNova',
    description: `Order ${p.orderNumber}`,
    order_id: p.razorpayOrderId,
    prefill: { name: p.name, email: p.email, contact: p.phone },
    theme: { color: t.primary },
  };

  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"/>
  <style>body{margin:0;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;background:${t.bg};color:${t.textMuted}}</style>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script></head>
  <body><p>Opening secure checkout…</p><script>
    function send(m){window.ReactNativeWebView.postMessage(JSON.stringify(m));}
    var o=${JSON.stringify(options)};
    o.handler=function(r){send({type:'success',data:r});};
    o.modal={ondismiss:function(){send({type:'dismiss'});}};
    var rzp=new Razorpay(o);
    rzp.on('payment.failed',function(r){send({type:'failed',data:r.error});});
    rzp.open();
  </script></body></html>`;

  const onMessage = async (e: WebViewMessageEvent) => {
    const msg = JSON.parse(e.nativeEvent.data);
    if (msg.type === 'success' && !done.current) {
      done.current = true;
      setVerifying(true);
      try {
        await api.post(`/orders/${p.orderId}/verify-payment`, {
          razorpayOrderId: msg.data.razorpay_order_id,
          razorpayPaymentId: msg.data.razorpay_payment_id,
          razorpaySignature: msg.data.razorpay_signature,
        });
        clear();
        qc.invalidateQueries({ queryKey: ['orders'] });
        router.replace({ pathname: '/order-success', params: { id: p.orderId, number: p.orderNumber, total: String(Number(p.amount) / 100) } });
      } catch (err) {
        toast(errorMessage(err), 'error');
        router.back();
      }
    } else if (msg.type === 'failed') {
      toast(msg.data?.description ?? 'Payment failed', 'error');
    } else if (msg.type === 'dismiss' && !done.current) {
      api.post(`/orders/${p.orderId}/payment-failed`).catch(() => undefined);
      toast('Payment cancelled', 'error');
      router.back();
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
        <ShieldCheck size={20} color={t.success} />
        <View style={{ flex: 1 }}>
          <Text variant="h3">Secure payment</Text>
          <Text variant="caption" muted>Razorpay test mode · {p.orderNumber}</Text>
        </View>
        <IconButton icon={<X size={20} color={t.text} />} onPress={() => { api.post(`/orders/${p.orderId}/payment-failed`).catch(() => undefined); router.back(); }} />
      </View>
      <WebView source={{ html, baseUrl: 'https://checkout.razorpay.com' }} onMessage={onMessage} javaScriptEnabled originWhitelist={['*']}
        style={{ flex: 1, backgroundColor: t.bg }} startInLoadingState renderLoading={() => <ActivityIndicator style={{ flex: 1 }} color={t.primary} />} />
      {verifying && (
        <View style={{ position: 'absolute', inset: 0, backgroundColor: t.overlay, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <ActivityIndicator size="large" color="#fff" />
          <Text color="#fff" variant="bodyStrong">Confirming your payment…</Text>
        </View>
      )}
    </View>
  );
}

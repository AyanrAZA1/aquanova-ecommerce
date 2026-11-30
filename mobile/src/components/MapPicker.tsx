import * as Location from 'expo-location';
import { Crosshair, MapPin } from 'lucide-react-native';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { Button, IconButton } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

export type PickedPlace = {
  latitude: number; longitude: number; line1?: string; city?: string; state?: string; pincode?: string;
};

/** Free map picker: OpenStreetMap tiles in Leaflet + Nominatim reverse-geocoding (no API key, no card). */
export function MapPicker({ visible, onClose, onPick, initial }: {
  visible: boolean; onClose: () => void; onPick: (p: PickedPlace) => void; initial?: { latitude: number; longitude: number };
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const web = useRef<ComponentRef<typeof WebView>>(null);
  const [center, setCenter] = useState(initial ?? { latitude: 28.6139, longitude: 77.209 });
  const [place, setPlace] = useState<PickedPlace | null>(null);
  const [busy, setBusy] = useState(false);

  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{margin:0;height:100%}</style></head><body><div id="m"></div><script>
var map=L.map('m',{zoomControl:false}).setView([${center.latitude},${center.longitude}],16);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
function send(){var c=map.getCenter();window.ReactNativeWebView.postMessage(JSON.stringify({lat:c.lat,lng:c.lng}));}
map.on('moveend',send);send();
window.recenter=function(lat,lng){map.setView([lat,lng],17);};
</script></body></html>`;

  const reverse = async (lat: number, lng: number) => {
    setBusy(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`, {
        headers: { 'User-Agent': 'AquaNovaApp/1.0', 'Accept-Language': 'en' },
      });
      const json = await res.json();
      const a = json.address ?? {};
      setPlace({
        latitude: lat, longitude: lng,
        line1: [a.house_number, a.road ?? a.neighbourhood, a.suburb].filter(Boolean).join(', '),
        city: a.city ?? a.town ?? a.village ?? a.county,
        state: a.state,
        pincode: a.postcode,
      });
    } catch {
      setPlace({ latitude: lat, longitude: lng });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const id = setTimeout(() => reverse(center.latitude, center.longitude), 500);
    return () => clearTimeout(id);
  }, [center]);

  const locateMe = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    web.current?.injectJavaScript(`window.recenter(${pos.coords.latitude},${pos.coords.longitude});true;`);
  };

  useEffect(() => { if (visible && !initial) locateMe(); }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: t.bg }}>
        <WebView ref={web} source={{ html }} originWhitelist={['*']} style={{ flex: 1 }}
          onMessage={(e: WebViewMessageEvent) => { const c = JSON.parse(e.nativeEvent.data); setCenter({ latitude: c.lat, longitude: c.lng }); }} />
        {/* fixed pin in the centre of the map */}
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 210, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' }}>
          <MapPin size={44} color={t.primary} fill={t.primarySoft} style={{ marginBottom: 44 }} />
        </View>
        <View style={{ position: 'absolute', top: insets.top + 10, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Button title="Close" variant="outline" size="sm" onPress={onClose} />
          <IconButton icon={<Crosshair size={20} color={t.primary} />} onPress={locateMe} />
        </View>
        <View style={{ backgroundColor: t.surface, padding: 20, paddingBottom: insets.bottom + 20, gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -24 }}>
          <Text variant="caption" muted>DELIVERY LOCATION</Text>
          {busy ? <ActivityIndicator color={t.primary} /> : (
            <Text variant="bodyStrong" numberOfLines={2}>{[place?.line1, place?.city, place?.state, place?.pincode].filter(Boolean).join(', ') || 'Move the map to your location'}</Text>
          )}
          <Button title="Use this location" disabled={!place || busy} onPress={() => place && onPick(place)} />
        </View>
      </View>
    </Modal>
  );
}

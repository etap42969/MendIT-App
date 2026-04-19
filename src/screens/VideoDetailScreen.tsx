import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { RootStackParamList, VideoItem } from '../types';
import { addFavorito, removeFavorito, getFavoritos } from '../services/api';
import { radius } from '../theme/theme';
import { useUserContext } from '../context/UserContext';

type Props = NativeStackScreenProps<RootStackParamList, 'VideoDetail'>;

const getYoutubeId = (url: string): string | null => {
  const t = url.trim();
  return (
    t.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/)?.[1] ??
    t.match(/[?&]v=([a-zA-Z0-9_-]{6,})/)?.[1] ??
    t.match(/\/embed\/([a-zA-Z0-9_-]{6,})/)?.[1] ??
    null
  );
};

const isDirectVideo = (url: string) => /\.(mp4|m4v|mov|webm|m3u8)(\?.*)?$/i.test(url.trim());
const isAssetVideo = (url: string) => url.trim().startsWith('file:///android_asset/');

const inferCategory = (v: VideoItem): string => {
  const t = `${v.titulo} ${v.descricao_curta ?? ''} ${v.descricao ?? ''}`.toLowerCase();
  if (t.includes('torneira') || t.includes('água') || t.includes('cano')) return 'Hidráulica';
  if (t.includes('pint') || t.includes('tinta')) return 'Pintura';
  if (t.includes('tijolo') || t.includes('cimento')) return 'Alvenaria';
  return 'Elétrica';
};

const inferEmoji = (v: VideoItem): string => {
  const t = `${v.titulo} ${v.descricao_curta ?? ''}`.toLowerCase();
  if (t.includes('pint')) return '🎨';
  if (t.includes('torneira') || t.includes('cano')) return '🔧';
  if (t.includes('tomada') || t.includes('lâmp') || t.includes('lamp')) return '💡';
  return '🛠️';
};

const buildYoutubeHtml = (videoId: string) => `
<!doctype html><html><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"/>
<style>
html,body{margin:0;padding:0;width:100%;height:100%;background:#000;overflow:hidden}
iframe{width:100%;height:100%;border:0}
</style>
</head><body>
<iframe
  src="https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0&controls=1"
  allowfullscreen
  allow="autoplay; encrypted-media"
></iframe>
</body></html>`;

const formatDuration = (s: number | null): string => {
  if (!s || !isFinite(s) || s <= 0) return '--:--';
  const total = Math.round(s);
  return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, '0')}`;
};

export default function VideoDetailScreen({ route, navigation }: Props) {
  const { video, user } = route.params;
  const { themeColors: c } = useUserContext();
  const [activeSection, setActiveSection] = useState<'tools' | 'safety'>('tools');
  const [isFav, setIsFav] = useState(false);
  const [favId, setFavId] = useState<number | null>(null);
  const [durationSec, setDurationSec] = useState<number | null>(null);

  const tools = video.ferramentas?.length ? video.ferramentas : ['Sem ferramentas disponíveis'];
  const safety = video.dicas_seguranca?.length ? video.dicas_seguranca : ['Sem dicas disponíveis'];
  const category = useMemo(() => video.categoria ?? inferCategory(video), [video]);
  const description = video.descricao_curta ?? video.descricao ?? 'Sem descrição.';
  const youtubeId = useMemo(() => getYoutubeId(video.video_url), [video.video_url]);
  const directVideo = useMemo(() => isDirectVideo(video.video_url), [video.video_url]);
  const assetVideo = useMemo(() => isAssetVideo(video.video_url), [video.video_url]);
  const embedHtml = useMemo(() => youtubeId ? buildYoutubeHtml(youtubeId) : '', [youtubeId]);
  const displayDuration = durationSec ? formatDuration(durationSec) : (video.duration?.trim() || '--:--');

  useEffect(() => {
    getFavoritos(user.id, user.token).then(favs => {
      const f = favs.find(x => x.video_id === video.id);
      if (f) { setIsFav(true); setFavId(f.id); }
    }).catch(() => {});
  }, [video.id, user.id, user.token]);

  const handleWebViewMsg = (e: WebViewMessageEvent) => {
    try {
      const p = JSON.parse(e.nativeEvent.data);
      if (p?.type === 'duration' && typeof p.seconds === 'number') setDurationSec(p.seconds);
    } catch {}
  };

  const handleToggleFav = async () => {
    try {
      if (isFav && favId) {
        await removeFavorito(favId, user.token);
        setIsFav(false);
        setFavId(null);
        Alert.alert('Removido', 'Vídeo removido dos favoritos.');
      } else {
        const newFav = await addFavorito({ video_id: video.id, user_id: user.id }, user.token);
        setFavId(newFav.id);
        setIsFav(true);
        Alert.alert('Guardado', 'Vídeo adicionado aos favoritos!');
      }
    } catch (err: any) {
      const detail = err?.response?.data?.detail;
      const msg = typeof detail === 'string'
        ? detail
        : (err?.message ?? 'Falha ao atualizar favoritos.');
      Alert.alert('Erro', msg);
    }
  };

  return (
    <SafeAreaView style={[s.root, { backgroundColor: c.bg }]}>
      <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
        <Text style={[s.backTxt, { color: c.textSoft }]}>← Voltar</Text>
      </TouchableOpacity>

      <View style={[s.videoArea, { borderColor: c.border }]}>
        {youtubeId ? (
          <WebView
            key={video.id}
            originWhitelist={['*']}
            source={{ html: embedHtml, baseUrl: assetVideo ? 'file:///android_asset/' : video.video_url }}
            style={s.webview}
            allowFileAccess allowingReadAccessToURL="file:///" allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs allowsFullscreenVideo javaScriptEnabled
            domStorageEnabled setSupportMultipleWindows={false} mixedContentMode="always"
            mediaPlaybackRequiresUserAction={false} onMessage={handleWebViewMsg}
          />
        ) : directVideo || assetVideo ? (
          <WebView
            key={`${video.id}-${video.video_url}`}
            originWhitelist={['*']} source={{ uri: video.video_url }} style={s.webview}
            allowFileAccess allowingReadAccessToURL="file:///" allowFileAccessFromFileURLs
            allowUniversalAccessFromFileURLs allowsFullscreenVideo javaScriptEnabled
            domStorageEnabled mixedContentMode="always" mediaPlaybackRequiresUserAction={false}
          />
        ) : (
          <View style={s.placeholder}>
            <Text style={{ fontSize: 62 }}>{inferEmoji(video)}</Text>
            <Text style={[s.placeholderTxt, { color: c.textSoft }]}>URL de vídeo inválida</Text>
          </View>
        )}
        <TouchableOpacity style={s.favOverlay} onPress={handleToggleFav}>
          <Text style={s.favOverlayIco}>{isFav ? '★' : '☆'}</Text>
        </TouchableOpacity>
        <View style={s.durBadge}>
          <Text style={s.durTxt}>{displayDuration}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.tagBadge}><Text style={s.tagTxt}>{category}</Text></View>
        <Text style={[s.title, { color: c.text }]}>{video.titulo}</Text>
        <Text style={[s.meta, { color: c.textMuted }]}>Casa Fácil · tutorial</Text>
        <Text style={[s.desc, { color: c.textSoft }]}>{description}</Text>

        <TouchableOpacity
          style={[s.favBtn, { backgroundColor: c.surface, borderColor: c.border }, isFav && s.favBtnOn]}
          onPress={handleToggleFav}>
          <Text style={s.favBtnIco}>{isFav ? '★' : '☆'}</Text>
          <Text style={[s.favBtnTxt, { color: c.textSoft }, isFav && s.favBtnTxtOn]}>
            {isFav ? 'Guardado nos favoritos' : 'Guardar nos favoritos'}
          </Text>
        </TouchableOpacity>

        <View style={[s.tabRow, { backgroundColor: c.surface, borderColor: c.border }]}>
          <TouchableOpacity style={[s.tab, activeSection === 'tools' && s.tabOn]} onPress={() => setActiveSection('tools')}>
            <Text style={[s.tabTxt, { color: c.textSoft }, activeSection === 'tools' && s.tabTxtOn]}>🔧 Ferramentas</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.tab, activeSection === 'safety' && s.tabOn]} onPress={() => setActiveSection('safety')}>
            <Text style={[s.tabTxt, { color: c.textSoft }, activeSection === 'safety' && s.tabTxtOn]}>⚠️ Segurança</Text>
          </TouchableOpacity>
        </View>

        <View style={s.list}>
          {(activeSection === 'tools' ? tools : safety).map((item, i) => (
            <View key={i} style={[
              activeSection === 'tools'
                ? [s.toolItem, { backgroundColor: c.surface, borderColor: c.border }]
                : [s.safetyItem, { backgroundColor: c.danger, borderColor: c.dangerBorder }],
            ]}>
              <Text style={s.rowIcon}>{activeSection === 'tools' ? '•' : '!'}</Text>
              <Text style={[s.rowTxt, { color: c.dangerText }]}>{item}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  backBtn: { alignSelf: 'flex-start', marginLeft: 14, marginTop: 4, marginBottom: 4, paddingVertical: 4, paddingRight: 6 },
  backTxt: { fontSize: 14, fontWeight: '600' },
  videoArea: { height: 240, marginHorizontal: 12, borderRadius: radius.xl, borderWidth: 1, backgroundColor: '#20253A', overflow: 'hidden', position: 'relative' },
  webview: { width: '100%', height: '100%', backgroundColor: '#111627' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  placeholderTxt: { fontSize: 13, fontWeight: '600' },
  favOverlay: { position: 'absolute', top: 12, right: 12, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  favOverlayIco: { color: '#FFD166', fontSize: 18, fontWeight: '700' },
  durBadge: { position: 'absolute', bottom: 10, right: 12, borderRadius: 7, backgroundColor: 'rgba(0,0,0,0.78)', paddingHorizontal: 9, paddingVertical: 4 },
  durTxt: { color: '#fff', fontSize: 11, fontWeight: '700' },
  content: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 100 },
  tagBadge: { alignSelf: 'flex-start', borderRadius: radius.full, backgroundColor: 'rgba(255,209,102,0.14)', paddingHorizontal: 10, paddingVertical: 5, marginBottom: 8 },
  tagTxt: { color: '#FFD166', fontSize: 10, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '900', lineHeight: 28, marginBottom: 4 },
  meta: { fontSize: 12, marginBottom: 10 },
  desc: { lineHeight: 21, marginBottom: 16, fontSize: 13 },
  favBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: radius.md, borderWidth: 1.5, marginBottom: 18 },
  favBtnOn: { borderColor: '#FFD166', backgroundColor: 'rgba(255,209,102,0.08)' },
  favBtnIco: { fontSize: 18, color: '#FFD166' },
  favBtnTxt: { fontSize: 14, fontWeight: '600' },
  favBtnTxtOn: { color: '#FFD166' },
  tabRow: { flexDirection: 'row', borderRadius: radius.md, borderWidth: 1, padding: 4, marginBottom: 12, gap: 4 },
  tab: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  tabOn: { backgroundColor: '#FFD166' },
  tabTxt: { fontWeight: '700', fontSize: 13 },
  tabTxtOn: { color: '#0D0F14' },
  list: { gap: 8 },
  toolItem: { borderRadius: radius.md, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  safetyItem: { borderRadius: radius.md, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowIcon: { color: '#FFD166', fontSize: 16, fontWeight: '900', marginTop: -1 },
  rowTxt: { flex: 1, fontSize: 13 },
});

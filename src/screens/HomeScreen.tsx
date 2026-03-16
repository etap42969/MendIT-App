import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, MainTabParamList, VideoItem } from '../types';
import { getVideos } from '../services/api';
import { radius } from '../theme/theme';
import { useUserContext } from '../context/UserContext';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

const CATEGORIES = ['Todos', 'Elétrica', 'Hidráulica', 'Pintura', 'Alvenaria'];
const SUGGESTIONS = ['trocar lâmpada', 'torneira a pingar', 'tomada sem energia', 'porta rangendo', 'cano entupido'];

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

const matchesQuery = (v: VideoItem, query: string): boolean => {
  if (!query.trim()) return true;
  const haystack = `${v.titulo} ${v.descricao_curta ?? ''} ${v.descricao ?? ''} ${v.categoria ?? ''}`.toLowerCase();
  const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = normalize(query.trim()).split(/\s+/).filter(Boolean);
  return words.some(word => normalize(haystack).includes(word));
};

export default function HomeScreen({ navigation, route }: Props) {
  const { user } = route.params;
  const { avatarColor, avatarEmoji, loadAvatar, themeColors: c } = useUserContext();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { loadAvatar(user.id); }, [user.id]));

  const fetchVideos = useCallback(async () => {
    try {
      const data = await getVideos(user.token);
      setVideos(data);
    } catch {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user.token]);

  useEffect(() => { fetchVideos(); }, [fetchVideos]);

  const filtered = videos.filter(v => {
    const categoryMatch = activeCategory === 'Todos' || inferCategory(v) === activeCategory;
    return categoryMatch && matchesQuery(v, query);
  });

  return (
    <SafeAreaView style={[s.root, { backgroundColor: c.bg }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchVideos(); }} tintColor="#FFD166" />}>

        <View style={s.header}>
          <Text style={[s.logo, { color: c.text }]}>Mend<Text style={s.logoAccent}>It</Text></Text>
          <View style={[s.avatar, { backgroundColor: avatarColor }]}>
            <Text style={s.avatarTxt}>{avatarEmoji ?? user.nome.charAt(0).toUpperCase()}</Text>
          </View>
        </View>

        <View style={[s.hero, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={s.heroLabel}>✦ MENDIT CONTROL</Text>
          <Text style={[s.heroTitle, { color: c.text }]}>Resolve tarefas{'\n'}de casa</Text>
          <Text style={[s.heroSub, { color: c.textMuted }]}>Pesquisa um problema e segue o tutorial certo em minutos.</Text>
          <View style={s.heroStats}>
            <View>
              <Text style={s.statN}>{videos.length}</Text>
              <Text style={[s.statL, { color: c.textMuted }]}>TUTORIAIS</Text>
            </View>
          </View>
        </View>

        <View style={[s.searchWrap, { backgroundColor: c.surface, borderColor: c.border }]}>
          <TextInput
            style={[s.searchInput, { color: c.text }]}
            placeholder="Ex: trocar lâmpada, torneira..."
            placeholderTextColor={c.textFaint}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity style={s.clearBtn} onPress={() => setQuery('')}>
              <Text style={{ color: c.textFaint, fontSize: 13 }}>✕</Text>
            </TouchableOpacity>
          )}
          <View style={s.searchBtn}>
            <Text style={s.searchBtnTxt}>→</Text>
          </View>
        </View>

        {query.length > 0 && (
          <Text style={[s.searchResultTxt, { color: c.textFaint }]}>
            {filtered.length} resultado{filtered.length !== 1 ? 's' : ''} para "{query}"
          </Text>
        )}

        {query === '' && (
          <>
            <Text style={[s.suggLabel, { color: c.textFaint }]}>SUGESTÕES</Text>
            {SUGGESTIONS.map(sg => (
              <TouchableOpacity key={sg} style={[s.suggItem, { backgroundColor: c.surface, borderColor: c.border }]} onPress={() => setQuery(sg)}>
                <Text style={{ color: c.textMuted, fontSize: 13 }}>🔍</Text>
                <Text style={[s.suggText, { color: c.textSoft }]}>{sg}</Text>
                <Text style={{ color: c.textFaint, fontSize: 11 }}>↗</Text>
              </TouchableOpacity>
            ))}
            <View style={{ height: 22 }} />
          </>
        )}

        <View style={s.secHead}>
          <Text style={[s.secTitle, { color: c.text }]}>
            {query.length > 0 ? 'Resultados' : 'Tutoriais em Vídeo'}
          </Text>
        </View>

        {query === '' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catsContent} style={{ marginBottom: 14 }}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[s.cat, { backgroundColor: c.surface, borderColor: c.border }, activeCategory === cat && s.catOn]}
                onPress={() => setActiveCategory(cat)}>
                <Text style={[s.catTxt, { color: c.textMuted }, activeCategory === cat && s.catTxtOn]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {loading ? (
          <ActivityIndicator color="#FFD166" style={{ marginTop: 40 }} />
        ) : filtered.length === 0 ? (
          <View style={s.empty}>
            <Text style={{ fontSize: 38, marginBottom: 10 }}>🔍</Text>
            <Text style={[s.emptyTxt, { color: c.textFaint }]}>
              {query.length > 0 ? `Nenhum tutorial encontrado para "${query}".` : 'Nenhum tutorial disponível.'}
            </Text>
          </View>
        ) : (
          filtered.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[s.vidCard, { backgroundColor: c.surface, borderColor: c.border }]}
              onPress={() => navigation.navigate('VideoDetail', { video: item, user })}
              activeOpacity={0.85}>
              <View style={[s.vidThumb, { backgroundColor: c.surfaceAlt }]}>
                <Text style={{ fontSize: 44 }}>{inferEmoji(item)}</Text>
                <View style={s.playOverlay}>
                  <View style={s.playCircle}><Text style={{ fontSize: 15, color: '#0D0F14' }}>▶</Text></View>
                </View>
                {item.duration && (
                  <View style={s.durBadge}><Text style={s.durTxt}>{item.duration}</Text></View>
                )}
              </View>
              <View style={{ padding: 14 }}>
                <View style={s.tagBadge}><Text style={s.tagTxt}>{item.categoria ?? inferCategory(item)}</Text></View>
                <Text style={[s.vidTitle, { color: c.text }]} numberOfLines={2}>{item.titulo}</Text>
                <Text style={[s.vidMeta, { color: c.textFaint }]}>{item.views ?? 'tutorial'}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  logo: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  logoAccent: { color: '#FFD166' },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 14, fontWeight: '700', color: '#0D0F14' },
  hero: { marginHorizontal: 20, borderRadius: radius.xl, padding: 22, marginBottom: 18, borderWidth: 1 },
  heroLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 2, color: '#FFD166', marginBottom: 7 },
  heroTitle: { fontSize: 24, fontWeight: '800', lineHeight: 29, marginBottom: 8 },
  heroSub: { fontSize: 12.5, lineHeight: 19, marginBottom: 16 },
  heroStats: { flexDirection: 'row' },
  statN: { fontSize: 20, fontWeight: '800', color: '#FFD166' },
  statL: { fontSize: 10, letterSpacing: 1 },
  searchWrap: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 8, borderRadius: radius.md, borderWidth: 1, overflow: 'hidden' },
  searchInput: { flex: 1, padding: 14, fontSize: 13.5 },
  clearBtn: { paddingHorizontal: 10, justifyContent: 'center' },
  searchBtn: { width: 44, height: 44, backgroundColor: '#FFD166', alignItems: 'center', justifyContent: 'center', margin: 5, borderRadius: 10 },
  searchBtnTxt: { fontSize: 16, fontWeight: '700', color: '#0D0F14' },
  searchResultTxt: { fontSize: 12, marginHorizontal: 20, marginBottom: 12 },
  suggLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, marginHorizontal: 20, marginBottom: 9 },
  suggItem: { flexDirection: 'row', alignItems: 'center', gap: 11, marginHorizontal: 20, padding: 11, borderRadius: radius.md, borderWidth: 1, marginBottom: 7 },
  suggText: { flex: 1, fontSize: 13 },
  secHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 20, marginBottom: 12 },
  secTitle: { fontSize: 15, fontWeight: '700' },
  catsContent: { paddingHorizontal: 20, gap: 7 },
  cat: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.full, borderWidth: 1 },
  catOn: { backgroundColor: '#FFD166', borderColor: '#FFD166' },
  catTxt: { fontSize: 12, fontWeight: '500' },
  catTxtOn: { color: '#0D0F14', fontWeight: '700' },
  vidCard: { marginHorizontal: 20, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, marginBottom: 12 },
  vidThumb: { height: 130, alignItems: 'center', justifyContent: 'center' },
  playOverlay: { position: 'absolute' },
  playCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,209,102,0.85)', alignItems: 'center', justifyContent: 'center' },
  durBadge: { position: 'absolute', bottom: 8, right: 10, backgroundColor: 'rgba(0,0,0,0.72)', borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 },
  durTxt: { fontSize: 10, fontWeight: '600', color: '#fff' },
  tagBadge: { backgroundColor: 'rgba(255,209,102,0.1)', borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 6 },
  tagTxt: { fontSize: 9.5, fontWeight: '700', color: '#FFD166' },
  vidTitle: { fontSize: 13.5, fontWeight: '600', lineHeight: 19, marginBottom: 4 },
  vidMeta: { fontSize: 11 },
  empty: { alignItems: 'center', paddingVertical: 44 },
  emptyTxt: { fontSize: 13.5, textAlign: 'center', paddingHorizontal: 40 },
});

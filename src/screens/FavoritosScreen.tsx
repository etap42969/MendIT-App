import React, { useCallback, useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, MainTabParamList, VideoItem } from '../types';
import { getFavoritos, removeFavorito } from '../services/api';
import { radius } from '../theme/theme';
import { useUserContext } from '../context/UserContext';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Favoritos'>,
  NativeStackScreenProps<RootStackParamList>
>;

const inferEmoji = (v: VideoItem): string => {
  const t = `${v.titulo} ${v.descricao_curta ?? ''}`.toLowerCase();
  if (t.includes('pint')) return '🎨';
  if (t.includes('torneira') || t.includes('cano')) return '🔧';
  if (t.includes('tomada') || t.includes('lâmp') || t.includes('lamp')) return '💡';
  return '🛠️';
};

const inferCategory = (v: VideoItem): string => {
  const t = `${v.titulo} ${v.descricao_curta ?? ''}`.toLowerCase();
  if (t.includes('torneira') || t.includes('água') || t.includes('cano')) return 'Hidráulica';
  if (t.includes('pint') || t.includes('tinta')) return 'Pintura';
  return 'Elétrica';
};

export default function FavoritosScreen({ navigation, route }: Props) {
  const { user } = route.params;
  const { themeColors: c } = useUserContext();
  const [favoritos, setFavoritos] = useState<Array<{ id: number; video: VideoItem }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFavoritos = useCallback(async () => {
    try {
      const data = await getFavoritos(user.id, user.token);
      setFavoritos(data.filter(f => f.video) as Array<{ id: number; video: VideoItem }>);
    } catch {
      setFavoritos([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { fetchFavoritos(); }, [fetchFavoritos]));

  const handleRemove = async (favId: number) => {
    try {
      await removeFavorito(favId, user.token);
      setFavoritos(p => p.filter(f => f.id !== favId));
    } catch {}
  };

  return (
    <SafeAreaView style={[s.root, { backgroundColor: c.bg }]}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchFavoritos(); }} tintColor="#FFD166" />}>

        <Text style={[s.title, { color: c.text }]}>Favoritos</Text>

        {loading ? (
          <ActivityIndicator color="#FFD166" style={{ marginTop: 40 }} />
        ) : favoritos.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyIco}>⭐</Text>
            <Text style={[s.emptyTxt, { color: c.textFaint }]}>Nenhum favorito ainda.{'\n'}Guarda tutoriais para ver depois.</Text>
          </View>
        ) : (
          favoritos.map(({ id, video }) => (
            <TouchableOpacity
              key={id}
              style={[s.vidCard, { backgroundColor: c.surface, borderColor: c.border }]}
              onPress={() => navigation.navigate('VideoDetail', { video, user })}
              activeOpacity={0.85}>
              <View style={[s.vidThumb, { backgroundColor: c.surfaceAlt }]}>
                <Text style={{ fontSize: 40 }}>{inferEmoji(video)}</Text>
                {video.duration && (
                  <View style={s.durBadge}><Text style={s.durTxt}>{video.duration}</Text></View>
                )}
              </View>
              <View style={s.vidBody}>
                <View style={s.vidInfo}>
                  <View style={s.tagBadge}><Text style={s.tagTxt}>{video.categoria ?? inferCategory(video)}</Text></View>
                  <Text style={[s.vidTitle, { color: c.text }]} numberOfLines={2}>{video.titulo}</Text>
                  <Text style={[s.vidMeta, { color: c.textFaint }]}>{video.views ?? 'tutorial'}</Text>
                </View>
                <TouchableOpacity onPress={() => handleRemove(id)} style={s.removeBtn}>
                  <Text style={s.removeIco}>★</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingTop: 8 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 18 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIco: { fontSize: 40, marginBottom: 12 },
  emptyTxt: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  vidCard: { borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, marginBottom: 12 },
  vidThumb: { height: 120, alignItems: 'center', justifyContent: 'center' },
  durBadge: { position: 'absolute', bottom: 8, right: 10, backgroundColor: 'rgba(0,0,0,0.72)', borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 },
  durTxt: { fontSize: 10, fontWeight: '600', color: '#fff' },
  vidBody: { padding: 13, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  vidInfo: { flex: 1 },
  tagBadge: { backgroundColor: 'rgba(255,209,102,0.1)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: 5 },
  tagTxt: { fontSize: 9.5, fontWeight: '700', color: '#FFD166' },
  vidTitle: { fontSize: 13, fontWeight: '600', lineHeight: 18, marginBottom: 4 },
  vidMeta: { fontSize: 11 },
  removeBtn: { padding: 4 },
  removeIco: { fontSize: 20, color: '#FFD166' },
});

import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  Alert, Modal, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, MainTabParamList } from '../types';
import { clearUser } from '../services/storage';
import { radius } from '../theme/theme';
import { useUserContext } from '../context/UserContext';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Conta'>,
  NativeStackScreenProps<RootStackParamList>
>;

const AVATAR_COLORS = ['#FFD166', '#FF6B6B', '#4ADE80', '#60A5FA', '#C084FC', '#FB923C'];
const AVATAR_EMOJIS = ['😊', '🧑‍🔧', '👷', '🧰', '🔨', '⚡'];

const THEMES = [
  { label: 'Escuro', value: 'dark' as const, icon: '🌙' },
  { label: 'Claro', value: 'light' as const, icon: '☀️' },
];

export default function ContaScreen({ navigation, route }: Props) {
  const { user } = route.params;
  const { avatarColor, avatarEmoji, loadAvatar, saveAvatar, theme, themeColors, setTheme } = useUserContext();
  const [localColor, setLocalColor] = useState(avatarColor);
  const [localEmoji, setLocalEmoji] = useState<string | null>(avatarEmoji);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const c = themeColors;

  React.useEffect(() => {
    loadAvatar(user.id).then(() => {
      setLocalColor(avatarColor);
      setLocalEmoji(avatarEmoji);
    });
  }, [user.id]);

  const handleLogout = () => {
    Alert.alert('Terminar sessão', 'Tens a certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await clearUser();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const handleHelp = () => {
    Alert.alert('Ajuda & Suporte', 'Como podemos ajudar?', [
      { text: '📧 Enviar email', onPress: () => Linking.openURL('mailto:suporte@mendit.pt?subject=Suporte MendIt') },
      { text: '🌐 Ver FAQ', onPress: () => Linking.openURL('https://mendit.pt/faq') },
      { text: 'Fechar', style: 'cancel' },
    ]);
  };

  const displayChar = avatarEmoji ?? user.nome.charAt(0).toUpperCase();

  return (
    <SafeAreaView style={[s.root, { backgroundColor: c.bg }]}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[s.title, { color: c.text }]}>Conta</Text>

        {/* Profile card */}
        <View style={[s.profileCard, { backgroundColor: c.surface, borderColor: c.border }]}>
          <TouchableOpacity style={[s.avatar, { backgroundColor: avatarColor }]} onPress={() => setShowAvatarModal(true)}>
            <Text style={s.avatarTxt}>{displayChar}</Text>
            <View style={[s.avatarEditBadge, { backgroundColor: c.bg, borderColor: c.border }]}>
              <Text style={[s.avatarEditIco, { color: c.textSoft }]}>✎</Text>
            </View>
          </TouchableOpacity>
          <Text style={[s.name, { color: c.text }]}>{user.nome}</Text>
          <Text style={[s.email, { color: c.textFaint }]}>{user.email}</Text>
          <TouchableOpacity style={[s.editPhotoBtn, { borderColor: c.border }]} onPress={() => setShowAvatarModal(true)}>
            <Text style={[s.editPhotoTxt, { color: c.textSoft }]}>Alterar foto de perfil</Text>
          </TouchableOpacity>
        </View>

        {/* Aparência */}
        <TouchableOpacity style={[s.menuItem, { backgroundColor: c.surface, borderColor: c.border }]} onPress={() => setShowThemeModal(true)}>
          <Text style={s.menuIco}>🌙</Text>
          <Text style={[s.menuTxt, { color: c.textSoft }]}>Aparência</Text>
          <Text style={[s.menuVal, { color: c.textFaint }]}>{THEMES.find(t => t.value === theme)?.label}</Text>
          <Text style={[s.menuArr, { color: c.textFaint }]}>›</Text>
        </TouchableOpacity>

        {/* Ajuda */}
        <TouchableOpacity style={[s.menuItem, { backgroundColor: c.surface, borderColor: c.border }]} onPress={handleHelp}>
          <Text style={s.menuIco}>❓</Text>
          <Text style={[s.menuTxt, { color: c.textSoft }]}>Ajuda & Suporte</Text>
          <Text style={[s.menuArr, { color: c.textFaint }]}>›</Text>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
          <Text style={s.logoutIco}>🚪</Text>
          <Text style={s.logoutTxt}>Terminar sessão</Text>
        </TouchableOpacity>

        <Text style={[s.version, { color: c.textFaint }]}>MendIt v1.0.0</Text>
      </ScrollView>

      {/* Avatar Modal */}
      <Modal visible={showAvatarModal} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: c.surface }]}>
            <Text style={[s.modalTitle, { color: c.text }]}>Personalizar perfil</Text>

            <Text style={[s.modalSectionLabel, { color: c.textFaint }]}>COR</Text>
            <View style={s.colorRow}>
              {AVATAR_COLORS.map(col => (
                <TouchableOpacity
                  key={col}
                  style={[s.colorDot, { backgroundColor: col }, localColor === col && s.colorDotOn]}
                  onPress={() => setLocalColor(col)}
                />
              ))}
            </View>

            <Text style={[s.modalSectionLabel, { color: c.textFaint }]}>EMOJI</Text>
            <View style={s.emojiRow}>
              <TouchableOpacity
                style={[s.emojiBtn, { backgroundColor: c.surfaceAlt, borderColor: c.border }, localEmoji === null && s.emojiBtnOn]}
                onPress={() => setLocalEmoji(null)}>
                <Text style={[s.emojiTxt, { color: c.text }]}>{user.nome.charAt(0).toUpperCase()}</Text>
              </TouchableOpacity>
              {AVATAR_EMOJIS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[s.emojiBtn, { backgroundColor: c.surfaceAlt, borderColor: c.border }, localEmoji === e && s.emojiBtnOn]}
                  onPress={() => setLocalEmoji(e)}>
                  <Text style={s.emojiTxt}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={s.modalBtn} onPress={async () => {
              await saveAvatar(user.id, localColor, localEmoji);
              setShowAvatarModal(false);
            }}>
              <Text style={s.modalBtnTxt}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Theme Modal */}
      <Modal visible={showThemeModal} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: c.surface }]}>
            <Text style={[s.modalTitle, { color: c.text }]}>Aparência</Text>
            {THEMES.map(t => (
              <TouchableOpacity
                key={t.value}
                style={[s.themeItem, { borderColor: c.border },
                  theme === t.value && { borderColor: '#FFD166', backgroundColor: 'rgba(255,209,102,0.06)' }]}
                onPress={() => { setTheme(t.value); setShowThemeModal(false); }}>
                <Text style={s.themeIco}>{t.icon}</Text>
                <Text style={[s.themeTxt, { color: c.textSoft },
                  theme === t.value && { color: '#FFD166', fontWeight: '700' }]}>{t.label}</Text>
                {theme === t.value && <Text style={s.themeCheck}>✓</Text>}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[s.modalBtn, { backgroundColor: c.surfaceAlt, marginTop: 8 }]}
              onPress={() => setShowThemeModal(false)}>
              <Text style={[s.modalBtnTxt, { color: c.textSoft }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 20, paddingTop: 8 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 18 },
  profileCard: { borderRadius: radius.xl, padding: 26, alignItems: 'center', borderWidth: 1, marginBottom: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarTxt: { fontSize: 26, fontWeight: '800', color: '#0D0F14' },
  avatarEditBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  avatarEditIco: { fontSize: 11 },
  name: { fontSize: 18, fontWeight: '800', marginBottom: 3 },
  email: { fontSize: 13, marginBottom: 12 },
  editPhotoBtn: { borderWidth: 1, borderRadius: radius.full, paddingHorizontal: 16, paddingVertical: 7 },
  editPhotoTxt: { fontSize: 12, fontWeight: '600' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 15, borderRadius: radius.md, marginBottom: 9, borderWidth: 1 },
  menuIco: { fontSize: 18 },
  menuTxt: { flex: 1, fontSize: 13.5, fontWeight: '500' },
  menuVal: { fontSize: 12, marginRight: 4 },
  menuArr: { fontSize: 18 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 15, backgroundColor: 'rgba(255,80,80,0.06)', borderRadius: radius.md, marginTop: 6, borderWidth: 1, borderColor: 'rgba(255,80,80,0.15)' },
  logoutIco: { fontSize: 18 },
  logoutTxt: { flex: 1, fontSize: 13.5, fontWeight: '600', color: '#FF8080' },
  version: { textAlign: 'center', fontSize: 11, marginTop: 24 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalBox: { borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 24, paddingBottom: 36 },
  modalTitle: { fontSize: 17, fontWeight: '800', marginBottom: 20, textAlign: 'center' },
  modalSectionLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, marginBottom: 10 },
  colorRow: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  colorDot: { width: 36, height: 36, borderRadius: 18 },
  colorDotOn: { borderWidth: 3, borderColor: '#fff' },
  emojiRow: { flexDirection: 'row', gap: 10, marginBottom: 24, flexWrap: 'wrap' },
  emojiBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  emojiBtnOn: { borderColor: '#FFD166', backgroundColor: 'rgba(255,209,102,0.1)' },
  emojiTxt: { fontSize: 18, fontWeight: '700' },
  modalBtn: { backgroundColor: '#FFD166', borderRadius: radius.md, padding: 14, alignItems: 'center' },
  modalBtnTxt: { fontSize: 15, fontWeight: '700', color: '#0D0F14' },
  themeItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: radius.md, borderWidth: 1, marginBottom: 8 },
  themeIco: { fontSize: 20 },
  themeTxt: { flex: 1, fontSize: 14, fontWeight: '500' },
  themeCheck: { fontSize: 16, color: '#FFD166', fontWeight: '700' },
});

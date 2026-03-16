import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types';
import { login } from '../services/api';
import { saveUser } from '../services/storage';
import { radius, spacing } from '../theme/theme';
import { useUserContext } from '../context/UserContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { themeColors: c } = useUserContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Atenção', 'Preenche todos os campos.');
      return;
    }
    setLoading(true);
    try {
      const user = await login({ email: email.trim(), password });
      await saveUser(user);
      navigation.replace('Main', { user });
    } catch (err: any) {
      Alert.alert('Erro', err?.response?.data?.detail ?? 'Credenciais inválidas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[s.root, { backgroundColor: c.bg }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <View style={s.logoWrap}>
            <Text style={[s.logo, { color: c.text }]}>Mend<Text style={s.logoAccent}>It</Text></Text>
            <Text style={[s.logoSub, { color: c.textMuted }]}>Entra na tua conta</Text>
          </View>

          <Text style={[s.label, { color: c.textMuted }]}>EMAIL</Text>
          <TextInput
            style={[s.input, { backgroundColor: c.surface, borderColor: c.border, color: c.text }]}
            value={email}
            onChangeText={setEmail}
            placeholder="o-teu@email.com"
            placeholderTextColor={c.textFaint}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={[s.label, { color: c.textMuted }]}>PALAVRA-PASSE</Text>
          <View style={s.inputWrap}>
            <TextInput
              style={[s.input, { backgroundColor: c.surface, borderColor: c.border, color: c.text, paddingRight: 48 }]}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={c.textFaint}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPass(p => !p)}>
              <Text style={s.eyeIco}>{showPass ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={s.primaryBtn} onPress={handleLogin} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#0D0F14" />
              : <Text style={s.primaryBtnTxt}>Entrar</Text>}
          </TouchableOpacity>

          <View style={s.bottomRow}>
            <Text style={[s.bottomTxt, { color: c.textMuted }]}>Não tens conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={s.linkTxt}>Regista-te</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: 80 },
  logoWrap: { alignItems: 'center', marginBottom: 52 },
  logo: { fontSize: 40, fontWeight: '800', letterSpacing: -1 },
  logoAccent: { color: '#FFD166' },
  logoSub: { fontSize: 13, marginTop: 8 },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, marginBottom: 7 },
  input: { borderWidth: 1, borderRadius: radius.md, padding: 14, fontSize: 14, marginBottom: 14 },
  inputWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 14, top: 0, bottom: 14, justifyContent: 'center' },
  eyeIco: { fontSize: 17 },
  primaryBtn: { backgroundColor: '#FFD166', borderRadius: radius.md, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 28 },
  primaryBtnTxt: { fontSize: 15, fontWeight: '700', color: '#0D0F14' },
  bottomRow: { flexDirection: 'row', justifyContent: 'center' },
  bottomTxt: { fontSize: 14 },
  linkTxt: { fontSize: 14, color: '#FFD166', fontWeight: '700' },
});

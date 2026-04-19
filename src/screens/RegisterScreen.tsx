import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types';
import { register } from '../services/api';
import { saveUser } from '../services/storage';
import { radius, spacing } from '../theme/theme';
import { useUserContext } from '../context/UserContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const { themeColors: c } = useUserContext();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength =
    password.length === 0 ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;

  const strengthColors = ['', '#FF5F5F', '#FFB347', '#7ED4A0', '#4ADE80'];
  const strengthLabels = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'];

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!nome.trim()) e.nome = 'Introduz o teu nome';
    if (!email.includes('@')) e.email = 'Email inválido';
    if (password.length < 8) e.password = 'Mínimo 8 caracteres';
    if (password !== confirm) e.confirm = 'As palavras-passe não coincidem';
    if (!agreed) e.agreed = 'Tens de aceitar os termos';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await register({ nome, email: email.trim(), password });
      await saveUser(user);
      navigation.replace('Main', { user });
    } catch (err: any) {
      if (!err.response) {
        Alert.alert('Erro de ligação', 'Não foi possível contactar o servidor. Verifica se o backend está ativo.');
      } else {
        Alert.alert('Erro', err.response.data?.detail ?? 'Falha no registo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const clearError = (key: string) => setErrors(p => { const n = { ...p }; delete n[key]; return n; });

  const inputStyle = [s.input, { backgroundColor: c.surface, borderColor: c.border, color: c.text }];

  return (
    <SafeAreaView style={[s.root, { backgroundColor: c.bg }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={[s.backTxt, { color: c.textMuted }]}>← Voltar</Text>
          </TouchableOpacity>

          <Text style={[s.title, { color: c.text }]}>Cria a tua{'\n'}conta <Text style={s.titleAccent}>MendIt</Text></Text>
          <Text style={[s.subtitle, { color: c.textMuted }]}>Acede a tutoriais para resolver qualquer problema em casa.</Text>

          <Text style={[s.label, { color: c.textMuted }, errors.nome && s.labelErr]}>NOME</Text>
          <TextInput
            style={[inputStyle, errors.nome && s.inputErr]}
            value={nome} onChangeText={t => { setNome(t); clearError('nome'); }}
            placeholder="O teu nome completo" placeholderTextColor={c.textFaint}
          />
          {errors.nome && <Text style={s.errTxt}>⚠ {errors.nome}</Text>}

          <Text style={[s.label, { color: c.textMuted }, errors.email && s.labelErr]}>EMAIL</Text>
          <TextInput
            style={[inputStyle, errors.email && s.inputErr]}
            value={email} onChangeText={t => { setEmail(t); clearError('email'); }}
            placeholder="o-teu@email.com" placeholderTextColor={c.textFaint}
            keyboardType="email-address" autoCapitalize="none"
          />
          {errors.email && <Text style={s.errTxt}>⚠ {errors.email}</Text>}

          <Text style={[s.label, { color: c.textMuted }, errors.password && s.labelErr]}>PALAVRA-PASSE</Text>
          <View style={s.inputWrap}>
            <TextInput
              style={[inputStyle, { paddingRight: 48 }, errors.password && s.inputErr]}
              value={password} onChangeText={t => { setPassword(t); clearError('password'); }}
              placeholder="Mínimo 8 caracteres" placeholderTextColor={c.textFaint}
              secureTextEntry={!showPass}
            />
            <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPass(p => !p)}>
              <Text style={s.eyeIco}>{showPass ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>
          {errors.password && <Text style={s.errTxt}>⚠ {errors.password}</Text>}

          {password.length > 0 && (
            <View style={s.strengthWrap}>
              <View style={s.strengthBars}>
                {[1, 2, 3, 4].map(i => (
                  <View key={i} style={[s.strengthBar, { backgroundColor: i <= strength ? strengthColors[strength] : c.border }]} />
                ))}
              </View>
              <Text style={[s.strengthLbl, { color: strengthColors[strength] }]}>{strengthLabels[strength]}</Text>
            </View>
          )}

          <Text style={[s.label, { color: c.textMuted }, errors.confirm && s.labelErr]}>CONFIRMAR PALAVRA-PASSE</Text>
          <View style={s.inputWrap}>
            <TextInput
              style={[inputStyle, { paddingRight: 48 }, errors.confirm && s.inputErr]}
              value={confirm} onChangeText={t => { setConfirm(t); clearError('confirm'); }}
              placeholder="Repete a palavra-passe" placeholderTextColor={c.textFaint}
              secureTextEntry={!showConfirm}
            />
            <TouchableOpacity style={s.eyeBtn} onPress={() => setShowConfirm(p => !p)}>
              <Text style={s.eyeIco}>{showConfirm ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>
          {errors.confirm && <Text style={s.errTxt}>⚠ {errors.confirm}</Text>}

          <TouchableOpacity style={s.termsRow} onPress={() => { setAgreed(p => !p); clearError('agreed'); }}>
            <View style={[s.checkbox, { borderColor: c.border }, agreed && s.checkboxOn]}>
              {agreed && <Text style={s.checkMark}>✓</Text>}
            </View>
            <Text style={[s.termsTxt, { color: c.textMuted }]}>
              Aceito os <Text style={s.termsLink}>Termos de Serviço</Text> e a <Text style={s.termsLink}>Política de Privacidade</Text>.
            </Text>
          </TouchableOpacity>
          {errors.agreed && <Text style={s.errTxt}>⚠ {errors.agreed}</Text>}

          <TouchableOpacity style={[s.primaryBtn, { marginTop: 20 }]} onPress={handleRegister} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#0D0F14" />
              : <Text style={s.primaryBtnTxt}>Criar conta</Text>}
          </TouchableOpacity>

          <View style={s.bottomRow}>
            <Text style={[s.bottomTxt, { color: c.textMuted }]}>Já tens conta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={s.linkTxt}>Entrar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: spacing.lg, paddingTop: 52 },
  backBtn: { marginBottom: 24 },
  backTxt: { fontSize: 13 },
  title: { fontSize: 28, fontWeight: '800', lineHeight: 34, marginBottom: 8 },
  titleAccent: { color: '#FFD166' },
  subtitle: { fontSize: 13, lineHeight: 19, marginBottom: 28 },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 1.5, marginBottom: 7 },
  labelErr: { color: '#FF8080' },
  input: { borderWidth: 1, borderRadius: radius.md, padding: 14, fontSize: 14, marginBottom: 14 },
  inputErr: { borderColor: 'rgba(255,80,80,0.4)', backgroundColor: 'rgba(255,80,80,0.04)' },
  inputWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 14, top: 0, bottom: 14, justifyContent: 'center' },
  eyeIco: { fontSize: 17 },
  errTxt: { fontSize: 11.5, color: '#FF8080', marginTop: -10, marginBottom: 12, paddingLeft: 4 },
  strengthWrap: { marginTop: -8, marginBottom: 14 },
  strengthBars: { flexDirection: 'row', gap: 4, marginBottom: 5 },
  strengthBar: { flex: 1, height: 3, borderRadius: 100 },
  strengthLbl: { fontSize: 11 },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 4 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxOn: { backgroundColor: '#FFD166', borderColor: '#FFD166' },
  checkMark: { fontSize: 11, fontWeight: '700', color: '#0D0F14' },
  termsTxt: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  termsLink: { color: '#FFD166' },
  primaryBtn: { backgroundColor: '#FFD166', borderRadius: radius.md, padding: 16, alignItems: 'center', marginBottom: 20 },
  primaryBtnTxt: { fontSize: 15, fontWeight: '700', color: '#0D0F14' },
  bottomRow: { flexDirection: 'row', justifyContent: 'center' },
  bottomTxt: { fontSize: 14 },
  linkTxt: { fontSize: 14, color: '#FFD166', fontWeight: '700' },
});

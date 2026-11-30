import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormField, JournalHeader, PaperCard, PrimaryButton, ScrapbookScreen, SecondaryButton, TapeDecoration } from '../../components';
import { login } from '../../services/authService';
import { colors } from '../../theme/palette';
import type { AuthStackParamList } from '../../types';
import { friendlyFirebaseError } from '../../utils/firebaseErrors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!identifier.trim() || !password) return Alert.alert('Confira os dados', 'Informe seu e-mail ou @ e sua senha.');
    setLoading(true);
    try { await login(identifier, password); }
    catch (error) { Alert.alert('Não foi possível entrar', friendlyFirebaseError(error)); }
    finally { setLoading(false); }
  };

  return (
    <ScrapbookScreen keyboard contentStyle={styles.content}>
      <JournalHeader eyebrow="Seu diário de viagem" title="Bem-vindo ao Memora" subtitle="Entre para revisitar lugares, sentimentos e histórias que merecem ficar." />
      <PaperCard style={styles.card} rotation={-1}>
        <TapeDecoration color={colors.terracotta} />
        <FormField label="E-mail ou @" value={identifier} onChangeText={setIdentifier} autoCapitalize="none" autoCorrect={false} placeholder="email@exemplo.com ou @usuario" />
        <FormField label="Senha" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" />
        <PrimaryButton label="Entrar no meu diário" onPress={submit} loading={loading} />
        <SecondaryButton label="Esqueci minha senha" onPress={() => navigation.navigate('ForgotPassword')} />
      </PaperCard>
      <View style={styles.register}>
        <Text style={styles.registerText}>Ainda não tem um diário?</Text>
        <SecondaryButton label="Criar uma conta" onPress={() => navigation.navigate('RegisterChoice')} />
      </View>
    </ScrapbookScreen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', flexGrow: 1 },
  card: { gap: 16 },
  register: { gap: 10 },
  registerText: { color: colors.inkSoft, textAlign: 'center' },
});

import {
  createUserWithEmailAndPassword,
  deleteUser,
  fetchSignInMethodsForEmail,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { normalizeUsername } from './usernameService';

export interface TravelerRegistration {
  name: string; username: string; email: string; password: string; bio: string; birthDate: string; photoUrl: string;
}

export interface CompanyRegistration {
  name: string; username: string; cnpj: string; email: string; password: string; phone: string; address: string;
}

export async function login(identifier: string, password: string): Promise<void> {
  const typed = identifier.trim(); const username = normalizeUsername(typed);
  const email = typed.includes('@') && !typed.startsWith('@') ? typed : await AsyncStorage.getItem(`memora-login:${username}`);
  if (!email) throw new Error('Neste aparelho, entre uma vez com seu e-mail antes de usar o @.');
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const profile = await getDoc(doc(db, 'users', credential.user.uid));
  const savedUsername = profile.data()?.username as string | undefined;
  if (savedUsername) await AsyncStorage.setItem(`memora-login:${normalizeUsername(savedUsername)}`, email.trim().toLowerCase());
}

export async function isEmailAvailable(email: string): Promise<boolean> {
  if (!email.trim()) return false;
  return (await fetchSignInMethodsForEmail(auth, email.trim().toLowerCase())).length === 0;
}

export async function registerTraveler(input: TravelerRegistration): Promise<void> {
  const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
  try {
    const username = normalizeUsername(input.username); const batch = writeBatch(db);
    batch.set(doc(db, 'usernames', username), { uid: credential.user.uid, role: 'user' });
    batch.set(doc(db, 'users', credential.user.uid), {
      name: input.name.trim(), email: input.email.trim().toLowerCase(), role: 'user',
      username, bio: input.bio.trim(), birthDate: input.birthDate, photoUrl: input.photoUrl,
      status: 'active', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'publicProfiles', credential.user.uid), { uid: credential.user.uid, name: input.name.trim(), username, photoUrl: input.photoUrl, bio: input.bio.trim(), role: 'user' });
    await batch.commit();
    await AsyncStorage.setItem(`memora-login:${username}`, input.email.trim().toLowerCase());
  } catch (error) {
    await deleteUser(credential.user).catch(() => undefined);
    throw error;
  }
}

export async function registerCompany(input: CompanyRegistration): Promise<void> {
  const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
  try {
    const username = normalizeUsername(input.username); const batch = writeBatch(db);
    batch.set(doc(db, 'usernames', username), { uid: credential.user.uid, role: 'company' });
    batch.set(doc(db, 'users', credential.user.uid), {
      name: input.name.trim(), email: input.email.trim().toLowerCase(), role: 'company',
      username, bio: '', birthDate: '', photoUrl: '', status: 'active',
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'companies', credential.user.uid), {
      name: input.name.trim(), username, cnpj: input.cnpj, email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(), address: input.address.trim(), status: 'approved',
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'publicProfiles', credential.user.uid), { uid: credential.user.uid, name: input.name.trim(), username, photoUrl: '', bio: '', role: 'company' });
    await batch.commit();
    await AsyncStorage.setItem(`memora-login:${username}`, input.email.trim().toLowerCase());
  } catch (error) {
    await deleteUser(credential.user).catch(() => undefined);
    throw error;
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logout(): Promise<void> { await signOut(auth); }

export async function deleteCurrentAuthAccount(role: 'user' | 'company' | 'admin'): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Sessão expirada. Entre novamente.');
  const lastSignIn = currentUser.metadata.lastSignInTime ? new Date(currentUser.metadata.lastSignInTime).getTime() : 0;
  if (!lastSignIn || Date.now() - lastSignIn > 5 * 60 * 1000) {
    throw new Error('Por segurança, saia e entre novamente antes de excluir sua conta.');
  }
  if (role === 'company') await deleteDoc(doc(db, 'companies', currentUser.uid));
  await deleteDoc(doc(db, 'users', currentUser.uid));
  await deleteUser(currentUser);
}

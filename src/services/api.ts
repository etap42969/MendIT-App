import axios from 'axios';
import { VideoItem, FavoritoItem } from '../types';

// ⚠️ Muda para o IP do teu servidor backend
// Em emulador Android usa 10.0.2.2 para aceder ao localhost do PC
export const BASE_URL = 'http://192.168.1.10:8080';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  nome: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  id: number;
  nome: string;
  email: string;
  token: string;
}

export const login = async (payload: LoginPayload): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/auth/login', payload);
  return data;
};

export const register = async (payload: RegisterPayload): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);
  return data;
};

// ─── Vídeos ──────────────────────────────────────────────────────────────────

export const getVideos = async (token: string, query?: string): Promise<VideoItem[]> => {
  const { data } = await api.get<VideoItem[]>('/videos', {
    headers: { Authorization: `Bearer ${token}` },
    params: query ? { q: query } : undefined,
  });
  return data;
};

export const getVideoById = async (id: number, token: string): Promise<VideoItem> => {
  const { data } = await api.get<VideoItem>(`/videos/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

// ─── Favoritos ───────────────────────────────────────────────────────────────

export interface AddFavoritoPayload {
  video_id: number;
  user_id: number;
}

export const getFavoritos = async (userId: number, token: string): Promise<FavoritoItem[]> => {
  const { data } = await api.get<FavoritoItem[]>(`/favoritos/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const addFavorito = async (payload: AddFavoritoPayload, token: string): Promise<void> => {
  await api.post('/favoritos', payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const removeFavorito = async (favoritoId: number, token: string): Promise<void> => {
  await api.delete(`/favoritos/${favoritoId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

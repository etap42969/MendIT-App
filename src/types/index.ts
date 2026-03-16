export interface User {
  id: number;
  nome: string;
  email: string;
  token: string;
}

export interface VideoItem {
  id: number;
  titulo: string;
  descricao_curta?: string;
  descricao?: string;
  video_url: string;
  duration?: string;
  views?: string;
  ferramentas?: string[];
  dicas_seguranca?: string[];
  categoria?: string;
}

export interface FavoritoItem {
  id: number;
  video_id: number;
  user_id: number;
  video?: VideoItem;
}

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: { user: User };
  VideoDetail: { video: VideoItem; user: User };
};

export type MainTabParamList = {
  Home: { user: User };
  Favoritos: { user: User };
  Conta: { user: User };
};

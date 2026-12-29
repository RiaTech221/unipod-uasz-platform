import * as SecureStore from 'expo-secure-store';

const RAW_API = (process.env.EXPO_PUBLIC_API_URL || 'https://unipod-uasz-platform.onrender.com').replace(/\/$/, '');
const API_BASE = `${RAW_API}/api`;
const TOKEN_KEY = 'unipod_jwt_token';

export interface ArchitectureBlock {
  num: string;
  title: string;
  detail: string;
}

export interface HighlightSpec {
  label: string;
  value: string;
}

export interface ExerciseItem {
  id: number;
  orderIndex: number;
  code: string;
  title: string;
  objective?: string;
  deliverable?: string;
}

export interface PublicProjectCard {
  projectId: number;
  projectCode: string;
  projectTitle: string;
  description: string;
  progressPercent: number;
  memberCount: number;
  published: boolean;
  category?: string;
  badge?: string;
  photoUrl?: string;
  chiefName?: string;
  tags?: string[];
  architecture?: ArchitectureBlock[];
  highlights?: HighlightSpec[];
  controls?: string[];
  exercises?: ExerciseItem[];
}

export interface AnnouncementItem {
  id: number;
  title: string;
  content: string;
  category: string;
  pinned: boolean;
  publicVisible: boolean;
  authorName: string;
  createdAt: string;
}

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'CHEF_GROUPE' | 'MEMBRE';
  projectId?: number;
  projectCode?: string;
  projectTitle?: string;
}

export interface BlockerItem {
  id: number;
  projectId: number;
  projectCode: string;
  projectTitle: string;
  description: string;
  severity: string;
  status: string;
  reportDate: string;
}

export interface DashboardPayload {
  projects: Array<{
    id: number;
    code: string;
    title: string;
    progressPercent: number;
    memberCount: number;
    chiefName?: string;
  }>;
  recentReports: Array<{
    id: number;
    projectCode: string;
    projectTitle: string;
    reportDate: string;
    progressPercent: number;
    exerciseCode?: string;
    authorName: string;
  }>;
  openBlockers: BlockerItem[];
  announcements: AnnouncementItem[];
}

export async function getStoredToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string | null): Promise<void> {
  try {
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch {
    // Fallback silencieux sur plateformes sans SecureStore
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    await setStoredToken(null);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(data?.message || `Erreur HTTP ${res.status}`);
  }
  return data as T;
}

export const mobileApi = {
  getPublicOverview: () => request<PublicProjectCard[]>('/public/overview'),
  getPublicAnnouncements: () => request<AnnouncementItem[]>('/public/announcements'),
  login: (email: string, password: string) =>
    request<{ token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<UserProfile>('/auth/me'),
  getDashboard: () => request<DashboardPayload>('/dashboard'),
  toggleBlocker: (blockerId: number) =>
    request<BlockerItem>(`/blockers/${blockerId}/toggle`, { method: 'PATCH' }),
};

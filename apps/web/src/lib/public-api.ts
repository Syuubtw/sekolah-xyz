import type { ApiResponse, PostCategory } from '@sekolah-xyz/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export interface SchoolProfileData {
  profile: {
    id: string;
    name: string;
    npsn: string;
    accreditation: string;
    address: string;
    phone: string;
    email: string;
    vision: string;
    mission: string;
  } | null;
  stats: {
    totalTeachers: number;
    totalStudents: number;
    totalClasses: number;
    activeAcademicYear: string | null;
  };
}

export interface PublicTeacher {
  id: string;
  name: string;
  nisnNip: string | null;
  publicTitle: string | null;
  publicBio: string | null;
}

export interface PublicPostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: PostCategory;
  publishedAt: string | null;
  author: { name: string };
}

export interface PublicPostDetail extends PublicPostSummary {
  content: string;
}

async function fetchPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<T>;
    return json.data;
  } catch {
    return null;
  }
}

export function getSchoolProfile(): Promise<SchoolProfileData | null> {
  return fetchPublic<SchoolProfileData>('/public/school-profile');
}

export function getPublicTeachers(): Promise<PublicTeacher[] | null> {
  return fetchPublic<PublicTeacher[]>('/public/teachers');
}

export function getPublicPosts(limit = 20): Promise<PublicPostSummary[] | null> {
  return fetchPublic<PublicPostSummary[]>(`/public/posts?limit=${limit}`);
}

export function getPublicPostBySlug(slug: string): Promise<PublicPostDetail | null> {
  return fetchPublic<PublicPostDetail>(`/public/posts/${encodeURIComponent(slug)}`);
}

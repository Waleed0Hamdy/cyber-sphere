import api from './axios'

// 1. تعريف واجهات البيانات (Interfaces) بناءً على التوثيق
export interface MarketplaceOwner {
  userName: string;
  bio?: string;
  profilePictureUrl?: string;
  totalToolsUploaded?: number;
  gitHubUrl?: string;
}

export interface MarketplaceTool {
  id: string; // المعرف الفريد للأداة
  name: string;
  description: string;
  categoryName: string;
  difficultyLevel: string;
  usageCount: number;
  averageRating: number;
  ratingCount: number;
  tags: string[];
  gitHubUrl: string;
  createdAt: string;
  owner: MarketplaceOwner;
}

export interface MarketplaceCategory {
  name: string;
  slug: string;
  description: string;
  toolCount: number;
}

export interface ToolCommand {
  name: string;
  description: string;
  syntax: string;
  example: string;
}

export interface ToolDetails extends MarketplaceTool {
  commands: ToolCommand[];
}

export interface GetToolsResponse {
  items: MarketplaceTool[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// 2. دالة جلب الأدوات مع الفلترة والبحث
export async function getMarketplaceTools(params: {
  search?: string;
  categoryId?: string; // أو categoryName حسب توافق الباك إند
  difficultyLevel?: string;
  sortBy?: number;
  page?: number;
  pageSize?: number;
}) {
  const res = await api.get<GetToolsResponse>('/marketplace/tools', { params })
  return res.data
}

// 3. دالة جلب الأقسام للفلتر الجانبي
export async function getMarketplaceCategories() {
  const res = await api.get<MarketplaceCategory[]>('/marketplace/categories')
  return res.data
}

// 4. دالة جلب تفاصيل أداة معينة وأوامرها
export async function getToolDetails(id: string) {
  const res = await api.get<ToolDetails>(`/marketplace/tools/${id}`)
  return res.data
}

// 5. دالة جلب أدوات مطور معين
export async function getToolsByOwner(ownerId: string) {
  const res = await api.get<MarketplaceTool[]>(`/marketplace/tools/by-owner/${ownerId}`)
  return res.data
}

export interface MarketplaceOwner {
  id: string; // ضيف السطر ده
  userName: string;
  bio?: string;
  // ... أي حاجة تانية موجودة عندك
}
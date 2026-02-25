import axios from 'axios';

const API_BASE = 'http://localhost:9500/api';

export interface Company {
  id: number;
  name: string;
}

export interface Project {
  id: number;
  name: string;
  companyId: number;
}

export interface Product {
  id: number;
  name: string;
  projectId: number;
}

export interface ProcessDto {
  id?: number;
  name: string;
  stepOrder: number;
  description: string;
  temp: number;
  ph: number;
  time: string;
}

export interface RecipeDto {
  id?: number;
  name: string;
  description: string;
  targetQuantity: number;
  unit: string;
  version: string;
  status: 'DRAFT' | 'REVIEW' | 'APPROVED';
  isActive: boolean;
  productId: number;
  processes: ProcessDto[];
}

export const getCompanies = () => axios.get<Company[]>(`${API_BASE}/companies`);
export const getProjectsByCompany = (companyId: number) => axios.get<Project[]>(`${API_BASE}/companies/${companyId}/projects`);
export const getProductsByProject = (projectId: number) => axios.get<Product[]>(`${API_BASE}/projects/${projectId}/products`);

export const getRecipesByProduct = (productId: number) => axios.get<RecipeDto[]>(`${API_BASE}/recipes`, { params: { productId } });
export const createRecipe = (recipe: RecipeDto) => axios.post<RecipeDto>(`${API_BASE}/recipes`, recipe);
export const updateRecipe = (id: number, recipe: RecipeDto) => axios.put<RecipeDto>(`${API_BASE}/recipes/${id}`, recipe);
export const deleteRecipe = (id: number) => axios.delete(`${API_BASE}/recipes/${id}`);

export interface ProductChanges {
  name?: string;
  description?: string;
  price?: number;
  active?: boolean;
}

export interface ProductProps {
  id: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  id?: string;
  name: string;
  description: string;
  price: number;
  active: boolean;
  createdAt: Date;
}

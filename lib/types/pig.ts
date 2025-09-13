export type Pig = {
  id?: string;
  name: string;
  ageMonths: number;
  priceCRC: number;
  weightKg?: number;
  color?: string;
  description?: string;
  available: boolean;
  ownerId: string;
  createdAt?: any; // Timestamp
  updatedAt?: any; // Timestamp
  photos?: string[]; // lo añadiremos con Storage más adelante
};

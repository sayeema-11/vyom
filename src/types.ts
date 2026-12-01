export type AgeGroup = 'infant' | 'child' | 'teenager' | 'adult' | 'elderly' | 'pregnant';
export type SkinType = 'oily' | 'dry' | 'combination' | 'sensitive' | 'normal';
export type SkinConcern = 'acne' | 'hyperpigmentation' | 'aging' | 'brightening' | 'redness';
export type DietType = 'vegan' | 'vegetarian' | 'jain' | 'keto' | 'diabetic' | 'none';

export interface HealthProfile {
  ageGroup: AgeGroup;
  allergies: string[]; // e.g. ["Gluten", "Dairy"]
  dietType: DietType;
  medicalFlags: string[]; // e.g. ["Hypertension", "Diabetes", "PCOD", "Thyroid"]
  skinType: SkinType;
  skinConcerns: SkinConcern[];
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  created_at: string;
}

export type SafetyLevel = 'SAFE' | 'CAUTION' | 'CONCERN' | 'HIGH RISK';

export interface IngredientAnalysis {
  name: string;
  category: string;
  safetyLevel: SafetyLevel;
  reason: string;
  explanation: string;
  sources: string[];
  bannedIn?: string[]; // e.g. ["India", "EU"]
  hazardScore?: number; // 1-10 for cosmetics
  comedogenicRating?: number; // 0-5 for cosmetics
  isEndocrineDisruptor?: boolean;
}

export interface NutritionFact {
  name: string;
  value: number;
  unit: string;
  perServing?: string;
  ratingValue?: 'good' | 'moderate' | 'excess';
}

export interface Product {
  id: string; // barcode
  name: string;
  brand: string;
  imageUrl: string;
  category: string;
  type: 'food' | 'cosmetic';
  ingredients: IngredientAnalysis[];
  rawIngredientsText?: string;
  overallScore: {
    safe: number;
    caution: number;
    concern: number;
  };
  
  // Food specific fields
  nutriscore?: string; // a, b, c, d, e
  ecoscore?: string;
  novaGroup?: number; // 1, 2, 3, 4
  nutritionFacts?: NutritionFact[];
  allergensDetected?: string[];

  // Cosmetic specific fields
  comedogenicScale?: number; // 0-5
  irritationRisk?: 'Low' | 'Moderate' | 'High';
  endocrineDisruptorsDetected?: boolean;
  uvFilters?: string[];
  isCrueltyFree?: boolean;
  isVegan?: boolean;
  pregnancySafe?: 'Yes' | 'No' | 'Caution';
}

export interface SavedProduct {
  userId: string;
  productId: string;
  productType: 'food' | 'cosmetic';
  productName: string;
  brand: string;
  imageUrl: string;
  savedAt: string;
}

export interface ScanHistory {
  userId: string;
  barcode: string;
  productName: string;
  brand: string;
  scannedAt: string;
  productType: 'food' | 'cosmetic';
  imageUrl: string;
}

export interface BannedIngredient {
  name: string;
  category: string;
  bannedIn: string[]; // e.g. ["India", "EU", "USA"]
  reason: string;
  since?: string;
}

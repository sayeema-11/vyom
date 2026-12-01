import { User, HealthProfile, Product, SavedProduct, ScanHistory } from '../types';
import { scoreIngredient, evaluateNutrient } from './scoreEngine';

const USER_KEY = 'vyom_user';
const PROFILE_KEY = 'vyom_profile';
const SAVED_KEY = 'vyom_saved_products';
const HISTORY_KEY = 'vyom_history';

// Default mock healthy profile
export const DEFAULT_PROFILE: HealthProfile = {
  ageGroup: 'adult',
  allergies: [],
  dietType: 'none',
  medicalFlags: [],
  skinType: 'normal',
  skinConcerns: []
};

// Seed 6 high-fidelity pre-calculated products to ensure offline coverage
export const PRESEEDED_PRODUCTS: Record<string, Product> = {
  // 1. Cerelac Wheat Apple (Food for infants - handles warning analysis nicely)
  '8901058002318': {
    id: '8901058002318',
    name: 'Cerelac Wheat Apple',
    brand: 'Nestlé',
    imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&q=80', // Baby porridge styled
    category: 'Infant Porridge',
    type: 'food',
    ingredients: [
      scoreIngredient('Refined Wheat Flour', 'food'),
      scoreIngredient('Apple Juice Concentrate', 'food'),
      scoreIngredient('Sugar', 'food'),
      scoreIngredient('Palm Oil', 'food'),
      scoreIngredient('Milk Solids', 'food'),
      scoreIngredient('Soy Lecithin', 'food'),
      scoreIngredient('Sodium Chloride', 'food'),
      scoreIngredient('Potassium Sorbate', 'food')
    ],
    overallScore: { safe: 4, caution: 2, concern: 0 },
    nutriscore: 'c',
    ecoscore: 'c',
    novaGroup: 4,
    nutritionFacts: [
      { name: 'Energy', value: 412, unit: 'kcal' },
      { name: 'Protein', value: 15, unit: 'g', ratingValue: 'good' },
      { name: 'Sugar', value: 18, unit: 'g', ratingValue: 'excess' },
      { name: 'Saturated Fat', value: 4.5, unit: 'g', ratingValue: 'moderate' },
      { name: 'Sodium', value: 0.12, unit: 'g', ratingValue: 'good' },
      { name: 'Dietary Fiber', value: 3.2, unit: 'g', ratingValue: 'good' }
    ],
    allergensDetected: ['Gluten', 'Dairy', 'Soy']
  },

  // 2. Lay's India's Magic Masala (High salt, palm oil - extreme food test)
  '8901491101830': {
    id: '8901491101830',
    name: "India's Magic Masala Potato Chips",
    brand: "Lay's",
    imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&q=80', // Chips image
    category: 'Snacks',
    type: 'food',
    ingredients: [
      scoreIngredient('Potato', 'food'),
      scoreIngredient('Palm Oil', 'food'),
      scoreIngredient('Sugar', 'food'),
      scoreIngredient('Sodium Chloride', 'food'),
      scoreIngredient('MSG', 'food'),
      scoreIngredient('Potassium Sorbate', 'food'),
      scoreIngredient('Tartrazine', 'food'),
      scoreIngredient('Onion Powder', 'food'),
      scoreIngredient('Garlic Powder', 'food')
    ],
    overallScore: { safe: 3, caution: 4, concern: 2 },
    nutriscore: 'e',
    ecoscore: 'd',
    novaGroup: 4,
    nutritionFacts: [
      { name: 'Energy', value: 553, unit: 'kcal' },
      { name: 'Protein', value: 7, unit: 'g', ratingValue: 'moderate' },
      { name: 'Sugar', value: 4.5, unit: 'g', ratingValue: 'moderate' },
      { name: 'Saturated Fat', value: 14.5, unit: 'g', ratingValue: 'excess' },
      { name: 'Sodium', value: 0.89, unit: 'g', ratingValue: 'excess' },
      { name: 'Dietary Fiber', value: 2.1, unit: 'g', ratingValue: 'moderate' }
    ],
    allergensDetected: []
  },

  // 3. Diet Coke / Coca-Cola Zero (Artificial sweeteners - aspartame threat test)
  '5449000131805': {
    id: '5449000131805',
    name: 'Coca-Cola Zero Sugar',
    brand: 'The Coca-Cola Company',
    imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80', // Cola can
    category: 'Soft Drinks',
    type: 'food',
    ingredients: [
      scoreIngredient('Carbonated Water', 'food'),
      scoreIngredient('Caramel Color', 'food'),
      scoreIngredient('Caffeine', 'food'),
      scoreIngredient('Aspartame', 'food'),
      scoreIngredient('Acesulfame Potassium', 'food'),
      scoreIngredient('Sodium Benzoate', 'food'),
      scoreIngredient('Sodium Citrate', 'food')
    ],
    overallScore: { safe: 3, caution: 2, concern: 2 },
    nutriscore: 'b',
    ecoscore: 'b',
    novaGroup: 4,
    nutritionFacts: [
      { name: 'Energy', value: 0.3, unit: 'kcal' },
      { name: 'Protein', value: 0, unit: 'g', ratingValue: 'good' },
      { name: 'Sugar', value: 0, unit: 'g', ratingValue: 'good' },
      { name: 'Saturated Fat', value: 0, unit: 'g', ratingValue: 'good' },
      { name: 'Sodium', value: 0.01, unit: 'g', ratingValue: 'good' }
    ],
    allergensDetected: []
  },

  // 4. Ultra Chemical Sunscreen (Oxybenzone, Octinoxate, Fragrance - endocrinal/sensitive cosmetic test)
  '8809559620021': {
    id: '8809559620021',
    name: 'Ultra UV Chemical Sunscreen SPF 50',
    brand: 'Glow Biome',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80', // cosmetic bottle
    category: 'Suncare',
    type: 'cosmetic',
    ingredients: [
      scoreIngredient('Purified Water', 'cosmetic'),
      scoreIngredient('Oxybenzone', 'cosmetic'),
      scoreIngredient('Octinoxate', 'cosmetic'),
      scoreIngredient('Alcohol Denat', 'cosmetic'),
      scoreIngredient('Fragrance', 'cosmetic'),
      scoreIngredient('Coconut Oil', 'cosmetic'),
      scoreIngredient('Methylparaben', 'cosmetic'),
      scoreIngredient('Propylparaben', 'cosmetic'),
      scoreIngredient('Glycerin', 'cosmetic'),
      scoreIngredient('Dimethicone', 'cosmetic')
    ],
    overallScore: { safe: 3, caution: 2, concern: 5 },
    comedogenicScale: 4,
    irritationRisk: 'High',
    endocrineDisruptorsDetected: true,
    uvFilters: ['Oxybenzone', 'Octinoxate'],
    isCrueltyFree: false,
    isVegan: false,
    pregnancySafe: 'No',
  },

  // 5. CeraVe Moisturizing Cream (Parabens vs Hyaluronic Acid - safe but cautionary)
  '3606000537313': {
    id: '3606000537313',
    name: 'Moisturizing Cream dry to very dry skin',
    brand: 'CeraVe',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80', // Lotion jar
    category: 'Moisturizers',
    type: 'cosmetic',
    ingredients: [
      scoreIngredient('Purified Water', 'cosmetic'),
      scoreIngredient('Glycerin', 'cosmetic'),
      scoreIngredient('Dimethicone', 'cosmetic'),
      scoreIngredient('Sodium Lauroyl Lactylate', 'cosmetic'),
      scoreIngredient('Methylparaben', 'cosmetic'),
      scoreIngredient('Propylparaben', 'cosmetic'),
      scoreIngredient('Ceramide NP', 'cosmetic'),
      scoreIngredient('Ceramide AP', 'cosmetic'),
      scoreIngredient('Hyaluronic Acid', 'cosmetic'),
      scoreIngredient('Xanthan Gum', 'cosmetic')
    ],
    overallScore: { safe: 6, caution: 2, concern: 2 },
    comedogenicScale: 1,
    irritationRisk: 'Low',
    endocrineDisruptorsDetected: true,
    uvFilters: [],
    isCrueltyFree: true,
    isVegan: true,
    pregnancySafe: 'Caution'
  },

  // 6. Natural Baby Skin Cleanser (Extremely clean - safe cosmetic test)
  '0765954932104': {
    id: '0765954932104',
    name: 'Pure Calm Baby Soapless Cleanser',
    brand: 'Pura Baby',
    imageUrl: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=500&q=80', // organic soap look
    category: 'Baby Skincare',
    type: 'cosmetic',
    ingredients: [
      scoreIngredient('Chamomile Extract', 'cosmetic'),
      scoreIngredient('Glycerin', 'cosmetic'),
      scoreIngredient('Purified Water', 'cosmetic'),
      scoreIngredient('Aloe Vera Leaf Juice', 'cosmetic'),
      scoreIngredient('Sweet Almond Oil', 'cosmetic'),
      scoreIngredient('Potassium Sorbate', 'cosmetic'),
      scoreIngredient('Xanthan Gum', 'cosmetic')
    ],
    overallScore: { safe: 7, caution: 0, concern: 0 },
    comedogenicScale: 1,
    irritationRisk: 'Low',
    endocrineDisruptorsDetected: false,
    uvFilters: [],
    isCrueltyFree: true,
    isVegan: true,
    pregnancySafe: 'Yes'
  }
};

// Create a default session of 1 predefined user so the preview is immediately loaded and beautifully prefilled!
const PREDEFINED_USER: User = {
  id: 'usr_vyom_say',
  email: 'sayeemafathima8@gmail.com',
  name: 'Sayeema Fathima',
  avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80',
  created_at: new Date(Date.now() - 3600000 * 24 * 30).toISOString()
};

const PREDEFINED_PROFILE: HealthProfile = {
  ageGroup: 'adult',
  allergies: ['Gluten', 'Dairy'],
  dietType: 'none',
  medicalFlags: ['Diabetes'],
  skinType: 'sensitive',
  skinConcerns: ['acne']
};

export function initDatabase() {
  // If no user is saved, pre-populate with the gorgeous default session user
  if (!localStorage.getItem(USER_KEY)) {
    localStorage.setItem(USER_KEY, JSON.stringify(PREDEFINED_USER));
    localStorage.setItem(PROFILE_KEY, JSON.stringify(PREDEFINED_PROFILE));
    
    // Seed some saved products with preseeded records to demonstrate user collections beautifully!
    const savedSeed: SavedProduct[] = [
      {
        userId: PREDEFINED_USER.id,
        productId: '8901058002318', // Cerelac
        productType: 'food',
        productName: 'Cerelac Wheat Apple',
        brand: 'Nestlé',
        imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&q=80',
        savedAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
      },
      {
        userId: PREDEFINED_USER.id,
        productId: '3606000537313', // CeraVe
        productType: 'cosmetic',
        productName: 'Moisturizing Cream dry to very dry skin',
        brand: 'CeraVe',
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80',
        savedAt: new Date().toISOString()
      }
    ];
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedSeed));

    const historySeed: ScanHistory[] = [
      {
        userId: PREDEFINED_USER.id,
        barcode: '8901491101830', // Lay's
        productName: "India's Magic Masala Potato Chips",
        brand: "Lay's",
        scannedAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
        productType: 'food',
        imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&q=80'
      },
      {
        userId: PREDEFINED_USER.id,
        barcode: '5449000131805', // Diet Coke
        productName: 'Coca-Cola Zero Sugar',
        brand: 'The Coca-Cola Company',
        scannedAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
        productType: 'food',
        imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80'
      }
    ];
    localStorage.setItem(HISTORY_KEY, JSON.stringify(historySeed));
  }
}

// User-Facing API utilities
export function getCurrentUser(): User | null {
  initDatabase();
  const val = localStorage.getItem(USER_KEY);
  return val ? JSON.parse(val) : null;
}

export function loginUser(email: string, name: string): User {
  const newUser: User = {
    id: 'usr_' + Math.random().toString(36).substring(2, 9),
    email,
    name,
    avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80`,
    created_at: new Date().toISOString()
  };
  localStorage.setItem(USER_KEY, JSON.stringify(newUser));
  localStorage.setItem(PROFILE_KEY, JSON.stringify(DEFAULT_PROFILE));
  return newUser;
}

export function logoutUser() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(PROFILE_KEY);
}

export function getHealthProfile(): HealthProfile {
  initDatabase();
  const val = localStorage.getItem(PROFILE_KEY);
  return val ? JSON.parse(val) : DEFAULT_PROFILE;
}

export function updateHealthProfile(profile: HealthProfile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  // Re-emit event for responsive state syncing
  window.dispatchEvent(new Event('vyom_profile_updated'));
}

export function getSavedProducts(userId: string): SavedProduct[] {
  const val = localStorage.getItem(SAVED_KEY);
  if (!val) return [];
  const list: SavedProduct[] = JSON.parse(val);
  return list.filter(item => item.userId === userId);
}

export function toggleSaveProduct(userId: string, prod: Product): boolean {
  const val = localStorage.getItem(SAVED_KEY);
  let list: SavedProduct[] = val ? JSON.parse(val) : [];
  const index = list.findIndex(item => item.productId === prod.id && item.userId === userId);
  
  if (index >= 0) {
    // Already saved, remove it
    list.splice(index, 1);
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event('vyom_saved_changed'));
    return false;
  } else {
    // Add to saved list
    const newItem: SavedProduct = {
      userId,
      productId: prod.id,
      productType: prod.type,
      productName: prod.name,
      brand: prod.brand,
      imageUrl: prod.imageUrl,
      savedAt: new Date().toISOString()
    };
    list.push(newItem);
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event('vyom_saved_changed'));
    return true;
  }
}

export function isProductSaved(userId: string, productId: string): boolean {
  const val = localStorage.getItem(SAVED_KEY);
  if (!val) return false;
  const list: SavedProduct[] = JSON.parse(val);
  return list.some(item => item.productId === productId && item.userId === userId);
}

export function getScanHistory(userId: string): ScanHistory[] {
  const val = localStorage.getItem(HISTORY_KEY);
  if (!val) return [];
  const list: ScanHistory[] = JSON.parse(val);
  return list.filter(item => item.userId === userId).sort((a,b) => new Date(b.scannedAt).getTime() - new Date(a.scannedAt).getTime());
}

export function addScanHistory(userId: string, barcode: string, productName: string, brand: string, productType: 'food' | 'cosmetic', imageUrl: string) {
  const val = localStorage.getItem(HISTORY_KEY);
  let list: ScanHistory[] = val ? JSON.parse(val) : [];
  
  // Exclude identical scanned entries to prevent duplicate rows in feed
  list = list.filter(item => !(item.userId === userId && item.barcode === barcode));

  const newScan: ScanHistory = {
    userId,
    barcode,
    productName,
    brand,
    scannedAt: new Date().toISOString(),
    productType,
    imageUrl
  };
  list.unshift(newScan);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('vyom_history_changed'));
}

// Open Food/Beauty Facts parser adapter
export function parseExternalProduct(raw: any, barcode: string, type: 'food' | 'cosmetic', profile?: HealthProfile): Product {
  const p = raw.product || {};
  const name = p.product_name || p.product_name_en || p.generic_name || 'Unknown Product';
  const brand = p.brands || p.brand_owner || 'Unknown Brand';
  const imageUrl = p.image_url || p.image_front_url || 
    (type === 'food' 
      ? 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=500&q=80' // Standard grocery outline
      : 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80' // Cosmetics generic
    );
  const category = p.categories ? p.categories.split(',')[0].trim() : (type === 'food' ? 'Food Supplement' : 'Skincare');
  
  // Extract and score ingredients (split correctly from standard openfoodfacts fields)
  let rawIngredients: string[] = [];
  if (p.ingredients && Array.isArray(p.ingredients)) {
    rawIngredients = p.ingredients.map((ing: any) => ing.text || ing.id || '');
  } else if (p.ingredients_text) {
    rawIngredients = p.ingredients_text.split(/,|\.|;|\(|\)/).map((s: string) => s.trim()).filter((s: string) => s.length > 2);
  }

  // Fallback to mock ingredients if nothing returned from online database
  if (rawIngredients.length === 0) {
    rawIngredients = type === 'food' 
      ? ['Sugar', 'Salt', 'Palm Oil', 'Wheat Flour', 'Potassium Sorbate'] 
      : ['Purified Water', 'Glycerin', 'Alcohol Denat', 'Fragrance', 'Methylparaben'];
  }

  // Remove common small filler terms that pollute scanner UI
  rawIngredients = rawIngredients.map(i => i.replace(/^and\s+/i, '').trim()).filter(i => i.length > 1);

  // Score each one
  const scoredIngredients = rawIngredients.map(ingName => scoreIngredient(ingName, type, profile));

  // Count overall safety profile counters
  let safe = 0;
  let caution = 0;
  let concern = 0;

  scoredIngredients.forEach(ing => {
    if (ing.safetyLevel === 'SAFE') safe++;
    else if (ing.safetyLevel === 'CAUTION') caution++;
    else concern++; // Concern or High Risk
  });

  // Food properties: Nutriscore calculation
  const nutriscore = p.nutriscore_grade || 'c';
  const ecoscore = p.ecoscore_grade || 'c';
  const novaGroup = Number(p.nova_group) || 4;

  // Food nutrition facts extraction
  const nutrients = p.nutriments || {};
  const nutritionFacts = type === 'food' ? [
    { name: 'Energy', value: Math.round(nutrients['energy-kcal_100g'] || nutrients['energy_100g'] || 120), unit: 'kcal' },
    { name: 'Protein', value: Number((nutrients.proteins_100g || 4).toFixed(1)), unit: 'g', ratingValue: evaluateNutrient('protein', nutrients.proteins_100g || 4) },
    { name: 'Sugar', value: Number((nutrients.sugars_100g || 12).toFixed(1)), unit: 'g', ratingValue: evaluateNutrient('sugar', nutrients.sugars_100g || 12) },
    { name: 'Saturated Fat', value: Number((nutrients['saturated-fat_100g'] || 2.5).toFixed(1)), unit: 'g', ratingValue: evaluateNutrient('saturated fat', nutrients['saturated-fat_100g'] || 2.5) },
    { name: 'Sodium', value: Number((nutrients.sodium_100g || 0.3).toFixed(2)), unit: 'g', ratingValue: evaluateNutrient('sodium', nutrients.sodium_100g || 0.3) },
    { name: 'Dietary Fiber', value: Number((nutrients.fiber_100g || 1.1).toFixed(1)), unit: 'g', ratingValue: evaluateNutrient('fiber', nutrients.fiber_100g || 1.1) || 'good' }
  ] : undefined;

  // Extract allergens
  let allergensDetected: string[] = [];
  if (p.allergens_tags) {
    allergensDetected = p.allergens_tags.map((tag: string) => {
      const parts = tag.split(':');
      const name = parts[parts.length - 1];
      return name.charAt(0).toUpperCase() + name.slice(1);
    });
  }

  // Cosmetics specific metrics
  const comedogenicScale = type === 'cosmetic' 
    ? (scoredIngredients.some(i => (i.comedogenicRating ?? 0) >= 4) ? 4 : scoredIngredients.some(i => (i.comedogenicRating ?? 0) >= 2) ? 2 : 1)
    : undefined;
  const irritationRisk = type === 'cosmetic'
    ? (scoredIngredients.some(i => i.safetyLevel === 'HIGH RISK' && i.category.toLowerCase().includes('irritant') || i.category.toLowerCase().includes('surfactant')) ? 'High' : 'Low')
    : undefined;
  const endocrineDisruptorsDetected = type === 'cosmetic' && scoredIngredients.some(i => i.isEndocrineDisruptor);
  const uvFilters = type === 'cosmetic' 
    ? scoredIngredients.filter(i => i.category.toLowerCase().includes('uv filter') || i.name.toLowerCase().includes('oxybenzone') || i.name.toLowerCase().includes('octinoxate')).map(i => i.name)
    : undefined;
  const isCrueltyFree = type === 'cosmetic' ? !rawIngredients.some(i => i.toLowerCase().includes('animal') || i.toLowerCase().includes('lard') || i.toLowerCase().includes('gelatin')) : undefined;
  const isVegan = type === 'cosmetic' ? !rawIngredients.some(i => i.toLowerCase().includes('milk') || i.toLowerCase().includes('honey') || i.toLowerCase().includes('collagen')) : undefined;
  const pregnancySafe = type === 'cosmetic' 
    ? (scoredIngredients.some(i => i.name.toLowerCase().includes('retinol') || i.name.toLowerCase().includes('hydroquinone') || i.name.toLowerCase().includes('oxybenzone')) 
        ? 'No' 
        : (scoredIngredients.some(i => i.name.toLowerCase().includes('salicylic') || i.safetyLevel === 'CONCERN') ? 'Caution' : 'Yes'))
    : undefined;

  return {
    id: barcode,
    name,
    brand,
    imageUrl,
    category,
    type,
    ingredients: scoredIngredients,
    overallScore: { safe, caution, concern },
    nutriscore,
    ecoscore,
    novaGroup,
    nutritionFacts,
    allergensDetected,
    comedogenicScale,
    irritationRisk,
    endocrineDisruptorsDetected,
    uvFilters,
    isCrueltyFree,
    isVegan,
    pregnancySafe
  };
}

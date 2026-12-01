import { IngredientAnalysis, SafetyLevel, AgeGroup, HealthProfile, SkinType } from '../types';

// Standard dictionary of food & cosmetic ingredients with analysis
export const INGREDIENT_DICT: Record<string, Omit<IngredientAnalysis, 'name'>> = {
  // --- FOOD INGREDIENTS ---
  'sugar': {
    category: 'Sweetener / Sugar',
    safetyLevel: 'CAUTION',
    reason: 'Adds empty calories and causes rapid glucose spikes.',
    explanation: 'Highly refined sucrose. Frequent intake of high sugar levels is correlated with obesity, dental caries, metabolic syndrome, and elevated Type-2 diabetes risk.',
    sources: ['WHO', 'ICMR', 'EFSA'],
  },
  'high fructose corn syrup': {
    category: 'Sweetener / Sugar',
    safetyLevel: 'HIGH RISK',
    reason: 'Implicated in obesity, fatty liver, and metabolic issues.',
    explanation: 'Highly refined corn starch sweetener. Rapidly metabolized by the liver, promoting hepatic fat accumulation, metabolic inflammation, and insulin resistance.',
    sources: ['WHO', 'FDA', 'EFSA'],
  },
  'aspartame': {
    category: 'Artificial Sweetener',
    safetyLevel: 'CONCERN',
    reason: 'Classified as possibly carcinogenic to humans (Group 2B).',
    explanation: 'An artificial low-calorie sweetener. Classified by IARC (WHO) in 2023 as "possibly carcinogenic to humans" (Group 2B) due to limited evidence for cancer in humans.',
    sources: ['IARC', 'WHO', 'EFSA'],
  },
  'sucralose': {
    category: 'Artificial Sweetener',
    safetyLevel: 'CAUTION',
    reason: 'Zero-calorie sweetener with potential gut microbiome effects.',
    explanation: 'Synthetic organochlorine sweetener. While deemed safe by FDA, several modern clinical studies note potential alterations in gut microbiome composition and insulin sensitivity.',
    sources: ['FDA', 'EFSA'],
  },
  'acesulfame potassium': {
    category: 'Artificial Sweetener',
    safetyLevel: 'CAUTION',
    reason: 'Synthetic sweetener containing methylene chloride impurities.',
    explanation: 'Used globally to sweeten diet products. Animal studies have raised queries about long-term neurological impacts, though regulatory consensus stands on safe limits.',
    sources: ['EFSA', 'FDA'],
  },
  'msg': {
    category: 'Flavor Enhancer',
    safetyLevel: 'CAUTION',
    reason: 'May cause sensitivity reactions or headaches in certain populations.',
    explanation: 'Monosodium glutamate, a popular umami enhancer. Often associated with the "MSG Symptom Complex" (headaches, sweating, numbness) in highly sensitive individuals, though verified safe at standard consumption loads.',
    sources: ['FSSAI', 'FDA', 'EFSA'],
  },
  'palm oil': {
    category: 'Fat / Oil',
    safetyLevel: 'CAUTION',
    reason: 'High saturated fat profile (49%) and high ecological impact.',
    explanation: 'Contains high amounts of palmitic acid. Elevates low-density lipoprotein (LDL) cholesterol, raising coronary heart disease risks compared to unsaturated vegetable oils.',
    sources: ['WHO', 'AHA', 'EFSA'],
  },
  'partially hydrogenated vegetable oil': {
    category: 'Fat / Oil',
    safetyLevel: 'HIGH RISK',
    reason: 'Primary source of synthetic trans fat. Strongly linked to heart disease.',
    explanation: 'Trans fats raise harmful LDL cholesterol and reduce protective HDL cholesterol. FSSAI has mandated trans fat limits (<2%) in fats/oils, and many countries ban them entirely.',
    sources: ['FSSAI', 'WHO', 'FDA'],
  },
  'trans fat': {
    category: 'Fat / Oil',
    safetyLevel: 'HIGH RISK',
    reason: 'Extremely harmful fat linked to coronary artery disease.',
    explanation: 'Industrial trans fat formed during partial hydrogenation. Accelerates arterial plaque formation and inflammation. WHO targets complete global elimination.',
    sources: ['WHO', 'FSSAI', 'FDA'],
  },
  'sodium benzoate': {
    category: 'Preservative (E211)',
    safetyLevel: 'CAUTION',
    reason: 'Under catalytic acidic environments, can synthesize trace carcinogenic benzene.',
    explanation: 'E211 preservative used heavily in carbonated soft drinks and acidic foods. Regular consumption can cause minor allergic skin manifestations or hyperactive behavioral patterns in children when mixed with synthetic colors.',
    sources: ['EFSA', 'FDA', 'FSSAI'],
  },
  'potassium sorbate': {
    category: 'Preservative (E202)',
    safetyLevel: 'SAFE',
    reason: 'Highly effective, low-toxicity preservative.',
    explanation: 'E202. A reliable mold and yeast inhibitor. Thoroughly metabolized by human bodies as a normal fatty acid, leaving negligible traces. Safest category cosmetic and food safeguard.',
    sources: ['EFSA', 'FSSAI'],
  },
  'bha': {
    category: 'Preservative (Antioxidant)',
    safetyLevel: 'HIGH RISK',
    reason: 'Anticipated human carcinogen and endocrine disruptor.',
    explanation: 'Butylated hydroxyanisole. Listed by US NIH as "reasonably anticipated to be a human carcinogen" and acts as an endocrine disruptor mimicking estrogen.',
    sources: ['EU', 'FDA', 'IARC'],
  },
  'bht': {
    category: 'Preservative (Antioxidant)',
    safetyLevel: 'CONCERN',
    reason: 'Synthetic antioxidant linked to systemic organ toxicity.',
    explanation: 'Butylated hydroxytoluene. Structural analog of BHA. Causes minor concerns regarding kidney development in animal experiments, with potential skin sensitization.',
    sources: ['EFSA', 'US NTP'],
  },
  'titanium dioxide': {
    category: 'Color Additive (E171)',
    safetyLevel: 'HIGH RISK',
    reason: 'Banned in the European Union due to genotoxicity concerns.',
    explanation: 'Used for food whitening. EFSA concluded in 2021 that titanium dioxide (E171) can no longer be considered safe because titanium dioxide nanoparticles can accumulate and damage DNA.',
    sources: ['EU', 'EFSA'],
    bannedIn: ['EU'],
  },
  'tartrazine': {
    category: 'Synthetic Color (Yellow 5 / E102)',
    safetyLevel: 'CONCERN',
    reason: 'Linked to hyperactivity in children and hypersensitivity reactions.',
    explanation: 'Coal-tar derivative artificial yellow color. May trigger asthma and hives in aspirin-sensitive consumers, and requires custom warning labels in EU supermarkets.',
    sources: ['EFSA', 'EU', 'FSSAI'],
  },
  'allura red': {
    category: 'Synthetic Color (Red 40 / E129)',
    safetyLevel: 'CONCERN',
    reason: 'Linked to children behavioral hyperactivity and gut irritation.',
    explanation: 'Synthetic red dye. Part of the "Southampton Six" group of dyes. Some research suggests it may aggravate irritable bowel syndrome (IBS) or trigger behavioral anomalies in children.',
    sources: ['EFSA', 'FDA', 'FSSAI'],
  },
  'sodium chloride': {
    category: 'Mineral / Salt',
    safetyLevel: 'CAUTION',
    reason: 'Excessive consumption directly increases cardiovascular / blood pressure risks.',
    explanation: 'High salt consumption causes fluid retention, elevating average arterial blood pressure and long-term risk of stroke or heart attack.',
    sources: ['WHO', 'ICMR'],
  },
  'refined wheat flour': {
    category: 'Grain',
    safetyLevel: 'CAUTION',
    reason: 'High glycemic index, lacks healthy dietary fiber.',
    explanation: 'Finely milled wheat endosperm with protective bran and nutrient-dense germ removed. Rapid digestion contributes to visceral fat accumulation and glycemic spikes.',
    sources: ['ICMR', 'WHO'],
  },
  'caffeine': {
    category: 'Stimulant',
    safetyLevel: 'CAUTION',
    reason: 'CNS stimulant. May cause insomnia, tachycardia, and transient anxiety.',
    explanation: 'Rapidly absorbed natural pesticide/stimulant. For adults, safe up to 400mg daily, but requires restricted use in developing children and expectant mothers.',
    sources: ['EFSA', 'FDA'],
  },
  'carrageenan': {
    category: 'Thickener (E407)',
    safetyLevel: 'CAUTION',
    reason: 'May trigger minor colon inflammation or digestive discomfort.',
    explanation: 'Extract of red seaweeds used as thickener. Studies on degraded carrageenan warn of localized stomach bleeding and intestinal ulcerations, although intact carrageenan is globally approved.',
    sources: ['EFSA', 'FDA'],
  },

  // --- COSMETIC INGREDIENTS ---
  'methylparaben': {
    category: 'Preservative',
    safetyLevel: 'CONCERN',
    reason: 'Slight estrogenic activity and potential endocrine disruption.',
    explanation: 'A paraben preservative. Readily absorbed through the skin barrier, mimicking human estrogen. Linked to mild hormonal imbalance and detected in breast tissue biopsy samples.',
    sources: ['EWG', 'EU Scientific Committee on Consumer Safety'],
    hazardScore: 4,
    isEndocrineDisruptor: true,
  },
  'propylparaben': {
    category: 'Preservative',
    safetyLevel: 'HIGH RISK',
    reason: 'Estrogenic interference and endocrine disruption.',
    explanation: 'Studies show Propylparaben displays stronger endocrine disrupting properties than Methylparaben. Banned or strictly limited in products category for target baby areas in the EU.',
    sources: ['EU', 'EWG', 'UNEP'],
    hazardScore: 8,
    isEndocrineDisruptor: true,
  },
  'sodium lauryl sulfate': {
    category: 'Surfactant / Foaming Agent',
    safetyLevel: 'CAUTION',
    reason: 'Known skin irritant that strips skin moisture lipids.',
    explanation: 'SLS. A highly effective surfactant that strips vital natural oils from the skin surface, causing dryness, red skin irritation, and worsening underlying eczema.',
    sources: ['CIR', 'EWG'],
    hazardScore: 3,
  },
  'sodium laureth sulfate': {
    category: 'Surfactant / Foaming Agent',
    safetyLevel: 'CAUTION',
    reason: 'Potential trace contamination with carcinogenic 1,4-dioxane.',
    explanation: 'SLES. Formed via chemical ethoxylation to be gentler than SLS. However, ethoxylation can leave residual traces of 1,4-dioxane (a suspected liver carcinogen) if purification is imperfect.',
    sources: ['FDA', 'EWG'],
    hazardScore: 3,
  },
  'fragrance': {
    category: 'Scent Additive',
    safetyLevel: 'CONCERN',
    reason: 'An umbrella term for thousands of unlisted chemical components, causing contact allergy.',
    explanation: 'Generic term shielding proprietary formulas. Typically conceals phthalates (endocrine disruptors) and volatile compounds highly correlated with contact dermatitis and asthma.',
    sources: ['EU CosIng', 'EWG'],
    hazardScore: 5,
  },
  'alcohol denat': {
    category: 'Solvent / Viscosity',
    safetyLevel: 'CAUTION',
    reason: 'Drying solvent that damages the skin acid mantle.',
    explanation: 'Denatured ethanol. Evaporates quickly to leave a dry, matte texture. Unfortunately, it strips crucial surface lipids, causing cellular stress and chronic irritation in dry types.',
    sources: ['CIR', 'EWG'],
    hazardScore: 3,
  },
  'retinol': {
    category: 'Active Ingredient (Vitamin A)',
    safetyLevel: 'CAUTION',
    reason: 'Highly effective cell communicator but active skin sensitizer.',
    explanation: 'Speeds skin cell turnover to reduce acne and wrinkles. Can cause extreme peeling, dry skin, and redness when first formulated, and must be strictly avoided by pregnant individuals due to embryopathy risk.',
    sources: ['EWG', 'SCCS'],
    hazardScore: 6,
  },
  'oxybenzone': {
    category: 'Chemical UV Filter',
    safetyLevel: 'HIGH RISK',
    reason: 'Strong endocrine disruptor and chemical bleaching threat to coral reefs.',
    explanation: 'Benzophenone-3. Rapidly passes skin into bloodstreams. Mimics estrogen, interacts with thyroid receptors, and is banned in Hawaii due to severe bleaching effects on coral reefs.',
    sources: ['FDA', 'EWG', 'EU'],
    hazardScore: 8,
    isEndocrineDisruptor: true,
  },
  'octinoxate': {
    category: 'Chemical UV Filter',
    safetyLevel: 'CONCERN',
    reason: 'Hormonal disruptor that mimics estrogen pathway.',
    explanation: 'Unstable under sunlight. Readily absorbed by dermal layers. Multiple laboratory biological assays show clear endocrine activity targeting hormone balances.',
    sources: ['EU CosIng', 'EWG'],
    hazardScore: 6,
    isEndocrineDisruptor: true,
  },
  'triclosan': {
    category: 'Antimicrobial Agent',
    safetyLevel: 'HIGH RISK',
    reason: 'Banned in US OTC handwashes; linked to thyroid issues and antibiotic resistance.',
    explanation: 'Banned in the US for over-the-counter consumer soaps in 2016. Endocrine disruptor affecting thyroid metabolism and contributes significantly to bacterial resistance strains.',
    sources: ['FDA', 'EU', 'EWG'],
    hazardScore: 7,
    isEndocrineDisruptor: true,
  },
  'coal tar': {
    category: 'Anti-Dandruff / Colorant',
    safetyLevel: 'HIGH RISK',
    reason: 'Known human carcinogen. Banned in EU cosmetic products.',
    explanation: 'Byproduct of bituminous coal processing. Contains polycyclic aromatic hydrocarbons (PAHs), which are recognized human carcinogens. Banned in Europe but permitted in US anti-dandruff shampoos in trace loads.',
    sources: ['EU', 'IARC', 'EWG'],
    hazardScore: 10,
    bannedIn: ['EU'],
  },
  'formaldehyde': {
    category: 'Preservative',
    safetyLevel: 'HIGH RISK',
    reason: 'Known human respiratory and contact carcinogen. Banned in EU.',
    explanation: 'Highly reactive gas. Extremely allergenic and classified by IARC as a human carcinogen. Mostly replaced by formaldehyde-releasing preservatives, but still banned in direct formulations in the EU.',
    sources: ['IARC', 'EU', 'FDA'],
    hazardScore: 10,
    bannedIn: ['EU'],
  },
  'quaternium-15': {
    category: 'Preservative (Formaldehyde Donor)',
    safetyLevel: 'HIGH RISK',
    reason: 'Releases carcinogenic formaldehyde slowly to preserve formula.',
    explanation: 'Slowly releases toxic formaldehyde into the formula over time. Highly sensitizing preservative banned under modern European cosmetic standards.',
    sources: ['EU', 'SCCS', 'EWG'],
    hazardScore: 7,
    bannedIn: ['EU'],
  },
  'hydroquinone': {
    category: 'Skin Lightening Agent',
    safetyLevel: 'HIGH RISK',
    reason: 'Skin ochronosis threat and suspected carcinogenicity. Banned in EU OTC.',
    explanation: 'Banned for OTC dermal lighting in EU and restricted heavily in USA. High concentrations trigger ochronosis (persistent blue-black skin pigmentation) and deep epidermal thinning.',
    sources: ['EU', 'FDA', 'EWG'],
    hazardScore: 9,
    bannedIn: ['EU'],
  },
  'toluene': {
    category: 'Solvent (Nail Products)',
    safetyLevel: 'HIGH RISK',
    reason: 'Systemic neurodevelopmental toxin and respiratory hazard.',
    explanation: 'Volatile petrochemical solvent in nail polishes and glues. Can damage liver, kidneys, and nervous systems under continuous exposure. Teratogenic and restricted heavily.',
    sources: ['EWG', 'EPA', 'FDA'],
    hazardScore: 9,
  },
  'dibutyl phthalate': {
    category: 'Plasticizer (Nail Products)',
    safetyLevel: 'HIGH RISK',
    reason: 'Reproductive and developmental toxin. Estrogens / Androgens disruptor.',
    explanation: 'Phthalate plasticizer banned in EU nail products. Linked to testicular dystrophy and male dynamic reproductive birth anomalies.',
    sources: ['EU', 'EPA', 'EWG'],
    hazardScore: 9,
    bannedIn: ['EU'],
  },
};

// Global list of banned ingredients based on India (FSSAI) and International standards
export const BANNED_INGREDIENTS_LIST: { name: string; category: string; bannedIn: string[]; reason: string; since?: string; type: 'food' | 'cosmetic' }[] = [
  { name: 'Titanium Dioxide (E171)', category: 'Food Colorant', bannedIn: ['EU'], reason: 'Genotoxicity and lack of safety established in accumulating in DNA cells.', since: '2022', type: 'food' },
  { name: 'Potassium Bromate', category: 'Flour Improver', bannedIn: ['India', 'EU', 'Canada'], reason: 'Carcinogenic food additive banned in bread processing by FSSAI in 2016.', since: '2016', type: 'food' },
  { name: 'BHA (Butylated Hydroxyanisole)', category: 'Food Preservative', bannedIn: ['EU (Limited)', 'USA (Warnings)'], reason: 'Endocrine disruptor and reasonably anticipated human carcinogen.', since: '2018', type: 'food' },
  { name: 'Cyclamates', category: 'Artificial Sweetener', bannedIn: ['USA'], reason: 'Suspected bladder cancer and toxicity in testicular tissues.', since: '1970', type: 'food' },
  { name: 'Brominated Vegetable Oil (BVO)', category: 'Emulsifier', bannedIn: ['EU', 'India', 'USA (Banned 2024)'], reason: 'Thyroid damage, neurological issues, and organ bromine accumulation.', since: '2024', type: 'food' },
  { name: 'Coal Tar Dyes', category: 'Cosmetic Colorant', bannedIn: ['EU'], reason: 'Contains polycyclic aromatic hydrocarbons (PAHs), heavy carcinogenic risk.', since: '2004', type: 'cosmetic' },
  { name: 'Formaldehyde', category: 'Cosmetic Preservative', bannedIn: ['EU'], reason: 'Recognized direct human carcinogen and high contact allergen.', since: '2019', type: 'cosmetic' },
  { name: 'Dibutyl Phthalate', category: 'Plasticizer', bannedIn: ['EU'], reason: 'Known reproductive toxin and endocrine disruptor.', since: '2004', type: 'cosmetic' },
  { name: 'Isopropylparaben', category: 'Cosmetic Preservative', bannedIn: ['EU'], reason: 'Endocrine disrupting activity and strong estrogenic activity.', since: '2014', type: 'cosmetic' },
  { name: 'Isobutylparaben', category: 'Cosmetic Preservative', bannedIn: ['EU'], reason: 'Hormonal disturbance and baby skin absorption safety lack.', since: '2014', type: 'cosmetic' },
  { name: 'Bithionol', category: 'Antimicrobial', bannedIn: ['USA', 'EU'], reason: 'Causes severe skin photosensitivity and dermal blistering.', since: '1973', type: 'cosmetic' },
  { name: 'Chloroform', category: 'Cosmetic Ingredient', bannedIn: ['USA', 'EU'], reason: 'Liver toxicity, kidney damage and carcinogenic qualities.', since: '1976', type: 'cosmetic' },
  { name: 'Methylene Glycol', category: 'Hair Straighteners', bannedIn: ['EU'], reason: 'Formaldehyde-releasing ingredient creating toxic vapors on high heat.', since: '2022', type: 'cosmetic' },
  { name: 'Hydroquinone', category: 'Skin Bleach', bannedIn: ['EU (OTC)', 'India (OTC)', 'USA (OTC Restricted)'], reason: 'Causes irreversible ochronosis (discoloration) and epidermal damage.', since: '2001', type: 'cosmetic' }
];

// Age Modifier rules
export const AGE_MODIFIERS: Record<AgeGroup, Record<string, SafetyLevel>> = {
  infant: {
    'sugar': 'HIGH RISK',
    'sodium chloride': 'HIGH RISK',
    'msg': 'HIGH RISK',
    'palm oil': 'HIGH RISK',
    'acesulfame potassium': 'HIGH RISK',
    'sucralose': 'HIGH RISK',
    'aspartame': 'HIGH RISK',
    'sodium benzoate': 'HIGH RISK',
    'tartrazine': 'HIGH RISK',
    'allura red': 'HIGH RISK',
    'caffeine': 'HIGH RISK',
    'salicylic acid': 'HIGH RISK',
    'retinol': 'HIGH RISK',
    'glycolic acid': 'HIGH RISK',
  },
  child: {
    'sugar': 'HIGH RISK',
    'sodium chloride': 'CONCERN',
    'msg': 'CAUTION',
    'palm oil': 'CAUTION',
    'tartrazine': 'HIGH RISK',
    'allura red': 'HIGH RISK',
    'sodium benzoate': 'CONCERN',
    'caffeine': 'HIGH RISK',
    'retinol': 'HIGH RISK',
  },
  teenager: {
    'sugar': 'CAUTION',
    'msg': 'CAUTION',
    'caffeine': 'CAUTION',
  },
  adult: {},
  elderly: {
    'sodium chloride': 'HIGH RISK',
    'trans fat': 'HIGH RISK',
    'partially hydrogenated vegetable oil': 'HIGH RISK',
    'palm oil': 'CONCERN',
  },
  pregnant: {
    'caffeine': 'CONCERN',
    'aspartame': 'CONCERN',
    'retinol': 'HIGH RISK',
    'oxybenzone': 'HIGH RISK',
    'octinoxate': 'HIGH RISK',
    'salicylic acid': 'CONCERN',
    'hydroquinone': 'HIGH RISK',
  }
};

// Skin type modifiers for cosmetics
export const SKIN_MODIFIERS: Record<SkinType, Record<string, { level: SafetyLevel; reason: string }>> = {
  sensitive: {
    'alcohol denat': { level: 'HIGH RISK', reason: 'Strips surface lipids and triggers inflammation on sensitive types.' },
    'fragrance': { level: 'HIGH RISK', reason: 'Primary contact allergen responsible for dermal swelling and redness.' },
    'sodium lauryl sulfate': { level: 'HIGH RISK', reason: 'Aggressive surfactant that severely compromises delicate skin barriers.' },
    'salicylic acid': { level: 'CAUTION', reason: 'Active beta hydroxy acid that can irritate highly sensitive barriers.' },
    'retinol': { level: 'CONCERN', reason: 'High cell turnover rate causes dynamic peeling and irritation on thin skin.' },
  },
  dry: {
    'alcohol denat': { level: 'HIGH RISK', reason: 'Evaporates skin moisture, accelerating severe cracking and flaking.' },
    'sodium lauryl sulfate': { level: 'CONCERN', reason: 'Detergents remove rare lipid sebum, stripping dry cells of barrier protection.' },
  },
  oily: {
    'coconut oil': { level: 'CONCERN', reason: 'Highly comedogenic (rating 4). Rapidly clogs pores and feeds acne bacteria.' },
    'shea butter': { level: 'CAUTION', reason: 'Rich occlusive heavy butter that can weigh down oily complexion types.' },
  },
  combination: {
    'coconut oil': { level: 'CAUTION', reason: 'May clog pores in oily regions (T-zone).' }
  },
  normal: {}
};

// Comedogenic database (ratings 0-5)
export const COMEDOGENIC_RATING: Record<string, number> = {
  'coconut oil': 4,
  'shea butter': 2,
  'mineral oil': 0,
  'petrolatum': 0,
  'isopropy lmyristate': 5,
  'isopropyl palmitate': 4,
  'lanolin': 3,
  'palm oil': 4,
  'sweet almond oil': 2,
  'jojoba oil': 2,
  'avocado oil': 3,
  'olive oil': 2,
  'castor oil': 1,
  'argan oil': 0,
  'salicylic acid': 0,
  'retinol': 0,
  'glycerin': 0,
  'dimethicone': 1,
};

// Core Ingredient Scoring Function
export function scoreIngredient(name: string, type: 'food' | 'cosmetic', profile?: HealthProfile): IngredientAnalysis {
  const normName = name.toLowerCase().trim();
  
  // Find match in our ingredient dictionary
  let matchedKey = Object.keys(INGREDIENT_DICT).find(key => 
    normName === key || normName.includes(key) || key.includes(normName)
  );

  let category = type === 'food' ? 'Additive / General' : 'Cosmetic Ingredient';
  let safetyLevel: SafetyLevel = 'SAFE';
  let reason = 'Believed safe at standard concentrations.';
  let explanation = 'Commonly used stabilizer, nutrient, or structural compound with no major hazard flags registered in primary medical evaluations.';
  let sources = ['FDA', 'EFSA', 'FSSAI'];
  let bannedIn: string[] | undefined = undefined;
  let hazardScore: number | undefined = undefined;
  let comedogenicRating: number | undefined = undefined;
  let isEndocrineDisruptor: boolean | undefined = undefined;

  // Exact or pattern match found in dictionary
  if (matchedKey) {
    const defaultData = INGREDIENT_DICT[matchedKey];
    category = defaultData.category;
    safetyLevel = defaultData.safetyLevel;
    reason = defaultData.reason;
    explanation = defaultData.explanation;
    sources = defaultData.sources;
    bannedIn = defaultData.bannedIn;
    hazardScore = defaultData.hazardScore;
    isEndocrineDisruptor = defaultData.isEndocrineDisruptor;
  }

  // Check from absolute banned static list
  const bannedRecord = BANNED_INGREDIENTS_LIST.find(item => 
    normName.includes(item.name.toLowerCase().split('(')[0].trim()) || 
    item.name.toLowerCase().includes(normName)
  );
  if (bannedRecord) {
    safetyLevel = 'HIGH RISK';
    reason = `🚫 BANNED: Banned in ${bannedRecord.bannedIn.join(', ')}. ${bannedRecord.reason}`;
    bannedIn = bannedRecord.bannedIn;
  }

  // Cosmetics properties
  if (type === 'cosmetic') {
    // Lookup comedogenic rating
    const comedoMatch = Object.keys(COMEDOGENIC_RATING).find(key => normName.includes(key));
    if (comedoMatch) {
      comedogenicRating = COMEDOGENIC_RATING[comedoMatch];
    }
  }

  // PERSONALIZATION MODIFIERS (Based on Onboarding Health Profile)
  if (profile) {
    // 1. Allergic trigger check
    const allergenMatch = profile.allergies.find(allergy => {
      const a = allergy.toLowerCase();
      // Match gluten, dairy, peanuts, soy, eggs, tree nuts, shellfish, sesame
      if (a === 'gluten' && (normName.includes('wheat') || normName.includes('gluten') || normName.includes('barley') || normName.includes('flour') || normName.includes('bread'))) return true;
      if (a === 'dairy' && (normName.includes('milk') || normName.includes('dairy') || normName.includes('lactose') || normName.includes('whey') || normName.includes('butter') || normName.includes('cheese') || normName.includes('casein'))) return true;
      if (a === 'peanuts' && (normName.includes('peanut') || normName.includes('groundnut'))) return true;
      if (a === 'soy' && (normName.includes('soy') || normName.includes('lecithin'))) return true;
      if (a === 'eggs' && (normName.includes('egg') || normName.includes('ovomucoid') || normName.includes('albumin'))) return true;
      if (a === 'shellfish' && (normName.includes('shellfish') || normName.includes('shrimp') || normName.includes('prawn') || normName.includes('crab') || normName.includes('lobster'))) return true;
      if (a === 'sesame' && (normName.includes('sesame') || normName.includes('til'))) return true;
      return normName.includes(a);
    });

    if (allergenMatch) {
      safetyLevel = 'HIGH RISK';
      reason = `⚠️ ALLERGEN ALERT: Contains your target allergen (${allergenMatch})!`;
      explanation = `Matches your health profile restriction checklist for allergens. Proceeding to consume this poses immediate physical allergy risks.`;
      sources = ['Allergen Guidelines', 'ICMR', 'WHO'];
    }

    // 2. Age group modifier adjustments
    const ageRules = AGE_MODIFIERS[profile.ageGroup];
    if (ageRules && ageRules[matchedKey || normName]) {
      const modifiedLevel = ageRules[matchedKey || normName];
      safetyLevel = getStrongerSafety(safetyLevel, modifiedLevel);
      reason = `Age-category Alert: Evaluated as ${safetyLevel} specifically for ${profile.ageGroup}s. ${reason}`;
    }

    // 3. Diet restrictions checks
    if (profile.dietType === 'vegan') {
      const veganFlags = ['milk', 'dairy', 'whey', 'butter', 'cheese', 'casein', 'honey', 'egg', 'gelatin', 'lard', 'collagen', 'carmine'];
      if (veganFlags.some(flag => normName.includes(flag))) {
        safetyLevel = 'HIGH RISK';
        reason = `🌱 Diet Infraction: Contains animal-derived remnants violating Vegan criteria.`;
      }
    } else if (profile.dietType === 'vegetarian') {
      const vegFlags = ['gelatin', 'lard', 'animal', 'meat', 'beef', 'chicken', 'pork', 'fish', 'carmine'];
      if (vegFlags.some(flag => normName.includes(flag))) {
        safetyLevel = 'HIGH RISK';
        reason = `🥗 Diet Infraction: Contains meat/marine-derived products violating Vegetarian guidelines.`;
      }
    } else if (profile.dietType === 'jain') {
      const jainFlags = ['onion', 'garlic', 'potato', 'carrot', 'radish', 'beetroot', 'turnip', 'yeast', 'gelatin', 'lard', 'meat', 'fish'];
      if (jainFlags.some(flag => normName.includes(flag))) {
        safetyLevel = 'HIGH RISK';
        reason = `☸️ Diet Infraction: Contains root vegetables, yeast, or animal products violating Jain rules.`;
      }
    } else if (profile.dietType === 'diabetic') {
      if (normName === 'sugar' || normName.includes('fructose') || normName.includes('carbohydrate syrup') || normName.includes('corn syrup') || normName.includes('sucrose') || normName.includes('maltodextrin')) {
        safetyLevel = 'HIGH RISK';
        reason = `🩸 glycemic Warning: Elevated hazard score for Diabetics — will trigger rapid glycemic blood swings.`;
      }
    } else if (profile.dietType === 'keto') {
      const carbFlags = ['sugar', 'wheat', 'flour', 'starch', 'rice', 'rice flour', 'fructose', 'corn'];
      if (carbFlags.some(flag => normName.includes(flag))) {
        if (safetyLevel !== 'HIGH RISK') {
          safetyLevel = 'CONCERN';
          reason = `🥑 Keto Warning: High glycemic carbohydrate grain/sweetener, disrupts ketosis state.`;
        }
      }
    }

    // 4. Medical Flags
    if (profile.medicalFlags.includes('Hypertension')) {
      if (normName.includes('salt') || normName === 'sodium chloride' || normName.includes('monosodium')) {
        safetyLevel = 'HIGH RISK';
        reason = `❤️ Hypertension Alert: High sodium ingredients can worsen high blood pressure and cardiac strain.`;
      }
    }
    if (profile.medicalFlags.includes('Diabetes')) {
      if (normName === 'sugar' || normName.includes('corn syrup') || normName.includes('dextrose') || normName.includes('sucrose')) {
        safetyLevel = 'HIGH RISK';
        reason = `🩸 Diabetes Alert: Formulated with ingredients that cause critical blood sugar elevation.`;
      }
    }

    // 5. Skin Profile warnings (Cosmetics specific)
    if (type === 'cosmetic') {
      const skinRules = SKIN_MODIFIERS[profile.skinType];
      if (skinRules && skinRules[matchedKey || normName]) {
        const item = skinRules[matchedKey || normName];
        safetyLevel = getStrongerSafety(safetyLevel, item.level);
        reason = `Skin Profile warning: ${item.reason} ${reason}`;
      }

      // Skin Concern modifiers
      if (profile.skinConcerns.includes('acne')) {
        const comRating = comedogenicRating ?? 0;
        if (comRating >= 3) {
          safetyLevel = 'HIGH RISK';
          reason = `🌋 Acne Alert: Highly comedogenic ingredient (pore-clogging index ${comRating}/5). Likely to trigger breakouts.`;
        } else if (comRating >= 1) {
          safetyLevel = getStrongerSafety(safetyLevel, 'CAUTION');
          reason = `🌋 Comedogenic rating: ${comRating}/5. May trigger bumps in acne-prone sectors.`;
        }
      }
    }
  }

  return {
    name,
    category,
    safetyLevel,
    reason,
    explanation,
    sources,
    bannedIn,
    hazardScore,
    comedogenicRating,
    isEndocrineDisruptor
  };
}

// Return the worst-case safety level
function getStrongerSafety(level1: SafetyLevel, level2: SafetyLevel): SafetyLevel {
  const ranking: Record<SafetyLevel, number> = {
    'SAFE': 0,
    'CAUTION': 1,
    'CONCERN': 2,
    'HIGH RISK': 3
  };
  return ranking[level1] > ranking[level2] ? level1 : level2;
}

// Map rating value for nutrient scales
export function evaluateNutrient(name: string, value: number): 'good' | 'moderate' | 'excess' {
  const n = name.toLowerCase();
  if (n.includes('sugar')) {
    if (value > 15) return 'excess'; // High sugar
    if (value > 5) return 'moderate';
    return 'good';
  }
  if (n.includes('saturated fat') || n.includes('trans fat')) {
    if (value > 5) return 'excess';
    if (value > 1.5) return 'moderate';
    return 'good';
  }
  if (n.includes('sodium') || n.includes('salt')) {
    const sodiumVal = n.includes('salt') ? value / 2.5 : value; // salt to sodium approx
    if (sodiumVal > 0.6) return 'excess';
    if (sodiumVal > 0.12) return 'moderate';
    return 'good';
  }
  if (n.includes('protein') || n.includes('fiber')) {
    if (value > 8) return 'good';
    if (value > 3) return 'moderate';
    return 'moderate';
  }
  return 'good';
}

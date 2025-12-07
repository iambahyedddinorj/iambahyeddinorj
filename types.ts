
export interface DiagnosisResult {
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  possibleCauses: string[];
  repairSteps: string[];
  safetyWarning: string;
}

export interface SearchFormData {
  brand: string;
  model: string;
  type: string;
  errorCode: string;
  // New fields for LED Diagnosis
  isLedDiagnosis?: boolean;
  ledOperationBlinks?: string; // Number of blinks for Operation/Run LED
  ledTimerBlinks?: string;     // Number of blinks for Timer LED
  ledEconomyBlinks?: string;   // Number of blinks for Economy/Defrost LED
}

export interface HistoryItem {
  id: string;
  formData: SearchFormData;
  category: ApplianceCategory; // Added category to history
  result: DiagnosisResult;
  timestamp: number;
}

// New: Global Query Log for Admin
export interface QueryLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  category: ApplianceCategory;
  formData: SearchFormData;
  timestamp: number;
}

// Auth Types
export type UserRole = 'ADMIN' | 'TECHNICIAN' | 'CUSTOMER';
export type UserStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

// New: Appliance Categories
export type ApplianceCategory = 'AC' | 'FRIDGE' | 'WASHING_MACHINE' | 'DISHWASHER' | 'BOILER' | 'OVEN' | 'TV';

export interface User {
  id: string;
  email: string;
  username?: string; // Optional for backward compatibility
  tcNo?: string;     // Optional for backward compatibility
  name: string;
  role: UserRole;
  status: UserStatus;
  permissions: ApplianceCategory[]; // List of allowed categories
  allowedErrorCodes?: string[]; // Specific allowed error codes (e.g. ['E4', 'U0']) - if empty, all allowed
  allowedDeviceTypes?: string[]; // Specific allowed types (e.g. ['Inverter']) - if empty, all allowed
  password?: string;
  createdAt: number;
  queryLimit?: number; // Total allowed queries
  queryUsage?: number; // Current usage count
}

export interface BrandData {
  name: string;
  models: string[];
}

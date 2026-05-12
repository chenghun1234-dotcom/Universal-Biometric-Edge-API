export type SignalType = 'radar' | 'ppg' | 'audio' | 'camera' | 'accelerometer';

export interface BiometricFrame {
  timestamp: number;
  deviceId: string;
  patientId?: string;
  signalType: SignalType;
  rawData: number[];
  samplingRate?: number; // Important for audio/PPG
  zone?: 'bedroom' | 'bathroom' | 'living_room' | 'mobile';
}

export interface BiometricResult {
  heartRate: number;
  respirationRate: number;
  status: 'normal' | 'distress' | 'fall_detected' | 'sleeping' | 'long_inactivity_warning' | 'high_restlessness' | 'coughing_detected';
  emotion: 'calm' | 'agitated' | 'anxious' | 'stressed';
  confidence: number;
  timestamp: number;
  hospitalMetrics: {
    bedsoreRisk: 'low' | 'medium' | 'high';
    deliriumScore: number; // 0-100
    lastMovementMinutes: number;
  };
  hardwareHealth: HardwareHealth;
  respiratorySymptoms: {
    coughCount: number;
    sneezeCount: number;
    wheezingDetected: boolean;
  };
  apneaAnalysis: {
    isEvent: boolean;
    riskScore: number;
  };
  gaitAnalysis?: {
    walkingSpeed: number;
    balanceScore: number;
    frailtyRisk: 'low' | 'medium' | 'high';
  };
  suggestedActions?: string[];
}

export interface HardwareHealth {
  status: 'optimal' | 'maintenance_required' | 'critical';
  snr: number;
  deviceType: string;
  maintenanceReason?: string;
}

export interface PatientBaseline {
  patientId: string;
  name: string;
  baseHeartRate: number;
  baseRespirationRate: number;
  medicalHistory: string; // HL7/FHIR snippet
}

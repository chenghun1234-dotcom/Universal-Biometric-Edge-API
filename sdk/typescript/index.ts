/**
 * Universal Biometric Edge SDK (TypeScript)
 * High-performance, multi-modal biometric data analysis.
 */

export type SignalType = 'radar' | 'ppg' | 'audio' | 'camera' | 'accelerometer';

export interface BiometricFrame {
  deviceId: string;
  signalType: SignalType;
  rawData: number[];
  timestamp?: number;
  samplingRate?: number;
  zone?: string;
}

export interface BiometricResult {
  heartRate: number;
  respirationRate: number;
  status: 'normal' | 'fall_detected' | 'sleeping' | 'coughing_detected' | 'high_restlessness';
  emotion: string;
  confidence: number;
  timestamp: number;
  suggestedActions: string[];
  respiratorySymptoms: {
    coughCount: number;
    wheezingDetected: boolean;
  };
  hardwareHealth: {
    status: string;
    deviceType: string;
    maintenanceReason?: string;
  };
  gaitAnalysis?: {
    walkingSpeed: number;
    balanceScore: number;
    frailtyRisk: string;
  };
}

export class BiometricClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string = "https://non-contact-biometric-api.eieu1234.workers.dev") {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  /**
   * Analyze biometric signals (Audio, Camera, PPG, Radar) in real-time.
   */
  async analyzeVitals(frame: BiometricFrame): Promise<BiometricResult> {
    const response = await fetch(`${this.baseUrl}/analyze/vitals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-RapidAPI-Proxy-Secret': this.apiKey
      },
      body: JSON.stringify({
        timestamp: Date.now(),
        ...frame
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Biometric API Error: ${error.error || response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get device health and connectivity status.
   */
  async getStatus(deviceId: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/status/${deviceId}`, {
      headers: {
        'X-RapidAPI-Proxy-Secret': this.apiKey
      }
    });

    if (!response.ok) {
      throw new Error(`Biometric Status Error: ${response.statusText}`);
    }

    return response.json();
  }
}

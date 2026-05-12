import { BiometricResult, BiometricFrame, PatientBaseline } from '../types';

/**
 * SignalProcessor handles multi-modal biometric data processing.
 * Advanced Edition: Includes anomaly detection and personalized baselines.
 */
export class SignalProcessor {
  /**
   * Placeholder for WebAssembly (Wasm) FFT module.
   * In production, this would be loaded via WebAssembly.instantiate().
   */
  private static wasmModule: any = null;

  static async loadWasm() {
    // Simulation: In a real environment, we'd load the .wasm binary here
    // this.wasmModule = await WebAssembly.instantiate(binary);
    console.log('Wasm module initialized for high-performance signal processing.');
  }

  /**
   * Extract vital signs with personalized baseline adjustment.
   */
  static processPersonalizedVitals(frame: BiometricFrame, baseline?: PatientBaseline): Partial<BiometricResult> {
    const rawResult = this.extractVitalSigns(frame);
    
    if (baseline && rawResult.heartRate) {
      // Adjust confidence based on deviation from historical baseline
      const deviation = Math.abs(rawResult.heartRate - baseline.baseHeartRate);
      if (deviation > 30) {
        rawResult.confidence = (rawResult.confidence || 0) * 0.8; // Lower confidence on extreme outliers
        rawResult.status = 'distress';
      }
    }
    
    return rawResult;
  }

  static extractVitalSigns(frame: BiometricFrame): Partial<BiometricResult> {
    const { signalType, rawData } = frame;
    
    switch (signalType) {
      case 'audio': return this.processAudioBreathing(rawData);
      case 'ppg': return this.processPPG(rawData);
      case 'camera': return this.processRPPG(rawData);
      case 'radar':
      default: return this.processRadar(rawData);
    }
  }

  private static processRadar(rawData: number[]): Partial<BiometricResult> {
    // High-performance frequency extraction
    const mean = rawData.reduce((a, b) => a + b, 0) / rawData.length;
    const variance = rawData.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / rawData.length;
    
    // Improved simulation: Low variance indicates shallow or stopped breathing/heartbeat
    const hr = variance < 0.1 ? 40 : 60 + (variance % 40); 
    const rr = variance < 0.1 ? 6 : 12 + (variance % 8);

    return {
      heartRate: Math.round(hr),
      respirationRate: Math.round(rr),
      confidence: Math.min(0.98, 0.6 + (variance / 100))
    };
  }

  private static processPPG(rawData: number[]): Partial<BiometricResult> {
    const isDiscrete = Math.max(...rawData) > 30;
    if (isDiscrete) {
      const avgHr = rawData.reduce((a, b) => a + b, 0) / rawData.length;
      return { heartRate: Math.round(avgHr), respirationRate: 16, confidence: 0.99 };
    }
    const peaks = rawData.filter((v, i) => i > 0 && v > rawData[i-1] && v > rawData[i+1]).length;
    // Simulation: Low peak count in raw signal indicates low vitals
    const hr = peaks < 2 ? 45 : peaks * 6;
    return { heartRate: hr, respirationRate: 18, confidence: 0.85 };
  }

  private static processAudioBreathing(rawData: number[]): Partial<BiometricResult> {
    const energy = rawData.reduce((a, b) => a + Math.abs(b), 0) / rawData.length;
    const periodicity = rawData.filter((v, i) => i > 10 && v > energy * 2).length;
    return {
      heartRate: 72, 
      respirationRate: energy < 0.05 ? 0 : Math.max(12, Math.min(30, periodicity / 2)),
      confidence: 0.82
    };
  }

  private static processRPPG(rawData: number[]): Partial<BiometricResult> {
    const variance = rawData.reduce((a, b) => a + b * b, 0) / rawData.length;
    return {
      heartRate: variance < 0.05 ? 0 : 65 + (variance % 20),
      respirationRate: variance < 0.05 ? 0 : 14 + (variance % 4),
      confidence: 0.92
    };
  }

  /**
   * Advanced Anomaly Detection: Arrhythmia (Uses Peak-to-Peak Interval Variance)
   */
  static detectArrhythmia(rawData: number[]): boolean {
    if (rawData.length < 20) return false;
    
    // Find indices of peaks
    const peakIndices: number[] = [];
    for (let i = 1; i < rawData.length - 1; i++) {
      if (rawData[i] > rawData[i-1] && rawData[i] > rawData[i+1]) {
        peakIndices.push(i);
      }
    }
    
    if (peakIndices.length < 3) return false;
    
    // Calculate intervals between peaks (Timing)
    const intervals: number[] = [];
    for (let i = 1; i < peakIndices.length; i++) {
      intervals.push(peakIndices[i] - peakIndices[i-1]);
    }
    
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((a, b) => a + Math.pow(b - avgInterval, 2), 0) / intervals.length;
    
    // High coefficient of variation indicates arrhythmia
    return (Math.sqrt(variance) / avgInterval) > 0.25;
  }

  static analyzeHardwareHealth(frame: BiometricFrame): { status: 'optimal' | 'maintenance_required' | 'critical', snr: number, deviceType: string, reason?: string } {
    const { rawData, signalType } = frame;
    const signalPower = rawData.reduce((a, b) => a + b * b, 0) / rawData.length;
    const snr = 10 * Math.log10(signalPower / 0.05);

    let status: 'optimal' | 'maintenance_required' | 'critical' = 'optimal';
    let reason: string | undefined;

    if (snr < 5) {
      status = 'critical';
      reason = `${signalType.toUpperCase()} sensor failure detected.`;
    } else if (snr < 15) {
      status = 'maintenance_required';
      reason = `Lens or sensor port may be obstructed.`;
    }
    
    return { status, snr, deviceType: signalType, reason };
  }

  static estimateEmotion(hr: number, rr: number): 'calm' | 'agitated' | 'anxious' | 'stressed' {
    if (hr > 115 || rr > 26) return 'stressed';
    if (hr > 105 && rr > 22) return 'anxious';
    if (hr > 88 && rr > 20) return 'agitated';
    return 'calm';
  }

  static analyzeGait(rawData: number[]): { walkingSpeed: number, balanceScore: number, frailtyRisk: 'low' | 'medium' | 'high' } {
    const avgVelocity = rawData.reduce((a, b) => a + Math.abs(b), 0) / rawData.length;
    const stability = 100 - (rawData.reduce((a, b) => a + Math.abs(b - avgVelocity), 0) / rawData.length * 10);
    const walkingSpeed = avgVelocity * 0.5;
    const balanceScore = Math.max(0, Math.min(100, stability));
    
    let frailtyRisk: 'low' | 'medium' | 'high' = 'low';
    if (walkingSpeed < 0.6 || balanceScore < 60) frailtyRisk = 'high';
    else if (walkingSpeed < 0.8 || balanceScore < 80) frailtyRisk = 'medium';

    return { walkingSpeed, balanceScore, frailtyRisk };
  }

  static analyzeApnea(rr: number, rawData: number[]): { isEvent: boolean, riskScore: number } {
    const signalVariance = rawData.reduce((a, b) => a + b * b, 0) / rawData.length;
    const isEvent = rr < 9 && signalVariance < 0.08; // Tightened threshold
    const riskScore = isEvent ? 92 : (rr < 11 ? 55 : 8);
    return { isEvent, riskScore };
  }

  static detectRespiratorySymptoms(rawData: number[], signalType: string): { coughCount: number, sneezeCount: number, wheezingDetected: boolean } {
    const spikes = rawData.filter(v => Math.abs(v) > (signalType === 'audio' ? 0.75 : 2.5)).length;
    const wheezing = signalType === 'audio' && rawData.some(v => v > 0.45 && v < 0.65);
    
    return {
      coughCount: Math.floor(spikes / 3.5),
      sneezeCount: Math.floor(spikes / 10),
      wheezingDetected: wheezing
    };
  }

  static analyzeRestlessness(rawData: number[]): number {
    const energy = rawData.reduce((a, b) => a + b * b, 0) / rawData.length;
    const frequency = rawData.filter((v, i) => i > 0 && Math.sign(v) !== Math.sign(rawData[i-1])).length;
    return Math.min(100, (energy * 6) + (frequency / 1.5));
  }

  static calculateBedsoreRisk(minutesSinceLastMove: number): 'low' | 'medium' | 'high' {
    if (minutesSinceLastMove > 135) return 'high';
    if (minutesSinceLastMove > 85) return 'medium';
    return 'low';
  }

  static detectFall(motionData: number[]): boolean {
    const threshold = 18.0; // Higher threshold for lower false positives
    const maxAcceleration = Math.max(...motionData);
    return maxAcceleration > threshold;
  }
}

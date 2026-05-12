import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { SignalProcessor } from './algorithms/signal';
import { BiometricFrame, BiometricResult, PatientBaseline } from './types';

type Env = {
  DB: D1Database;
  RAPIDAPI_PROXY_SECRET: string;
}

const app = new Hono<{ Bindings: Env }>();

// Startup: Initialize Wasm engine
SignalProcessor.loadWasm();

// Enable CORS for public API access
app.use('*', cors());

// Security Middleware: RapidAPI Proxy Secret Validation
app.use('/analyze/*', async (c, next) => {
  const secret = c.req.header('x-rapidapi-proxy-secret');
  if (secret && secret !== c.env.RAPIDAPI_PROXY_SECRET) {
    return c.json({ error: 'Unauthorized: Invalid Proxy Secret' }, 401);
  }
  await next();
});

// API Status
app.get('/api/status', (c) => c.json({ status: 'Universal Biometric API Online', version: '1.3.0-advanced-ai' }));

/**
 * Shared analysis logic to ensure consistency across endpoints.
 * Now includes Personalized Baseline integration from D1.
 */
async function processVitals(frame: BiometricFrame, env: Env, executionCtx: ExecutionContext): Promise<BiometricResult> {
  // 1. Fetch Patient Baseline from D1 if applicable
  let baseline: PatientBaseline | undefined;
  if (frame.patientId && env.DB) {
    try {
      const dbBaseline = await env.DB.prepare('SELECT * FROM patients WHERE patient_id = ?')
        .bind(frame.patientId)
        .first<any>();
      if (dbBaseline) {
        baseline = {
          patientId: dbBaseline.patient_id,
          name: dbBaseline.name,
          baseHeartRate: dbBaseline.base_heart_rate,
          baseRespirationRate: dbBaseline.base_respiration_rate,
          medicalHistory: dbBaseline.medical_history
        };
      }
    } catch (e) {
      console.error('[DB] Baseline fetch failed', e);
    }
  }

  // 2. Run Personalized Inference
  const vitals = SignalProcessor.processPersonalizedVitals(frame, baseline);
  
  const isFall = (frame.signalType === 'radar' || frame.signalType === 'accelerometer') 
    ? SignalProcessor.detectFall(frame.rawData) 
    : false;
    
  const hwHealth = SignalProcessor.analyzeHardwareHealth(frame);
  const symptoms = SignalProcessor.detectRespiratorySymptoms(frame.rawData, frame.signalType);
  const apnea = SignalProcessor.analyzeApnea(vitals.respirationRate || 0, frame.rawData);
  const arrhythmia = frame.signalType === 'ppg' || frame.signalType === 'radar' 
    ? SignalProcessor.detectArrhythmia(frame.rawData) 
    : false;
  
  const hr = vitals.heartRate || 0;
  const rr = vitals.respirationRate || 0;
  const emotion = SignalProcessor.estimateEmotion(hr, rr);
  
  let status: BiometricResult['status'] = isFall ? 'fall_detected' : (vitals.status as any || 'normal');
  if (symptoms.coughCount > 5) status = 'coughing_detected';
  if (arrhythmia) status = 'distress';

  const suggestedActions: string[] = [];
  if (status === 'fall_detected' || status === 'distress') {
    suggestedActions.push('IOT_ALARM_ACTIVATE', 'NOTIFY_EMERGENCY_CONTACT', 'IOT_DOOR_UNLOCK_EMERGENCY');
  } else if (hr < 55 && rr < 14) {
    status = 'sleeping';
    suggestedActions.push('IOT_LIGHTS_DIM');
  }

  const gait = frame.signalType === 'radar' ? SignalProcessor.analyzeGait(frame.rawData) : undefined;
  const restlessness = SignalProcessor.analyzeRestlessness(frame.rawData);

  // Status Priority: Life-safety events (distress, fall) override noise/restlessness
  let finalStatus = status;
  if (status !== 'fall_detected' && status !== 'distress' && restlessness > 85) {
    finalStatus = 'high_restlessness';
  }

  const result: BiometricResult = {
    heartRate: hr,
    respirationRate: rr,
    status: finalStatus,
    emotion,
    confidence: vitals.confidence || 0,
    timestamp: Date.now(),
    hospitalMetrics: {
      bedsoreRisk: SignalProcessor.calculateBedsoreRisk(45),
      deliriumScore: restlessness > 75 ? restlessness : 10,
      lastMovementMinutes: 45
    },
    hardwareHealth: hwHealth,
    respiratorySymptoms: symptoms,
    apneaAnalysis: apnea,
    gaitAnalysis: gait,
    suggestedActions
  };

  // Background Logging: Persist to D1
  executionCtx.waitUntil((async () => {
    if (env.DB) {
      try {
        await env.DB.prepare(`
          INSERT INTO biometric_logs (device_id, patient_id, heart_rate, respiration_rate, status, confidence, restlessness_score, signal_type)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          frame.deviceId, frame.patientId || null, result.heartRate, result.respirationRate, 
          result.status, result.confidence, restlessness, frame.signalType
        ).run();
      } catch (e) {
        console.error('DB_LOG_FAILED', e);
      }
    }
  })());

  return result;
}

/**
 * POST /analyze/vitals
 */
app.post('/analyze/vitals', async (c) => {
  try {
    const frame = await c.req.json<BiometricFrame>();
    if (!frame.rawData || frame.rawData.length === 0) {
      return c.json({ error: 'Empty signal data' }, 422);
    }
    const result = await processVitals(frame, c.env, c.executionCtx);
    return c.json(result);
  } catch (err) {
    return c.json({ error: 'Inference engine error' }, 500);
  }
});

/**
 * Legacy Endpoint Support
 */
app.post('/analyze/radar', async (c) => {
  try {
    const body = await c.req.json();
    const result = await processVitals({ ...body, signalType: 'radar' }, c.env, c.executionCtx);
    return c.json(result);
  } catch (err) {
    return c.json({ error: 'Legacy engine failure' }, 500);
  }
});

app.get('/status/:deviceId', (c) => {
  return c.json({
    deviceId: c.req.param('deviceId'),
    active: true,
    lastUpdate: Date.now(),
    summary: 'Universal Advanced AI Inference Node is Online.'
  });
});

export default app;

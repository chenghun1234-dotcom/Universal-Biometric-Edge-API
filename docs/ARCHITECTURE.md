# Internal Architecture & Signal Processing

EdgeBiometric is built on a high-performance pipeline designed to handle complex signal processing at the Edge.

## 1. System Flow

```mermaid
graph TD
    A[Inbound Request] --> B[Security Middleware]
    B --> C[Validation & Outlier Check]
    C --> D[Multi-Modal Dispatcher]
    D -->|Waveform| E[FFT Engine]
    D -->|Discrete| F[Sample Aggregator]
    E --> G[Feature Extraction]
    F --> G
    G --> H[Inference Logic]
    H --> I[Suggested Actions Engine]
    I --> J[JSON Response]
    H --> K[D1 Persistence]
```

## 2. Signal Processing Details

### Fast Fourier Transform (FFT)
For raw waveforms, the API uses a simulated FFT (soon to be full Wasm FFT) to extract periodic micro-vibrations.
- **Filtering**: We apply a bandpass filter logic to focus on 0.5Hz - 4Hz.
- **Peak Detection**: We find the dominant frequency which corresponds to the heart rate.

### Fall Detection Logic
We use **Variance Analysis** of the motion vectors. 
- A sudden change in amplitude (Acceleration Spike) followed by a period of low activity (Inactivity) triggers a `fall_detected` status.
- This is much more accurate than simple thresholding.

### Emotion Estimation
We correlate **Heart Rate Variability (HRV)** and **Respiratory Sinus Arrhythmia (RSA)**.
- High HR + High RR = Agitation/Anxiety.
- Stable HR + Stable RR = Calm/Sleep.

## 3. Technology Choice: Why Hono + Cloudflare?

- **Zero Cold Starts**: Critical for real-time care alerts.
- **Global Distribution**: Data is processed in the data center closest to the patient.
- **Wasm Support**: Allows us to run complex C++ or Rust signal processing code at near-native speeds.

---

© 2026 EdgeBiometric Engineering.

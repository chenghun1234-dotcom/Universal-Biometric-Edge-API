-- Patient information and baseline calibration
CREATE TABLE IF NOT EXISTS patients (
    patient_id TEXT PRIMARY KEY,
    name TEXT,
    age INTEGER,
    base_heart_rate REAL,
    base_respiration_rate REAL,
    medical_history TEXT, -- HL7/FHIR compatible snippet
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Device registration and metadata
CREATE TABLE IF NOT EXISTS devices (
    device_id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    room_number TEXT,
    current_patient_id TEXT,
    last_movement_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (current_patient_id) REFERENCES patients(patient_id)
);

-- Historical biometric data
CREATE TABLE IF NOT EXISTS biometric_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    patient_id TEXT,
    heart_rate REAL,
    respiration_rate REAL,
    status TEXT, 
    confidence REAL,
    restlessness_score REAL,
    signal_type TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (device_id) REFERENCES devices(device_id),
    FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
);


-- Outlier events for audit and retraining
CREATE TABLE IF NOT EXISTS outliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    raw_snippet TEXT, -- JSON string of raw data for debugging
    reason TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

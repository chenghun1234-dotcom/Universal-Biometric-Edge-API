import Foundation

public enum SignalType: String, Codable {
    case radar, ppg, audio, camera, accelerometer
}

public struct BiometricFrame: Codable {
    public let deviceId: String
    public let signalType: SignalType
    public let rawData: [Double]
    public let samplingRate: Int?
    public let zone: String?
    public let timestamp: Int64

    public init(deviceId: String, signalType: SignalType, rawData: [Double], samplingRate: Int? = nil, zone: String? = nil) {
        self.deviceId = deviceId
        self.signalType = signalType
        self.rawData = rawData
        self.samplingRate = samplingRate
        self.zone = zone
        self.timestamp = Int64(Date().timeIntervalSince1970 * 1000)
    }
}

public struct BiometricResult: Codable {
    public let heartRate: Double
    public let respirationRate: Double
    public let status: String
    public let emotion: String
    public let confidence: Double
    public let timestamp: Int64
    public let hospitalMetrics: HospitalMetrics
    public let hardwareHealth: HardwareHealth
    public let respiratorySymptoms: RespiratorySymptoms
    public let apneaAnalysis: ApneaAnalysis
    public let gaitAnalysis: GaitAnalysis?
    public let suggestedActions: [String]
}

public struct HospitalMetrics: Codable {
    public let bedsoreRisk: String
    public let deliriumScore: Double
    public let lastMovementMinutes: Int
}

public struct HardwareHealth: Codable {
    public let status: String
    public let deviceType: String
    public let maintenanceReason: String?
}

public struct RespiratorySymptoms: Codable {
    public let coughCount: Int
    public let wheezingDetected: Boolean
}

public struct ApneaAnalysis: Codable {
    public let isEvent: Bool
    public let riskScore: Double
}

public struct GaitAnalysis: Codable {
    public let walkingSpeed: Double
    public let balanceScore: Double
    public let frailtyRisk: String
}

public class BiometricClient {
    private let apiKey: String
    private let baseUrl: String

    public init(apiKey: String, baseUrl: String = "https://non-contact-biometric-api.eieu1234.workers.dev") {
        self.apiKey = apiKey
        self.baseUrl = baseUrl
    }

    /**
     * Streams biometric data to the Edge API.
     * Ideal for Apple Watch PPG or iPhone Camera rPPG.
     */
    public func analyzeVitals(frame: BiometricFrame, completion: @escaping (Result<BiometricResult, Error>) -> Void) {
        guard let url = URL(string: "\(baseUrl)/analyze/vitals") else { return }
        
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.addValue("application/json", forHTTPHeaderField: "Content-Type")
        request.addValue(apiKey, forHTTPHeaderField: "X-RapidAPI-Proxy-Secret")

        do {
            request.httpBody = try JSONEncoder().encode(frame)
        } catch {
            completion(.failure(error))
            return
        }

        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error {
                completion(.failure(error))
                return
            }
            
            guard let data = data else { return }
            
            do {
                let result = try JSONDecoder().decode(BiometricResult.self, from: data)
                completion(.success(result))
            } catch {
                completion(.failure(error))
            }
        }.resume()
    }
}

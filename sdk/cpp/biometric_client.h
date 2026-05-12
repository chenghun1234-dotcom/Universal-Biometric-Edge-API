/**
 * @file biometric_client.h
 * @brief Lightweight C++ SDK for Non-contact Biometric API
 * Optimized for resource-constrained devices (ESP32, TI IWR).
 */

#ifndef BIOMETRIC_CLIENT_H
#define BIOMETRIC_CLIENT_H

#include <string>
#include <vector>

namespace BioEdge {

struct AnalysisResult {
    double heartRate;
    double respirationRate;
    std::string status;
    double confidence;
    long long timestamp;
};

class BiometricClient {
public:
    BiometricClient(std::string apiKey, std::string baseUrl = "https://api.edgebiometric.com");
    
    /**
     * @brief Send raw radar data to the edge for analysis.
     * @param deviceId Unique identifier for the sensor.
     * @param rawData Vector of signal amplitudes.
     */
    AnalysisResult analyzeRadar(std::string deviceId, const std::vector<double>& rawData);

private:
    std::string _apiKey;
    std::string _baseUrl;
};

} // namespace BioEdge

#endif // BIOMETRIC_CLIENT_H

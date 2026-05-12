#include "biometric_client.h"
#include <iostream>
#include <vector>

int main() {
    // 1. Initialize the client with RapidAPI Key
    BioEdge::BiometricClient client("YOUR_RAPIDAPI_KEY");

    // 2. Simulate raw radar signal acquisition (e.g., from TI IWR1843)
    std::vector<double> mockRadarData = {0.1, 0.4, 0.9, 1.2, 0.8, 0.3, -0.2, -0.5, 0.1, 0.5};

    std::cout << "Sending raw radar data to EdgeBiometric API..." << std::endl;

    // 3. Request Analysis
    try {
        BioEdge::AnalysisResult result = client.analyzeRadar("device_room_101", mockRadarData);

        // 4. Handle Results
        std::cout << "Analysis Complete:" << std::endl;
        std::cout << " - Heart Rate: " << result.heartRate << " BPM" << std::endl;
        std::cout << " - Status: " << result.status << std::endl;
        
        if (result.status == "fall_detected") {
            std::cout << " [CRITICAL] Fall detected! Triggering local alarm..." << std::endl;
        }
    } catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
    }

    return 0;
}

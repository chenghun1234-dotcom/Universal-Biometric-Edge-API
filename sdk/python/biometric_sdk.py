import requests
import json
import time
from typing import List, Dict, Optional, Any

class EdgeBiometricClient:
    """
    Official Python SDK for EdgeBiometric API.
    A high-performance, non-contact biometric data analysis engine.
    """
    
    def __init__(self, api_key: str, base_url: str = "https://biometric-api.your-domain.workers.dev"):
        self.api_key = api_key
        self.base_url = base_url.rstrip('/')
        self.headers = {
            "Content-Type": "application/json",
            "X-RapidAPI-Proxy-Secret": self.api_key
        }

    def analyze_radar(self, device_id: str, raw_data: List[float], zone: str = "general") -> Dict[str, Any]:
        """
        Sends raw radar signal data to the edge for real-time biometric extraction.
        
        Args:
            device_id: Unique identifier for the radar sensor.
            raw_data: List of normalized radar signal points.
            zone: The physical location of the device (e.g., 'bedroom', 'bathroom').
            
        Returns:
            BiometricResult including heart rate, respiration, status, and suggested IoT actions.
        """
        payload = {
            "deviceId": device_id,
            "rawData": raw_data,
            "timestamp": int(time.time() * 1000),
            "zone": zone
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/analyze/radar",
                headers=self.headers,
                json=payload,
                timeout=5
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            return {"error": str(e), "status": "failed"}

    def get_status(self, device_id: str) -> Dict[str, Any]:
        """
        Checks the historical trend and health status of a specific device.
        """
        try:
            response = requests.get(
                f"{self.base_url}/status/{device_id}",
                headers=self.headers,
                timeout=3
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            return {"error": str(e), "status": "unknown"}

# Example Usage
if __name__ == "__main__":
    # Initialize client (Replace with your actual API key)
    client = EdgeBiometricClient(api_key="your_proxy_secret_here")
    
    # Mock radar signal
    mock_signal = [0.1, 0.12, 0.15, 0.14, 0.11, 0.09, 0.08, 0.1, 0.13, 0.15]
    
    print("--- Analyzing Radar Data ---")
    result = client.analyze_radar("device_001", mock_signal, zone="bedroom")
    print(json.dumps(result, indent=2))

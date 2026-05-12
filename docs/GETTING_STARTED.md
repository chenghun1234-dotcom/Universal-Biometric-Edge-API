# Getting Started with EdgeBiometric API

This guide will walk you through the process of setting up your development environment and making your first API call.

## 1. Setup Your Environment

### Install Node.js and Wrangler
Ensure you have Node.js installed. Then, install the Cloudflare Wrangler CLI globally:
```bash
npm install -g wrangler
```

### Initialize the Project
```bash
# Install local dependencies
npm install
```

## 2. Configure the Database

EdgeBiometric uses Cloudflare D1 for persistent logging.

### Create Local DB
```bash
npx wrangler d1 execute biometric-db --local --file=./schema.sql
```
This creates a local SQLite file in `.wrangler/state/v3/d1`.

## 3. Configure Security

The API is protected by a `X-RapidAPI-Proxy-Secret` header.

### Set Local Secret
Create a `.dev.vars` file in the root directory:
```env
RAPIDAPI_PROXY_SECRET=your_local_test_secret
```

## 4. Run the API

Start the local development server:
```bash
npm run dev
```
The API will be available at `http://127.0.0.1:8788`.

## 5. Make Your First Call

You can use the provided test script or `curl`.

### Using the Python SDK
```python
from sdk.python.biometric_sdk import EdgeBiometricClient

# Initialize with the secret you set in .dev.vars
client = EdgeBiometricClient(
    api_key="your_local_test_secret",
    base_url="http://127.0.0.1:8788"
)

# Send some mock radar data
result = client.analyze_radar("device_01", [0.1, 0.2, 0.15, 0.1, 0.2, 0.1, 0.3, 0.2, 0.1, 0.2])
print(result)
```

## 6. Understanding the Response

The API returns a JSON object with several modules:
- **`heartRate` / `respirationRate`**: The core vitals.
- **`status`**: The primary classification (normal, fall_detected, etc.).
- **`hospitalMetrics`**: Advanced logic for care facilities (Bedsore risk, etc.).
- **`suggestedActions`**: A list of IoT commands you can trigger in your smart home system.

## 7. Troubleshooting

- **500 Error**: Check if the database is initialized. Run the command in step 2.
- **401 Unauthorized**: Ensure your `X-RapidAPI-Proxy-Secret` header matches the environment variable.
- **422 Malformed Signal**: Ensure `rawData` is an array of at least 10 numbers (unless sending discrete HR values).

---

Need more help? Join our [Discord Community](#) or email `support@edgebiometric.com`.

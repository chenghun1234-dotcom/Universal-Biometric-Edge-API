package com.edgebiometric.sdk

import com.google.gson.Gson
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.IOException

enum class SignalType(val value: String) {
    RADAR("radar"),
    PPG("ppg"),
    AUDIO("audio"),
    CAMERA("camera"),
    ACCELEROMETER("accelerometer")
}

data class BiometricFrame(
    val deviceId: String,
    val signalType: String,
    val rawData: List<Double>,
    val samplingRate: Int? = null,
    val zone: String? = null,
    val timestamp: Long = System.currentTimeMillis()
)

data class BiometricResult(
    val heartRate: Double,
    val respirationRate: Double,
    val status: String,
    val emotion: String,
    val confidence: Double,
    val timestamp: Long,
    val hospitalMetrics: HospitalMetrics,
    val hardwareHealth: HardwareHealth,
    val respiratorySymptoms: RespiratorySymptoms,
    val apneaAnalysis: ApneaAnalysis,
    val gaitAnalysis: GaitAnalysis? = null,
    val suggestedActions: List<String>
)

data class HospitalMetrics(
    val bedsoreRisk: String,
    val deliriumScore: Double,
    val lastMovementMinutes: Int
)

data class ApneaAnalysis(
    val isEvent: Boolean,
    val riskScore: Double
)

data class GaitAnalysis(
    val walkingSpeed: Double,
    val balanceScore: Double,
    val frailtyRisk: String
)

data class RespiratorySymptoms(
    val coughCount: Int,
    val wheezingDetected: Boolean
)

data class HardwareHealth(
    val status: String,
    val deviceType: String
)

class BiometricClient(
    private val apiKey: String,
    private val baseUrl: String = "https://non-contact-biometric-api.eieu1234.workers.dev"
) {
    private val client = OkHttpClient()
    private val gson = Gson()
    private val mediaType = "application/json; charset=utf-8".toMediaType()

    /**
     * Sends biometric data (Audio, Camera, PPG) to the Edge API for analysis.
     */
    fun analyzeVitals(frame: BiometricFrame, callback: (Result<BiometricResult>) -> Unit) {
        val json = gson.toJson(frame)
        val body = json.toRequestBody(mediaType)

        val request = Request.Builder()
            .url("$baseUrl/analyze/vitals")
            .post(body)
            .addHeader("X-RapidAPI-Proxy-Secret", apiKey)
            .build()

        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                callback(Result.failure(e))
            }

            override fun onResponse(call: Call, response: Response) {
                val resBody = response.body?.string()
                if (response.isSuccessful && resBody != null) {
                    val result = gson.fromJson(resBody, BiometricResult::class.java)
                    callback(Result.success(result))
                } else {
                    callback(Result.failure(Exception("API Error: ${response.code}")))
                }
            }
        })
    }
}

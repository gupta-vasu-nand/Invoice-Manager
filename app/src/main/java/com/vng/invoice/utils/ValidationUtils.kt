package com.vng.invoice.utils

import android.util.Patterns

object ValidationUtils {

    fun isValidEmail(email: String): Boolean {
        return email.isNotBlank() && Patterns.EMAIL_ADDRESS.matcher(email).matches()
    }

    fun isValidPhone(phone: String): Boolean {
        return phone.isNotBlank() && phone.length >= 10 && phone.all { it.isDigit() }
    }

    fun isValidGST(gst: String): Boolean {
        // GST format: 15 characters - 2 digit state code + 10 digit PAN + 1 entity number + 1 check digit + 1 check digit
        val gstRegex = "^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[Z]{1}[0-9A-Z]{1}$".toRegex()
        return gst.isBlank() || gstRegex.matches(gst)
    }

    fun isValidPAN(pan: String): Boolean {
        // PAN format: 5 letters + 4 numbers + 1 letter
        val panRegex = "^[A-Z]{5}[0-9]{4}[A-Z]{1}$".toRegex()
        return pan.isBlank() || panRegex.matches(pan)
    }

    fun isValidIFSC(ifsc: String): Boolean {
        // IFSC format: 4 letters + 7 alphanumeric
        val ifscRegex = "^[A-Z]{4}0[A-Z0-9]{6}$".toRegex()
        return ifsc.isBlank() || ifscRegex.matches(ifsc)
    }

    fun isValidPIN(pin: String): Boolean {
        return pin.isBlank() || (pin.length == 6 && pin.all { it.isDigit() })
    }

    fun isPositiveNumber(value: Double): Boolean {
        return value > 0
    }

    fun isNonNegativeNumber(value: Double): Boolean {
        return value >= 0
    }

    fun validateItem(description: String, quantity: Double, rate: Double): ValidationResult {
        val errors = mutableListOf<String>()

        if (description.isBlank()) {
            errors.add("Description is required")
        }

        if (quantity <= 0) {
            errors.add("Quantity must be greater than 0")
        }

        if (rate < 0) {
            errors.add("Rate cannot be negative")
        }

        return ValidationResult(
            isValid = errors.isEmpty(),
            errors = errors
        )
    }

    data class ValidationResult(
        val isValid: Boolean,
        val errors: List<String> = emptyList()
    )
}
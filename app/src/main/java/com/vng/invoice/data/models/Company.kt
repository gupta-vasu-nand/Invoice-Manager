package com.vng.invoice.data.models

data class CompanyInfo(
    val name: String,
    val addressLine1: String?,
    val addressLine2: String?,
    val addressLine3: String?,
    val contact: String?,
    val email: String?
)

data class ConsigneeInfo(
    val name: String,
    val address1: String?,
    val address2: String?,
    val address3: String?,
    val gst: String?,
    val state: String?
)
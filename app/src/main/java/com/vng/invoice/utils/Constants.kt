package com.vng.invoice.utils

object Constants {
    const val DATABASE_NAME = "invoice_database"
    const val DATABASE_VERSION = 1

    const val INVOICE_COUNTER_ID = "invoice_counter"
    const val INVOICE_PREFIX = "INV"

    const val MIN_SEARCH_CHARS = 2

    val PAYMENT_MODES = listOf(
        "Cash",
        "Cheque",
        "Bank Transfer",
        "Credit Card",
        "Debit Card",
        "UPI",
        "Other"
    )

    val UNITS = listOf(
        "kg",
        "quintal",
        "g",
        "ton"
    )
}
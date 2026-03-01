package com.vng.invoice.presentation.navigation

import android.net.Uri

sealed class Screen(val route: String) {
    object Home : Screen("home")
    object CreateInvoice : Screen("create_invoice")
    object InvoiceList : Screen("invoice_list")
    object PdfPreview : Screen("pdf_preview/{path}") {
        fun passPath(path: String): String {
            return "pdf_preview/${Uri.encode(path)}"
        }
    }

    object Pdfs : Screen("pdfs")
}
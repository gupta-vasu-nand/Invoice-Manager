package com.vng.invoice.domain.usercases

import android.util.Log
import com.vng.invoice.data.repository.InvoiceRepository
import com.vng.invoice.presentation.screens.pdf.PdfGenerator
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import java.io.File
import javax.inject.Inject

private const val TAG = "ExportInvoiceToPdf"

data class ExportResult(
    val success: Boolean,
    val filePath: String = "",
    val error: String? = null
)

class ExportInvoiceToPdfUseCase @Inject constructor(
    private val repository: InvoiceRepository,
    private val pdfGenerator: PdfGenerator
) {
    suspend operator fun invoke(invoiceNo: String): ExportResult {
        return try {
            Log.d(TAG, "Starting PDF export for invoice: $invoiceNo")

            val invoice = repository.getInvoiceById(invoiceNo)
            if (invoice == null) {
                Log.e(TAG, "Invoice not found: $invoiceNo")
                return ExportResult(false, error = "Invoice not found")
            }

            Log.d(TAG, "Invoice found, generating PDF...")
            val pdfFile: File = pdfGenerator.generateInvoice(invoice)

            Log.d(TAG, "PDF generated at: ${pdfFile.absolutePath}")

            // Verify file was created
            if (!pdfFile.exists()) {
                Log.e(TAG, "PDF file was not created")
                return ExportResult(false, error = "PDF file was not created")
            }

            // Mark as exported in repository (if implemented)
            try {
                repository.markAsExported(invoiceNo, pdfFile.absolutePath)
            } catch (e: Exception) {
                Log.w(TAG, "Failed to mark as exported: ${e.message}")
                // Don't fail the export for this
            }

            ExportResult(true, filePath = pdfFile.absolutePath)
        } catch (e: Exception) {
            Log.e(TAG, "PDF export failed", e)
            ExportResult(false, error = e.message)
        }
    }

    fun generatePdfWithProgress(invoiceNo: String): Flow<ExportProgress> = flow {
        emit(ExportProgress.Started)
        try {
            Log.d(TAG, "Starting PDF generation with progress for: $invoiceNo")

            val invoice = repository.getInvoiceById(invoiceNo)
            if (invoice == null) {
                emit(ExportProgress.Failed("Invoice not found"))
                return@flow
            }

            val pdfFile: File = pdfGenerator.generateInvoice(invoice)

            if (!pdfFile.exists()) {
                emit(ExportProgress.Failed("PDF file was not created"))
                return@flow
            }

            try {
                repository.markAsExported(invoiceNo, pdfFile.absolutePath)
            } catch (e: Exception) {
                Log.w(TAG, "Failed to mark as exported: ${e.message}")
            }

            emit(ExportProgress.Completed(pdfFile.absolutePath))
            emit(ExportProgress.DownloadReady(pdfFile.absolutePath))

        } catch (e: Exception) {
            Log.e(TAG, "PDF generation failed", e)
            emit(ExportProgress.Failed(e.message))
        }
    }
}

sealed class ExportProgress {
    object Started : ExportProgress()
    data class Completed(val filePath: String) : ExportProgress()
    data class Failed(val error: String?) : ExportProgress()
    data class DownloadReady(val filePath: String) : ExportProgress()
}
package com.vng.invoice.presentation.screens.pdf

import android.content.Context
import android.net.Uri
import android.util.Log
import androidx.core.content.FileProvider
import com.itextpdf.html2pdf.HtmlConverter
import com.vng.invoice.data.local.database.entities.ItemEntity
import com.vng.invoice.data.models.InvoiceWithItems
import java.io.File
import java.io.FileOutputStream
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private const val TAG = "PdfGenerator"

class PdfGenerator(
    private val context: Context
) {

    fun generateInvoice(invoice: InvoiceWithItems): File {
        return try {
            // Create PDFs directory in app storage
            val pdfsDir = File(context.getExternalFilesDir(null), "pdfs")
            if (!pdfsDir.exists()) {
                pdfsDir.mkdirs()
            }

            // Generate filename with timestamp to avoid duplicates
            val timestamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.getDefault()).format(Date())
            val fileName = sanitizeFileName("${invoice.invoice.consigneeName}_${invoice.invoice.invoiceNo}_$timestamp.pdf")
            val file = File(pdfsDir, fileName)

            Log.d(TAG, "Creating PDF at: ${file.absolutePath}")
            Log.d(TAG, "Directory writable: ${pdfsDir.canWrite()}")

            // Load HTML template from assets
            val htmlTemplate = loadHtmlTemplate()

            // Replace placeholders with actual data
            val htmlContent = replacePlaceholders(htmlTemplate, invoice)

            // Convert HTML to PDF
            FileOutputStream(file).use { outputStream ->
                HtmlConverter.convertToPdf(htmlContent, outputStream)
            }

            Log.d(TAG, "PDF created successfully: ${file.length()} bytes")
            Log.d(TAG, "PDF exists: ${file.exists()}")

            file
        } catch (e: Exception) {
            Log.e(TAG, "PDF generation failed", e)
            throw e
        }
    }

    fun getUriForFile(file: File): Uri {
        return FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            file
        )
    }

    private fun loadHtmlTemplate(): String {
        return try {
            context.assets.open("invoice.html")
                .bufferedReader()
                .use { it.readText() }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to load HTML template", e)
            throw e
        }
    }

    private fun replacePlaceholders(html: String, invoice: InvoiceWithItems): String {
        var result = html

        // Company Details
        result = result.replace("{{companyName}}", escapeHtml(invoice.invoice.companyName))
        result = result.replace("{{companyAddressLine1}}", escapeHtml(invoice.invoice.companyAddressLine1))
        result = result.replace("{{companyAddressLine2}}", escapeHtml(invoice.invoice.companyAddressLine2 ?: ""))
        result = result.replace("{{companyAddressLine3}}", escapeHtml(invoice.invoice.companyAddressLine3 ?: ""))
        result = result.replace("{{companyContact}}", escapeHtml(invoice.invoice.companyContact))
        result = result.replace("{{companyEmail}}", escapeHtml(invoice.invoice.companyEmail))

        // Consignee Details
        result = result.replace("{{consigneeName}}", escapeHtml(invoice.invoice.consigneeName))
        result = result.replace("{{consigneeAddress1}}", escapeHtml(invoice.invoice.consigneeAddress1))
        result = result.replace("{{consigneeAddress2}}", escapeHtml(invoice.invoice.consigneeAddress2 ?: ""))
        result = result.replace("{{consigneeAddress3}}", escapeHtml(invoice.invoice.consigneeAddress3 ?: ""))
        result = result.replace("{{consigneeGST}}", escapeHtml(invoice.invoice.consigneeGST ?: ""))
        result = result.replace("{{consigneeState}}", escapeHtml(invoice.invoice.consigneeState))

        // Invoice Metadata
        result = result.replace("{{invoiceNo}}", escapeHtml(invoice.invoice.invoiceNo))
        result = result.replace("{{invoiceDate}}", formatDate(invoice.invoice.invoiceDate))
        result = result.replace("{{deliveryNote}}", escapeHtml(invoice.invoice.deliveryNote ?: ""))
        result = result.replace("{{paymentMode}}", escapeHtml(invoice.invoice.paymentMode ?: ""))
        result = result.replace("{{supplierRef}}", escapeHtml(invoice.invoice.supplierRef ?: ""))
        result = result.replace("{{otherReference}}", escapeHtml(invoice.invoice.otherReference ?: ""))
        result = result.replace("{{buyerOrderNo}}", escapeHtml(invoice.invoice.buyerOrderNo ?: ""))
        result = result.replace("{{buyerOrderDate}}", invoice.invoice.buyerOrderDate?.let { formatDate(it) } ?: "")
        result = result.replace("{{dispatchDocNo}}", escapeHtml(invoice.invoice.dispatchDocNo ?: ""))
        result = result.replace("{{dispatchDate}}", invoice.invoice.dispatchDate?.let { formatDate(it) } ?: "")
        result = result.replace("{{transportName}}", escapeHtml(invoice.invoice.transportName ?: ""))
        result = result.replace("{{destination}}", escapeHtml(invoice.invoice.destination ?: ""))
        result = result.replace("{{ewayNumber}}", escapeHtml(invoice.invoice.ewayNumber ?: ""))

        // Items Rows
        val itemsRows = buildItemsRows(invoice.items)
        result = result.replace("{{itemsRows}}", itemsRows)

        // Totals
        val totalQuantity = invoice.items.sumOf { it.quantity }
        result = result.replace("{{totalQuantity}}", formatNumber(totalQuantity))
        result = result.replace("{{totalAmount}}", formatCurrency(invoice.invoice.totalAmount))
        result = result.replace("{{amountInWords}}", escapeHtml(invoice.invoice.amountInWords ?: ""))

        // Tax Details
        result = result.replace("{{vatTin}}", escapeHtml(invoice.invoice.vatTin ?: ""))
        result = result.replace("{{cstNo}}", escapeHtml(invoice.invoice.cstNo ?: ""))
        result = result.replace("{{buyerTin}}", escapeHtml(invoice.invoice.buyerTin ?: ""))

        // Bank Details
        result = result.replace("{{bankName}}", escapeHtml(invoice.invoice.bankName ?: ""))
        result = result.replace("{{bankBranch}}", escapeHtml(invoice.invoice.bankBranch ?: ""))
        result = result.replace("{{bankRTGS}}", escapeHtml(invoice.invoice.bankRTGS ?: ""))
        result = result.replace("{{bankAccountNo}}", escapeHtml(invoice.invoice.bankAccountNo ?: ""))

        return result
    }

    private fun buildItemsRows(items: List<ItemEntity>): String {
        val builder = StringBuilder()
        items.forEachIndexed { index, item ->
            builder.append("""
                <tr>
                    <td class="col-desc">${escapeHtml(item.description)}</td>
                    <td class="col-qty">${formatNumber(item.quantity)}</td>
                    <td class="col-rate">${formatCurrency(item.rate)}</td>
                    <td class="col-unit">${escapeHtml(item.unit)}</td>
                    <td class="col-amt">${formatCurrency(item.amount)}</td>
                </tr>
            """.trimIndent())
        }
        return builder.toString()
    }

    private fun escapeHtml(text: String): String {
        return text
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;")
            .replace("'", "&#39;")
    }

    private fun formatNumber(number: Double): String {
        return if (number == number.toInt().toDouble()) {
            number.toInt().toString()
        } else {
            String.format("%.2f", number)
        }
    }

    private fun formatDate(timestamp: Long): String {
        return SimpleDateFormat("dd/MM/yyyy", Locale.getDefault()).format(Date(timestamp))
    }

    private fun formatCurrency(amount: Double): String {
        return NumberFormat.getCurrencyInstance(Locale("en", "IN"))
            .format(amount)
            .replace("₹", "Rs.")
    }

    private fun sanitizeFileName(name: String): String {
        return name.replace("[^a-zA-Z0-9._-]".toRegex(), "_")
    }

    fun verifyStorage(): Boolean {
        val pdfsDir = File(context.getExternalFilesDir(null), "pdfs")
        return pdfsDir.exists() || pdfsDir.mkdirs()
    }

    fun getAllPdfFiles(): List<File> {
        val pdfsDir = File(context.getExternalFilesDir(null), "pdfs")
        if (!pdfsDir.exists()) {
            return emptyList()
        }
        return pdfsDir.listFiles { file -> file.extension == "pdf" }
            ?.sortedByDescending { it.lastModified() }
            ?.toList() ?: emptyList()
    }

    fun deletePdfFile(file: File): Boolean {
        return try {
            if (file.exists()) {
                file.delete()
            } else {
                false
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to delete PDF", e)
            false
        }
    }
}
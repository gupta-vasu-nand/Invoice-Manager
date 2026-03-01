package com.vng.invoice.presentation.screens.list.components

import android.content.Context
import android.util.Log
import android.widget.Toast
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import com.vng.invoice.data.local.database.entities.InvoiceEntity
import com.vng.invoice.data.local.database.entities.ItemEntity
import com.vng.invoice.data.models.InvoiceWithItems
import com.vng.invoice.presentation.screens.pdf.PdfGenerator

@Composable
fun TestPdfButton() {
    val context = LocalContext.current

    Button(
        onClick = {
            testMinimalPdf(context)
        },
        modifier = Modifier
            .fillMaxWidth()
            .padding(16.dp),
        colors = ButtonDefaults.buttonColors(
            containerColor = MaterialTheme.colorScheme.secondary
        )
    ) {
        Icon(
            Icons.Default.PictureAsPdf,
            contentDescription = null,
            modifier = Modifier.width(18.dp)
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text("TEST PDF GENERATION")
    }
}

fun testMinimalPdf(context: Context) {
    try {
        val currentTime = System.currentTimeMillis()

        // Create minimal test data with all required fields
        val testInvoice = InvoiceEntity(
            invoiceNo = "MIN_TEST_001",
            companyName = "Test Company",
            companyAddressLine1 = "Test Address",
            companyAddressLine2 = "",
            companyAddressLine3 = "",
            companyContact = "1234567890",
            companyEmail = "test@test.com",
            consigneeName = "Test Customer",
            consigneeAddress1 = "Customer Address",
            consigneeAddress2 = "",
            consigneeAddress3 = "",
            consigneeGST = "",
            consigneeState = "Test State",
            invoiceDate = currentTime,
            deliveryNote = "",
            paymentMode = "Cash",
            supplierRef = "",
            otherReference = "",
            buyerOrderNo = "",
            buyerOrderDate = null,
            dispatchDocNo = "",
            dispatchDate = null,
            transportName = "",
            destination = "",
            ewayNumber = "",
            totalAmount = 100.00,
            amountInWords = "One Hundred Rupees",
            vatTin = "",
            cstNo = "",
            buyerTin = "",
            bankName = "",
            bankBranch = "",
            bankRTGS = "",
            bankAccountNo = "",
            totalQuantity = 1.0,  // Added missing field
            pdfPath = "",          // Added missing field
            pdfExported = false,   // Added missing field
            pdfExportedAt = null,  // Added missing field
            createdAt = currentTime, // Added missing field
            updatedAt = currentTime  // Added missing field
        )

        val testItems = listOf(
            ItemEntity(
                id = 1,  // Added missing field
                invoiceId = "",  // Added missing field
                description = "Test Item",
                quantity = 1.0,
                rate = 100.00,
                unit = "PCS",
                amount = 100.00
            )
        )

        val invoiceWithItems = InvoiceWithItems(testInvoice, testItems)
        val pdfGenerator = PdfGenerator(context)
        val pdfFile = pdfGenerator.generateInvoice(invoiceWithItems)

        Log.d("TEST_PDF", "SUCCESS! File: ${pdfFile.absolutePath}")
        Log.d("TEST_PDF", "File size: ${pdfFile.length()} bytes")
        Log.d("TEST_PDF", "File exists: ${pdfFile.exists()}")

        Toast.makeText(context, "PDF Generated: ${pdfFile.name}", Toast.LENGTH_LONG).show()

    } catch (e: Exception) {
        Log.e("TEST_PDF", "FAILED!", e)
        e.printStackTrace()
        Toast.makeText(context, "Failed: ${e.message}", Toast.LENGTH_LONG).show()
    }
}
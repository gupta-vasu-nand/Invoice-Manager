package com.vng.invoice.data.models

import androidx.room.Embedded
import androidx.room.Relation
import com.vng.invoice.data.local.database.entities.InvoiceEntity
import com.vng.invoice.data.local.database.entities.ItemEntity

data class InvoiceWithItems(
    @Embedded val invoice: InvoiceEntity,
    @Relation(
        parentColumn = "invoiceNo",
        entityColumn = "invoiceId"
    )
    val items: List<ItemEntity>
)

data class Invoice(
    val invoiceNo: String,
    val companyDetails: CompanyDetails,
    val consigneeDetails: ConsigneeDetails,
    val metadata: InvoiceMetadata,
    val items: List<Item>,
    val totals: Totals,
    val taxDetails: TaxDetails,
    val bankDetails: BankDetails,
    val pdfInfo: PdfInfo,
    val timestamps: Timestamps
)

data class CompanyDetails(
    val name: String,
    val addressLine1: String,
    val addressLine2: String,
    val addressLine3: String,
    val contact: String,
    val email: String
)

data class ConsigneeDetails(
    val name: String,
    val address1: String,
    val address2: String,
    val address3: String,
    val gst: String,
    val state: String
)

data class InvoiceMetadata(
    val invoiceDate: Long,
    val deliveryNote: String,
    val paymentMode: String,
    val supplierRef: String,
    val otherReference: String,
    val buyerOrderNo: String,
    val buyerOrderDate: Long?,
    val dispatchDocNo: String,
    val dispatchDate: Long?,
    val transportName: String,
    val destination: String,
    val ewayNumber: String
)

data class Totals(
    val totalQuantity: Double,
    val totalAmount: Double,
    val amountInWords: String
)

data class TaxDetails(
    val vatTin: String,
    val cstNo: String,
    val buyerTin: String
)

data class BankDetails(
    val bankName: String,
    val bankBranch: String,
    val bankRTGS: String,
    val bankAccountNo: String
)

data class PdfInfo(
    val pdfPath: String,
    val pdfExported: Boolean,
    val pdfExportedAt: Long?
)

data class Timestamps(
    val createdAt: Long,
    val updatedAt: Long
)
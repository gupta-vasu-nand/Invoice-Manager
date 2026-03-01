package com.vng.invoice.data.local.database.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "invoices")
data class InvoiceEntity(
    @PrimaryKey
    val invoiceNo: String,

    // Company Details
    val companyName: String,
    val companyAddressLine1: String,
    val companyAddressLine2: String,
    val companyAddressLine3: String,
    val companyContact: String,
    val companyEmail: String,

    // Consignee Details
    val consigneeName: String,
    val consigneeAddress1: String,
    val consigneeAddress2: String,
    val consigneeAddress3: String,
    val consigneeGST: String,
    val consigneeState: String,

    // Invoice Metadata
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
    val ewayNumber: String,

    // Totals
    val totalQuantity: Double,
    val totalAmount: Double,
    val amountInWords: String,

    // Tax Details
    val vatTin: String,
    val cstNo: String,
    val buyerTin: String,

    // Bank Details
    val bankName: String,
    val bankBranch: String,
    val bankRTGS: String,
    val bankAccountNo: String,

    // PDF Tracking
    val pdfPath: String,
    val pdfExported: Boolean,
    val pdfExportedAt: Long?,

    // Timestamps
    val createdAt: Long,
    val updatedAt: Long
)
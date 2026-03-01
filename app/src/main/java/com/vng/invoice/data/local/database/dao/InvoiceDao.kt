package com.vng.invoice.data.local.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.Query
import androidx.room.Transaction
import androidx.room.Update
import com.vng.invoice.data.local.database.entities.InvoiceEntity
import com.vng.invoice.data.local.database.entities.ItemEntity
import com.vng.invoice.data.models.CompanyInfo
import com.vng.invoice.data.models.ConsigneeInfo
import com.vng.invoice.data.models.InvoiceWithItems
import kotlinx.coroutines.flow.Flow

@Dao
interface InvoiceDao {
    @Insert
    suspend fun insertInvoice(invoice: InvoiceEntity)

    @Insert
    suspend fun insertItems(items: List<ItemEntity>)

    @Transaction
    @Query("SELECT * FROM invoices ORDER BY createdAt DESC")
    fun getAllInvoices(): Flow<List<InvoiceWithItems>>

    @Transaction
    @Query("SELECT * FROM invoices WHERE invoiceNo = :invoiceNo")
    suspend fun getInvoiceById(invoiceNo: String): InvoiceWithItems?

    @Transaction
    @Query("SELECT * FROM invoices ORDER BY createdAt DESC LIMIT 1")
    suspend fun getLastInvoice(): InvoiceWithItems?

    @Query("""
        SELECT DISTINCT 
            companyName as name, 
            companyAddressLine1 as addressLine1, 
            companyAddressLine2 as addressLine2, 
            companyAddressLine3 as addressLine3, 
            companyContact as contact, 
            companyEmail as email 
        FROM invoices 
        WHERE companyName LIKE :search 
        ORDER BY createdAt DESC
    """)
    fun searchCompanies(search: String): Flow<List<CompanyInfo>>

    @Query("""
        SELECT DISTINCT 
            consigneeName as name, 
            consigneeAddress1 as address1, 
            consigneeAddress2 as address2, 
            consigneeAddress3 as address3, 
            consigneeGST as gst, 
            consigneeState as state 
        FROM invoices 
        WHERE consigneeName LIKE :search 
        ORDER BY createdAt DESC
    """)
    fun searchConsignees(search: String): Flow<List<ConsigneeInfo>>

    @Update
    suspend fun updateInvoice(invoice: InvoiceEntity)

    @Query("UPDATE invoices SET pdfExported = 1, pdfExportedAt = :timestamp, pdfPath = :path WHERE invoiceNo = :invoiceNo")
    suspend fun markAsExported(invoiceNo: String, timestamp: Long, path: String)

    @Query("SELECT * FROM invoices WHERE pdfExported = 0")
    suspend fun getUnExportedInvoices(): List<InvoiceEntity>

    @Transaction
    suspend fun insertInvoiceWithItems(invoice: InvoiceEntity, items: List<ItemEntity>) {
        insertInvoice(invoice)
        insertItems(items)
    }

    @Transaction
    @Query("SELECT * FROM invoices ORDER BY invoiceDate DESC LIMIT :limit")
    suspend fun getRecentInvoices(limit: Int): List<InvoiceWithItems>

    @Transaction
    @Query("""
        SELECT * FROM invoices 
        WHERE consigneeName LIKE :query 
           OR invoiceNo LIKE :query 
           OR buyerOrderNo LIKE :query
        ORDER BY invoiceDate DESC
    """)
    suspend fun searchInvoices(query: String): List<InvoiceWithItems>

    @Query("SELECT COUNT(*) FROM invoices")
    suspend fun getTotalInvoicesCount(): Int

    @Transaction
    @Query("SELECT * FROM invoices ORDER BY invoiceDate DESC")
    suspend fun getAllInvoicesSync(): List<InvoiceWithItems>

    @Query("SELECT COUNT(*) FROM invoices WHERE invoiceDate BETWEEN :startDate AND :endDate")
    suspend fun getInvoicesCountBetween(startDate: Long, endDate: Long): Int

}
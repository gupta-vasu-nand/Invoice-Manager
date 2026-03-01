package com.vng.invoice.data.repository

import android.os.Build
import androidx.annotation.RequiresApi
import com.vng.invoice.data.local.database.dao.CounterDao
import com.vng.invoice.data.local.database.dao.InvoiceDao
import com.vng.invoice.data.local.database.entities.InvoiceEntity
import com.vng.invoice.data.local.database.entities.ItemEntity
import com.vng.invoice.data.models.CompanyInfo
import com.vng.invoice.data.models.ConsigneeInfo
import com.vng.invoice.data.models.InvoiceWithItems
import com.vng.invoice.data.models.Item
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import java.io.File
import java.time.Year
import java.util.Calendar
import java.util.Date
import javax.inject.Inject
import javax.inject.Singleton

interface InvoiceRepository {
    suspend fun saveInvoice(invoice: InvoiceEntity, items: List<Item>)
    fun getAllInvoices(): Flow<List<InvoiceWithItems>>
    suspend fun getInvoiceById(invoiceNo: String): InvoiceWithItems?
    suspend fun getLastInvoice(): InvoiceWithItems?
    fun searchCompanies(search: String): Flow<List<CompanyInfo>>
    fun searchConsignees(search: String): Flow<List<ConsigneeInfo>>
    suspend fun updateInvoice(invoice: InvoiceEntity)
    suspend fun markAsExported(invoiceNo: String, path: String)
    suspend fun getUnExportedInvoices(): List<InvoiceEntity>
    suspend fun getNextInvoiceNumber(): String

    // New functions for dashboard
    suspend fun getRecentInvoices(limit: Int): List<InvoiceWithItems>
    suspend fun searchInvoices(query: String): List<InvoiceWithItems>
    suspend fun getTotalInvoicesCount(): Int
    suspend fun getTotalAmount(): Double
    suspend fun getThisMonthInvoicesCount(): Int
}

@Singleton
class InvoiceRepositoryImpl @Inject constructor(
    private val invoiceDao: InvoiceDao,
    private val counterDao: CounterDao
) : InvoiceRepository {

    override suspend fun saveInvoice(invoice: InvoiceEntity, items: List<Item>) {
        val itemEntities = items.mapIndexed { _, item ->
            ItemEntity(
                invoiceId = invoice.invoiceNo,
                description = item.description,
                quantity = item.quantity,
                rate = item.rate,
                unit = item.unit,
                amount = item.amount
            )
        }
        invoiceDao.insertInvoiceWithItems(invoice, itemEntities)
    }

    override fun getAllInvoices(): Flow<List<InvoiceWithItems>> =
        invoiceDao.getAllInvoices()

    override suspend fun getInvoiceById(invoiceNo: String): InvoiceWithItems? =
        invoiceDao.getInvoiceById(invoiceNo)

    override suspend fun getLastInvoice(): InvoiceWithItems? =
        invoiceDao.getLastInvoice()

    override fun searchCompanies(search: String): Flow<List<CompanyInfo>> =
        invoiceDao.searchCompanies(search)

    override fun searchConsignees(search: String): Flow<List<ConsigneeInfo>> =
        invoiceDao.searchConsignees(search)

    override suspend fun updateInvoice(invoice: InvoiceEntity) =
        invoiceDao.updateInvoice(invoice)

    override suspend fun markAsExported(invoiceNo: String, path: String) {
        invoiceDao.markAsExported(invoiceNo, System.currentTimeMillis(), path)
    }

    override suspend fun getUnExportedInvoices(): List<InvoiceEntity> =
        invoiceDao.getUnExportedInvoices()

    @RequiresApi(Build.VERSION_CODES.O)
    override suspend fun getNextInvoiceNumber(): String {
        val sequence = counterDao.incrementAndGet()
        val year = Year.now().value.toString().takeLast(2)
        return "INV${year}${String.format("%04d", sequence)}"
    }

    // New implementations
    override suspend fun getRecentInvoices(limit: Int): List<InvoiceWithItems> =
        invoiceDao.getRecentInvoices(limit)

    override suspend fun searchInvoices(query: String): List<InvoiceWithItems> =
        invoiceDao.searchInvoices("%$query%")

    override suspend fun getTotalInvoicesCount(): Int =
        invoiceDao.getTotalInvoicesCount()

    override suspend fun getTotalAmount(): Double {
        val invoices = invoiceDao.getAllInvoicesSync()
        return invoices.sumOf { it.invoice.totalAmount }
    }

    override suspend fun getThisMonthInvoicesCount(): Int {
        val calendar = Calendar.getInstance()
        val startOfMonth = getStartOfMonth(calendar.timeInMillis)
        val endOfMonth = getEndOfMonth(calendar.timeInMillis)
        return invoiceDao.getInvoicesCountBetween(startOfMonth, endOfMonth)
    }

    private fun getStartOfMonth(timestamp: Long): Long {
        val calendar = Calendar.getInstance().apply {
            timeInMillis = timestamp
            set(Calendar.DAY_OF_MONTH, 1)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        return calendar.timeInMillis
    }

    private fun getEndOfMonth(timestamp: Long): Long {
        val calendar = Calendar.getInstance().apply {
            timeInMillis = timestamp
            set(Calendar.DAY_OF_MONTH, getActualMaximum(Calendar.DAY_OF_MONTH))
            set(Calendar.HOUR_OF_DAY, 23)
            set(Calendar.MINUTE, 59)
            set(Calendar.SECOND, 59)
            set(Calendar.MILLISECOND, 999)
        }
        return calendar.timeInMillis
    }
}
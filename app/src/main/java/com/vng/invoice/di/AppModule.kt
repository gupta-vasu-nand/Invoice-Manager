package com.vng.invoice.di

import android.content.Context
import androidx.room.Room
import com.vng.invoice.data.local.database.InvoiceDatabase
import com.vng.invoice.data.local.database.dao.CounterDao
import com.vng.invoice.data.local.database.dao.InvoiceDao
import com.vng.invoice.data.repository.InvoiceRepository
import com.vng.invoice.data.repository.InvoiceRepositoryImpl
import com.vng.invoice.domain.usercases.CalculateTotalsUseCase
import com.vng.invoice.domain.usercases.ConvertAmountToWordsUseCase
import com.vng.invoice.domain.usercases.ExportInvoiceToPdfUseCase
import com.vng.invoice.domain.usercases.GenerateInvoiceNumberUseCase
import com.vng.invoice.presentation.screens.pdf.PdfGenerator
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides
    @Singleton
    fun provideInvoiceDatabase(
        @ApplicationContext context: Context
    ): InvoiceDatabase {
        return Room.databaseBuilder(
            context,
            InvoiceDatabase::class.java,
            "invoice_database"
        ).build()
    }

    @Provides
    @Singleton
    fun provideInvoiceDao(
        database: InvoiceDatabase
    ): InvoiceDao = database.invoiceDao()

    @Provides
    @Singleton
    fun provideCounterDao(
        database: InvoiceDatabase
    ): CounterDao = database.counterDao()

    @Provides
    @Singleton
    fun provideInvoiceRepository(
        invoiceDao: InvoiceDao,
        counterDao: CounterDao
    ): InvoiceRepository {
        return InvoiceRepositoryImpl(invoiceDao, counterDao)
    }

    @Provides
    @Singleton
    fun providePdfGenerator(
        @ApplicationContext context: Context
    ): PdfGenerator {
        return PdfGenerator(context)
    }

    @Provides
    @Singleton
    fun provideGenerateInvoiceNumberUseCase(
        repository: InvoiceRepository
    ): GenerateInvoiceNumberUseCase {
        return GenerateInvoiceNumberUseCase(repository)
    }

    @Provides
    @Singleton
    fun provideCalculateTotalsUseCase(): CalculateTotalsUseCase {
        return CalculateTotalsUseCase()
    }

    @Provides
    @Singleton
    fun provideConvertAmountToWordsUseCase(): ConvertAmountToWordsUseCase {
        return ConvertAmountToWordsUseCase()
    }

    @Provides
    @Singleton
    fun provideExportInvoiceToPdfUseCase(
        repository: InvoiceRepository,
        pdfGenerator: PdfGenerator
    ): ExportInvoiceToPdfUseCase {
        return ExportInvoiceToPdfUseCase(repository, pdfGenerator)
    }
}
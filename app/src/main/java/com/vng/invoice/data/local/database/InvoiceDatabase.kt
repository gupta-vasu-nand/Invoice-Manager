package com.vng.invoice.data.local.database

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import com.vng.invoice.data.local.database.dao.CounterDao
import com.vng.invoice.data.local.database.dao.InvoiceDao
import com.vng.invoice.data.local.database.entities.CounterEntity
import com.vng.invoice.data.local.database.entities.InvoiceEntity
import com.vng.invoice.data.local.database.entities.ItemEntity
import com.vng.invoice.utils.Converters

@Database(
    entities = [InvoiceEntity::class, ItemEntity::class, CounterEntity::class],
    version = 1,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class InvoiceDatabase : RoomDatabase() {
    abstract fun invoiceDao(): InvoiceDao
    abstract fun counterDao(): CounterDao

    companion object {
        @Volatile
        private var INSTANCE: InvoiceDatabase? = null

        fun getDatabase(context: Context): InvoiceDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    InvoiceDatabase::class.java,
                    "invoice_database"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
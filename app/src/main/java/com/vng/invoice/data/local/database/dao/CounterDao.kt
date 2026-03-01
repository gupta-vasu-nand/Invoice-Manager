package com.vng.invoice.data.local.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import com.vng.invoice.data.local.database.entities.CounterEntity

@Dao
interface CounterDao {
    @Query("SELECT sequence FROM counters WHERE id = 'invoice_counter'")
    suspend fun getCurrentSequence(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun updateCounter(counter: CounterEntity)

    @Transaction
    suspend fun incrementAndGet(): Int {
        val current = try {
            getCurrentSequence()
        } catch (_: Exception) {
            0
        }
        val next = current + 1
        updateCounter(CounterEntity(sequence = next))
        return next
    }
}
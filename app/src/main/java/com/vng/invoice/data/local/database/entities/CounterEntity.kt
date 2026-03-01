package com.vng.invoice.data.local.database.entities

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "counters")
data class CounterEntity(
    @PrimaryKey
    val id: String = "invoice_counter",
    val sequence: Int = 0
)
package com.vng.invoice.data.models

import android.os.Parcelable
import kotlinx.parcelize.Parcelize

@Parcelize
data class Item(
    val id: Long = 0,
    val description: String = "",
    val quantity: Double = 0.0,
    val rate: Double = 0.0,
    val unit: String = "kg",
    val amount: Double = 0.0
) : Parcelable
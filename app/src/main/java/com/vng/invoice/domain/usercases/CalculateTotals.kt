package com.vng.invoice.domain.usercases

import com.vng.invoice.data.models.Item
import javax.inject.Inject

data class TotalsResult(
    val totalQuantity: Double,
    val totalAmount: Double
)

class CalculateTotalsUseCase @Inject constructor() {
    operator fun invoke(items: List<Item>): TotalsResult {
        var totalQuantity = 0.0
        var totalAmount = 0.0

        items.forEach { item ->
            totalQuantity += item.quantity
            totalAmount += item.amount
        }

        return TotalsResult(
            totalQuantity = totalQuantity,
            totalAmount = totalAmount
        )
    }
}
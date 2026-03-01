package com.vng.invoice.utils

import java.text.NumberFormat
import java.util.Locale
import kotlin.math.roundToInt

object NumberToWords {

    fun convert(amount: Double): String {
        if (amount == 0.0) return "Zero Rupees Only"

        val wholePart = amount.toLong()
        val decimalPart = ((amount - wholePart) * 100).roundToInt()

        val words = convertWholeNumber(wholePart) + " Rupees"
        return if (decimalPart > 0) {
            "$words and ${convertWholeNumber(decimalPart.toLong())} Paise Only"
        } else {
            "$words Only"
        }
    }

    private fun convertWholeNumber(number: Long): String {
        if (number == 0L) return ""

        val crore = number / 10000000
        val lakh = (number % 10000000) / 100000
        val thousand = (number % 100000) / 1000
        val hundred = (number % 1000) / 100
        val remainder = number % 100

        val words = mutableListOf<String>()

        if (crore > 0) words.add("${convertBelowThousand(crore)} Crore")
        if (lakh > 0) words.add("${convertBelowThousand(lakh)} Lakh")
        if (thousand > 0) words.add("${convertBelowThousand(thousand)} Thousand")
        if (hundred > 0) words.add("${convertBelowThousand(hundred)} Hundred")
        if (remainder > 0) words.add(convertBelowThousand(remainder))

        return words.joinToString(" ")
    }

    private fun convertBelowThousand(num: Long): String {
        val ones = arrayOf("", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
            "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen")
        val tens = arrayOf("", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety")

        return when {
            num < 20 -> ones[num.toInt()]
            num < 100 -> {
                val ten = tens[(num / 10).toInt()]
                val one = ones[(num % 10).toInt()]
                if (one.isNotEmpty()) "$ten $one" else ten
            }
            else -> {
                val hundred = ones[(num / 100).toInt()]
                val remainder = num % 100
                if (remainder > 0) {
                    "$hundred Hundred ${convertBelowThousand(remainder)}"
                } else {
                    "$hundred Hundred"
                }
            }
        }
    }
}

fun formatCurrency(amount: Double): String {
    val formatter = NumberFormat.getCurrencyInstance(Locale("en", "IN"))
    return formatter.format(amount)
}
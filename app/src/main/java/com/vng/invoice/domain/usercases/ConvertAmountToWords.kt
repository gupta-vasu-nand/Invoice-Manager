package com.vng.invoice.domain.usercases

import com.vng.invoice.utils.NumberToWords
import javax.inject.Inject

class ConvertAmountToWordsUseCase @Inject constructor() {
    operator fun invoke(amount: Double): String {
        return NumberToWords.convert(amount)
    }
}
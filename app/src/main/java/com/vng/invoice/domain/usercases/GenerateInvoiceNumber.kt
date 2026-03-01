package com.vng.invoice.domain.usercases

import com.vng.invoice.data.repository.InvoiceRepository
import javax.inject.Inject

class GenerateInvoiceNumberUseCase @Inject constructor(
    private val repository: InvoiceRepository
) {
    suspend operator fun invoke(): String {
        return repository.getNextInvoiceNumber()
    }
}
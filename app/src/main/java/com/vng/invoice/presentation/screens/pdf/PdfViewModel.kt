package com.vng.invoice.presentation.screens.pdf

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.vng.invoice.domain.usercases.ExportInvoiceToPdfUseCase
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class PdfViewModel @Inject constructor(
    private val exportPdfUseCase: ExportInvoiceToPdfUseCase
) : ViewModel() {

    private val _exportState = MutableStateFlow<ExportState>(ExportState.Idle)
    val exportState: StateFlow<ExportState> = _exportState.asStateFlow()

    fun exportInvoice(invoiceNo: String) {
        viewModelScope.launch {
            _exportState.value = ExportState.Loading
            val result = exportPdfUseCase(invoiceNo)
            if (result.success) {
                _exportState.value = ExportState.Success(result.filePath)
            } else {
                _exportState.value = ExportState.Error(result.error ?: "Unknown error")
            }
        }
    }

    fun resetState() {
        _exportState.value = ExportState.Idle
    }
}

sealed class ExportState {
    object Idle : ExportState()
    object Loading : ExportState()
    data class Success(val filePath: String) : ExportState()
    data class Error(val message: String) : ExportState()
}
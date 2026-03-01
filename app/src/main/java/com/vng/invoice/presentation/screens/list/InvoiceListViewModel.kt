package com.vng.invoice.presentation.screens.list

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.vng.invoice.data.models.InvoiceWithItems
import com.vng.invoice.data.repository.InvoiceRepository
import com.vng.invoice.domain.usercases.ExportInvoiceToPdfUseCase
import com.vng.invoice.domain.usercases.ExportProgress
import com.vng.invoice.presentation.components.NotificationType
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class InvoiceListUiState(
    val invoices: List<InvoiceWithItems> = emptyList(),
    val isLoading: Boolean = false,
    val exportProgress: ExportProgress? = null,
    val notification: Pair<String, NotificationType>? = null,
    val searchQuery: String = "",
    val searchResults: List<InvoiceWithItems> = emptyList(),
    val pdfFilePath: String? = null // Add this to store the generated PDF path
)

@HiltViewModel
class InvoiceListViewModel @Inject constructor(
    private val repository: InvoiceRepository,
    private val exportToPdf: ExportInvoiceToPdfUseCase
) : ViewModel() {

    private val _uiState = MutableStateFlow(InvoiceListUiState())
    val uiState: StateFlow<InvoiceListUiState> = _uiState

    init {
        loadInvoices()
    }

    fun searchInvoices(query: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(searchQuery = query, isLoading = true) }

            try {
                if (query.isBlank()) {
                    _uiState.update {
                        it.copy(
                            searchResults = emptyList(),
                            isLoading = false
                        )
                    }
                } else {
                    val results = repository.searchInvoices(query)
                    _uiState.update {
                        it.copy(
                            searchResults = results,
                            isLoading = false
                        )
                    }
                }
            } catch (e: Exception) {
                Log.e("InvoiceListViewModel", "Error searching invoices", e)
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        notification = Pair(
                            "Error searching invoices: ${e.message}",
                            NotificationType.ERROR
                        )
                    )
                }
            }
        }
    }

    fun loadInvoices() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            try {
                repository.getAllInvoices().collectLatest { invoiceList ->
                    _uiState.update {
                        it.copy(
                            invoices = invoiceList,
                            isLoading = false
                        )
                    }
                }
            } catch (e: Exception) {
                Log.e("InvoiceListViewModel", "Error loading invoices", e)
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        notification = Pair(
                            "Error loading invoices: ${e.message}",
                            NotificationType.ERROR
                        )
                    )
                }
            }
        }
    }

    fun exportInvoice(invoiceNo: String) {
        viewModelScope.launch {
            try {
                exportToPdf.generatePdfWithProgress(invoiceNo).collect { progress ->
                    when (progress) {
                        is ExportProgress.Started -> {
                            _uiState.update {
                                it.copy(
                                    exportProgress = progress,
                                    notification = Pair(
                                        "Starting PDF generation...",
                                        NotificationType.INFO
                                    )
                                )
                            }
                        }
                        is ExportProgress.Completed -> {
                            _uiState.update {
                                it.copy(
                                    exportProgress = progress,
                                    pdfFilePath = progress.filePath,
                                    notification = Pair(
                                        "PDF generated successfully!",
                                        NotificationType.SUCCESS
                                    )
                                )
                            }
                        }
                        is ExportProgress.Failed -> {
                            _uiState.update {
                                it.copy(
                                    exportProgress = progress,
                                    notification = Pair(
                                        "Failed to generate PDF: ${progress.error}",
                                        NotificationType.ERROR
                                    )
                                )
                            }
                        }
                        is ExportProgress.DownloadReady -> {
                            _uiState.update {
                                it.copy(
                                    exportProgress = progress,
                                    pdfFilePath = progress.filePath
                                )
                            }
                        }
                    }
                }
            } catch (e: Exception) {
                Log.e("InvoiceListViewModel", "Error exporting invoice", e)
                _uiState.update {
                    it.copy(
                        exportProgress = ExportProgress.Failed(e.message),
                        notification = Pair(
                            "Error: ${e.message}",
                            NotificationType.ERROR
                        )
                    )
                }
            }
        }
    }

    fun downloadInvoice(filePath: String) {
        _uiState.update {
            it.copy(
                exportProgress = ExportProgress.DownloadReady(filePath),
                pdfFilePath = filePath
            )
        }
    }

    fun clearExportProgress() {
        _uiState.update { it.copy(exportProgress = null) }
    }

    fun clearNotification() {
        _uiState.update { it.copy(notification = null) }
    }

    fun resetPdfFilePath() {
        _uiState.update { it.copy(pdfFilePath = null) }
    }

    fun retryExport(invoiceNo: String) {
        clearExportProgress()
        exportInvoice(invoiceNo)
    }
}
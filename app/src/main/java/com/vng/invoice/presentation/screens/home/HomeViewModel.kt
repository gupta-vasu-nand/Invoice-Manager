package com.vng.invoice.presentation.screens.home

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.vng.invoice.data.models.InvoiceWithItems
import com.vng.invoice.data.repository.InvoiceRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import javax.inject.Inject

data class HomeUiState(
    val recentInvoices: List<InvoiceWithItems> = emptyList(),
    val searchResults: List<InvoiceWithItems> = emptyList(), // NEW
    val stats: DashboardStats = DashboardStats(),
    val pdfFiles: List<PdfFileInfo> = emptyList(),
    val isLoading: Boolean = false,
    val searchQuery: String = "",
    val selectedTab: Int = 0
)
@HiltViewModel
class HomeViewModel @Inject constructor(
    private val repository: InvoiceRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(HomeUiState())
    val uiState: StateFlow<HomeUiState> = _uiState

    private var context: Context? = null

    fun setContext(context: Context) {
        this.context = context
    }

    init {
        loadDashboardData()
    }

    fun onTabSelected(index: Int) {
        _uiState.update { it.copy(selectedTab = index) }
        when (index) {
            1 -> loadInvoices()
            2 -> loadPdfFiles()
            else -> loadDashboardData()
        }
    }

    fun loadDashboardData() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }

            try {
                // Load recent invoices
                val recentInvoices = repository.getRecentInvoices(10)

                // Calculate stats
                val totalInvoices = repository.getTotalInvoicesCount()
                val totalAmount = repository.getTotalAmount()
                val thisMonthCount = repository.getThisMonthInvoicesCount()

                // Load PDF files
                val pdfFiles = loadPdfFiles()

                _uiState.update {
                    it.copy(
                        recentInvoices = recentInvoices,
                        stats = DashboardStats(
                            totalInvoices = totalInvoices,
                            totalAmount = totalAmount,
                            thisMonthCount = thisMonthCount,
                            pdfCount = pdfFiles.size
                        ),
                        pdfFiles = pdfFiles,
                        isLoading = false
                    )
                }
            } catch (e: Exception) {
                e.printStackTrace()
                _uiState.update { it.copy(isLoading = false) }
            }
        }
    }

    fun loadInvoices() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            try {
                // FIXED: Use flow's first() to get the value synchronously
                val allInvoices = repository.getAllInvoices().first()
                _uiState.update {
                    it.copy(
                        recentInvoices = allInvoices,
                        isLoading = false
                    )
                }
            } catch (e: Exception) {
                e.printStackTrace()
                _uiState.update { it.copy(isLoading = false) }
            }
        }
    }

    /*
    fun loadPdfFiles() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            try {
                val pdfFiles = loadPdfFiles()
                _uiState.update {
                    it.copy(
                        pdfFiles = pdfFiles,
                        isLoading = false
                    )
                }
            } catch (e: Exception) {
                e.printStackTrace()
                _uiState.update { it.copy(isLoading = false) }
            }
        }
    }

     */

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
                e.printStackTrace()
                _uiState.update { it.copy(isLoading = false) }
            }
        }
    }

    fun refreshData() {
        when (_uiState.value.selectedTab) {
            1 -> loadInvoices()
            2 -> loadPdfFiles()
            else -> loadDashboardData()
        }
    }

    private fun loadPdfFiles(): List<PdfFileInfo> {
        val pdfDir = context?.getExternalFilesDir("pdfs") ?: return emptyList()
        if (!pdfDir.exists()) return emptyList()

        return pdfDir.listFiles { file -> file.extension == "pdf" }
            ?.sortedByDescending { it.lastModified() }
            ?.map { file ->
                PdfFileInfo(
                    name = file.nameWithoutExtension,
                    path = file.absolutePath,
                    size = formatFileSize(file.length()),
                    date = formatDate(file.lastModified())
                )
            } ?: emptyList()
    }

    private fun formatFileSize(size: Long): String {
        val kb = size / 1024.0
        val mb = kb / 1024.0
        return when {
            mb >= 1 -> String.format("%.1f MB", mb)
            kb >= 1 -> String.format("%.1f KB", kb)
            else -> "$size B"
        }
    }

    private fun formatDate(timestamp: Long): String {
        return SimpleDateFormat("dd MMM yyyy", Locale.getDefault())
            .format(Date(timestamp))
    }
}
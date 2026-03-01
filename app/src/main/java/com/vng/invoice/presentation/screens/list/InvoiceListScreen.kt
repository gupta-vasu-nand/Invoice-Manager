package com.vng.invoice.presentation.screens.list

import android.util.Log
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.vng.invoice.domain.usercases.ExportProgress
import com.vng.invoice.presentation.components.InvoiceCard
import com.vng.invoice.presentation.components.NotificationBar
import com.vng.invoice.presentation.screens.home.EmptyStateContent
import com.vng.invoice.presentation.screens.pdf.PdfGenerator

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InvoiceListScreen(
    viewModel: InvoiceListViewModel = hiltViewModel(),
    onNavigateToCreate: () -> Unit,
    onViewPdf: (String) -> Unit,
    activeSearch: Boolean,
    searchQuery: String,
    onSearchQueryChange: (String) -> Unit,
    onSearchClosed: () -> Unit,
    onInvoiceClick: (String) -> Unit,
    onExportPdf: (String) -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    val context = LocalContext.current
    val pdfGenerator = PdfGenerator(context)
    val isStorageReady = pdfGenerator.verifyStorage()

    LaunchedEffect(searchQuery) {
        viewModel.searchInvoices(searchQuery)
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
    ) {
        // Main content
        if (activeSearch && searchQuery.isNotBlank()) {
            // Search Results
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background)
            ) {
                if (uiState.isLoading) {
                    CircularProgressIndicator(
                        modifier = Modifier.align(Alignment.Center)
                    )
                } else if (uiState.searchResults.isEmpty()) {
                    EmptyStateContent(
                        message = "No results found",
                        subMessage = "Try searching by invoice number or name"
                    )
                } else {
                    LazyColumn(
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(uiState.searchResults) { invoice ->
                            com.vng.invoice.presentation.screens.home.InvoiceCard(
                                invoice = invoice,
                                onClick = {
                                    onSearchClosed()
                                    onInvoiceClick(invoice.invoice.invoiceNo)
                                }
                            )
                        }
                    }
                }
            }
        } else {
            // Invoice List
            if (uiState.isLoading && uiState.invoices.isEmpty()) {
                Box(
                    modifier = Modifier.fillMaxSize(),
                    contentAlignment = Alignment.Center
                ) {
                    CircularProgressIndicator()
                }
            } else if (uiState.invoices.isEmpty()) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Text(
                        text = "No invoices yet",
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Click the + button to create your first invoice",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(uiState.invoices, key = { it.invoice.invoiceNo }) { invoice ->
                        InvoiceCard(
                            invoice = invoice,
                            onExport = {
                                // Call the export function with the invoice number
                                viewModel.exportInvoice(invoice.invoice.invoiceNo)
                                Log.d("DEBUG", "Storage ready: $isStorageReady")
                            },
                            onDownload = { path ->
                                viewModel.downloadInvoice(path)
                            },
                            onView = { path ->
                                onViewPdf(path)
                            }
                        )
                    }
                }
            }
        }

        // Export Progress Dialog
        uiState.exportProgress?.let { progress ->
            when (progress) {
                is ExportProgress.Started -> {
                    AlertDialog(
                        onDismissRequest = { },
                        title = { Text("Exporting PDF") },
                        text = {
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                CircularProgressIndicator()
                                Spacer(modifier = Modifier.height(8.dp))
                                Text("Generating invoice PDF...")
                            }
                        },
                        confirmButton = {}
                    )
                }

                is ExportProgress.Completed -> {
                    LaunchedEffect(progress) {
                        viewModel.downloadInvoice(progress.filePath)
                    }
                }

                is ExportProgress.Failed -> {
                    AlertDialog(
                        onDismissRequest = { viewModel.clearExportProgress() },
                        title = { Text("Export Failed") },
                        text = { Text(progress.error ?: "Unknown error occurred") },
                        confirmButton = {
                            TextButton(onClick = { viewModel.clearExportProgress() }) {
                                Text("OK")
                            }
                        }
                    )
                }

                is ExportProgress.DownloadReady -> {
                    // Handled separately
                }
            }
        }

        // Notification
        uiState.notification?.let { (message, type) ->
            NotificationBar(
                message = message,
                type = type,
                onDismiss = { viewModel.clearNotification() }
            )
        }
    }
}
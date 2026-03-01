package com.vng.invoice.presentation.screens.create

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.FileCopy
import androidx.compose.material.icons.filled.Save
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.vng.invoice.presentation.components.NotificationBar
import com.vng.invoice.presentation.screens.create.components.BankSection
import com.vng.invoice.presentation.screens.create.components.CompanySection
import com.vng.invoice.presentation.screens.create.components.ConsigneeSection
import com.vng.invoice.presentation.screens.create.components.InvoiceDetailsSection
import com.vng.invoice.presentation.screens.create.components.ItemsSection
import com.vng.invoice.presentation.screens.create.components.TaxSection
import com.vng.invoice.presentation.screens.list.components.testMinimalPdf

@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun CreateInvoiceScreen(
    viewModel: CreateInvoiceViewModel = hiltViewModel(),
    onSaveClick: () -> Unit,
    onNavigateToInvoiceList: () -> Unit
) {
    val scrollState = rememberScrollState()
    val uiState by viewModel.uiState.collectAsState()
    val context = LocalContext.current

    Box(
        modifier = Modifier.fillMaxSize()
    ) {

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(16.dp)
        ) {

            CompanySection(
                companyName = uiState.companyName,
                onCompanyNameChange = viewModel::onCompanyNameChanged,
                suggestions = uiState.companySuggestions,
                onSuggestionSelected = viewModel::selectCompany,
                addressLine1 = uiState.companyAddressLine1,
                onAddressLine1Change = viewModel::onCompanyAddressLine1Changed,
                addressLine2 = uiState.companyAddressLine2,
                onAddressLine2Change = viewModel::onCompanyAddressLine2Changed,
                addressLine3 = uiState.companyAddressLine3,
                onAddressLine3Change = viewModel::onCompanyAddressLine3Changed,
                contact = uiState.companyContact,
                onContactChange = viewModel::onCompanyContactChanged,
                email = uiState.companyEmail,
                onEmailChange = viewModel::onCompanyEmailChanged
            )

            Spacer(modifier = Modifier.height(16.dp))

            ConsigneeSection(
                consigneeName = uiState.consigneeName,
                onConsigneeNameChange = viewModel::onConsigneeNameChanged,
                suggestions = uiState.consigneeSuggestions,
                onSuggestionSelected = viewModel::selectConsignee,
                addressLine1 = uiState.consigneeAddress1,
                onAddressLine1Change = viewModel::onConsigneeAddress1Changed,
                addressLine2 = uiState.consigneeAddress2,
                onAddressLine2Change = viewModel::onConsigneeAddress2Changed,
                addressLine3 = uiState.consigneeAddress3,
                onAddressLine3Change = viewModel::onConsigneeAddress3Changed,
                gst = uiState.consigneeGST,
                onGstChange = viewModel::onConsigneeGSTChanged,
                state = uiState.consigneeState,
                onStateChange = viewModel::onConsigneeStateChanged
            )

            Spacer(modifier = Modifier.height(16.dp))

            InvoiceDetailsSection(
                invoiceDate = uiState.invoiceDate,
                onInvoiceDateChange = viewModel::onInvoiceDateChanged,
                deliveryNote = uiState.deliveryNote,
                onDeliveryNoteChange = viewModel::onDeliveryNoteChanged,
                paymentMode = uiState.paymentMode,
                onPaymentModeChange = viewModel::onPaymentModeChanged,
                supplierRef = uiState.supplierRef,
                onSupplierRefChange = viewModel::onSupplierRefChanged,
                otherReference = uiState.otherReference,
                onOtherReferenceChange = viewModel::onOtherReferenceChanged,
                buyerOrderNo = uiState.buyerOrderNo,
                onBuyerOrderNoChange = viewModel::onBuyerOrderNoChanged,
                buyerOrderDate = uiState.buyerOrderDate,
                onBuyerOrderDateChange = viewModel::onBuyerOrderDateChanged,
                dispatchDocNo = uiState.dispatchDocNo,
                onDispatchDocNoChange = viewModel::onDispatchDocNoChanged,
                dispatchDate = uiState.dispatchDate,
                onDispatchDateChange = viewModel::onDispatchDateChanged,
                transportName = uiState.transportName,
                onTransportNameChange = viewModel::onTransportNameChanged,
                destination = uiState.destination,
                onDestinationChange = viewModel::onDestinationChanged,
                ewayNumber = uiState.ewayNumber,
                onEwayNumberChange = viewModel::onEwayNumberChanged
            )

            Spacer(modifier = Modifier.height(16.dp))

            ItemsSection(
                items = uiState.items,
                onAddItem = viewModel::addItem,
                onUpdateItem = viewModel::updateItem,
                onRemoveItem = viewModel::removeItem,
                totalAmount = uiState.totalAmount,
                amountInWords = uiState.amountInWords
            )

            Spacer(modifier = Modifier.height(16.dp))

            TaxSection(
                vatTin = uiState.vatTin,
                onVatTinChange = viewModel::onVatTinChanged,
                cstNo = uiState.cstNo,
                onCstNoChange = viewModel::onCstNoChanged,
                buyerTin = uiState.buyerTin,
                onBuyerTinChange = viewModel::onBuyerTinChanged
            )

            Spacer(modifier = Modifier.height(16.dp))

            BankSection(
                bankName = uiState.bankName,
                onBankNameChange = viewModel::onBankNameChanged,
                bankBranch = uiState.bankBranch,
                onBankBranchChange = viewModel::onBankBranchChanged,
                bankRTGS = uiState.bankRTGS,
                onBankRTGSChange = viewModel::onBankRTGSChanged,
                bankAccountNo = uiState.bankAccountNo,
                onBankAccountNoChange = viewModel::onBankAccountNoChanged
            )

            Spacer(modifier = Modifier.height(24.dp))

            // Action Buttons
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly
            ) {
                Button(
                    onClick = { viewModel.autoFillFromLast() },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.secondary
                    ),
                    enabled = !uiState.isLoading
                ) {
                    Icon(
                        Icons.Default.FileCopy,
                        contentDescription = null,
                        modifier = Modifier.size(ButtonDefaults.IconSize)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Auto Fill")
                }

                Button(
                    onClick = {
                        onSaveClick()
                        viewModel.saveInvoice()
                        testMinimalPdf(context = context)
                              },
                    enabled = !uiState.isLoading
                ) {
                    if (uiState.isLoading) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(24.dp),
                            color = MaterialTheme.colorScheme.onPrimary
                        )
                    } else {
                        Icon(
                            Icons.Default.Save,
                            contentDescription = null,
                            modifier = Modifier.size(ButtonDefaults.IconSize)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Save Invoice")
                    }
                }
            }
        }

        if (uiState.isLoading) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background.copy(alpha = 0.6f)),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator()
            }
        }

        uiState.notification?.let { (message, type) ->
            NotificationBar(
                message = message,
                type = type,
                onDismiss = viewModel::clearNotification
            )
        }
    }
}
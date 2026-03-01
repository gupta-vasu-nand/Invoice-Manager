package com.vng.invoice.presentation.screens.create.components

import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.LocalShipping
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.maxkeppeker.sheets.core.models.base.rememberUseCaseState
import com.maxkeppeler.sheets.calendar.CalendarDialog
import com.maxkeppeler.sheets.calendar.models.CalendarConfig
import com.maxkeppeler.sheets.calendar.models.CalendarSelection
import com.vng.invoice.presentation.components.CustomTextField
import com.vng.invoice.utils.DateTimeUtils
import java.time.ZoneId

@RequiresApi(Build.VERSION_CODES.O)
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InvoiceDetailsSection(
    invoiceDate: Long,
    onInvoiceDateChange: (Long) -> Unit,
    deliveryNote: String,
    onDeliveryNoteChange: (String) -> Unit,
    paymentMode: String,
    onPaymentModeChange: (String) -> Unit,
    supplierRef: String,
    onSupplierRefChange: (String) -> Unit,
    otherReference: String,
    onOtherReferenceChange: (String) -> Unit,
    buyerOrderNo: String,
    onBuyerOrderNoChange: (String) -> Unit,
    buyerOrderDate: Long?,
    onBuyerOrderDateChange: (Long?) -> Unit,
    dispatchDocNo: String,
    onDispatchDocNoChange: (String) -> Unit,
    dispatchDate: Long?,
    onDispatchDateChange: (Long?) -> Unit,
    transportName: String,
    onTransportNameChange: (String) -> Unit,
    destination: String,
    onDestinationChange: (String) -> Unit,
    ewayNumber: String,
    onEwayNumberChange: (String) -> Unit
) {

    var showInvoiceDatePicker by remember { mutableStateOf(false) }
    var showBuyerOrderDatePicker by remember { mutableStateOf(false) }
    var showDispatchDatePicker by remember { mutableStateOf(false) }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.large,
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp)
        ) {

            // ───── Header ─────
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Default.Receipt,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Invoice Details",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {

                // Invoice Date + Payment Mode
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {

                    CustomTextField(
                        value = DateTimeUtils.formatDate(invoiceDate),
                        onValueChange = {},
                        label = "Invoice Date",
                        leadingIcon = {
                            Icon(Icons.Default.DateRange, null)
                        },
                        modifier = Modifier
                            .weight(1f)
                            .clickable { showInvoiceDatePicker = true },
                        enabled = false
                    )

                    CustomTextField(
                        value = paymentMode,
                        onValueChange = onPaymentModeChange,
                        label = "Payment Mode",
                        modifier = Modifier.weight(1f)
                    )
                }

                CustomTextField(
                    value = deliveryNote,
                    onValueChange = onDeliveryNoteChange,
                    label = "Delivery Note",
                    modifier = Modifier.fillMaxWidth()
                )

                // References
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    CustomTextField(
                        value = supplierRef,
                        onValueChange = onSupplierRefChange,
                        label = "Supplier Reference",
                        modifier = Modifier.weight(1f)
                    )

                    CustomTextField(
                        value = otherReference,
                        onValueChange = onOtherReferenceChange,
                        label = "Other Reference",
                        modifier = Modifier.weight(1f)
                    )
                }

                // Buyer Order
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {

                    CustomTextField(
                        value = buyerOrderNo,
                        onValueChange = onBuyerOrderNoChange,
                        label = "Buyer Order No.",
                        modifier = Modifier.weight(1f)
                    )

                    CustomTextField(
                        value = buyerOrderDate?.let {
                            DateTimeUtils.formatDate(it)
                        } ?: "",
                        onValueChange = {},
                        label = "Order Date",
                        leadingIcon = {
                            Icon(Icons.Default.DateRange, null)
                        },
                        modifier = Modifier
                            .weight(1f)
                            .clickable { showBuyerOrderDatePicker = true },
                        enabled = false
                    )
                }

                // Dispatch
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {

                    CustomTextField(
                        value = dispatchDocNo,
                        onValueChange = onDispatchDocNoChange,
                        label = "Dispatch Doc No.",
                        modifier = Modifier.weight(1f)
                    )

                    CustomTextField(
                        value = dispatchDate?.let {
                            DateTimeUtils.formatDate(it)
                        } ?: "",
                        onValueChange = {},
                        label = "Dispatch Date",
                        leadingIcon = {
                            Icon(Icons.Default.DateRange, null)
                        },
                        modifier = Modifier
                            .weight(1f)
                            .clickable { showDispatchDatePicker = true },
                        enabled = false
                    )
                }

                // Transport
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    CustomTextField(
                        value = transportName,
                        onValueChange = onTransportNameChange,
                        label = "Transport Name",
                        leadingIcon = {
                            Icon(Icons.Default.LocalShipping, null)
                        },
                        modifier = Modifier.weight(1f)
                    )

                    CustomTextField(
                        value = destination,
                        onValueChange = onDestinationChange,
                        label = "Destination",
                        modifier = Modifier.weight(1f)
                    )
                }

                CustomTextField(
                    value = ewayNumber,
                    onValueChange = onEwayNumberChange,
                    label = "E-way Bill No.",
                    leadingIcon = {
                        Icon(Icons.Default.Receipt, null)
                    },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }

    // ───── Date Pickers (unchanged logic) ─────
    if (showInvoiceDatePicker) {
        CalendarDialog(
            state = rememberUseCaseState(
                visible = true,
                onCloseRequest = { showInvoiceDatePicker = false }
            ),
            config = CalendarConfig(
                yearSelection = true,
                monthSelection = true
            ),
            selection = CalendarSelection.Date { date ->
                val timestamp = date
                    .atStartOfDay(ZoneId.systemDefault())
                    .toInstant()
                    .toEpochMilli()

                onInvoiceDateChange(timestamp)
                showInvoiceDatePicker = false
            }
        )
    }

    if (showBuyerOrderDatePicker) {
        CalendarDialog(
            state = rememberUseCaseState(
                visible = true,
                onCloseRequest = { showBuyerOrderDatePicker = false }
            ),
            selection = CalendarSelection.Date { date ->
                val timestamp = date
                    .atStartOfDay(ZoneId.systemDefault())
                    .toInstant()
                    .toEpochMilli()

                onBuyerOrderDateChange(timestamp)
                showBuyerOrderDatePicker = false
            }
        )
    }

    if (showDispatchDatePicker) {
        CalendarDialog(
            state = rememberUseCaseState(
                visible = true,
                onCloseRequest = { showDispatchDatePicker = false }
            ),
            selection = CalendarSelection.Date { date ->
                val timestamp = date
                    .atStartOfDay(ZoneId.systemDefault())
                    .toInstant()
                    .toEpochMilli()

                onDispatchDateChange(timestamp)
                showDispatchDatePicker = false
            }
        )
    }
}
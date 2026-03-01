package com.vng.invoice.presentation.screens.create.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vng.invoice.data.models.ConsigneeInfo
import com.vng.invoice.presentation.components.CustomTextField

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ConsigneeSection(
    consigneeName: String,
    onConsigneeNameChange: (String) -> Unit,
    suggestions: List<ConsigneeInfo>,
    onSuggestionSelected: (ConsigneeInfo) -> Unit,
    addressLine1: String,
    onAddressLine1Change: (String) -> Unit,
    addressLine2: String,
    onAddressLine2Change: (String) -> Unit,
    addressLine3: String,
    onAddressLine3Change: (String) -> Unit,
    gst: String,
    onGstChange: (String) -> Unit,
    state: String,
    onStateChange: (String) -> Unit
) {

    var expanded = remember { mutableStateOf(false) }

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
                    imageVector = Icons.Default.Person,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )

                Spacer(modifier = Modifier.width(8.dp))

                Text(
                    text = "Consignee Details",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // ───── Consignee Name with Controlled Suggestions ─────
            ExposedDropdownMenuBox(
                expanded = expanded.value && suggestions.isNotEmpty(),
                onExpandedChange = {
                    expanded.value = !expanded.value
                }
            ) {

                CustomTextField(
                    value = consigneeName,
                    onValueChange = {
                        onConsigneeNameChange(it)
                        expanded.value = true
                    },
                    label = "Consignee Name",
                    modifier = Modifier
                        .fillMaxWidth()
                        .menuAnchor()
                )

                DropdownMenu(
                    expanded = expanded.value && suggestions.isNotEmpty(),
                    onDismissRequest = { expanded.value = false }
                ) {
                    suggestions.forEach { consignee ->
                        DropdownMenuItem(
                            text = {
                                Column {
                                    Text(
                                        text = consignee.name,
                                        fontWeight = FontWeight.Medium
                                    )
                                    consignee.address1?.let {
                                        Text(
                                            text = it,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                            },
                            onClick = {
                                onSuggestionSelected(consignee)
                                expanded.value = false
                            }
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // ───── Address Fields ─────
            Column(
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                CustomTextField(
                    value = addressLine1,
                    onValueChange = onAddressLine1Change,
                    label = "Address Line 1",
                    modifier = Modifier.fillMaxWidth()
                )

                CustomTextField(
                    value = addressLine2,
                    onValueChange = onAddressLine2Change,
                    label = "Address Line 2",
                    modifier = Modifier.fillMaxWidth()
                )

                CustomTextField(
                    value = addressLine3,
                    onValueChange = onAddressLine3Change,
                    label = "Address Line 3",
                    modifier = Modifier.fillMaxWidth()
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // ───── GST + State Row ─────
            Row(
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                CustomTextField(
                    value = gst,
                    onValueChange = onGstChange,
                    label = "GSTIN",
                    modifier = Modifier.weight(1f)
                )

                CustomTextField(
                    value = state,
                    onValueChange = onStateChange,
                    label = "State",
                    modifier = Modifier.weight(1f)
                )
            }
        }
    }
}
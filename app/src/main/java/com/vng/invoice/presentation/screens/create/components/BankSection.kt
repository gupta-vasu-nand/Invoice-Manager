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
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.vng.invoice.presentation.components.CustomTextField

@Composable
fun BankSection(
    bankName: String,
    onBankNameChange: (String) -> Unit,
    bankBranch: String,
    onBankBranchChange: (String) -> Unit,
    bankRTGS: String,
    onBankRTGSChange: (String) -> Unit,
    bankAccountNo: String,
    onBankAccountNoChange: (String) -> Unit
) {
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

            // ───── Section Header ─────
            Row(
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Default.AccountBalance,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )

                Spacer(modifier = Modifier.width(8.dp))

                Text(
                    text = "Bank Details",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // ───── Form Container ─────
            Column(
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {

                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    CustomTextField(
                        value = bankName,
                        onValueChange = onBankNameChange,
                        label = "Bank Name",
                        modifier = Modifier.weight(1f)
                    )

                    CustomTextField(
                        value = bankBranch,
                        onValueChange = onBankBranchChange,
                        label = "Branch",
                        modifier = Modifier.weight(1f)
                    )
                }

                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    CustomTextField(
                        value = bankRTGS,
                        onValueChange = onBankRTGSChange,
                        label = "IFSC Code",
                        modifier = Modifier.weight(1f)
                    )

                    CustomTextField(
                        value = bankAccountNo,
                        onValueChange = onBankAccountNoChange,
                        label = "Account Number",
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
    }
}
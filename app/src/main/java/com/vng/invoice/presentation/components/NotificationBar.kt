package com.vng.invoice.presentation.components

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.repeatOnLifecycle

enum class NotificationType {
    SUCCESS,
    ERROR,
    INFO,
    WARNING
}

@Composable
fun NotificationBar(
    message: String,
    type: NotificationType,
    onDismiss: () -> Unit,
    duration: SnackbarDuration = SnackbarDuration.Short
) {
    val snackbarHostState = remember { SnackbarHostState() }
    LocalContext.current
    val lifecycleOwner = androidx.lifecycle.compose.LocalLifecycleOwner.current

    LaunchedEffect(snackbarHostState, message, type) {
        lifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
            snackbarHostState.showSnackbar(
                message = message,
                duration = duration
            )
            onDismiss()
        }
    }

    SnackbarHost(
        hostState = snackbarHostState,
        snackbar = { data ->
            Snackbar(
                snackbarData = data,
                containerColor = when (type) {
                    NotificationType.SUCCESS -> MaterialTheme.colorScheme.tertiaryContainer
                    NotificationType.ERROR -> MaterialTheme.colorScheme.errorContainer
                    NotificationType.INFO -> MaterialTheme.colorScheme.secondaryContainer
                    NotificationType.WARNING -> MaterialTheme.colorScheme.primaryContainer
                },
                contentColor = when (type) {
                    NotificationType.SUCCESS -> MaterialTheme.colorScheme.onTertiaryContainer
                    NotificationType.ERROR -> MaterialTheme.colorScheme.onErrorContainer
                    NotificationType.INFO -> MaterialTheme.colorScheme.onSecondaryContainer
                    NotificationType.WARNING -> MaterialTheme.colorScheme.onPrimaryContainer
                }
            )
        }
    )
}
package com.vng.invoice.presentation.navigation.components

import androidx.compose.foundation.layout.RowScope
import androidx.compose.material3.CenterAlignedTopAppBar
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

data class TopBarConfig(
    val title: @Composable () -> Unit,
    val navigationIcon: (@Composable () -> Unit)? = null,
    val actions: @Composable RowScope.() -> Unit = {},
    val containerColor: Color? = null
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppTopBar(
    config: TopBarConfig
) {
    CenterAlignedTopAppBar(
        title = {
            config.title()
        },

        navigationIcon = {
            config.navigationIcon?.invoke()
        },

        actions = config.actions,

        colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
            containerColor = (config.containerColor
                ?: MaterialTheme.colorScheme.primaryContainer),
            titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
        )
    )
}
package com.vng.invoice

import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.annotation.RequiresApi
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.rememberNavController
import com.vng.invoice.presentation.navigation.NavGraph
import com.vng.invoice.presentation.screens.home.HomeViewModel
import com.vng.invoice.presentation.screens.splash.SplashScreen
import com.vng.invoice.ui.theme.InvoiceTheme
import dagger.hilt.android.AndroidEntryPoint

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @RequiresApi(Build.VERSION_CODES.O)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            InvoiceTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    val navController = rememberNavController()
                    var showSplash by remember { mutableStateOf(false) }
                    val homeViewModel: HomeViewModel = viewModel()

                    // Set context for HomeViewModel
                    LaunchedEffect(Unit) {
                        homeViewModel.setContext(this@MainActivity)
                    }

                    if (showSplash) {
                        SplashScreen(
                            onTimeout = {
                                showSplash = false
                            }
                        )
                    } else {
                        NavGraph(
                            navController = navController
                        )
                    }
                }
            }
        }
    }
}
package com.vng.invoice.presentation.navigation

import android.net.Uri
import android.os.Build
import android.util.Log
import androidx.annotation.RequiresApi
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.List
import androidx.compose.material.icons.filled.MoreVert
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.outlined.Add
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.navArgument
import com.vng.invoice.presentation.navigation.components.AppTopBar
import com.vng.invoice.presentation.navigation.components.BottomNavBar
import com.vng.invoice.presentation.navigation.components.SearchField
import com.vng.invoice.presentation.navigation.components.TopBarConfig
import com.vng.invoice.presentation.screens.create.CreateInvoiceScreen
import com.vng.invoice.presentation.screens.home.DashboardScreen
import com.vng.invoice.presentation.screens.list.InvoiceListScreen
import com.vng.invoice.presentation.screens.pdf.PdfGenerator
import com.vng.invoice.presentation.screens.pdf.PdfListScreen
import com.vng.invoice.presentation.screens.pdf.PdfPreviewScreen
import com.vng.invoice.presentation.screens.pdf.openPdfWithSystemViewer
import com.vng.invoice.presentation.screens.pdf.sharePdf
import java.io.File
import java.net.URLEncoder

@RequiresApi(Build.VERSION_CODES.O)
@Composable
fun NavGraph(
    navController: NavHostController,
    modifier: Modifier = Modifier
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    var activeSearch by remember { mutableStateOf(false) }
    var query by remember { mutableStateOf("") }

    val topBarConfig = when {
        currentRoute == Screen.Home.route -> TopBarConfig(
            title = {
                if (activeSearch) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp)
                    ) {
                        SearchField(
                            query = query,
                            onQueryChange = { query = it },
                            onClear = { query = "" },
                            onSearch = { },
                            onClose = {
                                query = ""
                                activeSearch = false
                            }
                        )
                    }
                } else {
                    Text(
                        text = "Dashboard",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            },
            navigationIcon = {},
            actions = {
                if (!activeSearch) {
                    IconButton(onClick = { activeSearch = true }) {
                        Icon(Icons.Default.Search, null)
                    }
                }
            },
            containerColor = MaterialTheme.colorScheme.background
        )

        currentRoute == Screen.InvoiceList.route -> TopBarConfig(
            title = {
                if (activeSearch) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp)
                    ) {
                        SearchField(
                            query = query,
                            onQueryChange = { query = it },
                            onClear = { query = "" },
                            onSearch = { },
                            onClose = {
                                query = ""
                                activeSearch = false
                            }
                        )
                    }
                } else {
                    Text(
                        text = "Invoices",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            },
            navigationIcon = {
                IconButton(onClick = {
                    navController.popBackStack()
                    activeSearch = false
                }) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, null)
                }
            },
            actions = {
                if (!activeSearch) {
                    IconButton(onClick = { activeSearch = true }) {
                        Icon(Icons.Default.Search, null)
                    }
                }
            }
        )

        currentRoute == Screen.CreateInvoice.route -> TopBarConfig(
            title = {
                Text(
                    text = "Create Invoice",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold
                )
            },
            navigationIcon = {
                IconButton(onClick = { navController.popBackStack() }) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, null)
                }
            },
            actions = {
                IconButton(
                    onClick = {
                        navController.navigate(Screen.InvoiceList.route)
                    }
                ) {
                    Icon(Icons.AutoMirrored.Filled.List, null)
                }
            }
        )

        currentRoute?.startsWith("pdf_preview/") == true -> {
            val pathFromRoute = currentRoute.substringAfter("pdf_preview/")
            val decodedPath = try {
                Uri.decode(pathFromRoute)
            } catch (e: Exception) {
                pathFromRoute
            }

            TopBarConfig(
                title = {
                    Text(
                        text = "PDF Preview",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )
                },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, null)
                    }
                },
                actions = {
                    if (decodedPath.isNotEmpty()) {
                        val file = File(decodedPath)
                        if (file.exists()) {
                            IconButton(
                                onClick = {
                                    sharePdf(navController.context, file)
                                }
                            ) {
                                Icon(Icons.Default.Share, contentDescription = "Share")
                            }

                            IconButton(
                                onClick = {
                                    openPdfWithSystemViewer(
                                        navController.context,
                                        file
                                    ) { _, _ -> }
                                }
                            ) {
                                Icon(Icons.Default.Visibility, contentDescription = "Open")
                            }
                        }
                    }
                }
            )
        }

        currentRoute == Screen.Pdfs.route -> TopBarConfig(
            title = {
                Text(
                    text = "PDFs",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold
                )
            }
        )

        else -> TopBarConfig(
            title = { Text("Error") }
        )
    }

    Scaffold(
        topBar = { AppTopBar(config = topBarConfig) },
        bottomBar = {
            BottomNavBar(
                onNavigate = { route ->
                    navController.navigate(route) {
                        popUpTo(Screen.Home.route) {
                            saveState = true
                        }
                        launchSingleTop = true
                        restoreState = true
                    }
                },
                currentRoute = currentRoute
            )
        },
        floatingActionButton = {
            if (currentRoute == Screen.Home.route ||
                currentRoute == Screen.InvoiceList.route
            ) {
                FloatingActionButton(
                    onClick = {
                        navController.navigate(Screen.CreateInvoice.route)
                    }
                ) {
                    Icon(Icons.Outlined.Add, contentDescription = "Add Invoice")
                }
            }
        }
    ) { paddingValues ->
        NavHost(
            navController = navController,
            startDestination = Screen.Home.route,
            modifier = modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            composable(Screen.Home.route) {
                DashboardScreen(
                    activeSearch = activeSearch,
                    searchQuery = query,
                    onSearchQueryChange = { query = it },
                    onSearchClosed = {
                        query = ""
                        activeSearch = false
                    },
                    onNavigateToInvoiceList = {
                        navController.navigate(Screen.CreateInvoice.route)
                    },
                    onInvoiceClick = {}
                )
            }

            composable(Screen.InvoiceList.route) {
                InvoiceListScreen(
                    onNavigateToCreate = {
                        navController.navigate(Screen.CreateInvoice.route)
                    },
                    onViewPdf = { path ->
                        navController.navigate(Screen.PdfPreview.passPath(path))
                    },
                    activeSearch = activeSearch,
                    searchQuery = query,
                    onSearchQueryChange = { query = it },
                    onSearchClosed = {
                        query = ""
                        activeSearch = false
                    },
                    onInvoiceClick = { invoiceNo ->
                        // Handle invoice click if needed
                        Log.d("NavGraph", "Invoice clicked: $invoiceNo")
                    },
                    onExportPdf = { invoiceNo ->
                        // This is handled by the ViewModel now, but you can add additional logic here
                        Log.d("NavGraph", "Export PDF for invoice: $invoiceNo")
                    }
                )
            }

            composable(Screen.Pdfs.route) {
                val context = LocalContext.current
                val pdfGenerator = remember { PdfGenerator(context) }
                PdfListScreen(
                    onPdfClick = { path ->
                        navController.navigate(Screen.PdfPreview.passPath(path))
                    },
                    pdfGenerator = pdfGenerator
                )
            }

            composable(Screen.CreateInvoice.route) {
                CreateInvoiceScreen(
                    onNavigateToInvoiceList = {
                        navController.popBackStack()
                    },
                    onSaveClick = {
                        navController.navigate(Screen.InvoiceList.route)
                    }
                )
            }

            composable(
                route = "pdf_preview/{path}",
                arguments = listOf(navArgument("path") { type = NavType.StringType })
            ) { backStackEntry ->
                val encodedPath = backStackEntry.arguments?.getString("path") ?: ""
                val path = try {
                    Uri.decode(encodedPath)
                } catch (e: Exception) {
                    encodedPath
                }

                PdfPreviewScreen(
                    pdfPath = path,
                    onNavigateBack = {
                        navController.popBackStack()
                    }
                )
            }
        }
    }
}
// Helper function to create encoded route
fun createPdfPreviewRoute(path: String): String {
    val encodedPath = URLEncoder.encode(path, "UTF-8")
        .replace("+", "%20")
        .replace("/", "%2F")
    return "pdf_preview/$encodedPath"
}

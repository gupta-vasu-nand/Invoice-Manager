package com.vng.invoice.data.local.preferences

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

private val Context.dataStore by preferencesDataStore("user_preferences")

@Singleton
class UserPreferences @Inject constructor(
    @ApplicationContext private val context: Context
) {
    // Preference Keys
    private object PreferencesKeys {
        val IS_DARK_MODE = booleanPreferencesKey("is_dark_mode")
        val DEFAULT_COMPANY_NAME = stringPreferencesKey("default_company_name")
        val DEFAULT_COMPANY_ADDRESS = stringPreferencesKey("default_company_address")
        val DEFAULT_COMPANY_CONTACT = stringPreferencesKey("default_company_contact")
        val DEFAULT_COMPANY_EMAIL = stringPreferencesKey("default_company_email")
        val DEFAULT_BANK_NAME = stringPreferencesKey("default_bank_name")
        val DEFAULT_BANK_ACCOUNT = stringPreferencesKey("default_bank_account")
        val DEFAULT_BANK_IFSC = stringPreferencesKey("default_bank_ifsc")
        val DEFAULT_BANK_BRANCH = stringPreferencesKey("default_bank_branch")
        val DEFAULT_TAX_VAT = stringPreferencesKey("default_tax_vat")
        val DEFAULT_TAX_CST = stringPreferencesKey("default_tax_cst")
        val AUTO_SAVE = booleanPreferencesKey("auto_save")
        val LAST_INVOICE_NUMBER = intPreferencesKey("last_invoice_number")
        val PDF_EXPORT_PATH = stringPreferencesKey("pdf_export_path")
        val IS_FIRST_LAUNCH = booleanPreferencesKey("is_first_launch")
    }

    // Theme Preferences
    suspend fun setDarkMode(enabled: Boolean) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.IS_DARK_MODE] = enabled
        }
    }

    val isDarkMode: Flow<Boolean> = context.dataStore.data
        .map { preferences ->
            preferences[PreferencesKeys.IS_DARK_MODE] ?: false
        }

    // Default Company Details
    suspend fun saveDefaultCompanyDetails(
        name: String,
        address: String,
        contact: String,
        email: String
    ) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.DEFAULT_COMPANY_NAME] = name
            preferences[PreferencesKeys.DEFAULT_COMPANY_ADDRESS] = address
            preferences[PreferencesKeys.DEFAULT_COMPANY_CONTACT] = contact
            preferences[PreferencesKeys.DEFAULT_COMPANY_EMAIL] = email
        }
    }

    fun getDefaultCompanyDetails(): Flow<CompanyPreferences> = context.dataStore.data
        .map { preferences ->
            CompanyPreferences(
                name = preferences[PreferencesKeys.DEFAULT_COMPANY_NAME] ?: "",
                address = preferences[PreferencesKeys.DEFAULT_COMPANY_ADDRESS] ?: "",
                contact = preferences[PreferencesKeys.DEFAULT_COMPANY_CONTACT] ?: "",
                email = preferences[PreferencesKeys.DEFAULT_COMPANY_EMAIL] ?: ""
            )
        }

    // Default Bank Details
    suspend fun saveDefaultBankDetails(
        bankName: String,
        accountNo: String,
        ifsc: String,
        branch: String
    ) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.DEFAULT_BANK_NAME] = bankName
            preferences[PreferencesKeys.DEFAULT_BANK_ACCOUNT] = accountNo
            preferences[PreferencesKeys.DEFAULT_BANK_IFSC] = ifsc
            preferences[PreferencesKeys.DEFAULT_BANK_BRANCH] = branch
        }
    }

    fun getDefaultBankDetails(): Flow<BankPreferences> = context.dataStore.data
        .map { preferences ->
            BankPreferences(
                bankName = preferences[PreferencesKeys.DEFAULT_BANK_NAME] ?: "",
                accountNo = preferences[PreferencesKeys.DEFAULT_BANK_ACCOUNT] ?: "",
                ifsc = preferences[PreferencesKeys.DEFAULT_BANK_IFSC] ?: "",
                branch = preferences[PreferencesKeys.DEFAULT_BANK_BRANCH] ?: ""
            )
        }

    // Default Tax Details
    suspend fun saveDefaultTaxDetails(vatTin: String, cstNo: String) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.DEFAULT_TAX_VAT] = vatTin
            preferences[PreferencesKeys.DEFAULT_TAX_CST] = cstNo
        }
    }

    // App Settings
    suspend fun setAutoSave(enabled: Boolean) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.AUTO_SAVE] = enabled
        }
    }

    val isAutoSaveEnabled: Flow<Boolean> = context.dataStore.data
        .map { preferences ->
            preferences[PreferencesKeys.AUTO_SAVE] ?: true
        }

    // First Launch
    suspend fun setFirstLaunchComplete() {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.IS_FIRST_LAUNCH] = false
        }
    }

    val isFirstLaunch: Flow<Boolean> = context.dataStore.data
        .map { preferences ->
            preferences[PreferencesKeys.IS_FIRST_LAUNCH] ?: true
        }

    // PDF Export Path
    suspend fun setPdfExportPath(path: String) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.PDF_EXPORT_PATH] = path
        }
    }

    val pdfExportPath: Flow<String> = context.dataStore.data
        .map { preferences ->
            preferences[PreferencesKeys.PDF_EXPORT_PATH] ?: "Invoices"
        }

    // Clear all preferences
    suspend fun clearAllPreferences() {
        context.dataStore.edit { it.clear() }
    }
}

// Data classes for preferences
data class CompanyPreferences(
    val name: String,
    val address: String,
    val contact: String,
    val email: String
)

data class BankPreferences(
    val bankName: String,
    val accountNo: String,
    val ifsc: String,
    val branch: String
)
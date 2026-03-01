package com.vng.invoice.presentation.screens.create

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.vng.invoice.data.local.database.entities.InvoiceEntity
import com.vng.invoice.data.models.CompanyInfo
import com.vng.invoice.data.models.ConsigneeInfo
import com.vng.invoice.data.models.InvoiceWithItems
import com.vng.invoice.data.models.Item
import com.vng.invoice.data.repository.InvoiceRepository
import com.vng.invoice.domain.usercases.CalculateTotalsUseCase
import com.vng.invoice.domain.usercases.ConvertAmountToWordsUseCase
import com.vng.invoice.domain.usercases.GenerateInvoiceNumberUseCase
import com.vng.invoice.presentation.components.NotificationType
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import javax.inject.Inject

data class CreateInvoiceUiState(
    val companyName: String = "",
    val companyAddressLine1: String = "",
    val companyAddressLine2: String = "",
    val companyAddressLine3: String = "",
    val companyContact: String = "",
    val companyEmail: String = "",
    val companySuggestions: List<CompanyInfo> = emptyList(),

    val consigneeName: String = "",
    val consigneeAddress1: String = "",
    val consigneeAddress2: String = "",
    val consigneeAddress3: String = "",
    val consigneeGST: String = "",
    val consigneeState: String = "",
    val consigneeSuggestions: List<ConsigneeInfo> = emptyList(),

    val invoiceDate: Long = System.currentTimeMillis(),
    val deliveryNote: String = "",
    val paymentMode: String = "Cash",
    val supplierRef: String = "",
    val otherReference: String = "",
    val buyerOrderNo: String = "",
    val buyerOrderDate: Long? = null,
    val dispatchDocNo: String = "",
    val dispatchDate: Long? = null,
    val transportName: String = "",
    val destination: String = "",
    val ewayNumber: String = "",

    val items: List<Item> = emptyList(),
    val totalQuantity: Double = 0.0,
    val totalAmount: Double = 0.0,
    val amountInWords: String = "Zero Rupees Only",

    val vatTin: String = "",
    val cstNo: String = "",
    val buyerTin: String = "",

    val bankName: String = "",
    val bankBranch: String = "",
    val bankRTGS: String = "",
    val bankAccountNo: String = "",

    val isLoading: Boolean = false,
    val notification: Pair<String, NotificationType>? = null
)

@HiltViewModel
class CreateInvoiceViewModel @Inject constructor(
    private val repository: InvoiceRepository,
    private val generateInvoiceNumber: GenerateInvoiceNumberUseCase,
    private val calculateTotals: CalculateTotalsUseCase,
    private val convertToWords: ConvertAmountToWordsUseCase
) : ViewModel() {

    private val _uiState = MutableStateFlow(CreateInvoiceUiState())
    val uiState: StateFlow<CreateInvoiceUiState> = _uiState

    private val searchJob = Job()
    private val companySearchScope = CoroutineScope(Dispatchers.IO + searchJob)
    private val consigneeSearchScope = CoroutineScope(Dispatchers.IO + searchJob)

    fun onCompanyNameChanged(name: String) {
        _uiState.update { it.copy(companyName = name) }
        if (name.length >= 2) {
            companySearchScope.launch {
                repository.searchCompanies("%$name%").collectLatest { suggestions ->
                    _uiState.update { state ->
                        state.copy(companySuggestions = suggestions)
                    }
                }
            }
        } else {
            _uiState.update { it.copy(companySuggestions = emptyList()) }
        }
    }

    fun onCompanyAddressLine1Changed(address: String) {
        _uiState.update { it.copy(companyAddressLine1 = address) }
    }

    fun onCompanyAddressLine2Changed(address: String) {
        _uiState.update { it.copy(companyAddressLine2 = address) }
    }

    fun onCompanyAddressLine3Changed(address: String) {
        _uiState.update { it.copy(companyAddressLine3 = address) }
    }

    fun onCompanyContactChanged(contact: String) {
        _uiState.update { it.copy(companyContact = contact) }
    }

    fun onCompanyEmailChanged(email: String) {
        _uiState.update { it.copy(companyEmail = email) }
    }

    fun selectCompany(company: CompanyInfo) {
        _uiState.update {
            it.copy(
                companyName = company.name,
                companyAddressLine1 = company.addressLine1 ?: "",
                companyAddressLine2 = company.addressLine2 ?: "",
                companyAddressLine3 = company.addressLine3 ?: "",
                companyContact = company.contact ?: "",
                companyEmail = company.email ?: "",
                companySuggestions = emptyList()
            )
        }
    }

    fun onConsigneeNameChanged(name: String) {
        _uiState.update { it.copy(consigneeName = name) }
        if (name.length >= 2) {
            consigneeSearchScope.launch {
                repository.searchConsignees("%$name%").collectLatest { suggestions ->
                    _uiState.update { state ->
                        state.copy(consigneeSuggestions = suggestions)
                    }
                }
            }
        } else {
            _uiState.update { it.copy(consigneeSuggestions = emptyList()) }
        }
    }

    fun onConsigneeAddress1Changed(address: String) {
        _uiState.update { it.copy(consigneeAddress1 = address) }
    }

    fun onConsigneeAddress2Changed(address: String) {
        _uiState.update { it.copy(consigneeAddress2 = address) }
    }

    fun onConsigneeAddress3Changed(address: String) {
        _uiState.update { it.copy(consigneeAddress3 = address) }
    }

    fun onConsigneeGSTChanged(gst: String) {
        _uiState.update { it.copy(consigneeGST = gst) }
    }

    fun onConsigneeStateChanged(state: String) {
        _uiState.update { it.copy(consigneeState = state) }
    }

    fun selectConsignee(consignee: ConsigneeInfo) {
        _uiState.update {
            it.copy(
                consigneeName = consignee.name,
                consigneeAddress1 = consignee.address1 ?: "",
                consigneeAddress2 = consignee.address2 ?: "",
                consigneeAddress3 = consignee.address3 ?: "",
                consigneeGST = consignee.gst ?: "",
                consigneeState = consignee.state ?: "",
                consigneeSuggestions = emptyList()
            )
        }
    }

    fun onInvoiceDateChanged(date: Long) {
        _uiState.update { it.copy(invoiceDate = date) }
    }

    fun onDeliveryNoteChanged(note: String) {
        _uiState.update { it.copy(deliveryNote = note) }
    }

    fun onPaymentModeChanged(mode: String) {
        _uiState.update { it.copy(paymentMode = mode) }
    }

    fun onSupplierRefChanged(ref: String) {
        _uiState.update { it.copy(supplierRef = ref) }
    }

    fun onOtherReferenceChanged(ref: String) {
        _uiState.update { it.copy(otherReference = ref) }
    }

    fun onBuyerOrderNoChanged(orderNo: String) {
        _uiState.update { it.copy(buyerOrderNo = orderNo) }
    }

    fun onBuyerOrderDateChanged(date: Long?) {
        _uiState.update { it.copy(buyerOrderDate = date) }
    }

    fun onDispatchDocNoChanged(docNo: String) {
        _uiState.update { it.copy(dispatchDocNo = docNo) }
    }

    fun onDispatchDateChanged(date: Long?) {
        _uiState.update { it.copy(dispatchDate = date) }
    }

    fun onTransportNameChanged(name: String) {
        _uiState.update { it.copy(transportName = name) }
    }

    fun onDestinationChanged(destination: String) {
        _uiState.update { it.copy(destination = destination) }
    }

    fun onEwayNumberChanged(eway: String) {
        _uiState.update { it.copy(ewayNumber = eway) }
    }

    fun addItem() {
        val newItem = Item(
            description = "",
            quantity = 0.0,
            rate = 0.0,
            unit = "kg",
            amount = 0.0
        )
        _uiState.update { it.copy(items = it.items + newItem) }
    }

    fun updateItem(index: Int, field: String, value: Any) {
        val currentItems = _uiState.value.items.toMutableList()

        when (field) {
            "description" -> {
                currentItems[index] = currentItems[index].copy(description = value as String)
            }
            "quantity" -> {
                val qty = (value as? Double) ?: 0.0
                val currentItem = currentItems[index]
                val amount = qty * currentItem.rate
                currentItems[index] = currentItem.copy(
                    quantity = qty,
                    amount = amount
                )
            }
            "rate" -> {
                val rate = (value as? Double) ?: 0.0
                val currentItem = currentItems[index]
                val amount = currentItem.quantity * rate
                currentItems[index] = currentItem.copy(
                    rate = rate,
                    amount = amount
                )
            }
            "unit" -> {
                currentItems[index] = currentItems[index].copy(unit = value as String)
            }
        }

        _uiState.update { it.copy(items = currentItems) }
        calculateTotals()
    }

    // Removed recalculateItemAmount function as it's now handled in updateItem

    private fun calculateTotals() {
        val result = calculateTotals(_uiState.value.items)
        _uiState.update {
            it.copy(
                totalQuantity = result.totalQuantity,
                totalAmount = result.totalAmount,
                amountInWords = convertToWords(result.totalAmount)
            )
        }
    }

    fun removeItem(index: Int) {
        val updatedItems = _uiState.value.items.toMutableList()
        updatedItems.removeAt(index)
        _uiState.update { it.copy(items = updatedItems) }
        calculateTotals()
    }

    fun onVatTinChanged(vat: String) {
        _uiState.update { it.copy(vatTin = vat) }
    }

    fun onCstNoChanged(cst: String) {
        _uiState.update { it.copy(cstNo = cst) }
    }

    fun onBuyerTinChanged(tin: String) {
        _uiState.update { it.copy(buyerTin = tin) }
    }

    fun onBankNameChanged(name: String) {
        _uiState.update { it.copy(bankName = name) }
    }

    fun onBankBranchChanged(branch: String) {
        _uiState.update { it.copy(bankBranch = branch) }
    }

    fun onBankRTGSChanged(rtgs: String) {
        _uiState.update { it.copy(bankRTGS = rtgs) }
    }

    fun onBankAccountNoChanged(accountNo: String) {
        _uiState.update { it.copy(bankAccountNo = accountNo) }
    }

    fun autoFillFromLast() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            try {
                val lastInvoice = repository.getLastInvoice()
                if (lastInvoice != null) {
                    fillInvoiceData(lastInvoice)
                    showNotification("Auto-filled from last invoice", NotificationType.SUCCESS)
                } else {
                    showNotification("No previous invoice found", NotificationType.INFO)
                }
            } catch (e: Exception) {
                showNotification("Error: ${e.message}", NotificationType.ERROR)
            } finally {
                _uiState.update { it.copy(isLoading = false) }
            }
        }
    }

    private fun fillInvoiceData(invoice: InvoiceWithItems) {
        _uiState.update {
            it.copy(
                // Company details
                companyName = invoice.invoice.companyName,
                companyAddressLine1 = invoice.invoice.companyAddressLine1,
                companyAddressLine2 = invoice.invoice.companyAddressLine2,
                companyAddressLine3 = invoice.invoice.companyAddressLine3,
                companyContact = invoice.invoice.companyContact,
                companyEmail = invoice.invoice.companyEmail,

                // Consignee details
                consigneeName = invoice.invoice.consigneeName,
                consigneeAddress1 = invoice.invoice.consigneeAddress1,
                consigneeAddress2 = invoice.invoice.consigneeAddress2,
                consigneeAddress3 = invoice.invoice.consigneeAddress3,
                consigneeGST = invoice.invoice.consigneeGST,
                consigneeState = invoice.invoice.consigneeState,

                // Invoice metadata
                deliveryNote = invoice.invoice.deliveryNote,
                paymentMode = invoice.invoice.paymentMode,
                supplierRef = invoice.invoice.supplierRef,
                otherReference = invoice.invoice.otherReference,
                buyerOrderNo = invoice.invoice.buyerOrderNo,
                buyerOrderDate = invoice.invoice.buyerOrderDate,
                dispatchDocNo = invoice.invoice.dispatchDocNo,
                dispatchDate = invoice.invoice.dispatchDate,
                transportName = invoice.invoice.transportName,
                destination = invoice.invoice.destination,
                ewayNumber = invoice.invoice.ewayNumber,

                // Tax details
                vatTin = invoice.invoice.vatTin,
                cstNo = invoice.invoice.cstNo,
                buyerTin = invoice.invoice.buyerTin,

                // Bank details
                bankName = invoice.invoice.bankName,
                bankBranch = invoice.invoice.bankBranch,
                bankRTGS = invoice.invoice.bankRTGS,
                bankAccountNo = invoice.invoice.bankAccountNo,

                // Items (converted)
                items = invoice.items.map { entity ->
                    Item(
                        description = entity.description,
                        quantity = entity.quantity,
                        rate = entity.rate,
                        unit = entity.unit,
                        amount = entity.amount
                    )
                }
            )
        }
        calculateTotals()
    }

    fun saveInvoice() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            try {
                // Validate
                if (_uiState.value.items.isEmpty()) {
                    showNotification("Please add at least one item", NotificationType.ERROR)
                    return@launch
                }

                if (_uiState.value.consigneeName.isBlank()) {
                    showNotification("Consignee name is required", NotificationType.ERROR)
                    return@launch
                }

                // Generate invoice number
                val invoiceNo = generateInvoiceNumber()

                // Create invoice entity
                val invoice = InvoiceEntity(
                    invoiceNo = invoiceNo,

                    // Company Details
                    companyName = _uiState.value.companyName,
                    companyAddressLine1 = _uiState.value.companyAddressLine1,
                    companyAddressLine2 = _uiState.value.companyAddressLine2,
                    companyAddressLine3 = _uiState.value.companyAddressLine3,
                    companyContact = _uiState.value.companyContact,
                    companyEmail = _uiState.value.companyEmail,

                    // Consignee Details
                    consigneeName = _uiState.value.consigneeName,
                    consigneeAddress1 = _uiState.value.consigneeAddress1,
                    consigneeAddress2 = _uiState.value.consigneeAddress2,
                    consigneeAddress3 = _uiState.value.consigneeAddress3,
                    consigneeGST = _uiState.value.consigneeGST,
                    consigneeState = _uiState.value.consigneeState,

                    // Invoice Metadata
                    invoiceDate = _uiState.value.invoiceDate,
                    deliveryNote = _uiState.value.deliveryNote,
                    paymentMode = _uiState.value.paymentMode,
                    supplierRef = _uiState.value.supplierRef,
                    otherReference = _uiState.value.otherReference,
                    buyerOrderNo = _uiState.value.buyerOrderNo,
                    buyerOrderDate = _uiState.value.buyerOrderDate,
                    dispatchDocNo = _uiState.value.dispatchDocNo,
                    dispatchDate = _uiState.value.dispatchDate,
                    transportName = _uiState.value.transportName,
                    destination = _uiState.value.destination,
                    ewayNumber = _uiState.value.ewayNumber,

                    // Totals
                    totalQuantity = _uiState.value.totalQuantity,
                    totalAmount = _uiState.value.totalAmount,
                    amountInWords = _uiState.value.amountInWords,

                    // Tax Details
                    vatTin = _uiState.value.vatTin,
                    cstNo = _uiState.value.cstNo,
                    buyerTin = _uiState.value.buyerTin,

                    // Bank Details
                    bankName = _uiState.value.bankName,
                    bankBranch = _uiState.value.bankBranch,
                    bankRTGS = _uiState.value.bankRTGS,
                    bankAccountNo = _uiState.value.bankAccountNo,

                    // PDF Tracking
                    pdfPath = "",
                    pdfExported = false,
                    pdfExportedAt = null,

                    // Timestamps
                    createdAt = System.currentTimeMillis(),
                    updatedAt = System.currentTimeMillis()
                )

                // Save to database
                repository.saveInvoice(invoice, _uiState.value.items)

                showNotification("Invoice saved successfully!", NotificationType.SUCCESS)
                clearForm()

            } catch (e: Exception) {
                showNotification("Failed to save: ${e.message}", NotificationType.ERROR)
            } finally {
                _uiState.update { it.copy(isLoading = false) }
            }
        }
    }

    private fun clearForm() {
        _uiState.update {
            CreateInvoiceUiState(
                invoiceDate = System.currentTimeMillis()
            )
        }
    }

    private fun showNotification(message: String, type: NotificationType) {
        _uiState.update { it.copy(notification = Pair(message, type)) }
    }

    fun clearNotification() {
        _uiState.update { it.copy(notification = null) }
    }

    override fun onCleared() {
        super.onCleared()
        searchJob.cancel()
    }
}
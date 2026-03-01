// script.js - Updated with enhanced autocomplete
let items = [];
let autoFillBtn = document.getElementById('autoFillBtn');
let addItemBtn = document.getElementById('addItemBtn');
let itemsBody = document.getElementById('itemsBody');
let totalAmountDisplay = document.getElementById('totalAmountDisplay');
let amountInWordsDisplay = document.getElementById('amountInWordsDisplay');
let notification = document.getElementById('notification');
let invoiceForm = document.getElementById('invoiceForm');

// Set today's date as default for invoice date
document.getElementById('invoiceDate').valueAsDate = new Date();

// Notification function
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    setTimeout(() => {
        notification.style.display = 'none';
    }, 3000);
}

// Format currency in Indian format
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Parse number with proper decimal handling
function parseDecimal(value) {
    if (!value || value === '') return 0;
    // Remove any non-numeric characters except decimal point
    const cleaned = value.toString().replace(/[^\d.-]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
}

// Convert number to words (Indian format)
function convertAmountToWords(amount) {
    if (!amount || amount === 0) return 'Zero Rupees Only';
    
    const numToWord = (num) => {
        const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
            'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
        const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
        
        if (num === 0) return '';
        if (num < 20) return ones[num];
        if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
        return '';
    };

    const convert = (num) => {
        if (num === 0) return '';
        
        const crore = Math.floor(num / 10000000);
        const lakh = Math.floor((num % 10000000) / 100000);
        const thousand = Math.floor((num % 100000) / 1000);
        const hundred = Math.floor((num % 1000) / 100);
        const remainder = Math.floor(num % 100);
        
        let words = [];
        
        if (crore > 0) words.push(numToWord(crore) + ' Crore');
        if (lakh > 0) words.push(numToWord(lakh) + ' Lakh');
        if (thousand > 0) words.push(numToWord(thousand) + ' Thousand');
        if (hundred > 0) words.push(numToWord(hundred) + ' Hundred');
        if (remainder > 0) words.push(numToWord(remainder));
        
        return words.join(' ');
    };

    const wholePart = Math.floor(amount);
    const decimalPart = Math.round((amount - wholePart) * 100);
    
    let words = convert(wholePart) + ' Rupees';
    if (decimalPart > 0) {
        words += ' and ' + convert(decimalPart) + ' Paise';
    }
    words += ' Only';
    
    return words;
}

// Calculate totals with proper decimal handling
function calculateTotals() {
    let totalQty = 0;
    let totalAmt = 0;
    
    items.forEach((item, index) => {
        const qty = parseDecimal(item.quantity);
        const rate = parseDecimal(item.rate);
        const amount = qty * rate;
        
        items[index].amount = amount;
        totalQty += qty;
        totalAmt += amount;
        
        let amountTd = document.getElementById(`amount-${index}`);
        if(amountTd) {
            amountTd.textContent = formatCurrency(amount);
        }
    });
    
    totalAmountDisplay.textContent = formatCurrency(totalAmt);
    amountInWordsDisplay.innerHTML = '<strong>Amount in words:</strong> ' + convertAmountToWords(totalAmt);
    
    return { totalQty, totalAmt };
}

// Render items table with proper input handling
function renderItems() {
    if (!itemsBody) return;
    
    if (items.length === 0) {
        itemsBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No items added. Click "Add Item" to begin.</td></tr>';
        return;
    }
    
    itemsBody.innerHTML = items.map((item, index) => `
        <tr>
            <td>
                <input type="text" 
                       value="${item.description || ''}" 
                       placeholder="Description" 
                       oninput="updateItem(${index}, 'description', this.value)"
                       style="width: 100%; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 4px;">
            </td>
            <td>
                <input type="number" 
                       value="${item.quantity || ''}" 
                       placeholder="Qty" 
                       min="0" 
                       step="0.001" 
                       oninput="updateItem(${index}, 'quantity', this.value)"
                       style="width: 100%; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 4px;">
            </td>
            <td>
                <input type="number" 
                       value="${item.rate || ''}" 
                       placeholder="Rate" 
                       min="0" 
                       step="0.01" 
                       oninput="updateItem(${index}, 'rate', this.value)"
                       style="width: 100%; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 4px;">
            </td>
            <td>
                <input type="text" 
                       value="${item.unit || 'kg'}" 
                       placeholder="Unit" 
                       oninput="updateItem(${index}, 'unit', this.value)"
                       style="width: 100%; padding: 0.5rem; border: 1px solid #e2e8f0; border-radius: 4px;">
            </td>
            <td id="amount-${index}" style="text-align: right; font-weight: 600; padding: 0.5rem;">
                ${formatCurrency(item.amount || 0)}
            </td>
            <td style="text-align: center;">
                <button type="button" class="btn btn-small btn-delete" onclick="removeItem(${index})" style="padding: 0.25rem 0.75rem;">Remove</button>
            </td>
        </tr>
    `).join('');
}

// Update item with proper decimal handling
window.updateItem = function(index, field, value) {
    items[index][field] = value;
    calculateTotals();
};

// Remove item
window.removeItem = function(index) {
    items.splice(index, 1);
    renderItems();
    calculateTotals();
};

// Add new item with proper defaults
function addItem() {
    items.push({
        description: '',
        quantity: '',
        rate: '',
        unit: 'kg',
        amount: 0
    });
    renderItems();
    
    // Focus on the new item's description field
    setTimeout(() => {
        const lastRow = itemsBody.lastElementChild;
        if (lastRow) {
            const firstInput = lastRow.querySelector('input');
            if (firstInput) firstInput.focus();
        }
    }, 100);
}

// Auto fill from last invoice
async function autoFillFromLast() {
    try {
        showNotification('Fetching last invoice...', 'info');
        const response = await fetch('/api/invoices/last');
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Failed to fetch');
        }
        
        if (!result.success || !result.data) {
            showNotification('No previous invoice found', 'error');
            return;
        }
        
        const lastInvoice = result.data;
        
        // Fill all form fields except invoice number
        const fields = [
            'companyName', 'companyAddressLine1', 'companyAddressLine2', 'companyAddressLine3',
            'companyContact', 'companyEmail', 'consigneeName', 'consigneeAddress1', 'consigneeAddress2',
            'consigneeAddress3', 'consigneeGST', 'consigneeState', 'deliveryNote', 'paymentMode',
            'supplierRef', 'otherReference', 'buyerOrderNo', 'dispatchDocNo', 'transportName',
            'destination', 'ewayNumber', 'vatTin', 'cstNo', 'buyerTin', 'bankName', 'bankBranch',
            'bankRTGS', 'bankAccountNo'
        ];
        
        fields.forEach(field => {
            const element = document.getElementById(field);
            if (element && lastInvoice[field]) {
                element.value = lastInvoice[field];
            }
        });
        
        // Set dates if available
        if (lastInvoice.buyerOrderDate) {
            document.getElementById('buyerOrderDate').value = new Date(lastInvoice.buyerOrderDate).toISOString().split('T')[0];
        }
        if (lastInvoice.dispatchDate) {
            document.getElementById('dispatchDate').value = new Date(lastInvoice.dispatchDate).toISOString().split('T')[0];
        }
        
        // Fill items with proper decimal values
        if (lastInvoice.items && lastInvoice.items.length > 0) {
            items = lastInvoice.items.map(item => ({
                description: item.description || '',
                quantity: item.quantity || '',
                rate: item.rate || '',
                unit: item.unit || 'kg',
                amount: item.amount || 0
            }));
            renderItems();
            calculateTotals();
        }
        
        showNotification('Form auto-filled from last invoice successfully');
    } catch (error) {
        console.error('Auto-fill error:', error);
        showNotification('Failed to auto-fill: ' + error.message, 'error');
    }
}

// Save invoice
async function saveInvoice(event) {
    event.preventDefault();
    
    // Validate at least one item
    if (items.length === 0) {
        showNotification('Please add at least one item', 'error');
        return;
    }
    
    // Validate items have required fields
    const invalidItems = items.some(item => !item.description || !item.quantity || !item.rate);
    if (invalidItems) {
        showNotification('Please fill in all item details (description, quantity, and rate)', 'error');
        return;
    }
    
    // Validate consignee name
    if (!document.getElementById('consigneeName').value) {
        showNotification('Consignee Name is required', 'error');
        document.getElementById('consigneeName').focus();
        return;
    }
    
    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Saving...';
    submitBtn.disabled = true;
    
    // Gather form data
    const formData = new FormData(invoiceForm);
    const invoiceData = {};
    
    for (let [key, value] of formData.entries()) {
        invoiceData[key] = value;
    }
    
    // Calculate amount in words
    const totalAmt = items.reduce((sum, item) => {
        return sum + (parseDecimal(item.quantity) * parseDecimal(item.rate));
    }, 0);
    
    // Ensure numeric values are properly formatted
    invoiceData.items = items.map(item => ({
        ...item,
        quantity: parseDecimal(item.quantity),
        rate: parseDecimal(item.rate),
        amount: parseDecimal(item.quantity) * parseDecimal(item.rate)
    }));
    
    // Add amount in words
    invoiceData.amountInWords = convertAmountToWords(totalAmt);
    
    try {
        const response = await fetch('/api/invoices', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(invoiceData)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Failed to save invoice');
        }
        
        showNotification('Invoice saved successfully!');
        
        // Reset form for new invoice
        items = [];
        renderItems();
        invoiceForm.reset();
        document.getElementById('invoiceDate').valueAsDate = new Date();
        calculateTotals();
        
        // Add one empty item for next invoice
        addItem();
        
    } catch (error) {
        showNotification('Failed to save: ' + error.message, 'error');
    } finally {
        // Restore button state
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Event listeners
if (addItemBtn) {
    addItemBtn.addEventListener('click', addItem);
}

if (autoFillBtn) {
    autoFillBtn.addEventListener('click', autoFillFromLast);
}

if (invoiceForm) {
    invoiceForm.addEventListener('submit', saveInvoice);
}

// Initialize with one empty item
addItem();

// Add keyboard shortcut for adding item (Ctrl+Enter)
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter' && addItemBtn) {
        e.preventDefault();
        addItem();
    }
});

// Autocomplete functionality
let companySearchTimeout;
let consigneeSearchTimeout;
let selectedSuggestionIndex = -1;

// Company autocomplete
const companyInput = document.getElementById('companyName');
const companySuggestions = document.getElementById('companySuggestions');

if (companyInput) {
    companyInput.addEventListener('input', function() {
        clearTimeout(companySearchTimeout);
        const searchTerm = this.value.trim();
        
        if (searchTerm.length < 2) {
            companySuggestions.classList.remove('active');
            return;
        }
        
        // Show loading
        companySuggestions.innerHTML = '<div class="suggestions-loading">Searching companies...</div>';
        companySuggestions.classList.add('active');
        
        companySearchTimeout = setTimeout(() => {
            fetchCompanySuggestions(searchTerm);
        }, 300);
    });
    
    companyInput.addEventListener('keydown', function(e) {
        handleSuggestionKeydown(e, 'company');
    });
    
    // Close suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!companyInput.contains(e.target) && !companySuggestions.contains(e.target)) {
            companySuggestions.classList.remove('active');
        }
    });
}

// Consignee autocomplete
const consigneeInput = document.getElementById('consigneeName');
const consigneeSuggestions = document.getElementById('consigneeSuggestions');

if (consigneeInput) {
    consigneeInput.addEventListener('input', function() {
        clearTimeout(consigneeSearchTimeout);
        const searchTerm = this.value.trim();
        
        if (searchTerm.length < 2) {
            consigneeSuggestions.classList.remove('active');
            return;
        }
        
        // Show loading
        consigneeSuggestions.innerHTML = '<div class="suggestions-loading">Searching consignees...</div>';
        consigneeSuggestions.classList.add('active');
        
        consigneeSearchTimeout = setTimeout(() => {
            fetchConsigneeSuggestions(searchTerm);
        }, 300);
    });
    
    consigneeInput.addEventListener('keydown', function(e) {
        handleSuggestionKeydown(e, 'consignee');
    });
    
    // Close suggestions when clicking outside
    document.addEventListener('click', function(e) {
        if (!consigneeInput.contains(e.target) && !consigneeSuggestions.contains(e.target)) {
            consigneeSuggestions.classList.remove('active');
        }
    });
}

// Fetch company suggestions
async function fetchCompanySuggestions(searchTerm) {
    try {
        const response = await fetch(`/api/companies?search=${encodeURIComponent(searchTerm)}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        displayCompanySuggestions(result.data, searchTerm);
    } catch (error) {
        companySuggestions.innerHTML = `<div class="suggestions-no-results">Error: ${error.message}</div>`;
    }
}

// Display company suggestions
function displayCompanySuggestions(companies, searchTerm) {
    if (!companies || companies.length === 0) {
        companySuggestions.innerHTML = '<div class="suggestions-no-results">No companies found</div>';
        return;
    }
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    
    companySuggestions.innerHTML = companies.map(company => {
        const highlightedName = company.name.replace(regex, '<span class="suggestion-highlight">$1</span>');
        
        return `
            <div class="suggestion-item" onclick="selectCompany('${company.name.replace(/'/g, "\\'")}')">
                <div class="suggestion-main">${highlightedName}</div>
                <div class="suggestion-subtext">
                    <span><i class="fas fa-map-marker-alt"></i> ${company.addressLine1 || ''} ${company.addressLine2 || ''}</span>
                    <span><i class="fas fa-phone"></i> ${company.contact || 'N/A'}</span>
                    <span><i class="fas fa-envelope"></i> ${company.email || 'N/A'}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Select company
async function selectCompany(companyName) {
    try {
        showNotification('Loading company details...', 'info');
        companyInput.value = companyName;
        companySuggestions.classList.remove('active');
        
        const response = await fetch(`/api/companies/${encodeURIComponent(companyName)}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const company = result.data;
        
        // Fill company fields
        document.getElementById('companyAddressLine1').value = company.companyAddressLine1 || '';
        document.getElementById('companyAddressLine2').value = company.companyAddressLine2 || '';
        document.getElementById('companyAddressLine3').value = company.companyAddressLine3 || '';
        document.getElementById('companyContact').value = company.companyContact || '';
        document.getElementById('companyEmail').value = company.companyEmail || '';
        
        showNotification('Company details loaded successfully');
    } catch (error) {
        showNotification('Failed to load company details: ' + error.message, 'error');
    }
}

// Fetch consignee suggestions
async function fetchConsigneeSuggestions(searchTerm) {
    try {
        const response = await fetch(`/api/consignees?search=${encodeURIComponent(searchTerm)}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        displayConsigneeSuggestions(result.data, searchTerm);
    } catch (error) {
        consigneeSuggestions.innerHTML = `<div class="suggestions-no-results">Error: ${error.message}</div>`;
    }
}

// Display consignee suggestions
function displayConsigneeSuggestions(consignees, searchTerm) {
    if (!consignees || consignees.length === 0) {
        consigneeSuggestions.innerHTML = '<div class="suggestions-no-results">No consignees found</div>';
        return;
    }
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    
    consigneeSuggestions.innerHTML = consignees.map(consignee => {
        const highlightedName = consignee.name.replace(regex, '<span class="suggestion-highlight">$1</span>');
        
        return `
            <div class="suggestion-item" onclick="selectConsignee('${consignee.name.replace(/'/g, "\\'")}')">
                <div class="suggestion-main">${highlightedName}</div>
                <div class="suggestion-subtext">
                    <span><i class="fas fa-map-marker-alt"></i> ${consignee.address1 || ''} ${consignee.address2 || ''}</span>
                    <span><i class="fas fa-id-card"></i> GST: ${consignee.gst || 'N/A'}</span>
                    <span><i class="fas fa-map-pin"></i> ${consignee.state || 'N/A'}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Select consignee
async function selectConsignee(consigneeName) {
    try {
        showNotification('Loading consignee details...', 'info');
        consigneeInput.value = consigneeName;
        consigneeSuggestions.classList.remove('active');
        
        const response = await fetch(`/api/consignees/${encodeURIComponent(consigneeName)}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const consignee = result.data;
        
        // Fill consignee fields
        document.getElementById('consigneeAddress1').value = consignee.consigneeAddress1 || '';
        document.getElementById('consigneeAddress2').value = consignee.consigneeAddress2 || '';
        document.getElementById('consigneeAddress3').value = consignee.consigneeAddress3 || '';
        document.getElementById('consigneeGST').value = consignee.consigneeGST || '';
        document.getElementById('consigneeState').value = consignee.consigneeState || '';
        
        showNotification('Consignee details loaded successfully');
    } catch (error) {
        showNotification('Failed to load consignee details: ' + error.message, 'error');
    }
}

// Handle keyboard navigation in suggestions
function handleSuggestionKeydown(e, type) {
    const suggestionsBox = type === 'company' ? companySuggestions : consigneeSuggestions;
    const items = suggestionsBox.querySelectorAll('.suggestion-item');
    
    if (!suggestionsBox.classList.contains('active') || items.length === 0) {
        return;
    }
    
    switch(e.key) {
        case 'ArrowDown':
            e.preventDefault();
            selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, items.length - 1);
            updateSelectedSuggestion(items, selectedSuggestionIndex);
            break;
            
        case 'ArrowUp':
            e.preventDefault();
            selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
            updateSelectedSuggestion(items, selectedSuggestionIndex);
            break;
            
        case 'Enter':
            e.preventDefault();
            if (selectedSuggestionIndex >= 0 && items[selectedSuggestionIndex]) {
                items[selectedSuggestionIndex].click();
            }
            break;
            
        case 'Escape':
            suggestionsBox.classList.remove('active');
            selectedSuggestionIndex = -1;
            break;
    }
}

// Update selected suggestion highlight
function updateSelectedSuggestion(items, index) {
    items.forEach((item, i) => {
        if (i === index) {
            item.style.background = '#f1f5f9';
            item.style.color = 'var(--primary)';
            
            // Scroll into view if needed
            item.scrollIntoView({ block: 'nearest' });
        } else {
            item.style.background = '';
            item.style.color = '';
        }
    });
}

// Make functions globally available
window.selectCompany = selectCompany;
window.selectConsignee = selectConsignee;
window.showNotification = showNotification;

// Detect browser/tab close
let hasUnsavedChanges = false;

// Track unsaved changes
function trackUnsavedChanges() {
    // Mark when form changes
    const formInputs = document.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        input.addEventListener('change', () => {
            hasUnsavedChanges = true;
        });
        input.addEventListener('input', () => {
            hasUnsavedChanges = true;
        });
    });
    
    // Track item changes
    const originalAddItem = addItem;
    addItem = function() {
        hasUnsavedChanges = true;
        originalAddItem();
    };
    
    // Reset when saved
    const originalSaveInvoice = saveInvoice;
    saveInvoice = async function(event) {
        await originalSaveInvoice(event);
        if (event && event.defaultPrevented !== false) {
            hasUnsavedChanges = false;
        }
    };
}

// Handle beforeunload event
window.addEventListener('beforeunload', function(e) {
    if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    trackUnsavedChanges();
});

// Export function to check status
window.checkUnsavedStatus = function() {
    return hasUnsavedChanges;
};
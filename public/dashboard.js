// dashboard.js - Updated with working timeline and light theme
let allInvoices = [];
let searchTimeout;
let currentCompany = '';
let currentFilters = {
    month: '',
    year: '',
    startDate: '',
    endDate: ''
};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadAllInvoices();
    setupEventListeners();
    populateFilters();
    initializeAnimations();
});

// Setup all event listeners
function setupEventListeners() {
    // Global search with debounce
    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        globalSearch.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (query.length < 2) {
                document.getElementById('searchResults').classList.remove('active');
                return;
            }
            
            // Show loading indicator
            showSearchLoading();
            
            searchTimeout = setTimeout(() => performSearch(query), 300);
        });

        // Close search results on escape key
        globalSearch.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.getElementById('searchResults').classList.remove('active');
                globalSearch.blur();
            }
        });
    }

    // Company search
    const companySearch = document.getElementById('companySearch');
    const searchCompanyBtn = document.getElementById('searchCompanyBtn');
    
    if (searchCompanyBtn) {
        searchCompanyBtn.addEventListener('click', function() {
            const company = companySearch.value.trim();
            if (company) {
                showCompanyTimeline(company);
            }
        });
    }

    if (companySearch) {
        companySearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const company = this.value.trim();
                if (company) {
                    showCompanyTimeline(company);
                }
            }
        });

        // Add autocomplete for company search
        companySearch.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const query = this.value.trim();
            
            if (query.length < 2) return;
            
            searchTimeout = setTimeout(() => {
                fetchCompanySuggestions(query, companySearch);
            }, 300);
        });
    }

    // Date filters
    const applyDateFilter = document.getElementById('applyDateFilter');
    if (applyDateFilter) {
        applyDateFilter.addEventListener('click', applyDateFilter);
    }

    // Clear filters
    const clearFilters = document.getElementById('clearFilters');
    if (clearFilters) {
        clearFilters.addEventListener('click', clearAllFilters);
    }

    // Month and year filters
    const monthFilter = document.getElementById('monthFilter');
    const yearFilter = document.getElementById('yearFilter');
    
    if (monthFilter) {
        monthFilter.addEventListener('change', filterInvoices);
    }
    if (yearFilter) {
        yearFilter.addEventListener('change', filterInvoices);
    }

    // Modal close
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            closeModal();
        });
    }

    // Click outside modal to close
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('invoiceModal');
        if (e.target === modal) {
            closeModal();
        }
    });

    // Keyboard shortcut for closing modal (Escape)
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const modal = document.getElementById('invoiceModal');
            if (modal.style.display === 'block') {
                closeModal();
            }
        }
    });
}

// Fetch company suggestions
async function fetchCompanySuggestions(searchTerm, inputElement) {
    try {
        const response = await fetch(`/api/companies?search=${encodeURIComponent(searchTerm)}`);
        const result = await response.json();
        
        if (result.success && result.data && result.data.length > 0) {
            showCompanySuggestions(result.data, searchTerm, inputElement);
        }
    } catch (error) {
        console.error('Error fetching suggestions:', error);
    }
}

// Show company suggestions
function showCompanySuggestions(companies, searchTerm, inputElement) {
    // Create suggestions container if it doesn't exist
    let suggestionsBox = document.getElementById('companySearchSuggestions');
    if (!suggestionsBox) {
        suggestionsBox = document.createElement('div');
        suggestionsBox.id = 'companySearchSuggestions';
        suggestionsBox.className = 'suggestions-box';
        inputElement.parentNode.appendChild(suggestionsBox);
    }
    
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    
    suggestionsBox.innerHTML = companies.map(company => `
        <div class="suggestion-item" onclick="selectCompanyForTimeline('${company.name.replace(/'/g, "\\'")}')">
            <div class="suggestion-main">${company.name.replace(regex, '<span class="suggestion-highlight">$1</span>')}</div>
            <div class="suggestion-subtext">
                <span>${company.addressLine1 || ''}</span>
            </div>
        </div>
    `).join('');
    
    suggestionsBox.classList.add('active');
}

// Select company for timeline
window.selectCompanyForTimeline = function(companyName) {
    const companySearch = document.getElementById('companySearch');
    if (companySearch) {
        companySearch.value = companyName;
        document.getElementById('companySearchSuggestions')?.classList.remove('active');
        showCompanyTimeline(companyName);
    }
};

// Initialize animations
function initializeAnimations() {
    // Add staggered animation to cards
    const cards = document.querySelectorAll('.stat-card');
    cards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.5s ease-out ${index * 0.1}s forwards`;
        card.style.opacity = '0';
    });
}

// Close modal with animation
function closeModal() {
    const modal = document.getElementById('invoiceModal');
    modal.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
        modal.style.display = 'none';
        modal.style.animation = '';
    }, 280);
}

// Show search loading indicator
function showSearchLoading() {
    const resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = '<div class="search-loading"><i class="fas fa-spinner fa-spin"></i> Searching...</div>';
    resultsDiv.classList.add('active');
}

// Load all invoices
async function loadAllInvoices() {
    try {
        showNotification('Loading invoices...', 'info');
        
        const response = await fetch('/api/invoices');
        const result = await response.json();
        
        if (result.success) {
            allInvoices = result.data;
            updateStats();
            renderTimeline();
            showNotification('Invoices loaded successfully', 'success');
        } else {
            throw new Error(result.error || 'Failed to load invoices');
        }
    } catch (error) {
        showNotification('Error loading invoices: ' + error.message, 'error');
        console.error('Load error:', error);
    }
}

// Update statistics with animation
function updateStats() {
    const totalInvoices = allInvoices.length;
    const totalAmount = allInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    const uniqueCompanies = [...new Set(allInvoices.map(inv => inv.companyName).filter(Boolean))].length;
    const uniqueConsignees = [...new Set(allInvoices.map(inv => inv.consigneeName).filter(Boolean))].length;

    // Animate number changes
    animateNumber('totalInvoices', totalInvoices);
    animateNumber('totalInvoicesCard', totalInvoices);
    animateNumber('totalAmountCard', totalAmount, true);
    animateNumber('uniqueCompanies', uniqueCompanies);
    animateNumber('uniqueConsignees', uniqueConsignees);

    // Calculate current month total
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthTotal = allInvoices
        .filter(inv => {
            const date = new Date(inv.invoiceDate);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        })
        .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    
    animateNumber('monthTotal', monthTotal, true);
}

// Animate number changes
function animateNumber(elementId, newValue, isCurrency = false) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const startValue = isCurrency ? 
        parseFloat(element.textContent.replace(/[^0-9.-]+/g, '')) || 0 : 
        parseInt(element.textContent) || 0;
    
    const duration = 1000;
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + (newValue - startValue) * easeOutCubic;
        
        element.textContent = isCurrency ? 
            formatCurrency(currentValue) : 
            Math.round(currentValue).toString();
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

// Populate filter dropdowns
function populateFilters() {
    const monthFilter = document.getElementById('monthFilter');
    const yearFilter = document.getElementById('yearFilter');
    
    if (!monthFilter || !yearFilter) return;
    
    // Clear existing options
    monthFilter.innerHTML = '<option value="">All Months</option>';
    yearFilter.innerHTML = '<option value="">All Years</option>';
    
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    
    months.forEach((month, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = month;
        monthFilter.appendChild(option);
    });
    
    const years = [...new Set(allInvoices
        .map(inv => inv.invoiceDate ? new Date(inv.invoiceDate).getFullYear() : null)
        .filter(Boolean)
    )].sort((a, b) => b - a); // Sort descending
    
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    });
}

// Perform global search
async function performSearch(query) {
    try {
        const response = await fetch(`/api/invoices/search?q=${encodeURIComponent(query)}`);
        const result = await response.json();
        
        if (result.success) {
            displaySearchResults(result.data, query);
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('Search error:', error);
        showNotification('Search failed: ' + error.message, 'error');
    }
}

// Display search results with highlighting
function displaySearchResults(results, query) {
    const resultsDiv = document.getElementById('searchResults');
    
    if (!results || results.length === 0) {
        resultsDiv.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <p>No invoices found for "${query}"</p>
            </div>
        `;
        resultsDiv.classList.add('active');
        return;
    }

    // Highlight matching text
    const highlightText = (text, query) => {
        if (!text) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<span class="highlight">$1</span>');
    };

    resultsDiv.innerHTML = results.map((invoice, index) => `
        <div class="search-result-item" onclick="viewInvoice('${invoice._id}')" style="animation: slideIn 0.3s ease ${index * 0.05}s forwards; opacity: 0;">
            <div class="result-icon">
                <i class="fas fa-file-invoice"></i>
            </div>
            <div class="result-details">
                <div class="result-title">
                    <strong>${highlightText(invoice.invoiceNo || 'N/A', query)}</strong> - ${highlightText(invoice.consigneeName || 'Unknown', query)}
                </div>
                <div class="result-subtitle">
                    <span><i class="fas fa-calendar"></i> ${formatDate(invoice.invoiceDate)}</span>
                    <span><i class="fas fa-rupee-sign"></i> ${formatCurrency(invoice.totalAmount || 0)}</span>
                </div>
                <div class="result-company">
                    <i class="fas fa-building"></i> ${highlightText(invoice.companyName || 'N/A', query)}
                </div>
            </div>
        </div>
    `).join('');
    
    resultsDiv.classList.add('active');
}

// Show company timeline
async function showCompanyTimeline(companyName) {
    currentCompany = companyName;
    
    // Show loading
    const container = document.getElementById('companyTimeline');
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading company timeline...</div>';
    
    try {
        const response = await fetch(`/api/invoices/company/${encodeURIComponent(companyName)}`);
        const result = await response.json();
        
        if (result.success) {
            renderCompanyTimeline(result.data);
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showNotification('Error loading company timeline: ' + error.message, 'error');
        container.innerHTML = `<div class="error-message"><i class="fas fa-exclamation-circle"></i> Error: ${error.message}</div>`;
    }
}

// Render company timeline
function renderCompanyTimeline(invoices) {
    const container = document.getElementById('companyTimeline');
    
    if (!invoices || invoices.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-building"></i>
                <p>No invoices found for ${currentCompany}</p>
            </div>
        `;
        return;
    }

    // Group by month
    const monthlyGroups = groupInvoicesByMonth(invoices);
    
    let html = `
        <div class="company-header">
            <h3><i class="fas fa-building"></i> ${currentCompany}</h3>
            <span class="company-stats">Total: ${invoices.length} invoices | ${formatCurrency(invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0))}</span>
        </div>
    `;
    
    Object.keys(monthlyGroups).sort().reverse().forEach((monthKey, index) => {
        const monthInvoices = monthlyGroups[monthKey];
        const monthTotal = monthInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
        const [year, month] = monthKey.split('-');
        const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long' });
        
        html += `
            <div class="month-group" style="animation: fadeInLeft 0.5s ease-out ${index * 0.1}s forwards; opacity: 0;">
                <div class="month-header" onclick="toggleMonth('${monthKey}')">
                    <div class="month-info">
                        <i class="fas fa-calendar-alt"></i>
                        <strong>${monthName} ${year}</strong>
                        <span class="invoice-count">${monthInvoices.length} invoices</span>
                    </div>
                    <div class="month-total">${formatCurrency(monthTotal)}</div>
                    <i class="fas fa-chevron-down toggle-icon"></i>
                </div>
                <div class="month-invoices" id="month-${monthKey}" style="display: none;">
        `;
        
        monthInvoices.forEach(invoice => {
            html += `
                <div class="invoice-row" onclick="viewInvoice('${invoice._id}')">
                    <div class="invoice-info">
                        <span class="invoice-number"><i class="fas fa-hashtag"></i> ${invoice.invoiceNo || 'N/A'}</span>
                        <span class="invoice-date"><i class="fas fa-calendar"></i> ${formatDate(invoice.invoiceDate)}</span>
                        <span class="invoice-consignee"><i class="fas fa-user"></i> ${invoice.consigneeName || 'N/A'}</span>
                    </div>
                    <div class="invoice-amount">${formatCurrency(invoice.totalAmount || 0)}</div>
                    <div class="invoice-status ${invoice.pdfExported ? 'exported' : 'pending'}">
                        ${invoice.pdfExported ? '<i class="fas fa-check-circle"></i> Exported' : '<i class="fas fa-clock"></i> Pending'}
                    </div>
                </div>
            `;
        });
        
        html += '</div></div>';
    });
    
    container.innerHTML = html;
}

// Render main timeline - FIXED VERSION
function renderTimeline(filteredInvoices = null) {
    const container = document.getElementById('timelineContainer');
    const invoices = filteredInvoices || allInvoices;
    const monthlyGroups = groupInvoicesByMonth(invoices);
    
    if (Object.keys(monthlyGroups).length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-calendar-times"></i>
                <p>No invoices found</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    Object.keys(monthlyGroups).sort().reverse().forEach((monthKey, index) => {
        const monthInvoices = monthlyGroups[monthKey];
        const monthTotal = monthInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
        const [year, month] = monthKey.split('-');
        const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long' });
        
        html += `
            <div class="timeline-month" style="animation: fadeInUp 0.5s ease-out ${index * 0.1}s forwards; opacity: 0;">
                <div class="timeline-month-header" onclick="toggleTimelineMonth('${monthKey}')">
                    <div class="timeline-month-title">
                        <i class="fas fa-calendar-alt"></i>
                        <h3>${monthName} ${year}</h3>
                    </div>
                    <div class="timeline-month-stats">
                        <span class="invoice-count"><i class="fas fa-file-invoice"></i> ${monthInvoices.length}</span>
                        <span class="month-amount"><i class="fas fa-rupee-sign"></i> ${formatCurrency(monthTotal)}</span>
                    </div>
                    <i class="fas fa-chevron-down toggle-icon"></i>
                </div>
                <div class="timeline-items" id="timeline-${monthKey}">
        `;
        
        monthInvoices.forEach(invoice => {
            html += `
                <div class="timeline-item" onclick="viewInvoice('${invoice._id}')">
                    <div class="timeline-dot ${invoice.pdfExported ? 'exported' : ''}"></div>
                    <div class="timeline-content">
                        <div class="timeline-header">
                            <span class="invoice-num"><i class="fas fa-hashtag"></i> ${invoice.invoiceNo || 'N/A'}</span>
                            <span class="invoice-date"><i class="fas fa-calendar"></i> ${formatDate(invoice.invoiceDate)}</span>
                        </div>
                        <div class="timeline-body">
                            <span class="company"><i class="fas fa-building"></i> ${invoice.companyName || 'N/A'}</span>
                            <span class="consignee"><i class="fas fa-user"></i> ${invoice.consigneeName || 'N/A'}</span>
                        </div>
                        <div class="timeline-footer">
                            <span class="amount"><i class="fas fa-rupee-sign"></i> ${formatCurrency(invoice.totalAmount || 0)}</span>
                            <span class="status ${invoice.pdfExported ? 'exported' : 'pending'}">
                                ${invoice.pdfExported ? '<i class="fas fa-check-circle"></i> Exported' : '<i class="fas fa-clock"></i> Pending'}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div></div>';
    });
    
    container.innerHTML = html;
    
    // Expand first month by default
    setTimeout(() => {
        const firstMonth = document.querySelector('.timeline-items');
        if (firstMonth) {
            firstMonth.classList.add('active');
            const header = firstMonth.previousElementSibling;
            const icon = header.querySelector('.toggle-icon');
            if (icon) icon.style.transform = 'rotate(180deg)';
        }
    }, 500);
}

// Toggle timeline month visibility
window.toggleTimelineMonth = function(monthKey) {
    const monthDiv = document.getElementById(`timeline-${monthKey}`);
    const header = monthDiv.previousElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    if (!monthDiv.classList.contains('active')) {
        monthDiv.classList.add('active');
        icon.style.transform = 'rotate(180deg)';
    } else {
        monthDiv.classList.remove('active');
        icon.style.transform = 'rotate(0)';
    }
};

// Group invoices by month
function groupInvoicesByMonth(invoices) {
    const groups = {};
    
    invoices.forEach(invoice => {
        if (!invoice.invoiceDate) return;
        
        const date = new Date(invoice.invoiceDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const key = `${year}-${month}`;
        
        if (!groups[key]) {
            groups[key] = [];
        }
        groups[key].push(invoice);
    });
    
    // Sort invoices within each month
    Object.keys(groups).forEach(key => {
        groups[key].sort((a, b) => new Date(b.invoiceDate) - new Date(a.invoiceDate));
    });
    
    return groups;
}

// View invoice details
async function viewInvoice(id) {
    try {
        showNotification('Loading invoice details...', 'info');
        
        const response = await fetch(`/api/invoices/${id}`);
        const result = await response.json();
        
        if (result.success) {
            showInvoiceModal(result.data);
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showNotification('Error loading invoice: ' + error.message, 'error');
    }
}

// Show invoice modal
function showInvoiceModal(invoice) {
    const modal = document.getElementById('invoiceModal');
    const content = document.getElementById('invoiceDetailContent');
    
    let itemsHtml = '';
    if (invoice.items && invoice.items.length > 0) {
        itemsHtml = `
            <table class="invoice-items-table">
                <thead>
                    <tr>
                        <th>Description</th>
                        <th>Qty</th>
                        <th>Rate</th>
                        <th>Unit</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${invoice.items.map(item => `
                        <tr>
                            <td>${item.description || ''}</td>
                            <td>${item.quantity || 0}</td>
                            <td>${formatCurrency(item.rate || 0)}</td>
                            <td>${item.unit || ''}</td>
                            <td>${formatCurrency(item.amount || 0)}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="4" style="text-align: right"><strong>Total:</strong></td>
                        <td><strong>${formatCurrency(invoice.totalAmount || 0)}</strong></td>
                    </tr>
                </tfoot>
            </table>
        `;
    }
    
    content.innerHTML = `
        <div class="invoice-detail">
            <div class="detail-header">
                <h3><i class="fas fa-file-invoice"></i> Invoice #${invoice.invoiceNo || 'N/A'}</h3>
                <div class="detail-header-right">
                    <span class="detail-date"><i class="fas fa-calendar"></i> ${formatDate(invoice.invoiceDate)}</span>
                    <span class="status-badge ${invoice.pdfExported ? 'status-success' : 'status-error'}">
                        ${invoice.pdfExported ? '<i class="fas fa-check-circle"></i> Exported' : '<i class="fas fa-clock"></i> Pending'}
                    </span>
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-column">
                    <h4><i class="fas fa-building"></i> Company Details</h4>
                    <p><strong>${invoice.companyName || 'N/A'}</strong></p>
                    <p>${invoice.companyAddressLine1 || ''}</p>
                    <p>${invoice.companyAddressLine2 || ''}</p>
                    <p>${invoice.companyAddressLine3 || ''}</p>
                    <p><i class="fas fa-phone"></i> ${invoice.companyContact || ''}</p>
                    <p><i class="fas fa-envelope"></i> ${invoice.companyEmail || ''}</p>
                </div>
                
                <div class="detail-column">
                    <h4><i class="fas fa-user"></i> Consignee Details</h4>
                    <p><strong>${invoice.consigneeName || 'N/A'}</strong></p>
                    <p>${invoice.consigneeAddress1 || ''}</p>
                    <p>${invoice.consigneeAddress2 || ''}</p>
                    <p>${invoice.consigneeAddress3 || ''}</p>
                    <p><i class="fas fa-id-card"></i> GST: ${invoice.consigneeGST || ''}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${invoice.consigneeState || ''}</p>
                </div>
            </div>
            
            <div class="detail-items">
                <h4><i class="fas fa-boxes"></i> Items</h4>
                ${itemsHtml}
            </div>
            
            <div class="detail-amount-words">
                <i class="fas fa-pen"></i> <strong>Amount in words:</strong> ${invoice.amountInWords || ''}
            </div>
            
            <div class="detail-footer">
                <div class="detail-bank">
                    <h4><i class="fas fa-university"></i> Bank Details</h4>
                    <p><strong>${invoice.bankName || ''}</strong> - ${invoice.bankBranch || ''}</p>
                    <p><i class="fas fa-code"></i> RTGS: ${invoice.bankRTGS || ''}</p>
                    <p><i class="fas fa-credit-card"></i> Account: ${invoice.bankAccountNo || ''}</p>
                </div>
                
                <div class="detail-tax">
                    <h4><i class="fas fa-percent"></i> Tax Details</h4>
                    <p>VAT TIN: ${invoice.vatTin || ''}</p>
                    <p>CST No: ${invoice.cstNo || ''}</p>
                    <p>Buyer TIN: ${invoice.buyerTin || ''}</p>
                </div>
                
                <div class="detail-shipment">
                    <h4><i class="fas fa-truck"></i> Shipment Details</h4>
                    <p><i class="fas fa-truck"></i> Transport: ${invoice.transportName || ''}</p>
                    <p><i class="fas fa-location-dot"></i> Destination: ${invoice.destination || ''}</p>
                    <p><i class="fas fa-road"></i> E-Way: ${invoice.ewayNumber || ''}</p>
                </div>
            </div>
        </div>
    `;
    
    // Set up export button
    const exportBtn = document.getElementById('exportFromModal');
    if (exportBtn) {
        exportBtn.onclick = () => exportInvoice(invoice._id);
    }
    
    // Set up print button using template
    const printBtn = document.getElementById('printInvoice');
    if (printBtn) {
        printBtn.onclick = () => printInvoiceUsingTemplate(invoice);
    }
    
    modal.style.display = 'block';
    modal.style.animation = 'fadeIn 0.3s ease';
}

// Print invoice using template
function printInvoiceUsingTemplate(invoice) {
    // Determine which template to use based on invoice type or settings
    // For now, we'll use a default template from the templates folder
    
    // Show template selection if multiple templates exist
    const templates = ['default', 'professional', 'simple']; // You can fetch this from server
    
    if (templates.length === 1) {
        // Use the only template
        loadAndPrintTemplate(invoice, templates[0]);
    } else {
        // Show template selection dialog
        showTemplateSelection(invoice);
    }
}

// Show template selection
function showTemplateSelection(invoice) {
    const modal = document.getElementById('invoiceModal');
    const content = document.getElementById('invoiceDetailContent');
    
    // Save current content
    const originalContent = content.innerHTML;
    
    content.innerHTML = `
        <div class="template-selection">
            <h3><i class="fas fa-print"></i> Select Print Template</h3>
            <div class="template-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin: 2rem 0;">
                <div class="template-card" onclick="printWithTemplate('${invoice._id}', 'default')" style="cursor: pointer; padding: 1rem; border: 1px solid var(--border); border-radius: 8px; text-align: center;">
                    <i class="fas fa-file-invoice" style="font-size: 3rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h4>Default Template</h4>
                    <p style="color: var(--gray);">Standard invoice format</p>
                </div>
                <div class="template-card" onclick="printWithTemplate('${invoice._id}', 'professional')" style="cursor: pointer; padding: 1rem; border: 1px solid var(--border); border-radius: 8px; text-align: center;">
                    <i class="fas fa-file-alt" style="font-size: 3rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h4>Professional</h4>
                    <p style="color: var(--gray);">Formal business format</p>
                </div>
                <div class="template-card" onclick="printWithTemplate('${invoice._id}', 'simple')" style="cursor: pointer; padding: 1rem; border: 1px solid var(--border); border-radius: 8px; text-align: center;">
                    <i class="fas fa-file-lines" style="font-size: 3rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h4>Simple</h4>
                    <p style="color: var(--gray);">Minimalist design</p>
                </div>
            </div>
            <div style="text-align: right; margin-top: 1rem;">
                <button class="btn" onclick="cancelTemplateSelection()">Cancel</button>
            </div>
        </div>
    `;
    
    // Add styles for template selection
    const style = document.createElement('style');
    style.textContent = `
        .template-card:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-lg);
            border-color: var(--primary) !important;
        }
    `;
    content.appendChild(style);
}

// Cancel template selection
window.cancelTemplateSelection = function() {
    // Reload the invoice details
    const invoiceId = document.getElementById('exportFromModal')?.dataset?.invoiceId;
    if (invoiceId) {
        viewInvoice(invoiceId);
    } else {
        closeModal();
    }
};

// Print with specific template
window.printWithTemplate = async function(invoiceId, templateName) {
    try {
        showNotification(`Loading ${templateName} template...`, 'info');
        
        // Fetch the invoice data
        const response = await fetch(`/api/invoices/${invoiceId}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const invoice = result.data;
        
        // Load and print with template
        await loadAndPrintTemplate(invoice, templateName);
    } catch (error) {
        showNotification('Error printing: ' + error.message, 'error');
    }
};

// Load and print template
async function loadAndPrintTemplate(invoice, templateName) {
    try {
        // Fetch the template HTML
        const response = await fetch(`/templates/${templateName}.html`);
        let templateHtml = await response.text();
        
        // Replace placeholders with actual data
        templateHtml = templateHtml.replace(/{{invoiceNo}}/g, invoice.invoiceNo || 'N/A');
        templateHtml = templateHtml.replace(/{{invoiceDate}}/g, formatDate(invoice.invoiceDate));
        templateHtml = templateHtml.replace(/{{companyName}}/g, invoice.companyName || '');
        templateHtml = templateHtml.replace(/{{companyAddress}}/g, 
            [invoice.companyAddressLine1, invoice.companyAddressLine2, invoice.companyAddressLine3]
            .filter(Boolean).join(', '));
        templateHtml = templateHtml.replace(/{{companyContact}}/g, invoice.companyContact || '');
        templateHtml = templateHtml.replace(/{{companyEmail}}/g, invoice.companyEmail || '');
        
        templateHtml = templateHtml.replace(/{{consigneeName}}/g, invoice.consigneeName || '');
        templateHtml = templateHtml.replace(/{{consigneeAddress}}/g, 
            [invoice.consigneeAddress1, invoice.consigneeAddress2, invoice.consigneeAddress3]
            .filter(Boolean).join(', '));
        templateHtml = templateHtml.replace(/{{consigneeGST}}/g, invoice.consigneeGST || '');
        templateHtml = templateHtml.replace(/{{consigneeState}}/g, invoice.consigneeState || '');
        
        // Generate items HTML
        let itemsHtml = '';
        if (invoice.items && invoice.items.length > 0) {
            itemsHtml = invoice.items.map(item => `
                <tr>
                    <td>${item.description || ''}</td>
                    <td>${item.quantity || 0}</td>
                    <td>${formatCurrency(item.rate || 0)}</td>
                    <td>${item.unit || ''}</td>
                    <td>${formatCurrency(item.amount || 0)}</td>
                </tr>
            `).join('');
        }
        templateHtml = templateHtml.replace(/{{items}}/g, itemsHtml);
        
        templateHtml = templateHtml.replace(/{{totalAmount}}/g, formatCurrency(invoice.totalAmount || 0));
        templateHtml = templateHtml.replace(/{{amountInWords}}/g, invoice.amountInWords || '');
        
        templateHtml = templateHtml.replace(/{{bankName}}/g, invoice.bankName || '');
        templateHtml = templateHtml.replace(/{{bankBranch}}/g, invoice.bankBranch || '');
        templateHtml = templateHtml.replace(/{{bankRTGS}}/g, invoice.bankRTGS || '');
        templateHtml = templateHtml.replace(/{{bankAccountNo}}/g, invoice.bankAccountNo || '');
        
        templateHtml = templateHtml.replace(/{{vatTin}}/g, invoice.vatTin || '');
        templateHtml = templateHtml.replace(/{{cstNo}}/g, invoice.cstNo || '');
        templateHtml = templateHtml.replace(/{{buyerTin}}/g, invoice.buyerTin || '');
        
        templateHtml = templateHtml.replace(/{{transportName}}/g, invoice.transportName || '');
        templateHtml = templateHtml.replace(/{{destination}}/g, invoice.destination || '');
        templateHtml = templateHtml.replace(/{{ewayNumber}}/g, invoice.ewayNumber || '');
        
        // Print the template
        const printWindow = window.open('', '_blank');
        printWindow.document.write(templateHtml);
        printWindow.document.close();
        
        setTimeout(() => {
            printWindow.print();
        }, 500);
        
        showNotification('Print preview opened', 'success');
        
        // Close template selection modal if open
        closeModal();
        
    } catch (error) {
        console.error('Template loading error:', error);
        showNotification('Error loading template: ' + error.message, 'error');
    }
}

// Export invoice
async function exportInvoice(id) {
    try {
        showNotification('Generating PDF...', 'info');
        
        const response = await fetch(`/api/invoices/${id}/export`);
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Export failed');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        const contentDisposition = response.headers.get('Content-Disposition');
        const filename = contentDisposition
            ? contentDisposition.split('filename=')[1].replace(/"/g, '')
            : `invoice-${id}.pdf`;
        
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showNotification('Invoice exported successfully', 'success');
        
        // Reload invoices to update status
        setTimeout(() => loadAllInvoices(), 1000);
    } catch (error) {
        showNotification('Error exporting invoice: ' + error.message, 'error');
    }
}

// Toggle month visibility
window.toggleMonth = function(monthKey) {
    const monthDiv = document.getElementById(`month-${monthKey}`);
    const header = monthDiv.previousElementSibling;
    const icon = header.querySelector('.toggle-icon');
    
    if (monthDiv.style.display === 'none' || !monthDiv.style.display) {
        monthDiv.style.display = 'block';
        monthDiv.style.animation = 'slideDown 0.3s ease';
        icon.style.transform = 'rotate(180deg)';
    } else {
        monthDiv.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => {
            monthDiv.style.display = 'none';
        }, 280);
        icon.style.transform = 'rotate(0)';
    }
};

// Apply date filter
window.applyDateFilter = function() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        showNotification('Please select both start and end dates', 'warning');
        return;
    }
    
    currentFilters.startDate = startDate;
    currentFilters.endDate = endDate;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59); // Include the entire end day
    
    const filtered = allInvoices.filter(inv => {
        if (!inv.invoiceDate) return false;
        const date = new Date(inv.invoiceDate);
        return date >= start && date <= end;
    });
    
    renderTimeline(filtered);
    showNotification(`Found ${filtered.length} invoices in date range`, 'success');
};

// Clear all filters
window.clearAllFilters = function() {
    const monthFilter = document.getElementById('monthFilter');
    const yearFilter = document.getElementById('yearFilter');
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    
    if (monthFilter) monthFilter.value = '';
    if (yearFilter) yearFilter.value = '';
    if (startDate) startDate.value = '';
    if (endDate) endDate.value = '';
    
    currentFilters = {
        month: '',
        year: '',
        startDate: '',
        endDate: ''
    };
    
    renderTimeline(allInvoices);
    showNotification('All filters cleared', 'success');
};

// Filter invoices by month/year
function filterInvoices() {
    const month = document.getElementById('monthFilter').value;
    const year = document.getElementById('yearFilter').value;
    
    currentFilters.month = month;
    currentFilters.year = year;
    
    let filtered = allInvoices;
    
    if (month !== '') {
        filtered = filtered.filter(inv => {
            if (!inv.invoiceDate) return false;
            return new Date(inv.invoiceDate).getMonth() === parseInt(month);
        });
    }
    
    if (year !== '') {
        filtered = filtered.filter(inv => {
            if (!inv.invoiceDate) return false;
            return new Date(inv.invoiceDate).getFullYear() === parseInt(year);
        });
    }
    
    renderTimeline(filtered);
    showNotification(`Found ${filtered.length} invoices`, 'success');
}

// View all invoices in a month
window.viewAllInMonth = function(year, month) {
    window.location.href = `/monthly-view.html?year=${year}&month=${month}`;
}

// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    try {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    } catch {
        return 'N/A';
    }
}

function formatCurrency(amount) {
    if (amount === undefined || amount === null) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Enhanced notification system
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    // Clear any existing timeout
    if (notification.timeout) {
        clearTimeout(notification.timeout);
    }
    
    // Set icon based on type
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    notification.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${message}`;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';
    notification.style.animation = 'slideIn 0.3s ease';
    
    // Auto hide after 3 seconds
    notification.timeout = setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            notification.style.display = 'none';
        }, 280);
    }, 3000);
}

// Click outside search results to close
document.addEventListener('click', function(e) {
    const searchResults = document.getElementById('searchResults');
    const globalSearch = document.getElementById('globalSearch');
    const companySuggestions = document.getElementById('companySearchSuggestions');
    const companySearch = document.getElementById('companySearch');
    
    if (searchResults && globalSearch) {
        if (!searchResults.contains(e.target) && e.target !== globalSearch) {
            searchResults.classList.remove('active');
        }
    }
    
    if (companySuggestions && companySearch) {
        if (!companySuggestions.contains(e.target) && e.target !== companySearch) {
            companySuggestions.classList.remove('active');
        }
    }
});

// Make functions globally available
window.viewInvoice = viewInvoice;
window.toggleTimelineMonth = toggleTimelineMonth;
window.toggleMonth = toggleMonth;
window.applyDateFilter = applyDateFilter;
window.clearAllFilters = clearAllFilters;
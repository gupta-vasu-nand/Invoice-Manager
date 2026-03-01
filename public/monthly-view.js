// Enhanced Monthly View JavaScript with Glassmorphic Design

let allInvoices = [];
let currentYear = new Date().getFullYear();
let currentMonthData = null;

// DOM Elements
const elements = {
    monthsGrid: document.getElementById('monthsGrid'),
    currentYearSpan: document.getElementById('currentYear'),
    yearTotalSpan: document.getElementById('yearTotal'),
    modal: document.getElementById('invoiceModal'),
    modalContent: document.getElementById('invoiceDetailContent'),
    exportBtn: document.getElementById('exportFromModal'),
    printBtn: document.getElementById('printInvoice'),
    totalInvoices: document.getElementById('totalInvoices'),
    monthTotal: document.getElementById('monthTotal'),
    prevYear: document.getElementById('prevYear'),
    nextYear: document.getElementById('nextYear'),
    closeBtn: document.querySelector('.close')
};

// Month names
const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    loadAllInvoices();
    setupEventListeners();
    initializeAnimations();
});

// Initialize elements with fallbacks
function initializeElements() {
    if (elements.currentYearSpan) {
        elements.currentYearSpan.textContent = currentYear;
    }
}

// Setup all event listeners
function setupEventListeners() {
    // Year navigation
    if (elements.prevYear) {
        elements.prevYear.addEventListener('click', () => {
            currentYear--;
            updateYearDisplay();
            renderMonthlyView();
            animateYearChange('prev');
        });
    }

    if (elements.nextYear) {
        elements.nextYear.addEventListener('click', () => {
            currentYear++;
            updateYearDisplay();
            renderMonthlyView();
            animateYearChange('next');
        });
    }

    // Modal close
    if (elements.closeBtn) {
        elements.closeBtn.addEventListener('click', closeModal);
    }

    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target === elements.modal) {
            closeModal();
        }
    });

    // Keyboard shortcut for closing modal (Escape)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.modal && elements.modal.style.display === 'block') {
            closeModal();
        }
    });

    // Export from modal
    if (elements.exportBtn) {
        elements.exportBtn.addEventListener('click', exportCurrentInvoice);
    }

    // Print invoice
    if (elements.printBtn) {
        elements.printBtn.addEventListener('click', printCurrentInvoice);
    }
}

// Initialize animations
function initializeAnimations() {
    // Add fade-in animation to elements
    const cards = document.querySelectorAll('.month-card');
    cards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.5s ease-out ${index * 0.05}s forwards`;
        card.style.opacity = '0';
    });
}

// Animate year change
function animateYearChange(direction) {
    const header = document.querySelector('.monthly-header');
    if (header) {
        header.style.animation = 'none';
        header.offsetHeight; // Trigger reflow
        header.style.animation = direction === 'prev' ? 'slideInLeft 0.3s ease' : 'slideInRight 0.3s ease';
    }
}

// Close modal with animation
function closeModal() {
    if (!elements.modal) return;
    
    elements.modal.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
        elements.modal.style.display = 'none';
        elements.modal.style.animation = '';
    }, 280);
}

// Load all invoices
async function loadAllInvoices() {
    try {
        showNotification('Loading invoices...', 'info');
        
        const response = await fetch('/api/invoices');
        const result = await response.json();
        
        if (result.success) {
            allInvoices = result.data;
            updateSidebarStats();
            renderMonthlyView();
            showNotification('Invoices loaded successfully', 'success');
        } else {
            throw new Error(result.error || 'Failed to load invoices');
        }
    } catch (error) {
        console.error('Error loading invoices:', error);
        showNotification('Error loading invoices: ' + error.message, 'error');
        
        if (elements.monthsGrid) {
            elements.monthsGrid.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>Failed to load invoices. Please try again.</p>
                    <button class="btn btn-primary" onclick="location.reload()">
                        <i class="fas fa-sync-alt"></i> Retry
                    </button>
                </div>
            `;
        }
    }
}

// Update sidebar statistics
function updateSidebarStats() {
    if (!elements.totalInvoices || !elements.monthTotal) return;
    
    const totalInvoices = allInvoices.length;
    elements.totalInvoices.textContent = totalInvoices;
    
    // Calculate current month total
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const monthTotal = allInvoices
        .filter(inv => {
            if (!inv.invoiceDate) return false;
            const date = new Date(inv.invoiceDate);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        })
        .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    
    animateNumber(elements.monthTotal, monthTotal, true);
}

// Update year display
function updateYearDisplay() {
    if (elements.currentYearSpan) {
        elements.currentYearSpan.textContent = currentYear;
    }
}

// Render monthly view
function renderMonthlyView() {
    if (!elements.monthsGrid) return;
    
    let yearTotal = 0;
    let html = '';

    for (let i = 0; i < 12; i++) {
        const monthInvoices = allInvoices.filter(inv => {
            if (!inv.invoiceDate) return false;
            const date = new Date(inv.invoiceDate);
            return date.getMonth() === i && date.getFullYear() === currentYear;
        });

        const monthTotal = monthInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
        yearTotal += monthTotal;

        // Sort invoices by date (newest first)
        const sortedInvoices = [...monthInvoices].sort((a, b) => 
            new Date(b.invoiceDate) - new Date(a.invoiceDate)
        );

        html += `
            <div class="month-card ${monthInvoices.length > 0 ? 'has-invoices' : ''}" 
                 onclick="window.showMonthInvoices(${i})"
                 style="animation: fadeInUp 0.5s ease-out ${i * 0.05}s forwards; opacity: 0;">
                <div class="month-card-header">
                    <div class="month-title">
                        <i class="fas fa-calendar-alt"></i>
                        <h3>${monthNames[i]}</h3>
                    </div>
                    <span class="invoice-count-badge ${monthInvoices.length > 0 ? 'active' : ''}">
                        ${monthInvoices.length}
                    </span>
                </div>
                <div class="month-card-body">
                    ${monthInvoices.length > 0 ? `
                        <div class="month-total">
                            <span class="total-label">Total</span>
                            <span class="total-amount">${formatCurrency(monthTotal)}</span>
                        </div>
                        <div class="month-preview">
                            ${sortedInvoices.slice(0, 3).map((inv, idx) => `
                                <div class="preview-item" onclick="event.stopPropagation(); window.viewInvoice('${inv._id}')">
                                    <span class="preview-number">
                                        <i class="fas fa-hashtag"></i> ${inv.invoiceNo || 'N/A'}
                                    </span>
                                    <span class="preview-amount">${formatCurrency(inv.totalAmount)}</span>
                                    <span class="preview-status ${inv.pdfExported ? 'exported' : 'pending'}">
                                        <i class="fas ${inv.pdfExported ? 'fa-check-circle' : 'fa-clock'}"></i>
                                    </span>
                                </div>
                            `).join('')}
                            ${monthInvoices.length > 3 ? `
                                <div class="more-items" onclick="event.stopPropagation(); window.showMonthInvoices(${i})">
                                    <i class="fas fa-plus-circle"></i> +${monthInvoices.length - 3} more
                                </div>
                            ` : ''}
                        </div>
                    ` : `
                        <div class="no-invoices">
                            <i class="fas fa-calendar-times"></i>
                            <p>No invoices</p>
                        </div>
                    `}
                </div>
                ${monthInvoices.length > 0 ? `
                    <div class="month-card-footer" onclick="event.stopPropagation(); window.showMonthInvoices(${i})">
                        <span>View all <i class="fas fa-arrow-right"></i></span>
                    </div>
                ` : ''}
            </div>
        `;
    }

    elements.monthsGrid.innerHTML = html;
    
    // Animate year total
    if (elements.yearTotalSpan) {
        animateNumber(elements.yearTotalSpan, yearTotal, true);
    }
}

// Show month invoices
window.showMonthInvoices = function(month) {
    const monthInvoices = allInvoices.filter(inv => {
        if (!inv.invoiceDate) return false;
        const date = new Date(inv.invoiceDate);
        return date.getMonth() === month && date.getFullYear() === currentYear;
    });

    if (monthInvoices.length === 0) {
        showNotification('No invoices for this month', 'info');
        return;
    }

    showMonthModal(month, monthInvoices);
};

// Show month modal
function showMonthModal(month, invoices) {
    if (!elements.modal || !elements.modalContent) return;
    
    currentMonthData = { month, invoices };
    
    const monthTotal = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
    
    // Sort invoices by date (newest first)
    const sortedInvoices = [...invoices].sort((a, b) => 
        new Date(b.invoiceDate) - new Date(a.invoiceDate)
    );

    let invoicesHtml = sortedInvoices.map((inv, index) => `
        <div class="month-invoice-item" onclick="window.viewInvoice('${inv._id}')" 
             style="animation: slideIn 0.3s ease ${index * 0.05}s forwards; opacity: 0;">
            <div class="invoice-main-info">
                <span class="invoice-number">
                    <i class="fas fa-hashtag"></i> ${inv.invoiceNo || 'N/A'}
                </span>
                <span class="invoice-date">
                    <i class="fas fa-calendar"></i> ${formatDate(inv.invoiceDate)}
                </span>
                <span class="invoice-company">
                    <i class="fas fa-building"></i> ${inv.companyName || 'N/A'}
                </span>
                <span class="invoice-consignee">
                    <i class="fas fa-user"></i> ${inv.consigneeName || 'N/A'}
                </span>
            </div>
            <div class="invoice-amount-status">
                <span class="invoice-amount">${formatCurrency(inv.totalAmount || 0)}</span>
                <span class="invoice-status ${inv.pdfExported ? 'exported' : 'pending'}">
                    <i class="fas ${inv.pdfExported ? 'fa-check-circle' : 'fa-clock'}"></i>
                    ${inv.pdfExported ? 'Exported' : 'Pending'}
                </span>
            </div>
        </div>
    `).join('');

    elements.modalContent.innerHTML = `
        <div class="month-invoice-list">
            <div class="modal-month-header">
                <h2><i class="fas fa-calendar-alt"></i> ${monthNames[month]} ${currentYear}</h2>
                <div class="modal-month-stats">
                    <div class="stat-item">
                        <span class="stat-label">Total Invoices</span>
                        <span class="stat-value">${invoices.length}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Total Amount</span>
                        <span class="stat-value">${formatCurrency(monthTotal)}</span>
                    </div>
                </div>
            </div>
            <div class="invoices-list">
                ${invoicesHtml}
            </div>
        </div>
    `;

    // Hide export/print buttons for month view
    if (elements.exportBtn) elements.exportBtn.style.display = 'none';
    if (elements.printBtn) elements.printBtn.style.display = 'none';
    
    elements.modal.style.display = 'block';
    elements.modal.style.animation = 'fadeIn 0.3s ease';
}

// View single invoice
window.viewInvoice = async function(id) {
    try {
        showNotification('Loading invoice details...', 'info');
        
        const response = await fetch(`/api/invoices/${id}`);
        const result = await response.json();
        
        if (result.success) {
            showInvoiceDetail(result.data);
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        console.error('Error loading invoice:', error);
        showNotification('Error loading invoice: ' + error.message, 'error');
    }
};

// Show invoice detail
function showInvoiceDetail(invoice) {
    if (!elements.modal || !elements.modalContent) return;
    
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

    elements.modalContent.innerHTML = `
        <div class="invoice-detail">
            <div class="detail-header">
                <h2><i class="fas fa-file-invoice"></i> Invoice #${invoice.invoiceNo || 'N/A'}</h2>
                <div class="detail-header-right">
                    <span class="detail-date"><i class="fas fa-calendar"></i> ${formatDate(invoice.invoiceDate)}</span>
                    <span class="status-badge ${invoice.pdfExported ? 'status-success' : 'status-error'}">
                        <i class="fas ${invoice.pdfExported ? 'fa-check-circle' : 'fa-clock'}"></i>
                        ${invoice.pdfExported ? 'Exported' : 'Pending'}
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

    // Store current invoice ID for export
    if (elements.exportBtn) {
        elements.exportBtn.dataset.invoiceId = invoice._id;
        elements.exportBtn.style.display = 'inline-flex';
    }
    if (elements.printBtn) {
        elements.printBtn.style.display = 'inline-flex';
    }
    
    elements.modal.style.display = 'block';
    elements.modal.style.animation = 'fadeIn 0.3s ease';
}

// Export current invoice
function exportCurrentInvoice() {
    if (!elements.exportBtn || !elements.exportBtn.dataset.invoiceId) {
        showNotification('No invoice selected', 'warning');
        return;
    }
    
    const id = elements.exportBtn.dataset.invoiceId;
    exportInvoice(id);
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

// Print current invoice
function printCurrentInvoice() {
    if (!elements.modalContent) return;
    
    const content = elements.modalContent.innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
            <head>
                <title>Print Invoice</title>
                <link rel="stylesheet" href="/style.css">
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
                <style>
                    body {
                        font-family: 'Inter', sans-serif;
                        padding: 2rem;
                        background: white;
                        color: #1e293b;
                    }
                    .invoice-detail {
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    .status-badge, .btn, .modal-footer {
                        display: none !important;
                    }
                    @media print {
                        body {
                            padding: 0;
                        }
                    }
                </style>
            </head>
            <body>
                ${content}
                <script>
                    window.onload = function() { 
                        window.print(); 
                        setTimeout(() => window.close(), 500);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
}

// Helper function: Format date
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

// Helper function: Format currency
function formatCurrency(amount) {
    if (amount === undefined || amount === null) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Animate number changes
function animateNumber(element, newValue, isCurrency = false) {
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

// Enhanced notification system
function showNotification(message, type = 'success') {
    // Check if notification container exists, if not create it
    let notification = document.getElementById('notification');
    
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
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

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(30px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideInLeft {
        from {
            opacity: 0;
            transform: translateX(-30px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: scale(1);
        }
        to {
            opacity: 0;
            transform: scale(0.95);
        }
    }
    
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(-10px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    .error-message {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem;
        background: rgba(248, 113, 113, 0.1);
        border-radius: 20px;
        color: #f87171;
    }
    
    .error-message p {
        margin: 1rem 0;
    }
    
    .modal-month-header {
        margin-bottom: 2rem;
    }
    
    .modal-month-header h2 {
        color: white;
        margin-bottom: 1rem;
    }
    
    .modal-month-stats {
        display: flex;
        gap: 2rem;
        background: rgba(255, 255, 255, 0.1);
        padding: 1rem;
        border-radius: 12px;
    }
    
    .stat-item {
        flex: 1;
    }
    
    .stat-label {
        display: block;
        font-size: 0.85rem;
        opacity: 0.7;
        margin-bottom: 0.25rem;
    }
    
    .stat-value {
        font-size: 1.2rem;
        font-weight: 600;
        color: var(--secondary);
    }
    
    .month-card-footer {
        padding: 0.75rem 1rem;
        background: rgba(255, 255, 255, 0.05);
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
        border-top: 1px solid var(--glass-border);
    }
    
    .month-card-footer:hover {
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
    }
    
    .month-card-footer span {
        color: white;
        font-size: 0.9rem;
    }
    
    .month-card-footer i {
        margin-left: 0.5rem;
        transition: transform 0.3s ease;
    }
    
    .month-card-footer:hover i {
        transform: translateX(5px);
    }
    
    .invoice-count-badge {
        background: rgba(255, 255, 255, 0.1);
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.85rem;
        color: white;
    }
    
    .invoice-count-badge.active {
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
    }
    
    .month-title {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .month-title i {
        color: var(--secondary);
    }
    
    .month-title h3 {
        font-size: 1.1rem;
        color: white;
    }
    
    .preview-status {
        margin-left: 0.5rem;
    }
    
    .preview-status.exported {
        color: var(--success);
    }
    
    .preview-status.pending {
        color: var(--warning);
    }
    
    .detail-header-right {
        display: flex;
        gap: 1rem;
        align-items: center;
    }
`;

document.head.appendChild(style);
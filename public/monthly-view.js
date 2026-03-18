// monthly-view.js - Complete file with template-based printing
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

    // Print invoice - Updated to use template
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
                <div class="error-message" style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                    <i class="fas fa-exclamation-circle" style="font-size: 3rem; color: var(--error); margin-bottom: 1rem;"></i>
                    <h3 style="color: var(--dark); margin-bottom: 1rem;">Failed to load invoices</h3>
                    <p style="color: var(--gray); margin-bottom: 2rem;">${error.message}</p>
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
                        <div class="no-invoices" style="text-align: center; padding: 2rem; color: var(--gray);">
                            <i class="fas fa-calendar-times" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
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
             style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid var(--border); cursor: pointer; transition: all 0.3s ease; animation: slideIn 0.3s ease ${index * 0.05}s forwards; opacity: 0;">
            <div class="invoice-main-info" style="flex: 1;">
                <div style="display: flex; gap: 2rem; align-items: center;">
                    <span class="invoice-number" style="font-weight: 600; color: var(--primary);">
                        <i class="fas fa-hashtag"></i> ${inv.invoiceNo || 'N/A'}
                    </span>
                    <span class="invoice-date" style="color: var(--gray);">
                        <i class="fas fa-calendar"></i> ${formatDate(inv.invoiceDate)}
                    </span>
                    <span class="invoice-company" style="color: var(--dark);">
                        <i class="fas fa-building"></i> ${inv.companyName || 'N/A'}
                    </span>
                </div>
            </div>
            <div class="invoice-amount-status" style="display: flex; align-items: center; gap: 1rem;">
                <span class="invoice-amount" style="font-weight: 600; color: var(--success);">${formatCurrency(inv.totalAmount || 0)}</span>
                <span class="invoice-status ${inv.pdfExported ? 'exported' : 'pending'}" style="padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.85rem; background: ${inv.pdfExported ? '#d1fae5' : '#fee2e2'}; color: ${inv.pdfExported ? '#065f46' : '#991b1b'};">
                    <i class="fas ${inv.pdfExported ? 'fa-check-circle' : 'fa-clock'}"></i>
                    ${inv.pdfExported ? 'Exported' : 'Pending'}
                </span>
            </div>
        </div>
    `).join('');

    elements.modalContent.innerHTML = `
        <div class="month-invoice-list">
            <div class="modal-month-header" style="margin-bottom: 2rem;">
                <h2 style="color: var(--dark); margin-bottom: 1rem;"><i class="fas fa-calendar-alt" style="color: var(--primary);"></i> ${monthNames[month]} ${currentYear}</h2>
                <div class="modal-month-stats" style="display: flex; gap: 2rem; background: var(--light-gray); padding: 1rem; border-radius: 8px;">
                    <div class="stat-item">
                        <span class="stat-label" style="display: block; font-size: 0.85rem; color: var(--gray); margin-bottom: 0.25rem;">Total Invoices</span>
                        <span class="stat-value" style="font-size: 1.2rem; font-weight: 600; color: var(--primary);">${invoices.length}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label" style="display: block; font-size: 0.85rem; color: var(--gray); margin-bottom: 0.25rem;">Total Amount</span>
                        <span class="stat-value" style="font-size: 1.2rem; font-weight: 600; color: var(--success);">${formatCurrency(monthTotal)}</span>
                    </div>
                </div>
            </div>
            <div class="invoices-list" style="max-height: 400px; overflow-y: auto;">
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
            <table class="invoice-items-table" style="width: 100%; border-collapse: collapse; margin: 1rem 0; border: 1px solid var(--border);">
                <thead>
                    <tr style="background: var(--light-gray);">
                        <th style="padding: 0.75rem; text-align: left;">Description</th>
                        <th style="padding: 0.75rem; text-align: left;">Qty</th>
                        <th style="padding: 0.75rem; text-align: left;">Rate</th>
                        <th style="padding: 0.75rem; text-align: left;">Unit</th>
                        <th style="padding: 0.75rem; text-align: left;">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${invoice.items.map(item => `
                        <tr>
                            <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${item.description || ''}</td>
                            <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${item.quantity || 0}</td>
                            <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${formatCurrency(item.rate || 0)}</td>
                            <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${item.unit || ''}</td>
                            <td style="padding: 0.75rem; border-bottom: 1px solid var(--border);">${formatCurrency(item.amount || 0)}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr style="background: var(--light-gray);">
                        <td colspan="4" style="padding: 0.75rem; text-align: right;"><strong>Total:</strong></td>
                        <td style="padding: 0.75rem;"><strong>${formatCurrency(invoice.totalAmount || 0)}</strong></td>
                    </tr>
                </tfoot>
            </table>
        `;
    }

    elements.modalContent.innerHTML = `
        <div class="invoice-detail">
            <div class="detail-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 2px solid var(--border);">
                <h2 style="color: var(--dark);"><i class="fas fa-file-invoice" style="color: var(--primary);"></i> Invoice #${invoice.invoiceNo || 'N/A'}</h2>
                <div class="detail-header-right" style="display: flex; gap: 1rem; align-items: center;">
                    <span class="detail-date" style="color: var(--gray);"><i class="fas fa-calendar"></i> ${formatDate(invoice.invoiceDate)}</span>
                    <span class="status-badge ${invoice.pdfExported ? 'status-success' : 'status-error'}" style="padding: 0.25rem 0.75rem; border-radius: 20px; background: ${invoice.pdfExported ? '#d1fae5' : '#fee2e2'}; color: ${invoice.pdfExported ? '#065f46' : '#991b1b'};">
                        <i class="fas ${invoice.pdfExported ? 'fa-check-circle' : 'fa-clock'}"></i>
                        ${invoice.pdfExported ? 'Exported' : 'Pending'}
                    </span>
                </div>
            </div>
            
            <div class="detail-section" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 2rem;">
                <div class="detail-column" style="background: var(--light-gray); padding: 1.5rem; border-radius: 8px;">
                    <h4 style="color: var(--primary); margin-bottom: 1rem;"><i class="fas fa-building"></i> Company Details</h4>
                    <p><strong>${invoice.companyName || 'N/A'}</strong></p>
                    <p>${invoice.companyAddressLine1 || ''}</p>
                    <p>${invoice.companyAddressLine2 || ''}</p>
                    <p>${invoice.companyAddressLine3 || ''}</p>
                    <p><i class="fas fa-phone"></i> ${invoice.companyContact || ''}</p>
                    <p><i class="fas fa-envelope"></i> ${invoice.companyEmail || ''}</p>
                </div>
                
                <div class="detail-column" style="background: var(--light-gray); padding: 1.5rem; border-radius: 8px;">
                    <h4 style="color: var(--primary); margin-bottom: 1rem;"><i class="fas fa-user"></i> Consignee Details</h4>
                    <p><strong>${invoice.consigneeName || 'N/A'}</strong></p>
                    <p>${invoice.consigneeAddress1 || ''}</p>
                    <p>${invoice.consigneeAddress2 || ''}</p>
                    <p>${invoice.consigneeAddress3 || ''}</p>
                    <p><i class="fas fa-id-card"></i> GST: ${invoice.consigneeGST || ''}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${invoice.consigneeState || ''}</p>
                </div>
            </div>
            
            <div class="detail-items" style="margin-bottom: 2rem;">
                <h4 style="color: var(--dark); margin-bottom: 1rem;"><i class="fas fa-boxes" style="color: var(--primary);"></i> Items</h4>
                ${itemsHtml}
            </div>
            
            <div class="detail-amount-words" style="background: var(--light-gray); padding: 1rem; border-radius: 8px; margin: 1rem 0; border-left: 4px solid var(--primary);">
                <i class="fas fa-pen"></i> <strong>Amount in words:</strong> ${invoice.amountInWords || ''}
            </div>
            
            <div class="detail-footer" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border);">
                <div class="detail-bank" style="padding: 1rem; background: var(--light-gray); border-radius: 8px;">
                    <h4 style="color: var(--primary); margin-bottom: 0.75rem;"><i class="fas fa-university"></i> Bank Details</h4>
                    <p><strong>${invoice.bankName || ''}</strong> - ${invoice.bankBranch || ''}</p>
                    <p><i class="fas fa-code"></i> RTGS: ${invoice.bankRTGS || ''}</p>
                    <p><i class="fas fa-credit-card"></i> Account: ${invoice.bankAccountNo || ''}</p>
                </div>
                
                <div class="detail-tax" style="padding: 1rem; background: var(--light-gray); border-radius: 8px;">
                    <h4 style="color: var(--primary); margin-bottom: 0.75rem;"><i class="fas fa-percent"></i> Tax Details</h4>
                    <p>VAT TIN: ${invoice.vatTin || ''}</p>
                    <p>CST No: ${invoice.cstNo || ''}</p>
                    <p>Buyer TIN: ${invoice.buyerTin || ''}</p>
                </div>
                
                <div class="detail-shipment" style="padding: 1rem; background: var(--light-gray); border-radius: 8px;">
                    <h4 style="color: var(--primary); margin-bottom: 0.75rem;"><i class="fas fa-truck"></i> Shipment Details</h4>
                    <p><i class="fas fa-truck"></i> Transport: ${invoice.transportName || ''}</p>
                    <p><i class="fas fa-location-dot"></i> Destination: ${invoice.destination || ''}</p>
                    <p><i class="fas fa-road"></i> E-Way: ${invoice.ewayNumber || ''}</p>
                </div>
            </div>
        </div>
    `;

    // Store current invoice ID for export and print
    if (elements.exportBtn) {
        elements.exportBtn.dataset.invoiceId = invoice._id;
        elements.exportBtn.style.display = 'inline-flex';
    }
    if (elements.printBtn) {
        elements.printBtn.dataset.invoiceId = invoice._id;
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

// Print current invoice using template from templates folder
async function printCurrentInvoice() {
    if (!elements.modalContent || !elements.printBtn || !elements.printBtn.dataset.invoiceId) {
        showNotification('No invoice selected', 'warning');
        return;
    }
    
    const invoiceId = elements.printBtn.dataset.invoiceId;
    
    try {
        showNotification('Preparing invoice for printing...', 'info');
        
        // Fetch the invoice data
        const response = await fetch(`/api/invoices/${invoiceId}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const invoice = result.data;
        
        // Fetch the template from templates folder
        const templateResponse = await fetch('/templates/invoice.html');
        if (!templateResponse.ok) {
            throw new Error('Invoice template not found in templates folder');
        }
        
        let templateHtml = await templateResponse.text();
        
        // Format helper functions
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 2
            }).format(amount || 0);
        };
        
        const formatDate = (dateString) => {
            if (!dateString) return '';
            return new Date(dateString).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        };

        // Generate items HTML
        const itemsRows = invoice.items.map(item => `
            <tr>
                <td class="col-desc">${item.description || ''}</td>
                <td class="col-qty">${item.quantity || 0}</td>
                <td class="col-rate">${item.rate || 0}</td>
                <td class="col-unit">${item.unit || 'kg'}</td>
                <td class="col-amt">${formatCurrency(item.amount || 0)}</td>
            </tr>
        `).join('');

        // Replace all placeholders with invoice data
        let html = templateHtml
            .replace(/{{companyName}}/g, invoice.companyName || '')
            .replace(/{{companyAddressLine1}}/g, invoice.companyAddressLine1 || '')
            .replace(/{{companyAddressLine2}}/g, invoice.companyAddressLine2 || '')
            .replace(/{{companyAddressLine3}}/g, invoice.companyAddressLine3 || '')
            .replace(/{{companyContact}}/g, invoice.companyContact || '')
            .replace(/{{companyEmail}}/g, invoice.companyEmail || '')
            .replace(/{{consigneeName}}/g, invoice.consigneeName || '')
            .replace(/{{consigneeAddress1}}/g, invoice.consigneeAddress1 || '')
            .replace(/{{consigneeAddress2}}/g, invoice.consigneeAddress2 || '')
            .replace(/{{consigneeAddress3}}/g, invoice.consigneeAddress3 || '')
            .replace(/{{consigneeGST}}/g, invoice.consigneeGST || '')
            .replace(/{{consigneeState}}/g, invoice.consigneeState || '')
            .replace(/{{invoiceNo}}/g, invoice.invoiceNo || '')
            .replace(/{{invoiceDate}}/g, formatDate(invoice.invoiceDate))
            .replace(/{{deliveryNote}}/g, invoice.deliveryNote || '')
            .replace(/{{paymentMode}}/g, invoice.paymentMode || '')
            .replace(/{{supplierRef}}/g, invoice.supplierRef || '')
            .replace(/{{otherReference}}/g, invoice.otherReference || '')
            .replace(/{{buyerOrderNo}}/g, invoice.buyerOrderNo || '')
            .replace(/{{buyerOrderDate}}/g, formatDate(invoice.buyerOrderDate))
            .replace(/{{dispatchDocNo}}/g, invoice.dispatchDocNo || '')
            .replace(/{{dispatchDate}}/g, formatDate(invoice.dispatchDate))
            .replace(/{{transportName}}/g, invoice.transportName || '')
            .replace(/{{destination}}/g, invoice.destination || '')
            .replace(/{{ewayNumber}}/g, invoice.ewayNumber || '')
            .replace(/{{itemsRows}}/g, itemsRows)
            .replace(/{{totalQuantity}}/g, invoice.totalQuantity || 0)
            .replace(/{{totalAmount}}/g, formatCurrency(invoice.totalAmount || 0))
            .replace(/{{amountInWords}}/g, invoice.amountInWords || '')
            .replace(/{{vatTin}}/g, invoice.vatTin || '')
            .replace(/{{cstNo}}/g, invoice.cstNo || '')
            .replace(/{{buyerTin}}/g, invoice.buyerTin || '')
            .replace(/{{bankName}}/g, invoice.bankName || '')
            .replace(/{{bankBranch}}/g, invoice.bankBranch || '')
            .replace(/{{bankRTGS}}/g, invoice.bankRTGS || '')
            .replace(/{{bankAccountNo}}/g, invoice.bankAccountNo || '');

        // Open print window with the template
        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
        
        // Wait for styles to load then print
        setTimeout(() => {
            printWindow.print();
            // Optional: close after printing
            // printWindow.onafterprint = () => printWindow.close();
        }, 500);
        
        showNotification('Print preview opened', 'success');
        
        // Close the modal
        closeModal();
        
    } catch (error) {
        console.error('Print error:', error);
        showNotification('Error printing: ' + error.message, 'error');
        
        // Fallback to simple print if template fails
        fallbackPrint(invoiceId);
    }
}

// Fallback print function if template fails
async function fallbackPrint(invoiceId) {
    try {
        const response = await fetch(`/api/invoices/${invoiceId}`);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error);
        }
        
        const invoice = result.data;
        
        // Format helper functions
        const formatCurrency = (amount) => {
            return new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 2
            }).format(amount || 0);
        };
        
        const formatDate = (dateString) => {
            if (!dateString) return 'N/A';
            return new Date(dateString).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
        };

        // Generate items HTML for fallback
        const itemsHtml = invoice.items.map(item => `
            <tr>
                <td>${item.description || ''}</td>
                <td class="text-right">${item.quantity || 0}</td>
                <td class="text-right">${formatCurrency(item.rate || 0)}</td>
                <td>${item.unit || ''}</td>
                <td class="text-right">${formatCurrency(item.amount || 0)}</td>
            </tr>
        `).join('');

        // Create a simple print layout
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice ${invoice.invoiceNo}</title>
                <style>
                    * {
                        margin: 0;
                        padding: 0;
                        box-sizing: border-box;
                    }
                    body {
                        font-family: Arial, sans-serif;
                        padding: 2rem;
                        background: white;
                        color: #333;
                    }
                    .invoice {
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    .header {
                        text-align: center;
                        margin-bottom: 2rem;
                        padding-bottom: 1rem;
                        border-bottom: 2px solid #333;
                    }
                    .header h1 {
                        font-size: 2rem;
                        margin-bottom: 0.5rem;
                    }
                    .details-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 2rem;
                        margin-bottom: 2rem;
                    }
                    .detail-box {
                        padding: 1rem;
                        background: #f9f9f9;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    }
                    .detail-box h3 {
                        margin-bottom: 0.5rem;
                        color: #444;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 1rem;
                    }
                    th, td {
                        padding: 0.75rem;
                        border: 1px solid #ddd;
                        text-align: left;
                    }
                    th {
                        background: #f5f5f5;
                        font-weight: 600;
                    }
                    .text-right {
                        text-align: right;
                    }
                    .total-row {
                        font-weight: bold;
                        background: #f5f5f5;
                    }
                    .amount-words {
                        margin: 1rem 0;
                        padding: 1rem;
                        background: #f9f9f9;
                        border-left: 4px solid #4361ee;
                        font-style: italic;
                    }
                    .footer-grid {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 1rem;
                        margin-top: 2rem;
                        padding-top: 1rem;
                        border-top: 2px solid #ddd;
                    }
                    .footer-box {
                        font-size: 0.9rem;
                    }
                    .footer-box h4 {
                        margin-bottom: 0.5rem;
                        color: #666;
                    }
                    @media print {
                        body { padding: 0; }
                        .detail-box { border: none; }
                    }
                </style>
            </head>
            <body>
                <div class="invoice">
                    <div class="header">
                        <h1>INVOICE</h1>
                        <h2>#${invoice.invoiceNo || 'N/A'}</h2>
                        <p>Date: ${formatDate(invoice.invoiceDate)}</p>
                    </div>
                    
                    <div class="details-grid">
                        <div class="detail-box">
                            <h3>Company Details</h3>
                            <p><strong>${invoice.companyName || 'N/A'}</strong></p>
                            <p>${invoice.companyAddressLine1 || ''}</p>
                            <p>${invoice.companyAddressLine2 || ''}</p>
                            <p>${invoice.companyAddressLine3 || ''}</p>
                            <p>Phone: ${invoice.companyContact || 'N/A'}</p>
                            <p>Email: ${invoice.companyEmail || 'N/A'}</p>
                        </div>
                        
                        <div class="detail-box">
                            <h3>Consignee Details</h3>
                            <p><strong>${invoice.consigneeName || 'N/A'}</strong></p>
                            <p>${invoice.consigneeAddress1 || ''}</p>
                            <p>${invoice.consigneeAddress2 || ''}</p>
                            <p>${invoice.consigneeAddress3 || ''}</p>
                            <p>GST: ${invoice.consigneeGST || 'N/A'}</p>
                            <p>State: ${invoice.consigneeState || 'N/A'}</p>
                        </div>
                    </div>
                    
                    <table>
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
                            ${itemsHtml}
                        </tbody>
                        <tfoot>
                            <tr class="total-row">
                                <td colspan="4" class="text-right">Total:</td>
                                <td class="text-right">${formatCurrency(invoice.totalAmount || 0)}</td>
                            </tr>
                        </tfoot>
                    </table>
                    
                    <div class="amount-words">
                        <strong>Amount in words:</strong> ${invoice.amountInWords || ''}
                    </div>
                    
                    <div class="footer-grid">
                        <div class="footer-box">
                            <h4>Bank Details</h4>
                            <p>${invoice.bankName || ''} - ${invoice.bankBranch || ''}</p>
                            <p>RTGS: ${invoice.bankRTGS || ''}</p>
                            <p>A/c: ${invoice.bankAccountNo || ''}</p>
                        </div>
                        
                        <div class="footer-box">
                            <h4>Tax Details</h4>
                            <p>VAT TIN: ${invoice.vatTin || ''}</p>
                            <p>CST No: ${invoice.cstNo || ''}</p>
                            <p>Buyer TIN: ${invoice.buyerTin || ''}</p>
                        </div>
                        
                        <div class="footer-box">
                            <h4>Shipment Details</h4>
                            <p>Transport: ${invoice.transportName || ''}</p>
                            <p>Destination: ${invoice.destination || ''}</p>
                            <p>E-Way: ${invoice.ewayNumber || ''}</p>
                        </div>
                    </div>
                </div>
                <script>
                    window.onload = function() { 
                        setTimeout(() => {
                            window.print();
                            setTimeout(() => window.close(), 500);
                        }, 250);
                    }
                <\/script>
            </body>
            </html>
        `);
        printWindow.document.close();
        
        showNotification('Print preview opened (fallback mode)', 'info');
        
    } catch (error) {
        showNotification('Error in fallback print: ' + error.message, 'error');
    }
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

// Make functions globally available
window.viewInvoice = viewInvoice;
window.showMonthInvoices = showMonthInvoices;
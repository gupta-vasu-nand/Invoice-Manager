const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');
const Invoice = require('./models/Invoice');
const Counter = require('./models/Counter');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const PORT = process.env.PORT || 3000;

// Create HTTP server
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Track connected browsers
let browserConnected = false;
let shutdownTimer = null;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Create invoices directory if not exists
const invoicesDir = path.join(__dirname, 'invoices');
if (!fs.existsSync(invoicesDir)) {
    fs.mkdirSync(invoicesDir, { recursive: true });
}

// MongoDB Connection - Fixed: Removed deprecated options
mongoose.connect('mongodb://127.0.0.1:27017/invoice_db')
    .then(() => {
        console.log('Connected to MongoDB successfully');
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });

// Handle MongoDB connection events
mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

process.on('SIGINT', async () => {
    await mongoose.connection.close();
    process.exit(0);
});

// Utility Functions
const convertAmountToWords = (amount) => {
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
        if (num === 0) return 'Zero';
        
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
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};

const sanitizeFileName = (filename) => {
    return filename.replace(/[^a-zA-Z0-9_\-.]/g, '_');
};

// Generate Invoice Number
const generateInvoiceNumber = async () => {
    try {
        const counter = await Counter.findByIdAndUpdate(
            { _id: 'invoiceNumber' },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        
        const year = new Date().getFullYear();
        return `INV-${year}-${String(counter.seq).padStart(4, '0')}`;
    } catch (error) {
        throw new Error('Failed to generate invoice number');
    }
};


// Routes
app.get('/api/invoices/last', async (req, res) => {
    try {
        const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
        res.json({ success: true, data: lastInvoice });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.post('/api/invoices', async (req, res) => {
    try {
        const invoiceData = req.body;
        
        // Validate required fields
        if (!invoiceData.consigneeName || !invoiceData.items || invoiceData.items.length === 0) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing required fields or no items' 
            });
        }
        
        // Generate invoice number if not provided
        if (!invoiceData.invoiceNo) {
            invoiceData.invoiceNo = await generateInvoiceNumber();
        }
        
        // Calculate totals
        invoiceData.totalQuantity = invoiceData.items.reduce((sum, item) => sum + (parseFloat(item.quantity) || 0), 0);
        invoiceData.totalAmount = invoiceData.items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
        invoiceData.amountInWords = convertAmountToWords(invoiceData.totalAmount);
        
        const invoice = new Invoice(invoiceData);
        await invoice.save();
        
        res.status(201).json({ success: true, data: invoice });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, error: 'Duplicate invoice number' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/invoices', async (req, res) => {
    try {
        const invoices = await Invoice.find().sort({ createdAt: -1 });
        res.json({ success: true, data: invoices });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/invoices/:id', async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            return res.status(404).json({ success: false, error: 'Invoice not found' });
        }
        res.json({ success: true, data: invoice });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/invoices/:id/export', async (req, res) => {
    let browser = null;
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            return res.status(404).json({ success: false, error: 'Invoice not found' });
        }
        
        if (!invoice.items || invoice.items.length === 0) {
            return res.status(400).json({ success: false, error: 'Cannot export invoice with no items' });
        }
        
        // Read HTML template
        let templatePath = path.join(__dirname, 'templates', 'invoice.html');
        let template = fs.readFileSync(templatePath, 'utf8');
        
        // Replace placeholders with invoice data
        const itemsRows = invoice.items.map(item => `
            <tr>
                <td class="col-desc">${item.description || ''}</td>
                <td class="col-qty">${item.quantity || 0}</td>
                <td class="col-rate">${item.rate || 0}</td>
                <td class="col-unit">${item.unit || 'kg'}</td>
                <td class="col-amt">${formatCurrency(item.amount || 0)}</td>
            </tr>
        `).join('');
        
        const replacements = {
            companyName: invoice.companyName || '',
            companyAddressLine1: invoice.companyAddressLine1 || '',
            companyAddressLine2: invoice.companyAddressLine2 || '',
            companyAddressLine3: invoice.companyAddressLine3 || '',
            companyContact: invoice.companyContact || '',
            companyEmail: invoice.companyEmail || '',
            consigneeName: invoice.consigneeName || '',
            consigneeAddress1: invoice.consigneeAddress1 || '',
            consigneeAddress2: invoice.consigneeAddress2 || '',
            consigneeAddress3: invoice.consigneeAddress3 || '',
            consigneeGST: invoice.consigneeGST || '',
            consigneeState: invoice.consigneeState || '',
            invoiceNo: invoice.invoiceNo || '',
            invoiceDate: invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString('en-IN') : '',
            deliveryNote: invoice.deliveryNote || '',
            paymentMode: invoice.paymentMode || '',
            supplierRef: invoice.supplierRef || '',
            otherReference: invoice.otherReference || '',
            buyerOrderNo: invoice.buyerOrderNo || '',
            buyerOrderDate: invoice.buyerOrderDate ? new Date(invoice.buyerOrderDate).toLocaleDateString('en-IN') : '',
            dispatchDocNo: invoice.dispatchDocNo || '',
            dispatchDate: invoice.dispatchDate ? new Date(invoice.dispatchDate).toLocaleDateString('en-IN') : '',
            transportName: invoice.transportName || '',
            destination: invoice.destination || '',
            ewayNumber: invoice.ewayNumber || '',
            itemsRows: itemsRows,
            totalQuantity: invoice.totalQuantity || 0,
            totalAmount: formatCurrency(invoice.totalAmount || 0),
            amountInWords: invoice.amountInWords || '',
            vatTin: invoice.vatTin || '',
            cstNo: invoice.cstNo || '',
            buyerTin: invoice.buyerTin || '',
            bankName: invoice.bankName || '',
            bankBranch: invoice.bankBranch || '',
            bankRTGS: invoice.bankRTGS || '',
            bankAccountNo: invoice.bankAccountNo || ''
        };
        
        let html = template;
        for (const [key, value] of Object.entries(replacements)) {
            html = html.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
        }
        
        // Generate PDF
        browser = await puppeteer.launch({ 
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        
        // Generate filename
        const safeName = sanitizeFileName(invoice.consigneeName || 'Invoice');
        const dateStr = new Date().toISOString().split('T')[0];
        const filename = `${safeName}_${dateStr}_${invoice.invoiceNo}.pdf`;
        const filepath = path.join(invoicesDir, filename);
        
        await page.pdf({
            path: filepath,
            format: 'A4',
            printBackground: true,
            margin: {
                top: '10mm',
                bottom: '10mm',
                left: '10mm',
                right: '10mm'
            }
        });
        
        // Update invoice with export info
        invoice.pdfExported = true;
        invoice.pdfExportedAt = new Date();
        invoice.pdfPath = filepath;
        await invoice.save();
        
        // Send file for download
        res.download(filepath, filename, (err) => {
            if (err) {
                console.error('Download error:', err);
            }
        });
        
    } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (browser) {
            await browser.close();
        }
    }
});

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/invoices', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'list.html'));
});

// Get all unique company names for autocomplete
app.get('/api/companies', async (req, res) => {
    try {
        const search = req.query.search || '';
        const companies = await Invoice.aggregate([
            {
                $match: {
                    companyName: { $regex: search, $options: 'i' }
                }
            },
            {
                $group: {
                    _id: null,
                    companies: {
                        $addToSet: {
                            name: '$companyName',
                            addressLine1: '$companyAddressLine1',
                            addressLine2: '$companyAddressLine2',
                            addressLine3: '$companyAddressLine3',
                            contact: '$companyContact',
                            email: '$companyEmail'
                        }
                    }
                }
            },
            {
                $project: {
                    companies: {
                        $filter: {
                            input: '$companies',
                            as: 'company',
                            cond: { $ne: ['$$company.name', null] }
                        }
                    }
                }
            }
        ]);
        
        const companiesList = companies.length > 0 ? companies[0].companies : [];
        res.json({ success: true, data: companiesList });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all unique consignee names for autocomplete
app.get('/api/consignees', async (req, res) => {
    try {
        const search = req.query.search || '';
        const consignees = await Invoice.aggregate([
            {
                $match: {
                    consigneeName: { $regex: search, $options: 'i' }
                }
            },
            {
                $group: {
                    _id: null,
                    consignees: {
                        $addToSet: {
                            name: '$consigneeName',
                            address1: '$consigneeAddress1',
                            address2: '$consigneeAddress2',
                            address3: '$consigneeAddress3',
                            gst: '$consigneeGST',
                            state: '$consigneeState'
                        }
                    }
                }
            },
            {
                $project: {
                    consignees: {
                        $filter: {
                            input: '$consignees',
                            as: 'consignee',
                            cond: { $ne: ['$$consignee.name', null] }
                        }
                    }
                }
            }
        ]);
        
        const consigneesList = consignees.length > 0 ? consignees[0].consignees : [];
        res.json({ success: true, data: consigneesList });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get company details by exact name
app.get('/api/companies/:name', async (req, res) => {
    try {
        const companyName = decodeURIComponent(req.params.name);
        const invoice = await Invoice.findOne({ 
            companyName: companyName 
        }).sort({ createdAt: -1 });
        
        if (!invoice) {
            return res.status(404).json({ success: false, error: 'Company not found' });
        }
        
        res.json({
            success: true,
            data: {
                companyName: invoice.companyName,
                companyAddressLine1: invoice.companyAddressLine1,
                companyAddressLine2: invoice.companyAddressLine2,
                companyAddressLine3: invoice.companyAddressLine3,
                companyContact: invoice.companyContact,
                companyEmail: invoice.companyEmail
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get consignee details by exact name
app.get('/api/consignees/:name', async (req, res) => {
    try {
        const consigneeName = decodeURIComponent(req.params.name);
        const invoice = await Invoice.findOne({ 
            consigneeName: consigneeName 
        }).sort({ createdAt: -1 });
        
        if (!invoice) {
            return res.status(404).json({ success: false, error: 'Consignee not found' });
        }
        
        res.json({
            success: true,
            data: {
                consigneeName: invoice.consigneeName,
                consigneeAddress1: invoice.consigneeAddress1,
                consigneeAddress2: invoice.consigneeAddress2,
                consigneeAddress3: invoice.consigneeAddress3,
                consigneeGST: invoice.consigneeGST,
                consigneeState: invoice.consigneeState
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// WebSocket connection for browser window
io.on('connection', (socket) => {
    console.log('Browser window connected');
    browserConnected = true;
    
    // Clear any pending shutdown
    if (shutdownTimer) {
        clearTimeout(shutdownTimer);
        shutdownTimer = null;
    }
    
    // Handle browser closing
    socket.on('disconnect', () => {
        console.log('Browser window disconnected');
        browserConnected = false;
        
        // Check if there are unsaved changes
        checkUnsavedChangesAndShutdown();
    });
    
    // Handle unsaved changes check
    socket.on('check-unsaved', async () => {
        try {
            const hasUnsaved = await checkUnsavedChanges();
            socket.emit('unsaved-status', { hasUnsaved });
        } catch (error) {
            socket.emit('unsaved-status', { hasUnsaved: false });
        }
    });
    
    // Handle user confirmation
    socket.on('shutdown-confirmed', () => {
        gracefulShutdown();
    });
    
    // Handle shutdown cancelled
    socket.on('shutdown-cancelled', () => {
        console.log('Shutdown cancelled by user');
    });
});

// Function to check for unsaved changes
async function checkUnsavedChanges() {
    try {
        // Check for invoices created in the last 5 minutes that aren't exported
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const recentInvoices = await Invoice.find({
            createdAt: { $gte: fiveMinutesAgo },
            pdfExported: false
        });
        
        return recentInvoices.length > 0;
    } catch (error) {
        console.error('Error checking unsaved changes:', error);
        return false;
    }
}

// Function to check unsaved and shutdown
async function checkUnsavedChangesAndShutdown() {
    if (!browserConnected) {
        const hasUnsaved = await checkUnsavedChanges();
        
        if (hasUnsaved) {
            console.log('Unsaved changes detected! Waiting for user confirmation...');
            // Browser will handle the popup
        } else {
            console.log('No unsaved changes, shutting down...');
            gracefulShutdown();
        }
    }
}

// Graceful shutdown function
function gracefulShutdown() {
    console.log('Initiating graceful shutdown...');
    
    // Close MongoDB connection
    mongoose.connection.close(() => {
        console.log('MongoDB connection closed');
    });
    
    // Close server
    server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
    });
    
    // Force exit after 5 seconds if something hangs
    setTimeout(() => {
        console.log('Forced shutdown');
        process.exit(1);
    }, 5000);
}

// Handle process termination signals
process.on('SIGINT', () => {
    checkUnsavedChangesAndShutdown();
});

process.on('SIGTERM', () => {
    checkUnsavedChangesAndShutdown();
});

// Search invoices
app.get('/api/invoices/search', async (req, res) => {
    try {
        const searchTerm = req.query.q || '';
        
        const invoices = await Invoice.find({
            $or: [
                { invoiceNo: { $regex: searchTerm, $options: 'i' } },
                { companyName: { $regex: searchTerm, $options: 'i' } },
                { consigneeName: { $regex: searchTerm, $options: 'i' } },
                { 'items.description': { $regex: searchTerm, $options: 'i' } }
            ]
        }).sort({ createdAt: -1 }).limit(20);
        
        res.json({ success: true, data: invoices });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get company invoices
app.get('/api/invoices/company/:name', async (req, res) => {
    try {
        const companyName = decodeURIComponent(req.params.name);
        
        const invoices = await Invoice.find({
            companyName: { $regex: companyName, $options: 'i' }
        }).sort({ invoiceDate: -1 });
        
        res.json({ success: true, data: invoices });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get monthly summary
app.get('/api/invoices/summary/monthly/:year', async (req, res) => {
    try {
        const year = parseInt(req.params.year);
        
        const invoices = await Invoice.find({
            invoiceDate: {
                $gte: new Date(year, 0, 1),
                $lte: new Date(year, 11, 31)
            }
        });
        
        const monthlySummary = Array(12).fill().map(() => ({
            count: 0,
            total: 0,
            invoices: []
        }));
        
        invoices.forEach(invoice => {
            const month = new Date(invoice.invoiceDate).getMonth();
            monthlySummary[month].count++;
            monthlySummary[month].total += invoice.totalAmount || 0;
            monthlySummary[month].invoices.push(invoice);
        });
        
        res.json({ success: true, data: monthlySummary });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Replace app.listen with server.listen
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
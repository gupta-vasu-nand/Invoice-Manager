const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
    description: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    rate: {
        type: Number,
        required: true,
        min: 0
    },
    unit: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    }
});

const invoiceSchema = new mongoose.Schema({
    // Company Details
    companyName: String,
    companyAddressLine1: String,
    companyAddressLine2: String,
    companyAddressLine3: String,
    companyContact: String,
    companyEmail: String,

    // Consignee Details
    consigneeName: {
        type: String,
        required: true
    },
    consigneeAddress1: String,
    consigneeAddress2: String,
    consigneeAddress3: String,
    consigneeGST: String,
    consigneeState: String,

    // Invoice Metadata
    invoiceNo: {
        type: String,
        required: true,
        unique: true
    },
    invoiceDate: {
        type: Date,
        default: Date.now
    },
    deliveryNote: String,
    paymentMode: String,
    supplierRef: String,
    otherReference: String,
    buyerOrderNo: String,
    buyerOrderDate: Date,
    dispatchDocNo: String,
    dispatchDate: Date,
    transportName: String,
    destination: String,
    ewayNumber: String,

    // Items
    items: [itemSchema],

    // Totals
    totalQuantity: {
        type: Number,
        default: 0
    },
    totalAmount: {
        type: Number,
        default: 0
    },
    amountInWords: String,

    // Tax / Compliance
    vatTin: String,
    cstNo: String,
    buyerTin: String,

    // Bank Details
    bankName: String,
    bankBranch: String,
    bankRTGS: String,
    bankAccountNo: String,

    // System Tracking
    pdfPath: String,
    pdfExported: {
        type: Boolean,
        default: false
    },
    pdfExportedAt: Date
}, {
    timestamps: true
});

// Index for better query performance
invoiceSchema.index({ invoiceNo: 1 });
invoiceSchema.index({ createdAt: -1 });
invoiceSchema.index({ pdfExported: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
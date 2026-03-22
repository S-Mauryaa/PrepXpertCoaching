import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Student, Payment, InstituteSettings, SubjectFee } from '../types';
import { formatDate } from './dateUtils';

function formatPDFCurrency(amount: number): string {
  return `Rs. ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount)}`;
}

export function generateReceiptPDF(payment: Payment, student: Student, settings: InstituteSettings | null, subjectFees: SubjectFee[]) {
  const doc = new jsPDF();
  
  // Institute Header
  doc.setFontSize(22);
  doc.setTextColor(30, 58, 138); // blue-900
  doc.text('PREPXPERT COACHING', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('FEE RECEIPT', 14, 30);
  
  // Receipt Meta
  doc.setFontSize(10);
  doc.setTextColor(50);
  doc.text(`Receipt No: RCT-${payment.id?.slice(-6).toUpperCase() || Math.random().toString(36).substr(2, 6).toUpperCase()}`, 130, 22);
  doc.text(`Date: ${formatDate(payment.date)}`, 130, 28);
  
  // Horizontal Line
  doc.setDrawColor(200);
  doc.line(14, 35, 196, 35);
  
  // Student Info
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Details', 14, 45);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${student.name}`, 14, 52);
  doc.text(`Student ID: ${student.studentId}`, 14, 58);
  doc.text(`Class: ${student.class}`, 14, 64);
  
  doc.text('Enrolled Subjects:', 14, 70);
  let subY = 75;
  payment.subjects.forEach(sub => {
    doc.text(`- ${sub} (${student.subjectBatches?.[sub] || 'No Batch'})`, 16, subY);
    subY += 5;
  });
  
  // Payment Details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Payment Details', 130, 45);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fee For Month: ${payment.monthFor}`, 130, 52);
  doc.text(`Payment Method: ${payment.method}`, 130, 58);
  if (payment.referenceId) {
    doc.text(`Ref ID: ${payment.referenceId}`, 130, 64);
  }
  
  // Calculate itemized rows
  const tableRows: string[][] = [];
  let calculatedTotal = 0;

  payment.subjects.forEach(sub => {
    let feeConfig = subjectFees.find(f => f.name.toLowerCase() === sub.toLowerCase() && f.classes && f.classes.toLowerCase().includes(student.class.toLowerCase()));
    if (!feeConfig) feeConfig = subjectFees.find(f => f.name.toLowerCase() === sub.toLowerCase());
    const amount = feeConfig?.baseFee || 0;
    calculatedTotal += amount;
    tableRows.push([`Tuition Fee - ${sub}`, formatPDFCurrency(amount)]);
  });

  if (calculatedTotal !== payment.amount) {
    const diff = payment.amount - calculatedTotal;
    tableRows.push([diff > 0 ? 'Late Fee / Additional Charges' : 'Discount / Adjustment', formatPDFCurrency(diff)]);
  }

  // Table for items
  autoTable(doc, {
    startY: Math.max(80, subY + 5),
    head: [['Description', 'Amount']],
    body: tableRows,
    foot: [['Total Paid', formatPDFCurrency(payment.amount)]],
    theme: 'striped',
    headStyles: { fillColor: [30, 58, 138] },
    footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' }
  });
  
  const finalY = (doc as any).lastAutoTable.finalY + 20;
  drawFooterAndAdmin(doc, settings, finalY);
  
  // Download the PDF
  const filename = `Receipt_${student.name.replace(/\\s+/g, '_')}_${payment.monthFor.replace(/\\s+/g, '')}.pdf`;
  doc.save(filename);
}

export function generateInvoicePDF(monthFor: string, student: Student, settings: InstituteSettings | null, subjectFees: SubjectFee[]) {
  const doc = new jsPDF();
  
  // Institute Header
  doc.setFontSize(22);
  doc.setTextColor(30, 58, 138); // blue-900
  doc.text('PREPXPERT COACHING', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(220, 38, 38); // red-600
  doc.text('FEE INVOICE (DUE)', 14, 30);
  
  // Meta
  doc.setFontSize(10);
  doc.setTextColor(50);
  doc.text(`Invoice No: INV-${Math.random().toString(36).substr(2, 6).toUpperCase()}`, 130, 22);
  doc.text(`Generated: ${formatDate(new Date().toISOString())}`, 130, 28);
  
  // Horizontal Line
  doc.setDrawColor(200);
  doc.line(14, 35, 196, 35);
  
  // Student Info
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Details', 14, 45);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${student.name}`, 14, 52);
  doc.text(`Student ID: ${student.studentId}`, 14, 58);
  doc.text(`Class: ${student.class}`, 14, 64);
  
  doc.text('Enrolled Subjects:', 14, 70);
  let subYInvoice = 75;
  student.subjects.forEach(sub => {
    doc.text(`- ${sub} (${student.subjectBatches?.[sub] || 'No Batch'})`, 16, subYInvoice);
    subYInvoice += 5;
  });
  
  // Payment Details
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Invoice Details', 130, 45);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fee For Month: ${monthFor}`, 130, 52);
  doc.text(`Status: PENDING`, 130, 58);
  
  // Calculate itemized rows
  const tableRows: string[][] = [];
  let calculatedTotal = 0;

  student.subjects.forEach(sub => {
    let feeConfig = subjectFees.find(f => f.name.toLowerCase() === sub.toLowerCase() && f.classes && f.classes.toLowerCase().includes(student.class.toLowerCase()));
    if (!feeConfig) feeConfig = subjectFees.find(f => f.name.toLowerCase() === sub.toLowerCase());
    const amount = feeConfig?.baseFee || 0;
    calculatedTotal += amount;
    tableRows.push([`Tuition Fee - ${sub}`, formatPDFCurrency(amount)]);
  });

  // Table for items
  autoTable(doc, {
    startY: Math.max(80, subYInvoice + 5),
    head: [['Description', 'Amount']],
    body: tableRows,
    foot: [['Total Due', formatPDFCurrency(calculatedTotal)]],
    theme: 'striped',
    headStyles: { fillColor: [220, 38, 38] }, // Red header for due invoice
    footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' }
  });
  
  const finalY = (doc as any).lastAutoTable.finalY + 20;
  drawFooterAndAdmin(doc, settings, finalY);
  
  // Download the PDF
  const filename = `Invoice_${student.name.replace(/\\s+/g, '_')}_${monthFor.replace(/\\s+/g, '')}.pdf`;
  doc.save(filename);
}

function drawFooterAndAdmin(doc: jsPDF, settings: InstituteSettings | null, startY: number) {
  // Footer text at the absolute bottom
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.text('This is a computer generated document and does not require a physical signature.', 14, 280);

  // Authority Signature
  if (settings?.signatureName || settings?.signatureDesignation) {
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.setFont('helvetica', 'normal');
    doc.text(settings.signatureName || '', 196, 265, { align: 'right' });
    
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text(settings.signatureDesignation || '', 196, 271, { align: 'right' });

    doc.setDrawColor(150);
    const w1 = doc.getTextWidth(settings.signatureName || '');
    const w2 = doc.getTextWidth(settings.signatureDesignation || '');
    const w = Math.max(w1, w2) + 12;
    doc.line(196 - w, 259, 196, 259);
  }

  // Admin details just below the table
  let finalY = startY;
  
  if (settings && (settings.bankName || settings.upiId)) {
    doc.setDrawColor(200);
    doc.line(14, finalY - 5, 196, finalY - 5);
    
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.setFont('helvetica', 'bold');
    doc.text('Payment Instructions & Bank Details', 14, finalY);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    finalY += 7;
    if (settings.bankName) {
      doc.text(`Bank: ${settings.bankName}`, 14, finalY);
      finalY += 6;
    }
    if (settings.accountNumber) {
      doc.text(`A/C No: ${settings.accountNumber}`, 14, finalY);
      finalY += 6;
    }
    if (settings.ifscCode) {
      doc.text(`IFSC: ${settings.ifscCode}`, 14, finalY);
      finalY += 6;
    }
    if (settings.upiId) {
      doc.text(`UPI ID: ${settings.upiId}`, 14, finalY);
      finalY += 6;
    }
    if (settings.upiNumber) {
      doc.text(`UPI Phone: ${settings.upiNumber}`, 14, finalY);
    }
    
    // QR Code on right side
    if (settings.upiQrCode) {
      try {
        if (settings.upiQrCode.startsWith('data:image')) {
          let format = settings.upiQrCode.substring(11, settings.upiQrCode.indexOf(';')).toUpperCase();
          if (format === 'JPG') format = 'JPEG';
          if (format === 'SVG+XML') format = 'PNG'; // SVG base64 is not natively supported by jsPDF addImage, fallback gracefully if possible
          doc.addImage(settings.upiQrCode, format, 140, startY, 40, 40);
          doc.setFontSize(8);
          doc.text('Scan to Pay via UPI', 143, startY + 45);
        }
      } catch (err) {
        console.error('Failed to add QR to PDF', err);
      }
    }
  }
}

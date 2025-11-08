// src/components/invoices/InvoicePreview.js
import React, { useState } from 'react';
import { IndianRupee, Share2, Loader } from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/helpers';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const InvoicePreview = ({ invoice }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const getProductName = (item) => {
    return item?.product?.name || 'Unknown Product';
  };

  // Format Indian phone number to WhatsApp format
  const formatPhoneForWhatsApp = (phone) => {
    if (!phone) return null;
    
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');
    
    // If number starts with 0, remove it
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    
    // If number doesn't start with 91 (India code), add it
    if (!cleaned.startsWith('91')) {
      cleaned = '91' + cleaned;
    }
    
    return cleaned;
  };

  // Generate PDF as Blob
  const generatePDFBlob = async () => {
    const element = document.getElementById('invoice-preview');
    if (!element) return null;

    const actionButtons = document.getElementById('action-buttons');
    const infoNote = document.getElementById('info-note');
    
    if (actionButtons) actionButtons.style.display = 'none';
    if (infoNote) infoNote.style.display = 'none';

    try {
      const canvas = await html2canvas(element, { 
        scale: 1.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.75);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const margin = 15;
      const contentWidth = pdfWidth - (2 * margin);
      const contentHeight = (canvas.height * contentWidth) / canvas.width;

      if (contentHeight <= pdfHeight - (2 * margin)) {
        const yOffset = (pdfHeight - contentHeight) / 2;
        pdf.addImage(imgData, 'JPEG', margin, yOffset, contentWidth, contentHeight, undefined, 'FAST');
      } else {
        let heightLeft = contentHeight;
        let position = margin;
        pdf.addImage(imgData, 'JPEG', margin, position, contentWidth, contentHeight, undefined, 'FAST');
        heightLeft -= (pdfHeight - (2 * margin));
        while (heightLeft > 0) {
          position = heightLeft - contentHeight + margin;
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', margin, position, contentWidth, contentHeight, undefined, 'FAST');
          heightLeft -= (pdfHeight - (2 * margin));
        }
      }
      
      return pdf.output('blob');
    } finally {
      if (actionButtons) actionButtons.style.display = 'flex';
      if (infoNote) infoNote.style.display = 'block';
    }
  };

  // Share directly to WhatsApp
  const shareToWhatsApp = async () => {
    try {
      setIsGenerating(true);

      // Get customer phone number
      const customerPhone = invoice.client?.phone;
      if (!customerPhone) {
        alert('Customer phone number not available. Please add phone number to client details.');
        return;
      }

      const whatsappNumber = formatPhoneForWhatsApp(customerPhone);
      if (!whatsappNumber) {
        alert('Invalid phone number format. Please check customer phone number.');
        return;
      }

      // Generate PDF
      const pdfBlob = await generatePDFBlob();
      if (!pdfBlob) {
        alert('Failed to generate PDF');
        return;
      }

      const fileName = `Invoice_${invoice.invoiceNumber}.pdf`;

      // Prepare WhatsApp message
      const message = `🧾 *Invoice: ${invoice.invoiceNumber}*\n\n` +
                     `💰 Amount: ₹${invoice.total.toLocaleString('en-IN')}\n` +
                     `📅 Date: ${formatDate(invoice.date)}\n` +
                     `📌 Status: ${invoice.status?.toUpperCase() || 'PENDING'}\n\n` +
                     `Thank you for your business!\n` +
                     `- Sri Nadiamman Batteries`;

      // Download PDF first
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 100);

      // Open WhatsApp directly with customer number and message
      const whatsappUrl = `whatsapp://send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;
      
      // Open WhatsApp
      window.location.href = whatsappUrl;

      // Show success message
      setTimeout(() => {
        alert(`✅ PDF downloaded: ${fileName}\n\n📱 WhatsApp opened with ${invoice.client?.name}'s chat\n\n📎 Please attach the downloaded PDF and send!`);
      }, 500);

    } catch (error) {
      console.error('Error sharing to WhatsApp:', error);
      alert('Failed to share invoice. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div id="invoice-preview" className="bg-white rounded-lg shadow-md p-8 space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b pb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">INVOICE</h1>
            <p className="text-lg font-medium text-blue-600">{invoice.invoiceNumber}</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-blue-700">SRI NADIAMMAN BATTERIES</h2>
            <p className="text-sm text-gray-700 mt-1">No. 45A, Gandhi Road, Peravurani, Tamil Nadu - 614616</p>
            <p className="text-sm text-gray-700">📞 +91 98765 43210</p>
          </div>
        </div>

        {/* Client & Date Info */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Bill To:</h3>
            <div className="text-gray-900">
              <p className="font-semibold text-lg">{invoice.client?.name || 'N/A'}</p>
              <p className="text-sm mt-1">{invoice.client?.email || ''}</p>
              <p className="text-sm">{invoice.client?.phone || ''}</p>
              <p className="text-sm mt-1">{invoice.client?.address || ''}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="space-y-2">
              <div>
                <span className="text-xs text-gray-500 uppercase">Invoice Date:</span>
                <p className="font-medium">{formatDate(invoice.date)}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500 uppercase">Status:</span>
                <p
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-1 ${
                    invoice.status === 'paid'
                      ? 'bg-green-100 text-green-800'
                      : invoice.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {invoice.status?.toUpperCase() || 'PENDING'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Items */}
        <div className="pt-4">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-3 text-xs font-semibold text-gray-700 uppercase">Item</th>
                <th className="text-center py-3 text-xs font-semibold text-gray-700 uppercase">Qty</th>
                <th className="text-right py-3 text-xs font-semibold text-gray-700 uppercase">Price</th>
                <th className="text-right py-3 text-xs font-semibold text-gray-700 uppercase">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item, index) => (
                <tr key={index} className="border-b border-gray-200">
                  <td className="py-3 text-sm text-gray-900">{getProductName(item)}</td>
                  <td className="py-3 text-center text-sm text-gray-600">{item.quantity}</td>
                  <td className="py-3 text-right text-sm text-gray-600">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="py-3 text-right text-sm font-medium">
                    {formatCurrency(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end pt-4 border-t">
          <div className="w-72 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
            </div>
            {invoice.tax > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tax ({invoice.tax}%):</span>
                <span className="font-medium">
                  {formatCurrency((invoice.subtotal * invoice.tax) / 100)}
                </span>
              </div>
            )}
            {invoice.discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount ({invoice.discount}%):</span>
                <span>-{formatCurrency((invoice.subtotal * invoice.discount) / 100)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
              <span>TOTAL:</span>
              <span className="text-blue-600">{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes && (
          <div className="pt-4 border-t">
            <h4 className="text-xs font-semibold text-gray-700 uppercase mb-2">Notes:</h4>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {invoice.notes}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="pt-6 text-center text-xs text-gray-500 border-t">
          <p>Thank you for your business!</p>
          <p className="mt-1">Sri Nadiamman Batteries, Salem - Tamil Nadu</p>
        </div>
      </div>

      {/* WhatsApp Share Button */}
      <div id="action-buttons" className="flex justify-center pt-4">
        <button
          onClick={shareToWhatsApp}
          disabled={isGenerating || !invoice.client?.phone}
          className="flex items-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-lg"
        >
          {isGenerating ? (
            <>
              <Loader className="w-5 h-5 mr-2 animate-spin" /> Preparing Invoice...
            </>
          ) : (
            <>
              <Share2 className="w-5 h-5 mr-2" /> 
              Send to {invoice.client?.name || 'Customer'}
            </>
          )}
        </button>
      </div>

      <div id="info-note" className="bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-gray-700 mt-3">
        {invoice.client?.phone ? (
          <div className="text-center">
            <p className="font-semibold text-green-700 mb-1">✅ Ready to Send!</p>
            <p className="text-gray-600">Will open WhatsApp chat with: <span className="font-medium text-gray-900">{invoice.client?.name}</span></p>
            <p className="text-green-600 mt-1">📱 {invoice.client.phone}</p>
            <p className="text-gray-500 mt-2 text-xs">PDF will download → WhatsApp opens → Attach & Send</p>
          </div>
        ) : (
          <p className="text-red-500 text-center">⚠️ Customer phone number not available</p>
        )}
      </div>
    </div>
  );
};

export default InvoicePreview;
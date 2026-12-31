/* ==========================================================================
   Informática Chaucha — Generador de PDF Vectorial (jsPDF + AutoTable)
   y Resumen para WhatsApp
   ========================================================================== */

(function (global) {
  'use strict';

  var Data = global.ChauchaData;

  function sanitizeFilename(str) {
    return String(str || 'Presupuesto')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'Presupuesto';
  }

  function drawDefaultEmblem(doc, x, y, size) {
    // Clean geometric technical icon for Informática Chaucha
    doc.setFillColor(37, 99, 235); // #2563EB
    doc.roundedRect(x, y, size, size, 2.5, 2.5, 'F');

    // Inner monitor / chip lines in white
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.75);
    var pad = size * 0.22;
    var w = size - pad * 2;
    var h = size * 0.44;
    doc.roundedRect(x + pad, y + pad, w, h, 1, 1, 'S');

    // Stand
    var cx = x + size / 2;
    var standTop = y + pad + h;
    doc.line(cx, standTop, cx, standTop + size * 0.14);
    doc.line(cx - size * 0.18, standTop + size * 0.14, cx + size * 0.18, standTop + size * 0.14);

    // Subtle terminal prompt inside screen
    doc.setFillColor(147, 197, 253);
    doc.circle(x + pad + 2.2, y + pad + h / 2, 0.75, 'F');
    doc.setLineWidth(0.6);
    doc.line(x + pad + 4.2, y + pad + h / 2, x + pad + w - 2.2, y + pad + h / 2);
  }

  function generateQuotePDF(quote, business, options) {
    options = options || {};
    if (!global.jspdf || !global.jspdf.jsPDF) {
      throw new Error('La librería jsPDF no está cargada. Verificá la carpeta vendor/.');
    }

    var jsPDF = global.jspdf.jsPDF;
    var doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    var pageW = doc.internal.pageSize.getWidth();
    var pageH = doc.internal.pageSize.getHeight();
    var margin = 14;
    var contentW = pageW - margin * 2;

    var money = function (val) {
      return Data.formatMoney(val, quote.currency, quote.customCurrencySymbol, business.numberLocale);
    };

    var totals = Data.computeQuoteTotals(quote);

    // ==================== TOP ACCENT BAR ====================
    doc.setFillColor(15, 23, 42); // Slate 900
    doc.rect(0, 0, pageW, 5, 'F');
    doc.setFillColor(37, 99, 235); // Blue 600
    doc.rect(0, 5, pageW, 1.4, 'F');

    // ==================== HEADER ====================
    var y = 14;
    var logoSize = 15;
    var textStartX = margin + logoSize + 4.5;

    if (business.logoDataUrl) {
      try {
        var imgProps = doc.getImageProperties(business.logoDataUrl);
        var ratio = imgProps.width / imgProps.height;
        var drawW = logoSize;
        var drawH = logoSize;
        if (ratio > 1) {
          drawH = logoSize / ratio;
        } else {
          drawW = logoSize * ratio;
        }
        var yOffset = (logoSize - drawH) / 2;
        var fmt = business.logoDataUrl.indexOf('image/png') !== -1 ? 'PNG' : 'JPEG';
        doc.addImage(business.logoDataUrl, fmt, margin, y + yOffset, drawW, drawH);
      } catch (e) {
        drawDefaultEmblem(doc, margin, y, logoSize);
      }
    } else {
      drawDefaultEmblem(doc, margin, y, logoSize);
    }

    // Business Name & Info (left)
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.text(business.name || 'Informática Chaucha', textStartX, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    if (business.tagline) {
      var tagLines = doc.splitTextToSize(business.tagline, 95);
      doc.text(tagLines, textStartX, y + 10.2);
    }

    var contactY = y + 19.5;
    var contactParts = [];
    if (business.phone) contactParts.push('Tel/WhatsApp: ' + business.phone);
    if (business.email) contactParts.push(business.email);
    if (business.address) contactParts.push(business.address);
    if (business.taxId) contactParts.push('CUIT/CUIL: ' + business.taxId);
    if (business.technician) contactParts.push('Técnico: ' + business.technician);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    var leftInfoLines = [];
    if (contactParts.length > 0) {
      // Group nicely into 2 lines max
      var line1 = contactParts.slice(0, 2).join('  •  ');
      var line2 = contactParts.slice(2).join('  •  ');
      if (line1) leftInfoLines.push(line1);
      if (line2) leftInfoLines.push(line2);
    }
    leftInfoLines.forEach(function (ln, idx) {
      doc.text(ln, margin, contactY + idx * 4.2);
    });

    // Quote Badge Box (right)
    var boxW = 62;
    var boxX = pageW - margin - boxW;
    var boxH = 26;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
    doc.roundedRect(boxX, y - 1, boxW, boxH, 2.5, 2.5, 'FD');

    doc.setFillColor(37, 99, 235);
    doc.roundedRect(boxX, y - 1, boxW, 6.5, 2, 2, 'F');
    // Cover bottom radius of top header strip
    doc.rect(boxX, y + 3, boxW, 2.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('PRESUPUESTO', boxX + boxW / 2, y + 3.6, { align: 'center' });

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(quote.number || 'PRES-0001', boxX + boxW / 2, y + 11.2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    var validUntil = Data.addDaysToISO(quote.date, quote.validityDays);
    doc.text('Fecha: ' + Data.formatDateAR(quote.date), boxX + 3.5, y + 16.8);
    doc.text('Válido hasta: ' + Data.formatDateAR(validUntil), boxX + 3.5, y + 21.5);

    y = Math.max(contactY + leftInfoLines.length * 4.2 + 4, y + boxH + 4);

    // Divider
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageW - margin, y);
    y += 5;

    // ==================== CLIENT & REFERENCE CARD ====================
    var client = quote.client || {};
    var clientRows = [];
    if (client.name) clientRows.push(['Cliente:', client.name]);
    if (client.phone) clientRows.push(['Teléfono:', client.phone]);
    if (client.email) clientRows.push(['Email:', client.email]);
    if (client.address) clientRows.push(['Dirección:', client.address]);
    if (client.taxId) clientRows.push(['CUIT / DNI:', client.taxId]);

    var hasRef = !!(quote.reference && quote.reference.trim());
    var refLines = hasRef ? doc.splitTextToSize(quote.reference.trim(), contentW - 36) : [];
    var leftRowsCount = Math.ceil(clientRows.length / 2);
    var cardH = 8 + Math.max(1, leftRowsCount) * 5 + (hasRef ? (refLines.length * 4.5 + 5) : 0);
    if (clientRows.length === 0 && !hasRef) {
      cardH = 11;
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, cardH, 2, 2, 'FD');

    // Left blue accent bar on card
    doc.setFillColor(37, 99, 235);
    doc.rect(margin, y, 2, cardH, 'F');

    var cy = y + 5.5;
    doc.setFontSize(8.5);

    if (clientRows.length === 0) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text('Cliente:', margin + 5, cy);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text('Consumidor Final', margin + 22, cy);
      cy += 5;
    } else {
      var col1X = margin + 5;
      var col2X = margin + contentW / 2 + 2;
      for (var i = 0; i < clientRows.length; i++) {
        var isRight = (i % 2 === 1);
        var rowIdx = Math.floor(i / 2);
        var rx = isRight ? col2X : col1X;
        var ry = cy + rowIdx * 5;
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(71, 85, 105);
        doc.text(clientRows[i][0], rx, ry);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        var valText = doc.splitTextToSize(String(clientRows[i][1]), contentW / 2 - 26)[0] || '';
        doc.text(valText, rx + 20, ry);
      }
      cy += leftRowsCount * 5;
    }

    if (hasRef) {
      cy += 1.5;
      doc.setDrawColor(226, 232, 240);
      doc.line(margin + 5, cy - 2.5, pageW - margin - 4, cy - 2.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(37, 99, 235);
      doc.text('Referencia:', margin + 5, cy + 1.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(refLines, margin + 26, cy + 1.5);
    }

    y += cardH + 6;

    // ==================== ITEMS TABLE ====================
    var items = Array.isArray(quote.items) ? quote.items : [];
    var showLineDisc = totals.hasLineDiscount;

    var headRow = showLineDisc
      ? ['#', 'Servicio / Producto y Detalle', 'Cant.', 'P. Unitario', 'Desc.', 'Subtotal']
      : ['#', 'Servicio / Producto y Detalle', 'Cant.', 'P. Unitario', 'Subtotal'];

    var bodyRows = [];

    function pushItemRow(item, displayIndex) {
      var qty = Math.max(0, Number(item.qty) || 0);
      var price = Math.max(0, Number(item.unitPrice) || 0);
      var discPct = Math.min(100, Math.max(0, Number(item.discountPct) || 0));
      var lineTotal = qty * price * (1 - discPct / 100);
      var qtyStr = (Number.isInteger(qty) ? String(qty) : qty.toFixed(2)) + (item.unit ? ' ' + item.unit : '');
      var title = (item.name || 'Servicio sin título').trim();
      var desc = (item.description || '').trim();
      var combined = desc ? (title + '\n' + desc) : title;

      var rowObj = showLineDisc
        ? [String(displayIndex), combined, qtyStr, money(price), discPct > 0 ? (discPct + '%') : '—', money(lineTotal)]
        : [String(displayIndex), combined, qtyStr, money(price), money(lineTotal)];

      bodyRows.push({
        isGroupHeader: false,
        title: title,
        desc: desc,
        cells: rowObj
      });
    }

    if (quote.groupByCategory && items.length > 0) {
      var catOrder = Data.CATEGORIES.map(function (c) { return c.id; });
      var grouped = {};
      items.forEach(function (it) {
        var cid = it.category || 'soporte';
        if (!grouped[cid]) grouped[cid] = [];
        grouped[cid].push(it);
      });

      var counter = 1;
      catOrder.forEach(function (cid) {
        if (!grouped[cid] || grouped[cid].length === 0) return;
        var catInfo = Data.getCategoryInfo(cid);
        bodyRows.push({
          isGroupHeader: true,
          label: catInfo.label.toUpperCase()
        });
        grouped[cid].forEach(function (it) {
          pushItemRow(it, counter++);
        });
      });
      // Any custom unknown categories
      Object.keys(grouped).forEach(function (cid) {
        if (catOrder.indexOf(cid) !== -1) return;
        bodyRows.push({
          isGroupHeader: true,
          label: cid.toUpperCase()
        });
        grouped[cid].forEach(function (it) {
          pushItemRow(it, counter++);
        });
      });
    } else {
      items.forEach(function (it, idx) {
        pushItemRow(it, idx + 1);
      });
    }

    if (bodyRows.length === 0) {
      bodyRows.push({
        isGroupHeader: false,
        title: 'Sin ítems agregados',
        desc: '',
        cells: showLineDisc ? ['—', 'Sin ítems cargados en este presupuesto', '—', '—', '—', '—'] : ['—', 'Sin ítems cargados en este presupuesto', '—', '—', '—']
      });
    }

    var colCount = headRow.length;
    var tableBody = bodyRows.map(function (r) {
      if (r.isGroupHeader) {
        return [{
          content: r.label,
          colSpan: colCount,
          styles: {
            fillColor: [239, 246, 255],
            textColor: [30, 64, 175],
            fontStyle: 'bold',
            fontSize: 8,
            halign: 'left',
            cellPadding: { top: 2.2, bottom: 2.2, left: 3, right: 3 }
          }
        }];
      }
      return r.cells;
    });

    var columnStyles = showLineDisc
      ? {
          0: { halign: 'center', cellWidth: 9, textColor: [100, 116, 139] },
          1: { halign: 'left' },
          2: { halign: 'center', cellWidth: 20 },
          3: { halign: 'right', cellWidth: 26 },
          4: { halign: 'center', cellWidth: 15 },
          5: { halign: 'right', cellWidth: 28, fontStyle: 'bold', textColor: [15, 23, 42] }
        }
      : {
          0: { halign: 'center', cellWidth: 10, textColor: [100, 116, 139] },
          1: { halign: 'left' },
          2: { halign: 'center', cellWidth: 22 },
          3: { halign: 'right', cellWidth: 29 },
          4: { halign: 'right', cellWidth: 31, fontStyle: 'bold', textColor: [15, 23, 42] }
        };

    doc.autoTable({
      startY: y,
      head: [headRow],
      body: tableBody,
      margin: { left: margin, right: margin, bottom: 22 },
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: { top: 2.8, bottom: 2.8, left: 2.8, right: 2.8 },
        lineColor: [226, 232, 240],
        lineWidth: 0.25,
        textColor: [30, 41, 59],
        valign: 'middle'
      },
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
        halign: 'left'
      },
      alternateRowStyles: {
        fillColor: [250, 251, 253]
      },
      columnStyles: columnStyles,
      didParseCell: function (data) {
        if (data.section === 'head') {
          if (data.column.index === 0 || data.column.index === 2) data.cell.styles.halign = 'center';
          if (showLineDisc) {
            if (data.column.index === 3 || data.column.index === 5) data.cell.styles.halign = 'right';
            if (data.column.index === 4) data.cell.styles.halign = 'center';
          } else {
            if (data.column.index === 3 || data.column.index === 4) data.cell.styles.halign = 'right';
          }
        }
        // Custom render for title + description cell
        if (data.section === 'body' && data.column.index === 1) {
          var meta = bodyRows[data.row.index];
          if (meta && !meta.isGroupHeader && meta.desc) {
            data.cell.text = ''; // Drawn manually in didDrawCell for bold title + gray subtitle
          } else if (meta && !meta.isGroupHeader) {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.textColor = [15, 23, 42];
          }
        }
      },
      willDrawCell: function (data) {
        // Reserve accurate height for multi-line title + description
        if (data.section === 'body' && data.column.index === 1) {
          var meta = bodyRows[data.row.index];
          if (meta && !meta.isGroupHeader && meta.desc) {
            var maxW = data.cell.width - 5.6;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            var tLines = doc.splitTextToSize(meta.title, maxW);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            var dLines = doc.splitTextToSize(meta.desc, maxW);
            var neededH = tLines.length * 3.8 + dLines.length * 3.3 + 5.8;
            if (neededH > data.row.height) {
              data.row.height = neededH;
            }
          }
        }
      },
      didDrawCell: function (data) {
        if (data.section === 'body' && data.column.index === 1) {
          var meta = bodyRows[data.row.index];
          if (meta && !meta.isGroupHeader && meta.desc) {
            var maxW = data.cell.width - 5.6;
            var tx = data.cell.x + 2.8;
            var ty = data.cell.y + 4.4;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(15, 23, 42);
            var tLines = doc.splitTextToSize(meta.title, maxW);
            doc.text(tLines, tx, ty);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.setTextColor(100, 116, 139);
            var dLines = doc.splitTextToSize(meta.desc, maxW);
            doc.text(dLines, tx, ty + tLines.length * 3.8 + 0.6);
          }
        }
      }
    });

    y = doc.lastAutoTable.finalY + 6;

    // ==================== TOTALS & PAYMENT SUMMARY ====================
    var summaryRows = [];
    summaryRows.push({ label: 'Subtotal', value: money(totals.subtotal), muted: false });

    if (totals.globalDiscount > 0) {
      var discLabel = quote.discountType === 'percent'
        ? ('Descuento (' + quote.discountValue + '%)')
        : 'Descuento';
      summaryRows.push({ label: discLabel, value: '- ' + money(totals.globalDiscount), isDiscount: true });
    }

    if (totals.taxRate > 0) {
      var taxLbl = (quote.taxLabel || 'IVA') + ' (' + totals.taxRate + '%)';
      summaryRows.push({ label: taxLbl, value: money(totals.taxAmount), muted: false });
    }

    var totalsBoxW = 76;
    var totalsBoxH = summaryRows.length * 6.5 + 14;
    var leftTermsW = contentW - totalsBoxW - 6;

    // Estimate height of terms block to prevent awkward page break
    var neededFooterBlock = Math.max(totalsBoxH, 42);
    if (y + neededFooterBlock > pageH - 22) {
      doc.addPage();
      y = 16;
    }

    var blockStartY = y;

    // Left column: Payment & Delivery Quick Box
    var leftY = blockStartY;
    var paymentItems = [];
    if (quote.paymentMethod) paymentItems.push(['Forma de pago:', quote.paymentMethod]);
    if (quote.deliveryTime) paymentItems.push(['Plazo estimado:', quote.deliveryTime]);
    if (quote.includePaymentInfo && (business.paymentAlias || business.paymentBank)) {
      var bankLine = [business.paymentBank, business.paymentAlias ? ('Alias/CBU: ' + business.paymentAlias) : ''].filter(Boolean).join(' — ');
      paymentItems.push(['Datos de pago:', bankLine]);
    }

    if (paymentItems.length > 0) {
      doc.setFontSize(8);
      paymentItems.forEach(function (pair) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(37, 99, 235);
        doc.text(pair[0], margin, leftY + 3.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(30, 41, 59);
        var wrapped = doc.splitTextToSize(pair[1], leftTermsW - 2);
        doc.text(wrapped, margin, leftY + 7.6);
        leftY += 4.6 + wrapped.length * 3.8 + 2.5;
      });
    }

    // Right column: Totals Box
    var totalsX = pageW - margin - totalsBoxW;
    var ty = blockStartY;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(totalsX, ty, totalsBoxW, totalsBoxH, 2.5, 2.5, 'FD');

    var rowY = ty + 6;
    doc.setFontSize(9);
    summaryRows.forEach(function (r) {
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(r.label, totalsX + 4, rowY);

      doc.setFont('helvetica', 'bold');
      if (r.isDiscount) {
        doc.setTextColor(5, 150, 105);
      } else {
        doc.setTextColor(15, 23, 42);
      }
      doc.text(r.value, totalsX + totalsBoxW - 4, rowY, { align: 'right' });
      rowY += 6.5;
    });

    // Total Bar
    var totalBarY = ty + totalsBoxH - 11.5;
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(totalsX, totalBarY, totalsBoxW, 11.5, 2, 2, 'F');
    doc.rect(totalsX, totalBarY, totalsBoxW, 3, 'F'); // square top corners

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('TOTAL', totalsX + 4, totalBarY + 7.4);
    doc.setFontSize(11.5);
    doc.text(money(totals.total), totalsX + totalsBoxW - 4, totalBarY + 7.6, { align: 'right' });

    y = Math.max(leftY, ty + totalsBoxH) + 6;

    // ==================== WARRANTY & NOTES ====================
    var extraSections = [];
    if (quote.warranty && quote.warranty.trim()) {
      extraSections.push({ title: 'GARANTÍA', text: quote.warranty.trim() });
    }
    if (quote.notes && quote.notes.trim()) {
      extraSections.push({ title: 'OBSERVACIONES Y CONDICIONES', text: quote.notes.trim() });
    }

    if (extraSections.length > 0) {
      extraSections.forEach(function (sec) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        var lines = doc.splitTextToSize(sec.text, contentW - 8);
        var secH = 8 + lines.length * 3.8;
        if (y + secH > pageH - 20) {
          doc.addPage();
          y = 16;
        }
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(margin, y, contentW, secH, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(37, 99, 235);
        doc.text(sec.title, margin + 4, y + 4.8);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(51, 65, 85);
        doc.text(lines, margin + 4, y + 9.2);

        y += secH + 4;
      });
    }

    // ==================== FOOTER ON ALL PAGES ====================
    var pageCount = doc.internal.getNumberOfPages();
    for (var p = 1; p <= pageCount; p++) {
      doc.setPage(p);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(margin, pageH - 14, pageW - margin, pageH - 14);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        business.footerLegal || ('Documento no válido como factura fiscal — ' + (business.name || 'Informática Chaucha')),
        margin,
        pageH - 9
      );
      doc.text(
        'Página ' + p + ' de ' + pageCount,
        pageW - margin,
        pageH - 9,
        { align: 'right' }
      );
    }

    var clientPart = client.name ? ('_' + sanitizeFilename(client.name)) : '';
    var fileName = 'Presupuesto_' + sanitizeFilename(business.name || 'Informatica_Chaucha') + '_' + sanitizeFilename(quote.number || '0001') + clientPart + '.pdf';

    if (options.returnBlob) {
      return { blob: doc.output('blob'), fileName: fileName };
    }

    if (options.returnBlobUrl) {
      return { blobUrl: doc.output('bloburl'), fileName: fileName };
    }

    doc.save(fileName);
    return { fileName: fileName };
  }

  function canShareFiles() {
    try {
      if (!global.navigator || typeof global.navigator.share !== 'function' || typeof global.navigator.canShare !== 'function') {
        return false;
      }
      var testFile = new File(['%PDF-1.4'], 'test.pdf', { type: 'application/pdf' });
      return global.navigator.canShare({ files: [testFile] });
    } catch (e) {
      return false;
    }
  }

  function shareQuotePDF(quote, business) {
    var result = generateQuotePDF(quote, business, { returnBlob: true });
    var file = new File([result.blob], result.fileName, { type: 'application/pdf' });
    var totals = Data.computeQuoteTotals(quote);
    var totalTxt = Data.formatMoney(totals.total, quote.currency, quote.customCurrencySymbol, business.numberLocale);
    var title = (business.name || 'Informática Chaucha') + ' — Presupuesto ' + (quote.number || '');
    var text = 'Te envío el presupuesto ' + (quote.number || '') + ' (' + totalTxt + ').';

    if (global.navigator && typeof global.navigator.share === 'function' && global.navigator.canShare && global.navigator.canShare({ files: [file] })) {
      return global.navigator.share({
        title: title,
        text: text,
        files: [file]
      }).then(function () {
        return { shared: true, fileName: result.fileName };
      });
    }

    // Fallback: trigger standard download
    var url = URL.createObjectURL(result.blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = result.fileName;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
    return Promise.resolve({ shared: false, fileName: result.fileName });
  }

  function buildWhatsAppText(quote, business) {
    var totals = Data.computeQuoteTotals(quote);
    var money = function (v) {
      return Data.formatMoney(v, quote.currency, quote.customCurrencySymbol, business.numberLocale);
    };
    var lines = [];
    lines.push('*' + (business.name || 'Informática Chaucha') + '*');
    lines.push('📄 *PRESUPUESTO ' + (quote.number || '') + '*');
    lines.push('📅 Fecha: ' + Data.formatDateAR(quote.date) + ' (Válido ' + (quote.validityDays || 15) + ' días)');
    if (quote.client && quote.client.name) {
      lines.push('👤 Cliente: ' + quote.client.name);
    }
    if (quote.reference) {
      lines.push('🔧 Trabajo: ' + quote.reference);
    }
    lines.push('');
    lines.push('*Detalle:*');
    (quote.items || []).forEach(function (it, idx) {
      var qty = Math.max(0, Number(it.qty) || 0);
      var price = Math.max(0, Number(it.unitPrice) || 0);
      var disc = Math.min(100, Math.max(0, Number(it.discountPct) || 0));
      var sub = qty * price * (1 - disc / 100);
      var qLabel = qty + (it.unit ? ' ' + it.unit : '');
      lines.push((idx + 1) + '. ' + it.name + ' (' + qLabel + ') — *' + money(sub) + '*');
      if (it.description) {
        lines.push('   _' + it.description + '_');
      }
    });
    lines.push('');
    if (totals.globalDiscount > 0) {
      lines.push('Subtotal: ' + money(totals.subtotal));
      lines.push('Descuento: -' + money(totals.globalDiscount));
    }
    if (totals.taxRate > 0) {
      lines.push((quote.taxLabel || 'IVA') + ' (' + totals.taxRate + '%): ' + money(totals.taxAmount));
    }
    lines.push('💰 *TOTAL: ' + money(totals.total) + '*');
    if (quote.paymentMethod) {
      lines.push('');
      lines.push('💳 Forma de pago: ' + quote.paymentMethod);
    }
    if (quote.deliveryTime) {
      lines.push('⏱️ Plazo estimado: ' + quote.deliveryTime);
    }
    if (quote.includePaymentInfo && business.paymentAlias) {
      lines.push('🏦 Alias/CBU: ' + business.paymentAlias);
    }
    if (business.phone) {
      lines.push('');
      lines.push('Consultas: ' + business.phone);
    }
    return lines.join('\n');
  }

  global.ChauchaPDF = {
    generateQuotePDF: generateQuotePDF,
    shareQuotePDF: shareQuotePDF,
    canShareFiles: canShareFiles,
    buildWhatsAppText: buildWhatsAppText
  };
})(window);

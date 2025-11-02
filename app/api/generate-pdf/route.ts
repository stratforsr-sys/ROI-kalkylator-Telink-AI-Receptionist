import { NextRequest, NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';
import { formatSwedishCurrency, formatPercent, formatSwedishNumber } from '@/lib/formatting';

export async function POST(req: NextRequest) {
  console.log('PDF API anropad');
  try {
    const body = await req.json();
    console.log('Request body mottagit:', { companyName: body.companyName, hasInputs: !!body.inputs, hasResults: !!body.results });

    const { inputs, results, companyName } = body;

    // Skapa PDF med jsPDF
    console.log('Skapar PDF dokument...');
    const doc = new jsPDF();

    // Bakgrundsfärg för hela sidan - samma som ROI kalkylatorn (#e8f4f8)
    doc.setFillColor(232, 244, 248);
    doc.rect(0, 0, 210, 297, 'F');

    // Header med Telink-branding - grön box med alla hörn rundade och marginaler på alla sidor
    doc.setFillColor(22, 163, 74); // Mörkare grön (#16a34a)

    // Rita en rektangel med rundade hörn (alla fyra hörn) med marginal på alla sidor
    const headerHeight = 40;
    const cornerRadius = 8;
    const sideMargin = 10; // Marginal på sidorna för att visa bakgrunden
    const topMargin = 8; // Marginal på toppen

    // Använd roundedRect med samma radius för alla hörn, men med marginal på alla sidor
    doc.roundedRect(sideMargin, topMargin, 210 - (2 * sideMargin), headerHeight - topMargin, cornerRadius, cornerRadius, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    // Använd företagsnamn om det finns, annars "Telink ROI-kalkyl"
    const title = companyName ? `${companyName} ROI-kalkyl` : 'Telink ROI-kalkyl';
    // Centrera texten vertikalt i den gröna boxen
    const textY = topMargin + (headerHeight - topMargin) / 2 + 3; // +3 för att justera för texthöjd
    doc.text(title, 105, textY, { align: 'center' });

    // Återställ färg
    doc.setTextColor(0, 0, 0);

    let y = 50;
    const pageWidth = 210;
    const cardMargin = 15;
    const cardWidth = pageWidth - (2 * cardMargin);
    const cardPadding = 8;
    const lineHeight = 7;

    // Helper function to draw droplet card
    const drawDropletCard = (yPos: number, height: number, bgColor: number[] = [244, 254, 255]) => {
      // Simulera glasmorphism med flera lager
      // Bakgrundsfärg - ljus off-white/beige som i UI:t (#F4FEFF)
      doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
      doc.setDrawColor(220, 220, 220);
      doc.setLineWidth(0.5);
      doc.roundedRect(cardMargin, yPos, cardWidth, height, 8, 8, 'FD');

      // Lägg till en subtil inner shadow effekt med mörkare kanter
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.roundedRect(cardMargin + 0.5, yPos + 0.5, cardWidth - 1, height - 1, 7, 7, 'S');

      return yPos + cardPadding;
    };

    // ========== STATUS QUO DROPLET CARD ==========
    let cardY = drawDropletCard(y, 50, [244, 254, 255]);

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(55, 65, 81);
    doc.text('Status quo (utan AI)', cardMargin + cardPadding, cardY);
    cardY += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);

    doc.text('Tappad intäkt per år:', cardMargin + cardPadding, cardY);
    doc.setFont('helvetica', 'bold');
    doc.text(formatSwedishCurrency(results.statusQuo.lostRevenuePerYear), pageWidth - cardMargin - cardPadding, cardY, { align: 'right' });
    cardY += 8;

    doc.setFont('helvetica', 'normal');
    doc.text('Adminkostnad per år:', cardMargin + cardPadding, cardY);
    doc.setFont('helvetica', 'bold');
    doc.text(formatSwedishCurrency(results.statusQuo.adminCostPerYear), pageWidth - cardMargin - cardPadding, cardY, { align: 'right' });
    cardY += 10;

    // Total kostnad highlight box
    doc.setFillColor(229, 231, 235);
    doc.setDrawColor(229, 231, 235);
    doc.roundedRect(cardMargin + cardPadding, cardY - 2, cardWidth - (2 * cardPadding), 12, 4, 4, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text('Total kostnad:', cardMargin + cardPadding + 3, cardY + 5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(220, 38, 38);
    doc.text(formatSwedishCurrency(results.statusQuo.totalCostPerYear), pageWidth - cardMargin - cardPadding - 3, cardY + 5, { align: 'right' });

    y += 58; // Move past the card

    // ========== MED AI-LÖSNING DROPLET CARD ==========
    cardY = drawDropletCard(y, 80, [244, 254, 255]);

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 163, 74);
    doc.text('Med AI-lösning', cardMargin + cardPadding, cardY);
    cardY += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);

    doc.text('Återvunnen intäkt:', cardMargin + cardPadding, cardY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 163, 74);
    doc.text(`+${formatSwedishCurrency(results.withAI.recoveredRevenue)}`, pageWidth - cardMargin - cardPadding, cardY, { align: 'right' });
    cardY += 8;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);
    doc.text('Minskad adminkostnad:', cardMargin + cardPadding, cardY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 163, 74);
    doc.text(`+${formatSwedishCurrency(results.withAI.reducedAdminCost)}`, pageWidth - cardMargin - cardPadding, cardY, { align: 'right' });
    cardY += 8;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(75, 85, 99);
    doc.text('Extra kapacitetsintäkt:', cardMargin + cardPadding, cardY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 163, 74);
    doc.text(`+${formatSwedishCurrency(results.withAI.extraRevenueCapacity)}`, pageWidth - cardMargin - cardPadding, cardY, { align: 'right' });
    cardY += 10;

    // Divider line
    doc.setDrawColor(34, 197, 94);
    doc.setLineWidth(1);
    doc.line(cardMargin + cardPadding, cardY, pageWidth - cardMargin - cardPadding, cardY);
    cardY += 6;

    // Total vinst - stort highlight (visar netPerYear som inkluderar lösningskostnaden i beräkningen)
    doc.setFillColor(22, 163, 74);
    doc.setDrawColor(22, 163, 74);
    doc.roundedRect(cardMargin + cardPadding, cardY - 3, cardWidth - (2 * cardPadding), 16, 6, 6, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(220, 252, 231);
    doc.text('Total vinst per år:', cardMargin + cardPadding + 3, cardY + 7);
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(formatSwedishCurrency(results.withAI.netPerYear), pageWidth - cardMargin - cardPadding - 3, cardY + 7, { align: 'right' });

    y += 88; // Move past the card

    // ========== ROI & PAYBACK METRICS (samma card stil men i två kolumner) ==========
    cardY = drawDropletCard(y, 20, [240, 253, 244]);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 101, 52);

    const midPoint = cardMargin + (cardWidth / 2);
    doc.text(`ROI: ${formatPercent(results.withAI.roiPercent, 0)}`, cardMargin + cardPadding, cardY + 5);

    if (results.withAI.paybackMonths !== null) {
      doc.text(
        `Återbetalningstid: ${formatSwedishNumber(results.withAI.paybackMonths, 1)} mån`,
        midPoint,
        cardY + 5
      );
    }

    y += 28;

    // ========== BREAK-EVEN DROPLET CARD ==========
    if (results.breakEven.callsPerDay !== null) {
      cardY = drawDropletCard(y, 18, [240, 253, 244]);
      doc.setFontSize(11);
      doc.setTextColor(22, 101, 52);
      doc.setFont('helvetica', 'bold');
      doc.text('Break-even:', cardMargin + cardPadding, cardY + 4);
      doc.setFont('helvetica', 'normal');
      doc.text(
        `Minst ${results.breakEven.callsPerDay} samtal/dag behövs`,
        cardMargin + cardPadding + 28,
        cardY + 4
      );
    }

    // Konvertera till blob
    console.log('Konverterar till PDF blob...');
    const pdfBlob = doc.output('blob');
    console.log('PDF blob skapad, storlek:', pdfBlob.size);

    return new NextResponse(pdfBlob, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="telink-roi-kalkyl-${new Date().toISOString().split('T')[0]}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json({
      error: 'Kunde inte generera PDF',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

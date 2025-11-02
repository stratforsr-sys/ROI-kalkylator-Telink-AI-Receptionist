import { NextRequest, NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';
import { formatSwedishCurrency, formatPercent, formatSwedishNumber } from '@/lib/formatting';

export async function POST(req: NextRequest) {
  try {
    const { inputs, results } = await req.json();

    // Skapa PDF med jsPDF
    const doc = new jsPDF();

    // Header med Telink-branding
    doc.setFillColor(42, 167, 161); // #2aa7a1
    doc.rect(0, 0, 210, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('Telink ROI-kalkyl', 105, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.text(`Genererad: ${new Date().toLocaleDateString('sv-SE')}`, 105, 30, {
      align: 'center',
    });

    // Återställ färg
    doc.setTextColor(0, 0, 0);

    let y = 50;

    // Status Quo
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Status quo (utan AI)', 20, y);
    y += 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Tappad intäkt per år: ${formatSwedishCurrency(results.statusQuo.lostRevenuePerYear)}`,
      20,
      y
    );
    y += 7;
    doc.text(
      `Adminkostnad per år: ${formatSwedishCurrency(results.statusQuo.adminCostPerYear)}`,
      20,
      y
    );
    y += 7;

    doc.setFont('helvetica', 'bold');
    doc.text(
      `Total kostnad: ${formatSwedishCurrency(results.statusQuo.totalCostPerYear)}`,
      20,
      y
    );
    y += 15;

    // Med AI
    doc.setFontSize(16);
    doc.text('Med Telinks AI-lösning', 20, y);
    y += 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Återvunnen intäkt: ${formatSwedishCurrency(results.withAI.recoveredRevenue)}`,
      20,
      y
    );
    y += 7;
    doc.text(
      `Minskad adminkostnad: ${formatSwedishCurrency(results.withAI.reducedAdminCost)}`,
      20,
      y
    );
    y += 7;
    doc.text(
      `Extra kapacitetsintäkt: ${formatSwedishCurrency(results.withAI.extraRevenueCapacity)}`,
      20,
      y
    );
    y += 7;
    doc.text(
      `Total vinst: ${formatSwedishCurrency(results.withAI.totalGainPerYear)}`,
      20,
      y
    );
    y += 7;
    doc.text(
      `Lösningskostnad: ${formatSwedishCurrency(results.withAI.solutionCostPerYear)}`,
      20,
      y
    );
    y += 7;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(`Netto per år: ${formatSwedishCurrency(results.withAI.netPerYear)}`, 20, y);
    y += 10;
    doc.text(`ROI: ${formatPercent(results.withAI.roiPercent, 0)}`, 20, y);
    y += 7;

    if (results.withAI.paybackMonths !== null) {
      doc.text(
        `Återbetalningstid: ${formatSwedishNumber(results.withAI.paybackMonths, 1)} månader`,
        20,
        y
      );
    }

    // Konvertera till blob
    const pdfBlob = doc.output('blob');

    return new NextResponse(pdfBlob, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="telink-roi-kalkyl-${new Date().toISOString().split('T')[0]}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json({ error: 'Kunde inte generera PDF' }, { status: 500 });
  }
}

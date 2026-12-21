
import {
  PDFDocument,
  StandardFonts,
  rgb,
  PDFName,
  PDFString,
} from "pdf-lib";

const SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || "";

const SEAL_URL = "/images/mabini-seal.jpg";

function getPhilippineDateTime() {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date()) + " PHT";
}

async function loadSeal(pdfDoc) {
  try {
    const response = await fetch(SEAL_URL);

    if (!response.ok) return null;

    const imageBytes = await response.arrayBuffer();

    return await pdfDoc.embedJpg(imageBytes);
  } catch {
    return null;
  }
}

function addHyperlink(page, text, x, y, font, size, url) {
  if (!url) return;

  const width = font.widthOfTextAtSize(text, size);

  const annotation = page.doc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [x, y, x + width, y + size + 2],
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(url),
    },
  });

  page.node.addAnnot(page.doc.context.register(annotation));
}

export async function downloadProcurementPdf(documentUrl, fileName) {
  if (!documentUrl) {
    throw new Error("No PDF document is available.");
  }

  const response = await fetch(documentUrl);

  if (!response.ok) {
    throw new Error("Unable to retrieve the original PDF.");
  }

  const originalBytes = await response.arrayBuffer();

  const originalPdf = await PDFDocument.load(originalBytes);
  const outputPdf = await PDFDocument.create();

  const regularFont = await outputPdf.embedFont(StandardFonts.Helvetica);
  const boldFont = await outputPdf.embedFont(StandardFonts.HelveticaBold);

  const seal = await loadSeal(outputPdf);
  const printedDateTime = getPhilippineDateTime();

  const originalPages = originalPdf.getPages();

  if (!originalPages.length) {
    throw new Error("The PDF does not contain any pages.");
  }

  const embeddedPages = await outputPdf.embedPages(originalPages);

  const HEADER_HEIGHT = 82;
  const FOOTER_HEIGHT = 42;
  const SIDE_MARGIN = 30;

  const green = rgb(20 / 255, 88 / 255, 59 / 255);
  const gold = rgb(161 / 255, 132 / 255, 66 / 255);
  const dark = rgb(0.18, 0.22, 0.19);
  const muted = rgb(0.38, 0.42, 0.39);

  for (let index = 0; index < embeddedPages.length; index++) {
    const embeddedPage = embeddedPages[index];
    const originalPage = originalPages[index];

    const { width, height } = originalPage.getSize();

    const page = outputPdf.addPage([width, height]);

    const availableWidth = width - SIDE_MARGIN * 2;
    const availableHeight = height - HEADER_HEIGHT - FOOTER_HEIGHT - 12;

    const scale = Math.min(
      availableWidth / embeddedPage.width,
      availableHeight / embeddedPage.height
    );

    const contentWidth = embeddedPage.width * scale;
    const contentHeight = embeddedPage.height * scale;

    const contentX = (width - contentWidth) / 2;
    const contentY = FOOTER_HEIGHT + 8 +
      (availableHeight - contentHeight) / 2;

    // Original PDF content, scaled to make room for the header and footer.
    page.drawPage(embeddedPage, {
      x: contentX,
      y: contentY,
      width: contentWidth,
      height: contentHeight,
    });

    // HEADER
    const sealSize = 38;

    if (seal) {
      page.drawImage(seal, {
        x: SIDE_MARGIN,
        y: height - 58,
        width: sealSize,
        height: sealSize,
      });
    }

    const headerCenter = width / 2;

    const lines = [
      {
        text: "REPUBLIC OF THE PHILIPPINES",
        size: 8,
        font: regularFont,
        y: height - 23,
      },
      {
        text: "PROVINCE OF PANGASINAN",
        size: 9,
        font: boldFont,
        y: height - 37,
      },
      {
        text: "MUNICIPALITY OF MABINI",
        size: 11,
        font: boldFont,
        y: height - 52,
      },
    ];

    lines.forEach((line) => {
      const textWidth = line.font.widthOfTextAtSize(
        line.text,
        line.size
      );

      page.drawText(line.text, {
        x: headerCenter - textWidth / 2,
        y: line.y,
        size: line.size,
        font: line.font,
        color: green,
      });
    });

    const dateText = `Printed: ${printedDateTime}`;
    const dateSize = 7;
    const dateWidth = regularFont.widthOfTextAtSize(
      dateText,
      dateSize
    );

    page.drawText(dateText, {
      x: width - SIDE_MARGIN - dateWidth,
      y: height - 70,
      size: dateSize,
      font: regularFont,
      color: muted,
    });

    // Header separator.
    page.drawLine({
      start: { x: SIDE_MARGIN, y: height - HEADER_HEIGHT },
      end: { x: width - SIDE_MARGIN, y: height - HEADER_HEIGHT },
      thickness: 1.2,
      color: gold,
    });

    // FOOTER
    page.drawLine({
      start: { x: SIDE_MARGIN, y: FOOTER_HEIGHT },
      end: { x: width - SIDE_MARGIN, y: FOOTER_HEIGHT },
      thickness: 1,
      color: gold,
    });

    const footerText = SITE_URL
      ? `Official Website: ${SITE_URL}`
      : "Official Website: Future Mabini .gov.ph domain";

    const footerSize = 8;

    page.drawText(footerText, {
      x: SIDE_MARGIN,
      y: 25,
      size: footerSize,
      font: regularFont,
      color: green,
    });

    if (SITE_URL) {
      addHyperlink(
        page,
        footerText,
        SIDE_MARGIN,
        25,
        regularFont,
        footerSize,
        SITE_URL
      );
    }

    const pageText = `Page ${index + 1} of ${embeddedPages.length}`;
    const pageTextWidth = regularFont.widthOfTextAtSize(
      pageText,
      8
    );

    page.drawText(pageText, {
      x: width - SIDE_MARGIN - pageTextWidth,
      y: 25,
      size: 8,
      font: regularFont,
      color: dark,
    });
  }

  const finalBytes = await outputPdf.save();

  const blob = new Blob([finalBytes], {
    type: "application/pdf",
  });

  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = blobUrl;
  link.download = fileName || "Mabini-Procurement.pdf";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

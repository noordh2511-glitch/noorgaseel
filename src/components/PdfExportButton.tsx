import html2pdf from 'html2pdf.js';

type Props = {
  elementId: string;
  filename: string;
};

export default function PdfExportButton({ elementId, filename }: Props) {
  function exportPdf() {
    const element = document.getElementById(elementId);
    if (!element) return alert('المحتوى غير موجود');

    html2pdf()
      .set({
        margin: 10,
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(element)
      .save();
  }

  return <button onClick={exportPdf}>📄 تحميل PDF</button>;
}

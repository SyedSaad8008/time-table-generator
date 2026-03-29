import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SectionTimetable, TimetableSlot } from './types';

export function downloadJson(data: any, filename: string) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Map logical types to raw tailwind color hexes for the PDF
const typeColors: Record<TimetableSlot['type'], [number, number, number]> = {
    subject: [191, 219, 254], // blue-200
    lab: [233, 213, 255],     // purple-200
    lunch: [254, 240, 138],   // yellow-200
    sports: [187, 247, 208],  // green-200
    library: [199, 210, 254], // indigo-200
    free: [255, 255, 255],    // white
};

export function exportTimetableToPdf(timetables: SectionTimetable[]) {
    const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
    });

    timetables.forEach((tt, index) => {
        if (index > 0) {
            doc.addPage();
        }

        // Title
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('COLLEGE TIME TABLE', doc.internal.pageSize.width / 2, 20, { align: 'center' });

        // Subtitle
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text(`Department: ${tt.department} | Section: ${tt.section}`, doc.internal.pageSize.width / 2, 30, { align: 'center' });

        // Prepare table data
        const head = [['Day', ...tt.slots]];
        const body = tt.days.map(day => {
            const rowData = [day];
            tt.slots.forEach((_, slotIdx) => {
                const slot = tt.timetable[day][slotIdx];
                if (slot.type === 'free') {
                    rowData.push('');
                } else {
                    const facStr = slot.faculty && slot.faculty.length > 0 ? `\n(${slot.faculty.filter(f => f).join(', ')})` : '';
                    rowData.push(`${slot.title}${facStr}`);
                }
            });
            return rowData;
        });

        autoTable(doc, {
            startY: 40,
            head: head,
            body: body,
            theme: 'grid',
            headStyles: { fillColor: [40, 40, 40], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
            styles: { halign: 'center', valign: 'middle', cellPadding: 3, fontSize: 10 },
            didParseCell: function (data) {
                if (data.section === 'body' && data.column.index > 0) {
                    const day = tt.days[data.row.index];
                    const slotIdx = data.column.index - 1;
                    const slot = tt.timetable[day][slotIdx];

                    if (slot && slot.type !== 'free') {
                        data.cell.styles.fillColor = typeColors[slot.type];
                    }
                }
            }
        });
    });

    doc.save('College_Timetables.pdf');
}

import React, { useState } from 'react';
import { GeneratedTimetables, TimetableSlot } from '../../lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Download, RefreshCw, ArrowLeft, FileText, Users, School } from 'lucide-react';
import { downloadJson, exportTimetableToPdf } from '../../lib/pdfGenerator';
import { cn } from '../../lib/utils';

interface TimetablePreviewProps {
    timetables: GeneratedTimetables;
    onBack: () => void;
    onRegenerate: () => void;
}

const getSlotColor = (type: TimetableSlot['type']) => {
    switch (type) {
        case 'subject': return 'bg-[var(--cell-subject)] text-blue-950 dark:text-blue-50';
        case 'lab': return 'bg-[var(--cell-lab)] text-purple-950 dark:text-purple-50';
        case 'lunch': return 'bg-[var(--cell-lunch)] text-yellow-950 dark:text-yellow-50';
        case 'sports': return 'bg-[var(--cell-sports)] text-green-950 dark:text-green-50';
        case 'library': return 'bg-[var(--cell-library)] text-indigo-950 dark:text-indigo-50';
        case 'free': return 'bg-transparent text-muted-foreground';
        default: return 'bg-transparent';
    }
};

export function TimetablePreview({ timetables, onBack, onRegenerate }: TimetablePreviewProps) {
    if (!timetables || timetables.sections.length === 0) return null;

    const firstSectionKey = timetables.sections.length > 0 ? `${timetables.sections[0].department}-${timetables.sections[0].section}` : '';
    const [viewMode, setViewMode] = useState<'sections' | 'faculty'>('sections');
    const [activeSectionTab, setActiveSectionTab] = useState(firstSectionKey);
    const [activeFacultyTab, setActiveFacultyTab] = useState(timetables.faculty[0]?.facultyName || '');

    const handleExportPDF = () => {
        // Just exporting sections for now, could easily be modified to export both
        exportTimetableToPdf(timetables.sections);
    };

    const handleDownloadJSON = () => {
        downloadJson(timetables, 'College_Timetables');
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card p-4 rounded-xl border border-border/50 shadow-sm">
                <Button variant="ghost" onClick={onBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Form
                </Button>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={onRegenerate}>
                        <RefreshCw className="w-4 h-4 mr-2" /> Regenerate
                    </Button>
                    <Button variant="secondary" onClick={handleDownloadJSON}>
                        <Download className="w-4 h-4 mr-2" /> JSON
                    </Button>
                    <Button onClick={handleExportPDF} className="bg-primary text-primary-foreground">
                        <FileText className="w-4 h-4 mr-2" /> Export PDF
                    </Button>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'sections' | 'faculty')} className="w-full sm:w-auto">
                    <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                        <TabsTrigger value="sections" className="flex items-center gap-2">
                            <School className="w-4 h-4" /> Sections
                        </TabsTrigger>
                        <TabsTrigger value="faculty" className="flex items-center gap-2">
                            <Users className="w-4 h-4" /> Faculty
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <Card className="border-border overflow-hidden">
                <CardHeader className="bg-muted/50 border-b border-border/50">
                    <CardTitle>{viewMode === 'sections' ? 'Section Timetables' : 'Faculty Timetables'}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-6">
                    {viewMode === 'sections' ? (
                        <Tabs value={activeSectionTab} onValueChange={setActiveSectionTab} className="w-full">
                            <div className="px-4 pt-4 sm:p-0">
                                <TabsList className="flex flex-wrap h-auto w-full justify-start bg-secondary">
                                    {timetables.sections.map(tt => {
                                        const key = `${tt.department}-${tt.section}`;
                                        return (
                                            <TabsTrigger key={key} value={key} className="flex-1 sm:flex-none">
                                                <span className="opacity-70 mr-1 font-normal">{tt.department}</span> {tt.section}
                                            </TabsTrigger>
                                        );
                                    })}
                                </TabsList>
                            </div>

                            {timetables.sections.map(tt => {
                                const key = `${tt.department}-${tt.section}`;
                                return (
                                    <TabsContent key={key} value={key} className="p-4 sm:p-0 sm:mt-6 overflow-x-auto">
                                        <div className="min-w-[800px] border border-border rounded-lg overflow-hidden">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-muted text-muted-foreground uppercase">
                                                    <tr>
                                                        <th className="px-4 py-3 border-b border-r border-border font-semibold w-24 text-center">Day</th>
                                                        {tt.slots.map(slot => (
                                                            <th key={slot} className="px-4 py-3 border-b border-r border-border font-semibold text-center whitespace-nowrap">
                                                                {slot}
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {tt.days.map((day, rowIdx) => (
                                                        <tr key={day} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                                            <td className="px-4 py-3 font-medium border-r border-border text-center bg-muted/10">{day}</td>
                                                            {tt.slots.map((_, colIdx) => {
                                                                const slot = tt.timetable[day][colIdx];
                                                                return (
                                                                    <td
                                                                        key={colIdx}
                                                                        className={cn(
                                                                            "px-2 py-3 border-r border-border last:border-0 text-center transition-all duration-300",
                                                                            getSlotColor(slot.type)
                                                                        )}
                                                                    >
                                                                        {slot.type !== 'free' ? (
                                                                            <div className="flex flex-col items-center justify-center h-full">
                                                                                <span className="font-bold text-sm tracking-tight">{slot.title}</span>
                                                                                {slot.faculty && slot.faculty.length > 0 && (
                                                                                    <div className="flex flex-col gap-0.5 mt-1">
                                                                                        {slot.faculty.map((f, i) => f ? (
                                                                                            <span key={i} className="text-[10px] sm:text-xs opacity-80 font-medium bg-foreground/10 px-1.5 py-0.5 rounded-full">
                                                                                                {f}
                                                                                            </span>
                                                                                        ) : null)}
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        ) : (
                                                                            <span className="text-muted-foreground/30 italic text-xs">-</span>
                                                                        )}
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </TabsContent>
                                );
                            })}
                        </Tabs>
                    ) : (
                        <Tabs value={activeFacultyTab} onValueChange={setActiveFacultyTab} className="w-full">
                            <div className="px-4 pt-4 sm:p-0">
                                <TabsList className="flex flex-wrap h-auto w-full justify-start bg-secondary">
                                    {timetables.faculty.map(tt => (
                                        <TabsTrigger key={tt.facultyName} value={tt.facultyName} className="flex-1 sm:flex-none">
                                            {tt.facultyName}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </div>

                            {timetables.faculty.map(tt => (
                                <TabsContent key={tt.facultyName} value={tt.facultyName} className="p-4 sm:p-0 sm:mt-6 overflow-x-auto">
                                    <div className="min-w-[800px] border border-border rounded-lg overflow-hidden">
                                        <table className="w-full text-sm text-left">
                                            <thead className="bg-muted text-muted-foreground uppercase">
                                                <tr>
                                                    <th className="px-4 py-3 border-b border-r border-border font-semibold w-24 text-center">Day</th>
                                                    {tt.slots.map(slot => (
                                                        <th key={slot} className="px-4 py-3 border-b border-r border-border font-semibold text-center whitespace-nowrap">
                                                            {slot}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {tt.days.map((day, rowIdx) => (
                                                    <tr key={day} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                                        <td className="px-4 py-3 font-medium border-r border-border text-center bg-muted/10">{day}</td>
                                                        {tt.slots.map((_, colIdx) => {
                                                            const slot = tt.timetable[day][colIdx];
                                                            return (
                                                                <td
                                                                    key={colIdx}
                                                                    className={cn(
                                                                        "px-2 py-3 border-r border-border last:border-0 text-center transition-all duration-300",
                                                                        getSlotColor(slot.type)
                                                                    )}
                                                                >
                                                                    {slot.type !== 'free' ? (
                                                                        <div className="flex flex-col items-center justify-center h-full">
                                                                            <span className="font-bold text-sm tracking-tight">
                                                                                {slot.title}
                                                                            </span>
                                                                            {slot.section && (
                                                                                <span className="text-[10px] sm:text-xs opacity-90 mt-1 font-semibold bg-background/40 px-2 py-0.5 rounded-sm">
                                                                                    {slot.section}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    ) : (
                                                                        <span className="text-muted-foreground/50 italic text-xs font-medium">Free</span>
                                                                    )}
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </TabsContent>
                            ))}
                        </Tabs>
                    )}
                </CardContent>
            </Card>

            {/* Legend */}
            <Card>
                <CardContent className="p-4 flex flex-wrap gap-4 items-center justify-center text-sm font-medium">
                    <span className="text-muted-foreground mr-2 font-semibold">Legend:</span>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[var(--cell-subject)] border border-border shadow-sm"></div> Subject</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[var(--cell-lab)] border border-border shadow-sm"></div> Lab</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[var(--cell-lunch)] border border-border shadow-sm"></div> Lunch</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[var(--cell-sports)] border border-border shadow-sm"></div> Sports</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[var(--cell-library)] border border-border shadow-sm"></div> Library</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 border border-dashed border-border rounded"></div> Free</div>
                </CardContent>
            </Card>
        </div>
    );
}

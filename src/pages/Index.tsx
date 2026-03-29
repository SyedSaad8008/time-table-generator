import React, { useState } from 'react';
import { InputForm } from '../components/timetable/InputForm';
import { TimetablePreview } from '../components/timetable/TimetablePreview';
import { TimetableFormData, GeneratedTimetables } from '../lib/types';
import { generateTimetable } from '../lib/timetableEngine';
import { CalendarDays } from 'lucide-react';
import { toast } from 'sonner';

const defaultFormData: TimetableFormData = {
    college: {
        startTime: '09:30',
        endTime: '16:30',
        periodDuration: 60,
        labBlockSize: 3,
        lunchStartMWTh: '12:30',
        lunchEndMWTh: '13:30',
        lunchStartFri: '12:30',
        lunchEndFri: '14:30',
        addSports: true,
        addLibrary: true,
    },
    departments: [
        {
            id: 'dept-1',
            name: 'Computer Science',
            sections: [
                { id: 'sec-1', name: 'CSE-A' },
                { id: 'sec-2', name: 'CSE-B' },
            ],
            subjects: [
                { id: 'sub-1', name: 'Mathematics', hoursPerWeek: 4, faculty: ['Dr. Smith', 'Prof. Johnson'] },
                { id: 'sub-2', name: 'Physics', hoursPerWeek: 3, faculty: ['Dr. Brown'] },
                { id: 'sub-3', name: 'Computer Science', hoursPerWeek: 5, faculty: ['Prof. Davis', 'Dr. Wilson'] },
            ],
            labs: [
                { id: 'lab-1', name: 'CS Lab', hoursPerWeek: 3, faculty: ['Prof. Davis'] },
                { id: 'lab-2', name: 'Physics Lab', hoursPerWeek: 3, faculty: ['Dr. Brown'] },
            ]
        }
    ]
};

export default function Index() {
    const [formData, setFormData] = useState<TimetableFormData>(defaultFormData);
    const [timetables, setTimetables] = useState<GeneratedTimetables | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = () => {
        setIsGenerating(true);
        // Simulate slight delay for UX loading state
        setTimeout(() => {
            try {
                const results = generateTimetable(formData);
                setTimetables(results);
                toast.success("Timetable generated successfully!");
            } catch (err) {
                toast.error("Failed to generate timetable. Invalid constraints.");
                console.error(err);
            } finally {
                setIsGenerating(false);
            }
        }, 500);
    };

    const handleReset = () => {
        setFormData(defaultFormData);
        setTimetables(null);
        toast.info("Settings reset to default.");
    };

    return (
        <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center">
                    <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary">
                        <CalendarDays className="h-6 w-6" />
                        <span>TimeTable <span className="opacity-70">Creator</span></span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container py-8 max-w-6xl">
                <div className="flex flex-col gap-8">

                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight">College Timetable Generator</h1>
                        <p className="text-muted-foreground text-lg">
                            Set your constraints, subjects, and labs. We'll automatically build clash-free timetables for all sections.
                        </p>
                    </div>

                    {!timetables ? (
                        <InputForm
                            formData={formData}
                            setFormData={setFormData}
                            onGenerate={handleGenerate}
                            onReset={handleReset}
                            isGenerating={isGenerating}
                        />
                    ) : (
                        <TimetablePreview
                            timetables={timetables}
                            onBack={() => setTimetables(null)}
                            onRegenerate={handleGenerate}
                        />
                    )}

                </div>
            </main>
        </div>
    );
}

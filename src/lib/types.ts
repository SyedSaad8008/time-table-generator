export interface CollegeSettings {
    startTime: string;        // e.g. "9:00"
    endTime: string;          // e.g. "16:00"
    periodDuration: number;   // in minutes, e.g. 60
    labBlockSize: number;     // default continuous lab periods, e.g. 3
    lunchStartMWTh: string;   // lunch start for Mon-Thu, e.g. "12:00"
    lunchEndMWTh: string;     // lunch end for Mon-Thu, e.g. "13:00"
    lunchStartFri: string;    // Friday has separate lunch
    lunchEndFri: string;
    addSports: boolean;       // optional once-per-week
    addLibrary: boolean;      // optional once-per-week
}

export interface Section {
    id: string;
    name: string;
}

export interface Subject {
    id: string;
    name: string;             // Auto-named: Subject 1...
    hoursPerWeek: number;
    faculty: string[];        // Faculty UUIDs or names
}

export interface Lab {
    id: string;
    name: string;
    hoursPerWeek: number;
    blockSize?: number;       // overrides college default if set
    faculty: string[];
}

export interface Department {
    id: string;
    name: string;
    sections: Section[];
    subjects: Subject[];
    labs: Lab[];
}

export interface TimetableFormData {
    college: CollegeSettings;
    departments: Department[];
}

export type SlotType = 'subject' | 'lab' | 'lunch' | 'sports' | 'library' | 'free';

export interface TimetableSlot {
    type: SlotType;
    title: string;
    faculty: string[];
    section?: string;
    department?: string;
}

export interface SectionTimetable {
    department: string;
    section: string;
    days: string[];           // ["Mon", "Tue", "Wed", "Thu", "Fri"]
    slots: string[];          // ["9:00-10:00", ...]
    timetable: Record<string, TimetableSlot[]>; // day → array of slots
}

export interface FacultyTimetable {
    facultyName: string;
    days: string[];
    slots: string[];
    timetable: Record<string, TimetableSlot[]>;
}

export interface GeneratedTimetables {
    sections: SectionTimetable[];
    faculty: FacultyTimetable[];
}

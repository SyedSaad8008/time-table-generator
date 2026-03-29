import {
    CollegeSettings,
    SectionTimetable,
    TimetableSlot,
    TimetableFormData,
    SlotType,
    Lab,
    Subject,
    FacultyTimetable,
    GeneratedTimetables
} from './types';

// Helper: parse "HH:mm" to minutes since midnight
function parseTime(timeStr: string): number {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
}

// Helper: format minutes since midnight to "HH:mm"
function formatTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// Step 1: Generate Time Slots
function generateTimeSlots(settings: CollegeSettings): string[] {
    const slots: string[] = [];
    let current = parseTime(settings.startTime);
    const end = parseTime(settings.endTime);

    while (current + settings.periodDuration <= end) {
        const slotStart = formatTime(current);
        current += settings.periodDuration;
        const slotEnd = formatTime(current);
        slots.push(`${slotStart}-${slotEnd}`);
    }
    return slots;
}

// Shuffle array
function shuffle<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; // Assuming 6 days, or maybe just Mon-Fri? The prompt mentions Mon-Fri explicitly, let's stick to 6 days to be safe, prompt says ["Mon","Tue","Wed","Thu","Fri","Sat"]. Actually, usually 5 or 6 depending. Prompt says: `days: string[]; // ["Mon","Tue","Wed","Thu","Fri","Sat"]`. We will use 6.

type FacultyScheduleMap = Record<string, Set<string>>; // "Dr. Smith" -> Set(["Mon-0", "Mon-1"])

export function generateTimetable(data: TimetableFormData): GeneratedTimetables {
    const { college, departments } = data;
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Step 1: Generate slot labels
    const slotLabels = generateTimeSlots(college);
    const numSlots = slotLabels.length;

    const results: SectionTimetable[] = [];
    const globalFacultySchedule: FacultyScheduleMap = {};
    const facultyNames = new Set<string>();

    // Find lunch overlaps
    const getLunchSlots = (day: string) => {
        const startStr = day === "Fri" ? college.lunchStartFri : college.lunchStartMWTh;
        const endStr = day === "Fri" ? college.lunchEndFri : college.lunchEndMWTh;
        if (!startStr || !endStr) return [];

        const lStart = parseTime(startStr);
        const lEnd = parseTime(endStr);

        const lunchIndices: number[] = [];
        let current = parseTime(college.startTime);
        for (let i = 0; i < numSlots; i++) {
            const slotStart = current;
            const slotEnd = current + college.periodDuration;

            // If slot overlaps with lunch
            if (slotStart < lEnd && slotEnd > lStart) {
                lunchIndices.push(i);
            }
            current += college.periodDuration;
        }
        return lunchIndices;
    };

    for (const department of departments || []) {
        const { sections = [], subjects = [], labs = [] } = department;

        for (const sub of subjects) sub.faculty.forEach(f => facultyNames.add(f));
        for (const lab of labs) lab.faculty.forEach(f => facultyNames.add(f));

        for (const section of sections) {
            const sectionSchedule: Record<string, TimetableSlot[]> = {};

            // Initialize empty grid with Free slots
            for (const day of days) {
                sectionSchedule[day] = Array(numSlots).fill(null).map(() => ({
                    type: 'free',
                    title: '',
                    faculty: []
                }));
            }

            // Step 2: Block Lunch Slots
            for (const day of days) {
                const lunchIndices = getLunchSlots(day);
                for (const idx of lunchIndices) {
                    sectionSchedule[day][idx] = { type: 'lunch', title: 'Lunch Break', faculty: [] };
                }
            }

            // Step 3: Reserve Sports/Library (if enabled)
            let availableDays = shuffle([...days]);

            if (college.addSports && availableDays.length > 0) {
                const day = availableDays.pop()!;
                // Find last available slot that isn't lunch
                for (let i = numSlots - 1; i >= 0; i--) {
                    if (sectionSchedule[day][i].type === 'free') {
                        sectionSchedule[day][i] = { type: 'sports', title: 'Sports', faculty: [] };
                        break;
                    }
                }
            }

            if (college.addLibrary && availableDays.length > 0) {
                const day = availableDays.pop()!;
                for (let i = numSlots - 1; i >= 0; i--) {
                    if (sectionSchedule[day][i].type === 'free') {
                        sectionSchedule[day][i] = { type: 'library', title: 'Library', faculty: [] };
                        break;
                    }
                }
            }

            // Faculty clash helper
            const canAssignFaculty = (faculty: string, day: string, slotIndex: number) => {
                if (!globalFacultySchedule[faculty]) return true;
                return !globalFacultySchedule[faculty].has(`${day}-${slotIndex}`);
            };

            const blockFaculty = (faculty: string, day: string, slotIndex: number) => {
                if (!globalFacultySchedule[faculty]) {
                    globalFacultySchedule[faculty] = new Set();
                }
                globalFacultySchedule[faculty].add(`${day}-${slotIndex}`);
            };

            const getAvailableFaculty = (facultyList: string[], day: string, slotIndex: number, count: number = 1): string[] => {
                const available = shuffle(facultyList).filter(f => canAssignFaculty(f, day, slotIndex));
                // Fill with empty strings if we don't have enough faculty
                const selected = available.slice(0, count);
                while (selected.length < count) {
                    // Find any other from list, or just leave empty if it's truly empty
                    const fallback = facultyList.find(f => !selected.includes(f));
                    selected.push(fallback || '');
                }
                return selected;
            };

            // Determine specific faculty for Subjects in THIS section beforehand to guarantee consistency
            const sectionSubjectFaculty: Record<string, string> = {};
            for (const subject of subjects) {
                // For consistency across all lectures of this subject in THIS section
                sectionSubjectFaculty[subject.id] = shuffle(subject.faculty)[0] || '';
            }

            // Step 4: Place Labs
            const shuffledLabs = shuffle(labs);
            let nextLabPlacement: 'before' | 'after' = 'before';

            for (const lab of shuffledLabs) {
                const bSize = lab.blockSize || college.labBlockSize;
                const blocksNeeded = Math.ceil(lab.hoursPerWeek / bSize);

                // Find linked subject to use its primary faculty as the main lab faculty
                // Note: lab name could be exactly Subject name or Subject + " Lab"
                const linkedSubj = subjects.find(s => lab.name.startsWith(s.name));
                let primaryLabFaculty = '';
                if (linkedSubj && sectionSubjectFaculty[linkedSubj.id]) {
                    primaryLabFaculty = sectionSubjectFaculty[linkedSubj.id];
                }

                let placedBlocks = 0;
                const daysForLab = shuffle([...days]);

                for (const day of daysForLab) {
                    if (placedBlocks >= blocksNeeded) break;

                    // Check if day already has ONE lab of any kind? Requirement: "max 1 lab per day"
                    const hasLab = sectionSchedule[day].some(s => s.type === 'lab');
                    if (hasLab) continue;

                    // Find consecutive free slots
                    let consecutiveStart = -1;
                    const lunchIndicesDay = getLunchSlots(day);
                    const firstLunchIdx = lunchIndicesDay.length > 0 ? lunchIndicesDay[0] : numSlots;
                    const lastLunchIdx = lunchIndicesDay.length > 0 ? lunchIndicesDay[lunchIndicesDay.length - 1] : -1;

                    for (let i = 0; i <= numSlots - bSize; i++) {
                        let canFit = true;
                        let isBeforeLunch = true;
                        let isAfterLunch = true;

                        for (let j = 0; j < bSize; j++) {
                            const slotIdx = i + j;
                            if (sectionSchedule[day][slotIdx].type !== 'free') {
                                canFit = false;
                                break;
                            }
                            if (slotIdx >= firstLunchIdx) isBeforeLunch = false;
                            if (slotIdx <= lastLunchIdx) isAfterLunch = false;
                        }

                        if (canFit) {
                            if (nextLabPlacement === 'before' && !isBeforeLunch) {
                                canFit = false;
                            } else if (nextLabPlacement === 'after' && !isAfterLunch) {
                                canFit = false;
                            }
                        }

                        if (canFit) {
                            consecutiveStart = i;
                            break; // take first available consecutive block
                        }
                    }

                    if (consecutiveStart !== -1) {
                        // Check faculty - we need 3 total. First is primaryLabFaculty if available.
                        let selectedFaculty = getAvailableFaculty(lab.faculty, day, consecutiveStart, 3);
                        if (primaryLabFaculty) {
                            // Ensure primary is checked for clash
                            const primaryAvailable = canAssignFaculty(primaryLabFaculty, day, consecutiveStart);
                            if (primaryAvailable) {
                                // Swap primary into 1st position
                                selectedFaculty = [primaryLabFaculty, ...selectedFaculty.filter(f => f !== primaryLabFaculty)].slice(0, 3);
                            }
                        }

                        // Place it
                        for (let j = 0; j < bSize; j++) {
                            const idx = consecutiveStart + j;
                            const labTitle = lab.name.toLowerCase().includes('lab') ? lab.name : `${lab.name} Lab`;
                            sectionSchedule[day][idx] = { type: 'lab', title: labTitle, faculty: selectedFaculty };
                            selectedFaculty.forEach(f => {
                                if (f) blockFaculty(f, day, idx);
                            });
                        }
                        placedBlocks++;
                        nextLabPlacement = nextLabPlacement === 'before' ? 'after' : 'before';
                    }
                }
            }

            // Step 5: Place Subjects
            const shuffledSubjects = shuffle(subjects);
            for (const subject of shuffledSubjects) {
                let remainingHours = subject.hoursPerWeek;

                while (remainingHours > 0) {
                    // 1. Sort days by how many times THIS subject already appears
                    const dayCounts = days.map(day => {
                        return {
                            day,
                            count: sectionSchedule[day].filter(s => s.title === subject.name).length
                        };
                    }).sort((a, b) => a.count - b.count);

                    let placed = false;

                    for (const { day, count } of dayCounts) {
                        if (count >= 2) continue;

                        if (count === 1) {
                            // Try to place adjacent
                            const existingIdx = sectionSchedule[day].findIndex(s => s.title === subject.name);
                            let targetIdx = -1;
                            if (existingIdx > 0 && sectionSchedule[day][existingIdx - 1].type === 'free') {
                                targetIdx = existingIdx - 1;
                            } else if (existingIdx < numSlots - 1 && sectionSchedule[day][existingIdx + 1].type === 'free') {
                                targetIdx = existingIdx + 1;
                            }

                            if (targetIdx !== -1) {
                                const fac = sectionSubjectFaculty[subject.id];
                                // Check clash (it might clash, but we are enforcing consistent assignment)
                                sectionSchedule[day][targetIdx] = { type: 'subject', title: subject.name, faculty: fac ? [fac] : [] };
                                if (fac) blockFaculty(fac, day, targetIdx);
                                remainingHours--;
                                placed = true;
                                break;
                            }
                        } else {
                            // 0 occurrences, find first free
                            const freeIdx = sectionSchedule[day].findIndex(s => s.type === 'free');
                            if (freeIdx !== -1) {
                                const fac = sectionSubjectFaculty[subject.id];
                                sectionSchedule[day][freeIdx] = { type: 'subject', title: subject.name, faculty: fac ? [fac] : [] };
                                if (fac) blockFaculty(fac, day, freeIdx);
                                remainingHours--;
                                placed = true;
                                break;
                            }
                        }
                    }

                    if (!placed) {
                        // Force-place fallback
                        let forcePlaced = false;
                        const randomDays = shuffle([...days]);
                        for (const d of randomDays) {
                            const fIdx = sectionSchedule[d].findIndex(s => s.type === 'free');
                            if (fIdx !== -1) {
                                const fac = sectionSubjectFaculty[subject.id];
                                sectionSchedule[d][fIdx] = { type: 'subject', title: subject.name, faculty: fac ? [fac] : [] };
                                if (fac) blockFaculty(fac, d, fIdx);
                                remainingHours--;
                                forcePlaced = true;
                                break;
                            }
                        }

                        if (!forcePlaced) {
                            // Literally no free slots left for this subject. Break to prevent infinite loop.
                            remainingHours--; // give up on this hour
                        }
                    }
                }
            }

            results.push({
                department: department.name,
                section: section.name,
                days,
                slots: slotLabels,
                timetable: sectionSchedule
            });
        }
    }
    // Generate Faculty Timetables

    const facultyResults: FacultyTimetable[] = [];

    for (const facultyName of facultyNames) {
        if (!facultyName) continue;

        const fSchedule: Record<string, TimetableSlot[]> = {};

        for (const day of days) {
            fSchedule[day] = Array(numSlots).fill(null).map(() => ({
                type: 'free',
                title: 'Free',
                faculty: []
            }));

            // Check what class this faculty is teaching across all generated section timetables
            for (let i = 0; i < numSlots; i++) {
                for (const sectionTT of results) {
                    const slot = sectionTT.timetable[day][i];
                    if (slot.faculty && slot.faculty.includes(facultyName)) {
                        fSchedule[day][i] = {
                            type: slot.type,
                            title: slot.title,
                            faculty: [facultyName],
                            section: sectionTT.section,
                            department: sectionTT.department
                        };
                        break;
                    }
                }
            }
        }

        facultyResults.push({
            facultyName,
            days,
            slots: slotLabels,
            timetable: fSchedule
        });
    }

    return {
        sections: results,
        faculty: facultyResults
    };
}

import React from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { TimetableFormData, Subject, Lab, Department } from '../../lib/types';
import { Plus, Trash2, Building2 } from 'lucide-react';

interface InputFormProps {
    formData: TimetableFormData;
    setFormData: React.Dispatch<React.SetStateAction<TimetableFormData>>;
    onGenerate: () => void;
    onReset: () => void;
    isGenerating: boolean;
}

export function InputForm({ formData, setFormData, onGenerate, onReset, isGenerating }: InputFormProps) {

    const updateCollegeSetting = (key: keyof TimetableFormData['college'], value: any) => {
        setFormData(prev => ({
            ...prev,
            college: { ...prev.college, [key]: value }
        }));
    };

    const addDepartment = () => {
        const newId = crypto.randomUUID();
        const newCount = (formData.departments?.length || 0) + 1;
        setFormData(prev => ({
            ...prev,
            departments: [...(prev.departments || []), {
                id: newId,
                name: `Department ${newCount}`,
                sections: [{ id: crypto.randomUUID(), name: 'Sec-A' }],
                subjects: [],
                labs: []
            }]
        }));
    };

    const removeDepartment = (id: string) => {
        setFormData(prev => ({
            ...prev,
            departments: prev.departments.filter(d => d.id !== id)
        }));
    };

    const updateDepartmentName = (id: string, name: string) => {
        setFormData(prev => ({
            ...prev,
            departments: prev.departments.map(d => d.id === id ? { ...d, name } : d)
        }));
    };

    const updateDeptEntity = (deptId: string, updater: (dept: Department) => Department) => {
        setFormData(prev => ({
            ...prev,
            departments: prev.departments.map(d => d.id === deptId ? updater(d) : d)
        }));
    };

    const addSection = (deptId: string) => {
        const newId = crypto.randomUUID();
        const dept = formData.departments.find(d => d.id === deptId);
        if (!dept) return;
        const newCount = dept.sections.length + 1;
        const name = `Sec-${String.fromCharCode(64 + newCount)}`;
        updateDeptEntity(deptId, d => ({ ...d, sections: [...d.sections, { id: newId, name }] }));
    };

    const removeSection = (deptId: string, id: string) => {
        updateDeptEntity(deptId, d => ({ ...d, sections: d.sections.filter(s => s.id !== id) }));
    };

    const updateSection = (deptId: string, id: string, name: string) => {
        updateDeptEntity(deptId, d => ({ ...d, sections: d.sections.map(s => s.id === id ? { ...s, name } : s) }));
    };

    const addSubject = (deptId: string) => {
        const newId = crypto.randomUUID();
        const dept = formData.departments.find(d => d.id === deptId);
        if (!dept) return;
        const newCount = dept.subjects.length + 1;
        updateDeptEntity(deptId, d => ({
            ...d,
            subjects: [...d.subjects, { id: newId, name: `Subject ${newCount}`, hoursPerWeek: 4, faculty: ['Faculty 1'] }]
        }));
    };

    const updateSubject = (deptId: string, id: string, field: keyof Subject, value: any) => {
        updateDeptEntity(deptId, d => ({
            ...d,
            subjects: d.subjects.map(s => s.id === id ? { ...s, [field]: value } : s)
        }));
    };

    const removeSubject = (deptId: string, id: string) => {
        updateDeptEntity(deptId, d => ({ ...d, subjects: d.subjects.filter(s => s.id !== id) }));
    };

    const addLab = (deptId: string) => {
        const newId = crypto.randomUUID();
        const dept = formData.departments.find(d => d.id === deptId);
        if (!dept) return;
        const newCount = dept.labs.length + 1;
        updateDeptEntity(deptId, d => ({
            ...d,
            labs: [...d.labs, { id: newId, name: `Lab ${newCount}`, hoursPerWeek: 3, faculty: ['Faculty 1'] }]
        }));
    };

    const updateLab = (deptId: string, id: string, field: keyof Lab, value: any) => {
        updateDeptEntity(deptId, d => ({
            ...d,
            labs: d.labs.map(s => s.id === id ? { ...s, [field]: value } : s)
        }));
    };

    const removeLab = (deptId: string, id: string) => {
        updateDeptEntity(deptId, d => ({ ...d, labs: d.labs.filter(s => s.id !== id) }));
    };

    return (
        <div className="space-y-8 animate-in fade-in zoom-in duration-500">

            {/* College Settings */}
            <Card className="border-border">
                <CardHeader>
                    <CardTitle>College Settings</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <Label>Start Time</Label>
                        <Input type="time" value={formData.college.startTime} onChange={e => updateCollegeSetting('startTime', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>End Time</Label>
                        <Input type="time" value={formData.college.endTime} onChange={e => updateCollegeSetting('endTime', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Period Duration (min)</Label>
                        <Input type="number" value={formData.college.periodDuration} onChange={e => updateCollegeSetting('periodDuration', Number(e.target.value))} />
                    </div>
                    <div className="space-y-2">
                        <Label>Lab Block Size</Label>
                        <Input type="number" value={formData.college.labBlockSize} onChange={e => updateCollegeSetting('labBlockSize', Number(e.target.value))} />
                    </div>
                    <div className="space-y-2">
                        <Label>Lunch Start (Mon-Thu)</Label>
                        <Input type="time" value={formData.college.lunchStartMWTh} onChange={e => updateCollegeSetting('lunchStartMWTh', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Lunch End (Mon-Thu)</Label>
                        <Input type="time" value={formData.college.lunchEndMWTh} onChange={e => updateCollegeSetting('lunchEndMWTh', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Lunch Start (Fri)</Label>
                        <Input type="time" value={formData.college.lunchStartFri} onChange={e => updateCollegeSetting('lunchStartFri', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Lunch End (Fri)</Label>
                        <Input type="time" value={formData.college.lunchEndFri} onChange={e => updateCollegeSetting('lunchEndFri', e.target.value)} />
                    </div>

                    <div className="flex flex-col space-y-4 justify-center mt-2">
                        <div className="flex items-center space-x-2">
                            <Checkbox id="sports" checked={formData.college.addSports} onCheckedChange={(c) => updateCollegeSetting('addSports', !!c)} />
                            <Label htmlFor="sports">Add Sports (1/week)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox id="library" checked={formData.college.addLibrary} onCheckedChange={(c) => updateCollegeSetting('addLibrary', !!c)} />
                            <Label htmlFor="library">Add Library (1/week)</Label>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Departments */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight">Departments</h2>
                <Button onClick={addDepartment} className="shadow-sm">
                    <Building2 className="w-4 h-4 mr-2" /> Add Department
                </Button>
            </div>

            {formData.departments?.map((dept) => (
                <Card key={dept.id} className="border-2 border-primary/20 bg-card shadow-sm overflow-hidden">
                    <CardHeader className="bg-primary/5 border-b border-primary/10 flex flex-row items-center justify-between py-4">
                        <div className="flex items-center space-x-4 flex-1">
                            <Label className="text-base font-semibold">Department Name:</Label>
                            <Input
                                className="max-w-[300px] font-semibold bg-background border-primary/20 text-lg py-5"
                                value={dept.name}
                                onChange={e => updateDepartmentName(dept.id, e.target.value)}
                            />
                        </div>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => removeDepartment(dept.id)}
                            disabled={formData.departments.length === 1}
                            className="ml-4"
                        >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete Department
                        </Button>
                    </CardHeader>
                    <CardContent className="p-6 space-y-8">

                        {/* Sections within Dept */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Sections</h3>
                                <Button variant="outline" size="sm" onClick={() => addSection(dept.id)}>
                                    <Plus className="w-4 h-4 mr-2" />Add Section
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                {dept.sections.map((section) => (
                                    <div key={section.id} className="flex items-center space-x-2 bg-secondary p-2 rounded-md">
                                        <Input className="w-24 h-8" value={section.name} onChange={e => updateSection(dept.id, section.id, e.target.value)} />
                                        <Button variant="ghost" size="icon" onClick={() => removeSection(dept.id, section.id)} disabled={dept.sections.length === 1} className="h-8 w-8 text-destructive hover:bg-destructive/20">
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Subjects within Dept */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Subjects</h3>
                                <Button variant="outline" size="sm" onClick={() => addSubject(dept.id)}>
                                    <Plus className="w-4 h-4 mr-2" />Add Subject
                                </Button>
                            </div>
                            <div className="space-y-4">
                                {dept.subjects.length === 0 && <p className="text-muted-foreground text-sm italic">No subjects added.</p>}
                                {dept.subjects.map((sub) => (
                                    <div key={sub.id} className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start bg-secondary/30 p-6 rounded-xl border border-border/50 transition-all hover:border-primary/50 hover:shadow-sm">
                                        <div className="space-y-2">
                                            <Label>Subject Name</Label>
                                            <Input value={sub.name} onChange={e => updateSubject(dept.id, sub.id, 'name', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Hours / Week</Label>
                                            <Input type="number" value={sub.hoursPerWeek} onChange={e => updateSubject(dept.id, sub.id, 'hoursPerWeek', Number(e.target.value))} />
                                        </div>
                                        <div className="space-y-4 md:col-span-2">
                                            <Label>Faculty</Label>
                                            <div className="flex flex-col gap-2">
                                                {sub.faculty.map((fac, fIdx) => (
                                                    <div key={fIdx} className="flex items-center gap-2">
                                                        <Input
                                                            placeholder={`Dr. Smith`}
                                                            value={fac}
                                                            onChange={e => {
                                                                const newFaculty = [...sub.faculty];
                                                                newFaculty[fIdx] = e.target.value;
                                                                updateSubject(dept.id, sub.id, 'faculty', newFaculty);
                                                            }}
                                                        />
                                                        <Button
                                                            variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive"
                                                            disabled={sub.faculty.length === 1}
                                                            onClick={() => {
                                                                const newFaculty = sub.faculty.filter((_, i) => i !== fIdx);
                                                                updateSubject(dept.id, sub.id, 'faculty', newFaculty);
                                                            }}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                                <Button
                                                    variant="secondary" size="sm"
                                                    className="w-fit bg-emerald-500/20 text-emerald-600 hover:bg-emerald-500/30 dark:text-emerald-400"
                                                    onClick={() => {
                                                        updateSubject(dept.id, sub.id, 'faculty', [...sub.faculty, '']);
                                                    }}
                                                >
                                                    <Plus className="w-3 h-3 mr-1" /> Faculty
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="flex items-start pb-1 pt-8 self-start">
                                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => removeSubject(dept.id, sub.id)}>
                                                <Trash2 className="w-5 h-5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Labs within Dept */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Labs</h3>
                                <Button variant="outline" size="sm" onClick={() => addLab(dept.id)}>
                                    <Plus className="w-4 h-4 mr-2" />Add Lab
                                </Button>
                            </div>
                            <div className="space-y-4">
                                {dept.labs.length === 0 && <p className="text-muted-foreground text-sm italic">No labs added.</p>}
                                {dept.labs.map((lab) => (
                                    <div key={lab.id} className="grid grid-cols-1 md:grid-cols-6 gap-6 items-start bg-secondary/30 p-6 rounded-xl border border-border/50 transition-all hover:border-primary/50 hover:shadow-sm">
                                        <div className="space-y-2">
                                            <Label>Lab Name</Label>
                                            <Input value={lab.name} onChange={e => updateLab(dept.id, lab.id, 'name', e.target.value)} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Hours / Week</Label>
                                            <Input type="number" value={lab.hoursPerWeek} onChange={e => updateLab(dept.id, lab.id, 'hoursPerWeek', Number(e.target.value))} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Block Size Override</Label>
                                            <Input type="number" placeholder="Default" value={lab.blockSize || ''} onChange={e => updateLab(dept.id, lab.id, 'blockSize', e.target.value ? Number(e.target.value) : undefined)} />
                                        </div>
                                        <div className="space-y-4 md:col-span-2">
                                            <Label>Faculty</Label>
                                            <div className="flex flex-col gap-2">
                                                {lab.faculty.map((fac, fIdx) => (
                                                    <div key={fIdx} className="flex items-center gap-2">
                                                        <Input
                                                            placeholder={`Prof. Davis`}
                                                            value={fac}
                                                            onChange={e => {
                                                                const newFaculty = [...lab.faculty];
                                                                newFaculty[fIdx] = e.target.value;
                                                                updateLab(dept.id, lab.id, 'faculty', newFaculty);
                                                            }}
                                                        />
                                                        <Button
                                                            variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-destructive"
                                                            disabled={lab.faculty.length === 1}
                                                            onClick={() => {
                                                                const newFaculty = lab.faculty.filter((_, i) => i !== fIdx);
                                                                updateLab(dept.id, lab.id, 'faculty', newFaculty);
                                                            }}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                ))}
                                                <Button
                                                    variant="secondary" size="sm"
                                                    className="w-fit bg-emerald-500/20 text-emerald-600 hover:bg-emerald-500/30 dark:text-emerald-400"
                                                    onClick={() => {
                                                        updateLab(dept.id, lab.id, 'faculty', [...lab.faculty, '']);
                                                    }}
                                                >
                                                    <Plus className="w-3 h-3 mr-1" /> Faculty
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="flex items-start pb-1 pt-8 self-start">
                                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => removeLab(dept.id, lab.id)}>
                                                <Trash2 className="w-5 h-5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </CardContent>
                </Card>
            ))}

            <div className="flex justify-end space-x-4 pt-4">
                <Button variant="outline" onClick={onReset}>Reset Defaults</Button>
                <Button onClick={onGenerate} disabled={isGenerating} size="lg" className="shadow-lg shadow-primary/25 font-semibold tracking-wide text-base">
                    {isGenerating ? "Generating..." : "Generate Timetables"}
                </Button>
            </div>

        </div>
    );
}

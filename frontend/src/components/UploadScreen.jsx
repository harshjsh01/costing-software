import React, { useCallback, useState } from 'react';
import axios from 'axios';
import { UploadCloud, Loader2, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const UploadScreen = ({ onUploadSuccess }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState(null);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(async (e) => {
        e.preventDefault();
        setIsDragging(false);
        setError(null);

        const files = e.dataTransfer.files;
        if (files.length === 0) return;

        const file = files[0];
        if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
            setError("Only Excel files (.xlsx, .xls) are supported.");
            return;
        }

        await uploadFile(file);
    }, []);

    const handleFileSelect = async (e) => {
        if (e.target.files && e.target.files[0]) {
            await uploadFile(e.target.files[0]);
        }
    };

    const uploadFile = async (file) => {
        setIsUploading(true);
        setError(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post('http://localhost:8000/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (response.data.error) {
                throw new Error(response.data.error);
            }

            // Artificial delay for UX
            setTimeout(() => onUploadSuccess(response.data), 800);

        } catch (err) {
            console.error(err);
            setError(err.message || "Failed to upload file. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-8 bg-slate-50/50">
            <div className="text-center mb-8 max-w-lg">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Upload Data Source</h2>
                <p className="text-slate-500">
                    Import your cost sheet to generate insights. Supported formats: .xlsx, .xls
                </p>
            </div>

            <Card
                className={`w-full max-w-xl transition-all duration-300 border-2 shadow-xl ${isDragging
                        ? 'border-blue-500 bg-blue-50/50 ring-4 ring-blue-500/10 scale-[1.02]'
                        : 'border-dashed border-slate-300 hover:border-slate-400 bg-white'
                    }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <CardContent className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                    <div className={`p-6 rounded-full transition-all duration-500 ${isUploading ? 'bg-blue-50' : 'bg-slate-50 group-hover:bg-slate-100'}`}>
                        {isUploading ? (
                            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                        ) : isDragging ? (
                            <UploadCloud className="w-12 h-12 text-blue-600 scale-110 duration-300" />
                        ) : (
                            <div className="relative">
                                <FileSpreadsheet className="w-12 h-12 text-slate-400" />
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center ring-2 ring-white">
                                    <UploadCloud className="w-3 h-3 text-white" />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                            {isUploading ? "Simulating Intelligence..." : isDragging ? "Drop file now" : "Drag & Drop Cost Sheet"}
                        </h3>
                        <p className="text-sm text-slate-500 max-w-sm mx-auto">
                            {isUploading
                                ? "We are processing your data to extract fixed and variable costs."
                                : "Or select a file from your computer"
                            }
                        </p>
                    </div>

                    {!isUploading && (
                        <div className="mt-4 animate-in slide-in-from-bottom-2 fade-in duration-500">
                            <input
                                id="file-upload"
                                type="file"
                                className="hidden"
                                accept=".xlsx, .xls"
                                onChange={handleFileSelect}
                            />
                            <Button asChild size="lg" className="h-12 px-8 text-base shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all hover:-translate-y-0.5">
                                <label htmlFor="file-upload" className="cursor-pointer">
                                    Browse Files
                                </label>
                            </Button>
                        </div>
                    )}

                    {error && (
                        <div className="flex items-center p-4 mt-6 text-sm text-red-600 bg-red-50 rounded-lg animate-in zoom-in-95 border border-red-200 shadow-sm max-w-sm mx-auto">
                            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                            <span className="text-left font-medium">{error}</span>
                        </div>
                    )}
                </CardContent>
            </Card>

            {!isUploading && !error && (
                <div className="mt-8 grid grid-cols-3 gap-8 text-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="text-xs font-medium text-slate-500">Bank-grade Security</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                        <span className="text-xs font-medium text-slate-500">Instant Analysis</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500" />
                        <span className="text-xs font-medium text-slate-500">Export Ready</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadScreen;

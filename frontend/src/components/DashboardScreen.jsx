import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { DollarSign, TrendingUp, TrendingDown, Activity, PieChart as PieIcon, BarChart3, LineChart as LineIcon, Calendar, Filter, FileSpreadsheet, Presentation } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from "@/components/ui/button";

const COLORS = ['#3b82f6', '#10b981'];

const DashboardScreen = ({ data }) => {
    const [chartType, setChartType] = useState('bar');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    if (!data) return (
        <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 animate-in fade-in zoom-in-95 duration-500">
            <Activity className="w-16 h-16 mb-4 text-slate-300" />
            <h3 className="text-xl font-semibold text-slate-600">No Data Available</h3>
            <p className="max-w-sm text-center text-sm mt-2">Upload a cost sheet to unlock this dashboard.</p>
        </div>
    );

    const { summary, monthly_trends, raw_data } = data;

    // Filter Logic
    const filteredData = useMemo(() => {
        if (!monthly_trends) return [];
        let filtered = [...monthly_trends];
        if (dateRange.start) filtered = filtered.filter(item => item.Month >= dateRange.start);
        if (dateRange.end) filtered = filtered.filter(item => item.Month <= dateRange.end);
        return filtered;
    }, [monthly_trends, dateRange]);

    // Aggregate totals based on filtered view
    const filteredSummary = useMemo(() => {
        return filteredData.reduce((acc, curr) => ({
            fixed: acc.fixed + (curr.Fixed || 0),
            variable: acc.variable + (curr.Variable || 0)
        }), { fixed: 0, variable: 0 });
    }, [filteredData]);

    const pieData = [
        { name: 'Fixed Costs', value: filteredSummary.fixed },
        { name: 'Variable Costs', value: filteredSummary.variable }
    ];

    // Custom Graph State
    const [customConfig, setCustomConfig] = useState({ x: 'Product Type', y: 'Amount' });
    const [customChartType, setCustomChartType] = useState('bar');
    const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });

    // Available columns from raw_data
    const availableColumns = useMemo(() => {
        if (!raw_data || raw_data.length === 0) return [];
        return Object.keys(raw_data[0]).filter(k => k !== 'Date'); // Exclude Date object for simplicity
    }, [raw_data]);

    // Compute Custom Data
    const customChartData = useMemo(() => {
        if (!raw_data || !customConfig.x || !customConfig.y) return [];

        let filteredRaw = [...raw_data];

        // Apply Custom Date Filter
        if (customDateRange.start) filteredRaw = filteredRaw.filter(row => row.Month >= customDateRange.start);
        if (customDateRange.end) filteredRaw = filteredRaw.filter(row => row.Month <= customDateRange.end);

        const aggregated = {};

        filteredRaw.forEach(row => {
            const key = String(row[customConfig.x] || 'Unknown');
            const val = parseFloat(row[customConfig.y]) || 0;

            if (!aggregated[key]) aggregated[key] = 0;
            aggregated[key] += val;
        });

        return Object.keys(aggregated).map(key => ({
            name: key,
            value: aggregated[key]
        })).sort((a, b) => b.value - a.value); // Sort descending
    }, [raw_data, customConfig, customDateRange]);

    const formatCurrency = (val) => `₹${val.toLocaleString('en-IN')}`;

    const handleExport = async (type) => {
        if (!customConfig.x || !customConfig.y) {
            toast.error("Please select both X and Y axes first.");
            return;
        }

        try {
            const response = await axios.post('http://localhost:8000/export', {
                type,
                x_col: customConfig.x,
                y_col: customConfig.y,
                date_start: customDateRange.start || null,
                date_end: customDateRange.end || null
            }, {
                responseType: 'blob' // Important for file download
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const ext = type === 'excel' ? 'xlsx' : 'pptx';
            link.setAttribute('download', `Analysis_Export.${ext}`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success(`${type.toUpperCase()} exported successfully!`);
        } catch (error) {
            console.error("Export failed", error);
            toast.error("Export failed. Please try again.");
        }
    };

    return (
        <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto pb-24">
            {/* Header / Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Financial Overview</h2>
                    <p className="text-sm text-slate-500">Analyze your manufacturing costs</p>
                </div>

                <div className="flex items-center gap-2">
                    {/* Chart Toggles */}
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-2 ${chartType === 'bar' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            onClick={() => setChartType('bar')}
                        >
                            <BarChart3 className="w-4 h-4 mr-1" /> Bar
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-2 ${chartType === 'line' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            onClick={() => setChartType('line')}
                        >
                            <LineIcon className="w-4 h-4 mr-1" /> Line
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-2 ${chartType === 'pie' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                            onClick={() => setChartType('pie')}
                        >
                            <PieIcon className="w-4 h-4 mr-1" /> Pie
                        </Button>
                    </div>

                    {/* Date Filters */}
                    <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg px-2">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        <input
                            type="month"
                            className="bg-transparent text-sm text-slate-700 focus:outline-none w-32"
                            value={dateRange.start}
                            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                        />
                        <span className="text-slate-400">-</span>
                        <input
                            type="month"
                            className="bg-transparent text-sm text-slate-700 focus:outline-none w-32"
                            value={dateRange.end}
                            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                        />
                    </div>
                </div>
            </div>

            {/* Stat Cards - Dynamic Based on Filter */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-blue-300 group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span className="text-8xl font-bold -mr-4 -mt-4 rotate-12">₹</span>
                    </div>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                        <CardTitle className="text-sm font-medium text-slate-500 group-hover:text-blue-600 transition-colors">Filtered Fixed Cost</CardTitle>
                        <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                            <span className="text-blue-500 font-bold">₹</span>
                        </div>
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="text-3xl font-bold text-slate-900">{formatCurrency(filteredSummary.fixed)}</div>
                        <p className="text-xs text-blue-600 font-medium mt-1">
                            For selected period
                        </p>
                    </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-emerald-300 group overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <span className="text-8xl font-bold -mr-4 -mt-4 rotate-12">₹</span>
                    </div>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
                        <CardTitle className="text-sm font-medium text-slate-500 group-hover:text-emerald-600 transition-colors">Filtered Variable Cost</CardTitle>
                        <div className="p-2 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-colors">
                            <span className="text-emerald-500 font-bold">₹</span>
                        </div>
                    </CardHeader>
                    <CardContent className="relative z-10">
                        <div className="text-3xl font-bold text-slate-900">{formatCurrency(filteredSummary.variable)}</div>
                        <p className="text-xs text-emerald-600 font-medium mt-1">
                            For selected period
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Chart Area */}
            <Card className="col-span-4 border-slate-200 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-xl font-bold text-slate-800">
                            {chartType === 'pie' ? 'Cost Distribution' : 'Monthly Cost Trends'}
                        </CardTitle>
                        <CardDescription>
                            {dateRange.start || dateRange.end
                                ? `Showing data from ${dateRange.start || 'Beginning'} to ${dateRange.end || 'Present'}`
                                : 'Showing all historical data'
                            }
                        </CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleExport('excel', 'trends')} className="h-8 text-xs">
                            <FileSpreadsheet className="w-3.5 h-3.5 mr-1 text-green-600" /> Excel
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleExport('ppt', 'trends')} className="h-8 text-xs">
                            <Presentation className="w-3.5 h-3.5 mr-1 text-orange-600" /> PPT
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="pl-0">
                    <div className="h-[400px] w-full p-4 relative">
                        <ResponsiveContainer width="100%" height="100%">
                            {chartType === 'bar' && (
                                <BarChart data={filteredData} barGap={4}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="Month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                                    <Tooltip
                                        cursor={{ fill: '#f1f5f9' }}
                                        formatter={(val) => [formatCurrency(val), undefined]}
                                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="Fixed" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Fixed Costs" maxBarSize={60} />
                                    <Bar dataKey="Variable" fill="#10b981" radius={[4, 4, 0, 0]} name="Variable Costs" maxBarSize={60} />
                                </BarChart>
                            )}

                            {chartType === 'line' && (
                                <LineChart data={filteredData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="Month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                                    <Tooltip
                                        formatter={(val) => [formatCurrency(val), undefined]}
                                        contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend />
                                    <Line type="monotone" dataKey="Fixed" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Fixed Costs" />
                                    <Line type="monotone" dataKey="Variable" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Variable Costs" />
                                </LineChart>
                            )}

                            {chartType === 'pie' && (
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={150}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(val) => [formatCurrency(val), undefined]} />
                                    <Legend />
                                </PieChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Custom Analysis Section */}
            <Card className="col-span-4 border-slate-200 shadow-md">
                <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-xl font-bold text-slate-800">Custom Analysis</CardTitle>
                        <CardDescription>Explore relationships. Select axes to generate graph.</CardDescription>
                        <div className="flex gap-2 mt-2">
                            <Button variant="outline" size="sm" onClick={() => handleExport('excel')} className="h-8 text-xs">
                                <FileSpreadsheet className="w-3.5 h-3.5 mr-1 text-green-600" /> Excel
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleExport('ppt')} className="h-8 text-xs">
                                <Presentation className="w-3.5 h-3.5 mr-1 text-orange-600" /> PPT
                            </Button>
                        </div>
                    </div>
                    {/* Controls */}
                    <div className="flex flex-col gap-4 items-end">
                        <div className="flex gap-2">
                            <select
                                className="bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-40 p-2"
                                value={customConfig.x}
                                onChange={(e) => setCustomConfig(prev => ({ ...prev, x: e.target.value }))}
                            >
                                <option value="" disabled>Select X Axis</option>
                                {availableColumns.map(col => (
                                    <option key={col} value={col}>{col}</option>
                                ))}
                            </select>

                            <select
                                className="bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-40 p-2"
                                value={customConfig.y}
                                onChange={(e) => setCustomConfig(prev => ({ ...prev, y: e.target.value }))}
                            >
                                <option value="" disabled>Select Y Axis</option>
                                {availableColumns.map(col => (
                                    <option key={col} value={col}>{col}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Custom Chart Toggles */}
                            <div className="flex bg-slate-100 p-1 rounded-lg">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`h-8 px-2 ${customChartType === 'bar' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                                    onClick={() => setCustomChartType('bar')}
                                >
                                    <BarChart3 className="w-4 h-4 mr-1" /> Bar
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`h-8 px-2 ${customChartType === 'line' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                                    onClick={() => setCustomChartType('line')}
                                >
                                    <LineIcon className="w-4 h-4 mr-1" /> Line
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`h-8 px-2 ${customChartType === 'pie' ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                                    onClick={() => setCustomChartType('pie')}
                                >
                                    <PieIcon className="w-4 h-4 mr-1" /> Pie
                                </Button>
                            </div>

                            {/* Custom Date Filters */}
                            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg px-2">
                                <Calendar className="w-4 h-4 text-slate-500" />
                                <input
                                    type="month"
                                    className="bg-transparent text-sm text-slate-700 focus:outline-none w-28"
                                    value={customDateRange.start}
                                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
                                />
                                <span className="text-slate-400">-</span>
                                <input
                                    type="month"
                                    className="bg-transparent text-sm text-slate-700 focus:outline-none w-28"
                                    value={customDateRange.end}
                                    onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
                                />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pl-0">
                    <div className="h-[400px] w-full p-4 relative">
                        {customChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                {customChartType === 'bar' && (
                                    <BarChart data={customChartData} barGap={4}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis
                                            dataKey="name"
                                            stroke="#64748b"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            interval={0}
                                            angle={-45}
                                            textAnchor="end"
                                            height={60}
                                        />
                                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                                        <Tooltip
                                            cursor={{ fill: '#f1f5f9' }}
                                            formatter={(val) => [`₹${val.toLocaleString('en-IN')}`, customConfig.y]}
                                            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} name={customConfig.y} maxBarSize={60} />
                                    </BarChart>
                                )}
                                {customChartType === 'line' && (
                                    <LineChart data={customChartData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis
                                            dataKey="name"
                                            stroke="#64748b"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            interval={0}
                                            angle={-45}
                                            textAnchor="end"
                                            height={60}
                                        />
                                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} />
                                        <Tooltip
                                            formatter={(val) => [`₹${val.toLocaleString('en-IN')}`, customConfig.y]}
                                            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name={customConfig.y} />
                                    </LineChart>
                                )}
                                {customChartType === 'pie' && (
                                    <PieChart>
                                        <Pie
                                            data={customChartData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name.substring(0, 10)} ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={140}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {customChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(val) => [`₹${val.toLocaleString('en-IN')}`, customConfig.y]} />
                                        <Legend />
                                    </PieChart>
                                )}
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex h-full items-center justify-center text-slate-400">
                                Select columns to generate graph
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default DashboardScreen;

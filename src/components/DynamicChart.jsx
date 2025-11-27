import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, ComposedChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function DynamicChart({ type, data, xKey, yKey, title, chartConfig }) {
    const renderChart = () => {
        switch (type) {
            case 'composed':
                return (
                    <ComposedChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey={xKey} stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', color: '#f3f4f6' }} />
                        <Legend />
                        {chartConfig && chartConfig.map((series, index) => {
                            const color = series.color || COLORS[index % COLORS.length];
                            if (series.type === 'bar') return <Bar key={series.key} dataKey={series.key} fill={color} radius={[4, 4, 0, 0]} />;
                            if (series.type === 'line') return <Line key={series.key} type="monotone" dataKey={series.key} stroke={color} strokeWidth={3} dot={{ r: 4 }} />;
                            if (series.type === 'area') return <Area key={series.key} type="monotone" dataKey={series.key} fill={color} stroke={color} fillOpacity={0.3} />;
                            return null;
                        })}
                    </ComposedChart>
                );
            case 'bar':
                return (
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey={xKey} stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', color: '#f3f4f6' }} />
                        <Legend />
                        <Bar dataKey={yKey} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                );
            case 'line':
                return (
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey={xKey} stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', color: '#f3f4f6' }} />
                        <Legend />
                        <Line type="monotone" dataKey={yKey} stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                    </LineChart>
                );
            case 'pie':
                return (
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey={yKey}
                            nameKey={xKey}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', color: '#f3f4f6' }} />
                        <Legend />
                    </PieChart>
                );
            default:
                return <div className="text-white">Unsupported chart type: {type}</div>;
        }
    };

    return (
        <div className="w-full h-80 bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700 shadow-lg">
            {title && <h3 className="text-xl font-semibold text-white mb-6">{title}</h3>}
            <ResponsiveContainer width="100%" height="85%">
                {renderChart()}
            </ResponsiveContainer>
        </div>
    );
}

import React, { useState, useEffect } from 'react';
import { CopilotKit } from "@copilotkit/react-core";
import { CopilotPopup } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";
import WorkoutForm from './components/WorkoutForm';
import WorkoutList from './components/WorkoutList';
import WorkoutCard from './components/WorkoutCard';
import DynamicUI from './components/DynamicUI';
import DynamicChart from './components/DynamicChart';
import { useCopilotReadable, useCopilotAction, useRenderToolCall } from "@copilotkit/react-core";

function WorkoutTracker() {
    const [workouts, setWorkouts] = useState([]);
    const [uiBlocks, setUiBlocks] = useState([
        { id: 'default-form', type: 'workout-form' },
        { id: 'default-list', type: 'workout-list' }
    ]);

    const fetchWorkouts = async () => {
        try {
            const response = await fetch('/api/workouts');
            const data = await response.json();
            setWorkouts(data);
        } catch (error) {
            console.error('Error fetching workouts:', error);
        }
    };

    useEffect(() => {
        fetchWorkouts();
    }, []);

    useCopilotReadable({
        description: "The current list of workouts",
        value: workouts,
    });

    useRenderToolCall({
        name: "showWorkout",
        description: "Show a workout card in the chat. Use this when the user asks to see a specific workout or when you want to propose a workout.",
        parameters: [
            {
                name: "name",
                type: "string",
                description: "Name of the workout",
                required: true
            },
            {
                name: "date",
                type: "string",
                description: "Date of the workout (YYYY-MM-DD)",
                required: true
            },
            {
                name: "duration",
                type: "number",
                description: "Duration in minutes",
                required: true
            },
            {
                name: "description",
                type: "string",
                description: "Description of the workout",
                required: false
            }
        ],
        render: ({ status, args }) => {
            if (status === 'inProgress') {
                return <div className="text-slate-400">Loading workout...</div>;
            } else {
                return <WorkoutCard workout={args} />;
            }
        }
    });

    useCopilotAction({
        name: "addUIBlock",
        description: "Add a UI block to the main view. You can add standard components, custom HTML with Tailwind, or Charts.",
        parameters: [
            {
                name: "type",
                type: "string",
                description: "Type of block: 'workout-form', 'workout-list', 'custom-html', or 'chart'",
                required: true
            },
            {
                name: "html",
                type: "string",
                description: "HTML content (only for 'custom-html'). Use Tailwind CSS classes for styling (e.g., 'bg-slate-800 p-4 rounded-lg'). Do NOT use inline styles unless necessary.",
                required: false
            },
            {
                name: "chartType",
                type: "string",
                description: "Type of chart (only for 'chart'): 'bar', 'line', 'pie', 'composed'",
                required: false
            },
            {
                name: "chartData",
                type: "string",
                description: "JSON stringified array of data objects for the chart (only for 'chart')",
                required: false
            },
            {
                name: "xKey",
                type: "string",
                description: "Key for X-axis data (only for 'chart')",
                required: false
            },
            {
                name: "yKey",
                type: "string",
                description: "Key for Y-axis data (only for 'chart'). Ignored if chartType is 'composed'.",
                required: false
            },
            {
                name: "chartConfig",
                type: "string",
                description: "JSON stringified array of series configuration for 'composed' charts. Each object should have 'key' (data key), 'type' ('bar', 'line', 'area'), and optional 'color'. Example: '[{\"key\":\"calories\",\"type\":\"bar\",\"color\":\"#8884d8\"}, {\"key\":\"duration\",\"type\":\"line\",\"color\":\"#82ca9d\"}]'",
                required: false
            },
            {
                name: "title",
                type: "string",
                description: "Title for the block (optional)",
                required: false
            },
            {
                name: "position",
                type: "string",
                description: "Position to add: 'top', 'bottom', or index number. Default is 'top'.",
                required: false
            }
        ],
        handler: async ({ type, html, chartType, chartData, xKey, yKey, chartConfig, title, position }) => {
            const newBlock = {
                id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                type,
                html,
                title,
                chartType,
                chartData: chartData ? JSON.parse(chartData) : [],
                xKey,
                yKey,
                chartConfig: chartConfig ? JSON.parse(chartConfig) : []
            };
            
            setUiBlocks(prev => {
                const newBlocks = [...prev];
                if (position === 'bottom') {
                    newBlocks.push(newBlock);
                } else if (typeof position === 'number') {
                    newBlocks.splice(position, 0, newBlock);
                } else {
                    newBlocks.unshift(newBlock); // Default to top
                }
                return newBlocks;
            });
            return "UI block added successfully";
        }
    });

    useCopilotAction({
        name: "removeUIBlock",
        description: "Remove a UI block by ID or type.",
        parameters: [
            {
                name: "id",
                type: "string",
                description: "ID of the block to remove",
                required: false
            },
            {
                name: "type",
                type: "string",
                description: "Type of block to remove (removes all of this type if id not specified)",
                required: false
            }
        ],
        handler: async ({ id, type }) => {
            setUiBlocks(prev => prev.filter(block => {
                if (id) return block.id !== id;
                if (type) return block.type !== type;
                return true;
            }));
            return "UI block(s) removed successfully";
        }
    });

    useCopilotAction({
        name: "resetUI",
        description: "Reset the UI to the default state (Form and List).",
        handler: async () => {
            setUiBlocks([
                { id: 'default-form', type: 'workout-form' },
                { id: 'default-list', type: 'workout-list' }
            ]);
            return "UI reset to default";
        }
    });

    useCopilotAction({
        name: "clearUI",
        description: "Clear all UI blocks.",
        handler: async () => {
            setUiBlocks([]);
            return "UI cleared";
        }
    });

    useCopilotAction({
        name: "getWorkouts",
        description: "Get a list of workouts",
        handler: async ({ name, limit }) => {
            await fetchWorkouts();
            return workouts;
        }
    });

    useCopilotAction({
        name: "addWorkout",
        description: "Add a new workout",
        handler: async (workout) => {
            await fetchWorkouts();
            return "Workout added successfully";
        }
    });

    useCopilotAction({
        name: "deleteWorkout",
        description: "Delete a workout",
        handler: async ({ id }) => {
            await fetchWorkouts();
            return "Workout deleted successfully";
        }
    });

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
            <header className="max-w-6xl mx-auto text-center mb-12">
                <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent flex items-center justify-center gap-4">
                    <span className="text-5xl">🏋️</span>
                    Workout Tracker
                </h1>
                <p className="text-slate-400 text-lg font-light">Registra y gestiona tus entrenamientos</p>
            </header>

            <main className="max-w-6xl mx-auto space-y-8">
                {uiBlocks.map(block => {
                    if (block.type === 'workout-form') {
                        return <WorkoutForm key={block.id} onWorkoutAdded={fetchWorkouts} />;
                    }
                    if (block.type === 'workout-list') {
                        return (
                            <WorkoutList
                                key={block.id}
                                workouts={workouts}
                                onWorkoutDeleted={fetchWorkouts}
                                onWorkoutUpdated={fetchWorkouts}
                            />
                        );
                    }
                    if (block.type === 'chart') {
                        return (
                            <div key={block.id} className="relative group">
                                <button 
                                    onClick={() => setUiBlocks(prev => prev.filter(b => b.id !== block.id))}
                                    className="absolute top-4 right-4 z-10 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    ✕
                                </button>
                                <DynamicChart 
                                    type={block.chartType} 
                                    data={block.chartData} 
                                    xKey={block.xKey} 
                                    yKey={block.yKey} 
                                    title={block.title} 
                                    chartConfig={block.chartConfig}
                                />
                            </div>
                        );
                    }
                    if (block.type === 'custom-html') {
                        return (
                            <div key={block.id} className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700 shadow-lg relative group">
                                <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
                                    <h2 className="text-xl font-semibold text-white">{block.title || 'Custom UI'}</h2>
                                    <button 
                                        onClick={() => setUiBlocks(prev => prev.filter(b => b.id !== block.id))}
                                        className="text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-700 transition-colors"
                                    >
                                        Cerrar
                                    </button>
                                </div>
                                <DynamicUI html={block.html} />
                            </div>
                        );
                    }
                    return null;
                })}
            </main>

            <CopilotPopup
                instructions="You are a helpful fitness assistant with full control over the UI. You can add, remove, and reorder UI components. You can show the standard 'workout-form' and 'workout-list', or create 'custom-html' blocks using Tailwind CSS classes, or 'chart' blocks using Recharts. When the user asks to see something, construct the UI dynamically. Use 'chart' type for visualizations (bar, line, pie). Use 'custom-html' for other content, styling it with Tailwind CSS (e.g., 'bg-slate-800 p-4 rounded-lg')."
                labels={{
                    title: "Workout Assistant",
                    initial: "Hi! I can customize this interface for you. Try saying 'Show me a pie chart of my workout types'."
                }}
            />
        </div>
    );
}

export default function App() {
    return (
        <CopilotKit runtimeUrl="/api/copilotkit">
            <WorkoutTracker />
        </CopilotKit>
    );
}

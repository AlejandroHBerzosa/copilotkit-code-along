import 'dotenv/config';
import express from 'express';
import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;
const WORKOUTS_FILE = join(__dirname, 'data', 'workouts.json');

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Helper functions for file operations
async function readWorkouts() {
    try {
        const data = await readFile(WORKOUTS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

async function writeWorkouts(workouts) {
    await writeFile(WORKOUTS_FILE, JSON.stringify(workouts, null, 2));
}

// API Routes

// GET all workouts
app.get('/api/workouts', async (req, res) => {
    try {
        const workouts = await readWorkouts();
        res.json(workouts);
    } catch (error) {
        res.status(500).json({ error: 'Error reading workouts' });
    }
});

// GET single workout
app.get('/api/workouts/:id', async (req, res) => {
    try {
        const workouts = await readWorkouts();
        const workout = workouts.find(w => w.id === req.params.id);

        if (!workout) {
            return res.status(404).json({ error: 'Workout not found' });
        }

        res.json(workout);
    } catch (error) {
        res.status(500).json({ error: 'Error reading workout' });
    }
});

// POST new workout
app.post('/api/workouts', async (req, res) => {
    try {
        const { name, date, duration, description } = req.body;

        if (!name || !date || !duration) {
            return res.status(400).json({ error: 'Name, date, and duration are required' });
        }

        const workouts = await readWorkouts();
        const newWorkout = {
            id: Date.now().toString(),
            name,
            date,
            duration: parseInt(duration),
            description: description || ''
        };

        workouts.push(newWorkout);
        await writeWorkouts(workouts);

        res.status(201).json(newWorkout);
    } catch (error) {
        res.status(500).json({ error: 'Error creating workout' });
    }
});

// PUT update workout
app.put('/api/workouts/:id', async (req, res) => {
    try {
        const workouts = await readWorkouts();
        const index = workouts.findIndex(w => w.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({ error: 'Workout not found' });
        }

        const { name, date, duration, description } = req.body;

        workouts[index] = {
            ...workouts[index],
            name: name || workouts[index].name,
            date: date || workouts[index].date,
            duration: duration ? parseInt(duration) : workouts[index].duration,
            description: description !== undefined ? description : workouts[index].description
        };

        await writeWorkouts(workouts);
        res.json(workouts[index]);
    } catch (error) {
        res.status(500).json({ error: 'Error updating workout' });
    }
});

// DELETE workout
app.delete('/api/workouts/:id', async (req, res) => {
    try {
        const workouts = await readWorkouts();
        const filteredWorkouts = workouts.filter(w => w.id !== req.params.id);

        if (workouts.length === filteredWorkouts.length) {
            return res.status(404).json({ error: 'Workout not found' });
        }

        await writeWorkouts(filteredWorkouts);
        res.json({ message: 'Workout deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting workout' });
    }
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🏋️  Workout Tracker server running on http://localhost:${PORT}`);
});

// CopilotKit Integration
import { CopilotRuntime } from "@copilotkit/runtime";
import { GoogleGenerativeAIAdapter } from "@copilotkit/runtime";
import { copilotRuntimeNodeHttpEndpoint } from "@copilotkit/runtime";

console.log("Google API Key present:", !!process.env.GOOGLE_API_KEY);

const serviceAdapter = new GoogleGenerativeAIAdapter({
    model: "gemini-2.0-flash",
    apiKey: process.env.GOOGLE_API_KEY
});

const runtime = new CopilotRuntime({
    serviceAdapter,
    actions: [
        {
            name: "getWorkouts",
            description: "Get a list of workouts, optionally filtered by date range or name",
            parameters: [
                {
                    name: "name",
                    type: "string",
                    description: "Filter by workout name (partial match)",
                    required: false
                },
                {
                    name: "limit",
                    type: "number",
                    description: "Limit the number of results",
                    required: false
                }
            ],
            handler: async ({ name, limit }) => {
                let workouts = await readWorkouts();
                if (name) {
                    workouts = workouts.filter(w => w.name.toLowerCase().includes(name.toLowerCase()));
                }
                if (limit) {
                    workouts = workouts.slice(0, limit);
                }
                return workouts;
            }
        },
        {
            name: "addWorkout",
            description: "Add a new workout log",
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
                    description: "Optional description or notes about the workout",
                    required: false
                }
            ],
            handler: async ({ name, date, duration, description }) => {
                const workouts = await readWorkouts();
                const newWorkout = {
                    id: Date.now().toString(),
                    name,
                    date,
                    duration: parseInt(duration),
                    description: description || ''
                };
                workouts.push(newWorkout);
                await writeWorkouts(workouts);
                return newWorkout;
            }
        },
        {
            name: "deleteWorkout",
            description: "Delete a workout by ID",
            parameters: [
                {
                    name: "id",
                    type: "string",
                    description: "The ID of the workout to delete",
                    required: true
                }
            ],
            handler: async ({ id }) => {
                const workouts = await readWorkouts();
                const filteredWorkouts = workouts.filter(w => w.id !== id);
                if (workouts.length === filteredWorkouts.length) {
                    throw new Error("Workout not found");
                }
                await writeWorkouts(filteredWorkouts);
                return { success: true };
            }
        }
    ]
});

app.use("/api/copilotkit", (req, res, next) => {
    const handler = copilotRuntimeNodeHttpEndpoint({
        endpoint: "/api/copilotkit",
        runtime,
        serviceAdapter,
    });
    return handler(req, res, next);
});

# Workout Tracker with CopilotKit & Generative UI

A modern workout tracking application that leverages **CopilotKit** and **Google Gemini 2.0** to provide a fully **Generative UI**. The AI assistant can not only answer questions but also dynamically build, modify, and style the user interface in real-time.

## 🚀 Features

### Core Functionality
-   **Workout Logging**: Add, edit, and delete workouts.
-   **Data Persistence**: Simple JSON-based storage for easy setup.
-   **Responsive Design**: Built with Tailwind CSS v4 for a modern, dark-themed aesthetic.

### 🤖 Generative UI (AI Features)
-   **Dynamic Dashboard**: The AI can create custom dashboards on the fly.
-   **Visualizations**: Ask for charts (Bar, Line, Pie, Composed) and the AI will generate them using Recharts.
-   **Custom UI Blocks**: The AI can generate raw HTML/CSS components to display summaries, tips, or custom views.
-   **Full Control**: The AI can add, remove, and reorder UI elements based on user intent.

## 🛠️ Tech Stack

-   **Frontend**: React 18, Vite
-   **Backend**: Node.js, Express
-   **AI Framework**: CopilotKit (`@copilotkit/react-core`, `@copilotkit/react-ui`, `@copilotkit/runtime`)
-   **LLM**: Google Gemini 2.0 Flash
-   **Styling**: Tailwind CSS v4
-   **Charts**: Recharts

## 📦 Installation

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd copilotkit-code-along
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory and add your Google Generative AI API key:
    ```env
    GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here
    ```

## 🏃‍♂️ Running the App

Start both the backend and frontend servers concurrently:

```bash
npm run dev
```

-   **Frontend**: `http://localhost:5173`
-   **Backend**: `http://localhost:3000`

## 💡 Usage Examples

Open the Copilot Chat (bottom right) and try these prompts:

-   *"Show me a dashboard with my workout stats."*
-   *"Add a pie chart showing the distribution of my workout types."*
-   *"Create a composed chart comparing calories burned vs duration."*
-   *"Analyze my last 5 workouts and show me a summary."*
-   *"Change the dashboard to show a list of my cardio sessions."*

## 📂 Project Structure

-   `src/App.jsx`: Main application logic and Generative UI state manager (`uiBlocks`).
-   `src/components/`: React components (WorkoutForm, WorkoutList, DynamicChart, etc.).
-   `server.js`: Express server and CopilotKit Runtime configuration.
-   `data/workouts.json`: Local database file.
-   `.github/copilot-instructions.md`: System instructions for the AI agent.

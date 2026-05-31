# Master Thesis Submission

Visual Programming Interface for FEDT (Fabrication Experiment Design Toolkit)

## Project Structure

```
submission/
├── FEDT/           # Core FEDT library and experiment demonstrations
└── web_app/        # Visual editor web application
    ├── server/     # FastAPI backend server
    ├── client/     # React + Blockly frontend
    └── backend/    # Blockly compiler module
```

## Prerequisites

- **Python 3.8+** (for FEDT and backend server)
- **Node.js 16+** (for frontend application)
- **npm** (comes with Node.js)

## Installation

### 1. Install Frontend Dependencies

```bash
cd web_app
npm install
```

### 2. Install Backend Dependencies

```bash
cd web_app/server
pip install -r requirements.txt
```

## Running the Application

### Start the Development Server

From the `web_app` directory, run:

```bash
npm run dev
```

This command will:
- Start the **FastAPI backend** on `http://localhost:5000`
- Start the **React frontend** on `http://localhost:3000`

The application will automatically open in your default browser.

### Alternative: Run Backend and Frontend Separately

If you prefer to run them separately:

**Backend (Terminal 1):**
```bash
cd web_app/server
python main.py
```

**Frontend (Terminal 2):**
```bash
cd web_app/client
npm run dev
```

## Using the Visual Editor

1. **Open the application** at `http://localhost:3000`
2. **Drag blocks** from the palette to the workspace
3. **Connect blocks** to build your experiment
4. **View generated code** in the Code panel
5. **Click "Evaluate"** to preview design tables and flowcharts
6. **Click "Execute"** to run the experiment interactively

## Project Components

### FEDT Library
Core Python library for designing and executing fabrication experiments. Located in the `FEDT/` directory.

### Web Application
Visual block-based interface for FEDT built with:
- **Frontend:** React + TypeScript + Blockly
- **Backend:** FastAPI + Python
- **Code Generation:** Custom Python generator for Blockly blocks
- **Execution:** Dynamic module loading with SSE streaming for interactive experiments

## License

This is academic research software submitted as part of a Master's thesis.

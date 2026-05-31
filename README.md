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
- Start the **React frontend** on `http://localhost:3001`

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

1. **Open the application** at `http://localhost:3001`
2. **Drag blocks** from the palette to the workspace
3. **Connect blocks** to build your experiment
4. **View generated code** in the Code panel
5. **Click "Evaluate"** to preview design tables and flowcharts
6. **Click "Execute"** to run the experiment interactively

## Running FEDT Examples

To run standalone FEDT experiment demonstrations:

```bash
cd FEDT
python demo_circwood_ours.py
```

Available demonstrations include:
- `demo_circwood_ours.py` - Material and grain direction experiment
- `demo_blowfab_ours.py` - Incision pattern experiment
- `demo_trilaterate_ours.py` - Placement response experiment
- `demo_gid_ours.py` - Material and lighting experiment
- And 18+ more examples

## Project Components

### FEDT Library
Core Python library for designing and executing fabrication experiments. Located in the `FEDT/` directory.

### Web Application
Visual block-based interface for FEDT built with:
- **Frontend:** React + TypeScript + Blockly
- **Backend:** FastAPI + Python
- **Code Generation:** Custom Python generator for Blockly blocks
- **Execution:** Dynamic module loading with SSE streaming for interactive experiments

## Troubleshooting

**Port already in use:**
- Frontend default: `http://localhost:3001`
- Backend default: `http://localhost:5000`
- Check if these ports are available or modify in the configuration files

**Missing dependencies:**
```bash
# Reinstall frontend dependencies
cd web_app
npm install

# Reinstall backend dependencies
cd web_app/server
pip install -r requirements.txt
```

## License

This is academic research software submitted as part of a Master's thesis.

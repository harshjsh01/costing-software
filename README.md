# Manufacturing Cost Engine (Costing Software)

A sophisticated manufacturing cost analysis tool that enables users to upload Excel-based cost sheets, perform detailed financial analysis, and interact with data through an AI-powered chatbot.

## 🚀 Key Features

-   **Excel Data Processing**: Seamlessly upload and parse complex manufacturing cost sheets.
-   **Cost Analysis Dashboard**: Visualize Fixed vs. Variable costs and monthly trends.
-   **AI Chatbot Integration**: Query your financial data in natural language (powered by **Google Gemini 1.5 Flash**).
-   **Custom Exports**: Generate professional Excel reports and PowerPoint presentations of your cost analysis.
-   **Hindi & Hinglish Support**: Localized support for multi-lingual queries.

## 🛠️ Tech Stack

-   **Frontend**: React, Vite, Tailwind CSS, Recharts (for visualization).
-   **Backend**: FastAPI, Python, Pandas/Openpyxl (for Excel processing).
-   **AI Layer**: Google Gemini API.
-   **Styling**: Modern, premium UI with glassmorphism and smooth animations.

## ⚙️ Getting Started

### 1. Backend Setup
1.  Navigate to the `/backend` directory.
2.  Create a virtual environment:
    ```bash
    python -m venv .venv
    source .venv/bin/activate  # On Windows: .venv\Scripts\activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Run the server:
    ```bash
    uvicorn main:app --reload
    ```

### 2. Frontend Setup
1.  Navigate to the `/frontend` directory.
2.  Install packages:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

## 🤝 Contributing
Feel free to fork this project and submit pull requests for any features or bug fixes.

## 📄 License
*Specify your license here (e.g., MIT).*

from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from services.excel_processor import process_excel_file

app = FastAPI()

# Enable CORS for MVP
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global store for the latest analyzed data (For MVP Chatbot)
LATEST_ANALYSIS = {}

class ChatRequest(BaseModel):
    query: str

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Manufacturing Cost Engine Running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    result = await process_excel_file(file)
    if "error" not in result:
        global LATEST_ANALYSIS
        LATEST_ANALYSIS = result
    return result

@app.post("/chat")
def chat_endpoint(request: ChatRequest):
    query = request.query.lower()
    
    if not LATEST_ANALYSIS:
        return {"answer": "Please upload a cost sheet first so I can analyze your data."}
    
    summary = LATEST_ANALYSIS.get('summary', {})
    fixed = summary.get('total_fixed_cost', 0)
    variable = summary.get('total_variable_cost', 0)
    total = fixed + variable
    
    # Simple Rule-Based Logic (MVP)
    if "total" in query and "cost" in query:
        return {"answer": f"The total cost is ₹{total:,.2f}."}
    
    if "fixed" in query:
        return {"answer": f"The total Fixed Cost is ₹{fixed:,.2f}."}
        
    if "variable" in query:
        return {"answer": f"The total Variable Cost is ₹{variable:,.2f}."}
        
    if "summary" in query or "overview" in query:
        return {"answer": f"Here is the summary:\nFixed: ₹{fixed:,.2f}\nVariable: ₹{variable:,.2f}\nTotal: ₹{total:,.2f}"}

    if "trend" in query:
        return {"answer": "You can view the monthly trends in the Dashboard chart. It shows how costs fluctuate over time."}

    return {"answer": "I can help you with questions like 'What is the total cost?', 'Show fixed costs', or 'Give me a summary'."}

from fastapi.responses import StreamingResponse
from services.export_service import generate_excel, generate_ppt

from typing import Optional

class ExportRequest(BaseModel):
    type: str # 'excel' or 'ppt'
    mode: str = 'custom' # 'custom' or 'trends'
    x_col: Optional[str] = None
    y_col: Optional[str] = None
    date_start: Optional[str] = None
    date_end: Optional[str] = None

@app.post("/export")
def export_data(request: ExportRequest):
    if not LATEST_ANALYSIS:
         return {"error": "No data available to export. Please upload a file first."}
    
    if request.mode == 'trends':
        if "monthly_trends" not in LATEST_ANALYSIS:
             return {"error": "Trend data not available."}
        
        data_to_export = LATEST_ANALYSIS["monthly_trends"]
        
        # Filter Logic (Same as frontend)
        if request.date_start or request.date_end:
            filtered = []
            for item in data_to_export:
                valid = True
                if request.date_start and item['Month'] < request.date_start: valid = False
                if request.date_end and item['Month'] > request.date_end: valid = False
                if valid: filtered.append(item)
            data_to_export = filtered
            
        filename_base = "Monthly_Trends"
        
        if request.type == 'excel':
            # Reorder columns for better Excel view
            final_data = []
            for item in data_to_export:
                final_data.append({
                    "Month": item.get("Month"),
                    "Fixed Costs": item.get("Fixed", 0),
                    "Variable Costs": item.get("Variable", 0)
                })
            stream = generate_excel(final_data)
        elif request.type == 'ppt':
            from services.export_service import generate_trends_ppt
            stream = generate_trends_ppt(data_to_export)
        else:
             return {"error": "Invalid export type"}
             
    else: # Custom Mode
        if "raw_data" not in LATEST_ANALYSIS:
             return {"error": "Raw data not available."}
             
        formatted_data = LATEST_ANALYSIS["raw_data"]
        
        # Filter Data based on Dates
        if request.date_start or request.date_end:
            import pandas as pd 
            df_temp = pd.DataFrame(formatted_data)
            if request.date_start:
                 df_temp = df_temp[df_temp['Month'] >= request.date_start]
            if request.date_end:
                 df_temp = df_temp[df_temp['Month'] <= request.date_end]
            formatted_data = df_temp.to_dict(orient='records')
        
        # Aggregate Data
        aggregated = {}
        target_x = request.x_col or 'Product Type'
        target_y = request.y_col or 'Amount'
        
        for row in formatted_data:
            key = str(row.get(target_x, 'Unknown'))
            val = float(row.get(target_y, 0) or 0)
            aggregated[key] = aggregated.get(key, 0) + val
            
        final_data = [{"name": k, "value": v} for k, v in aggregated.items()]
        filename_base = "Custom_Analysis"

        if request.type == 'excel':
            stream = generate_excel(final_data)
        elif request.type == 'ppt':
            stream = generate_ppt(final_data, target_x, target_y)
        else:
            return {"error": "Invalid export type"}

    ext = "xlsx" if request.type == 'excel' else "pptx"
    media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" if request.type == 'excel' else "application/vnd.openxmlformats-officedocument.presentationml.presentation"

    return StreamingResponse(
        stream, 
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename={filename_base}.{ext}"}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

import pandas as pd
import io
from fastapi import UploadFile
from datetime import datetime

def normalize_columns(df):
    """
    Heuristically maps columns to the standard schema: 
    ['Date', 'Expense_Head', 'Amount', 'Type']
    """
    df.columns = [str(col).strip() for col in df.columns] # Clean whitespace
    cols = {c.lower(): c for c in df.columns}
    
    mapping = {}
    
    # 1. Find Amount (Critical)
    amount_keywords = ['amount', 'cost', 'price', 'value', 'total']
    for kw in amount_keywords:
        match = next((c for c in cols if kw in c), None)
        if match:
            mapping[cols[match]] = 'Amount'
            del cols[match] # Consume
            break
            
    # 2. Find Type/Category
    type_keywords = ['type', 'category', 'cat', 'class', 'group', 'product type']
    for kw in type_keywords:
        match = next((c for c in cols if kw in c), None)
        if match:
            mapping[cols[match]] = 'Type'
            del cols[match]
            break
            
    # 3. Find Description/Head
    desc_keywords = ['description', 'expense', 'head', 'name', 'item', 'detail', 'particulars']
    for kw in desc_keywords:
        match = next((c for c in cols if kw in c), None)
        if match:
            mapping[cols[match]] = 'Expense_Head'
            del cols[match]
            break
            
    # 4. Find Date
    date_keywords = ['date', 'day', 'time', 'period']
    for kw in date_keywords:
        match = next((c for c in cols if kw in c), None)
        if match:
            mapping[cols[match]] = 'Date'
            del cols[match]
            break
            
    # Apply mapping
    df = df.rename(columns=mapping)
    return df

async def process_excel_file(file: UploadFile):
    try:
        contents = await file.read()
        df = pd.read_excel(io.BytesIO(contents))
        
        # Apply Smart Mapping
        df = normalize_columns(df)
        
        # Validation: Ensure critical 'Amount' column exists
        if 'Amount' not in df.columns:
             return {"error": f"Could not find an 'Amount' or 'Cost' column. Found: {list(df.columns)}"}
             
        # Defaults for missing mapped columns
        if 'Expense_Head' not in df.columns:
            df['Expense_Head'] = 'Unknown Item'
        
        if 'Type' not in df.columns:
             # Basic logic: If we have descriptions, maybe we can guess, but for now default to Fixed
             df['Type'] = 'Fixed'
             
        if 'Date' not in df.columns:
            df['Date'] = datetime.now()
            
        # Post-Processing Logic for specific logic (like the user's Product_Costing_Sheet)
        # If 'Type' contains 'Bought-In', map to Variable
        if df['Type'].dtype == object:
             df['Type'] = df['Type'].apply(lambda x: 'Variable' if str(x).lower() in ['bought-in', 'raw material', 'variable'] else 'Fixed')

        
        # Clean data: Ensure 'Amount' is numeric
        df['Amount'] = pd.to_numeric(df['Amount'], errors='coerce').fillna(0)
        
        # Calculate Totals
        total_fixed = df[df['Type'] == 'Fixed']['Amount'].sum()
        total_variable = df[df['Type'] == 'Variable']['Amount'].sum()
        
        # Monthly Trends
        # Ensure Date is datetime
        df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
        # Fill missing dates with today if needed, or drop
        df['Date'] = df['Date'].fillna(datetime.now())
        
        df['Month'] = df['Date'].dt.strftime('%Y-%m')
        
        monthly_trends = df.groupby(['Month', 'Type'])['Amount'].sum().unstack(fill_value=0).reset_index()
        monthly_trends_list = monthly_trends.to_dict(orient='records')
        
        return {
            "summary": {
                "total_fixed_cost": float(total_fixed),
                "total_variable_cost": float(total_variable)
            },
            "monthly_trends": monthly_trends_list,
            "raw_data": df.fillna('').to_dict(orient='records')
        }
    except Exception as e:
        return {"error": f"Processing error: {str(e)}"}

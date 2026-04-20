import pandas as pd
import random
from datetime import datetime, timedelta
import os

# Create dummy data
data = []
start_date = datetime(2023, 1, 1)

for i in range(50):
    date = start_date + timedelta(days=random.randint(0, 365))
    amount = random.randint(100, 5000)
    cost_type = random.choice(['Fixed', 'Variable'])
    head = f"Expense_{i}"
    
    data.append({
        "Date": date,
        "Expense_Head": head,
        "Amount": amount,
        "Type": cost_type
    })

# Ensure backend directory exists
if not os.path.exists('backend'):
    os.makedirs('backend')

df = pd.DataFrame(data)
df.to_excel("backend/sample_data.xlsx", index=False)
print("Sample file created at backend/sample_data.xlsx")

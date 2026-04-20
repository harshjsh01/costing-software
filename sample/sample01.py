import pandas as pd
import random

# 1. Define the Data
data = [
    ["ST01", "Steel Beam (H-Section)", "Units", "Bought-In", 250.00, 12, 1.00, 3300.00],
    ["ST02", "Steel Studs 10ft", "Units", "Bought-In", 12.50, 200, 0.95, 2894.74],
    ["WD01", "Plywood Sheets 4x8", "Sheets", "Bought-In", 45.00, 150, 0.90, 8250.00],
    ["WD02", "2x4 Timber Framing", "Units", "Bought-In", 8.00, 300, 0.90, 2933.33],
    ["CN01", "Concrete Mix", "Bags", "Bought-In", 6.50, 100, 0.95, 752.63],
    ["RF01", "Roof Shingles", "Bundles", "Bought-In", 35.00, 50, 0.90, 2138.89],
    ["RF02", "Roof Underlayment", "Rolls", "Bought-In", 40.00, 10, 0.95, 463.16],
    ["WN01", "Double Pane Window (L)", "Units", "Manufactured", 350.00, 6, 1.00, 2415.00],
    ["WN02", "Double Pane Window (S)", "Units", "Manufactured", 220.00, 8, 1.00, 1936.00],
    ["DR01", "Exterior Door (Steel)", "Units", "Bought-In", 400.00, 2, 1.00, 880.00],
    ["DR02", "Interior Door (Wood)", "Units", "Bought-In", 120.00, 8, 1.00, 1056.00],
    ["FL01", "Hardwood Flooring", "SqFt", "Bought-In", 5.50, 1200, 0.90, 8066.67],
    ["FL02", "Ceramic Tile", "SqFt", "Bought-In", 3.00, 300, 0.95, 1042.11],
    ["PL01", "Copper Pipe 1/2 inch", "Feet", "Bought-In", 2.50, 200, 0.95, 631.58],
    ["PL02", "PVC Pipe 4 inch", "Feet", "Bought-In", 3.00, 100, 0.95, 347.37],
    ["EL01", "Romex Wire 14/2", "Rolls", "Bought-In", 120.00, 10, 0.90, 1600.00],
    ["EL02", "Electrical Outlet Box", "Units", "Bought-In", 2.50, 50, 1.00, 137.50],
    ["EL03", "Light Switches", "Units", "Bought-In", 3.00, 30, 1.00, 99.00],
    ["EL04", "LED Recessed Lights", "Units", "Bought-In", 15.00, 40, 1.00, 660.00],
    ["IN01", "Fiberglass Insulation", "Rolls", "Bought-In", 45.00, 40, 1.00, 1980.00],
    ["DW01", "Drywall Sheets 4x8", "Sheets", "Bought-In", 12.00, 150, 0.90, 2200.00],
    ["PT01", "Interior Paint (White)", "Gallons", "Bought-In", 35.00, 20, 1.00, 770.00],
    ["PT02", "Exterior Paint (Blue)", "Gallons", "Bought-In", 45.00, 15, 1.00, 742.50],
    ["PT03", "Primer", "Gallons", "Bought-In", 25.00, 15, 1.00, 412.50],
    ["HV01", "HVAC Unit (3 Ton)", "Units", "Bought-In", 2500.00, 1, 1.00, 3000.00],
    ["HV02", "Ductwork Sheet Metal", "SqFt", "Bought-In", 4.00, 300, 0.90, 1466.67],
    ["LB01", "Labor - Carpenter", "Hours", "Service", 45.00, 120, 1.00, 5940.00],
    ["LB02", "Labor - Electrician", "Hours", "Service", 65.00, 60, 1.00, 4290.00],
    ["LB03", "Labor - Plumber", "Hours", "Service", 60.00, 50, 1.00, 3300.00],
    ["LB04", "Labor - Painter", "Hours", "Service", 40.00, 80, 1.00, 3520.00],
    ["LB05", "Labor - General", "Hours", "Service", 30.00, 100, 1.00, 3300.00],
    ["FX01", "Kitchen Sink (SS)", "Units", "Bought-In", 250.00, 1, 1.00, 275.00],
    ["FX02", "Bathroom Vanity", "Units", "Manufactured", 400.00, 2, 1.00, 880.00],
    ["FX03", "Toilet", "Units", "Bought-In", 150.00, 2, 1.00, 330.00],
    ["FX04", "Shower Unit", "Units", "Bought-In", 600.00, 2, 1.00, 1320.00],
    ["CB01", "Kitchen Cabinets", "Set", "Manufactured", 3500.00, 1, 1.00, 3850.00],
    ["CT01", "Granite Countertop", "SqFt", "Bought-In", 60.00, 40, 0.90, 2933.33],
    ["AP01", "Refrigerator", "Units", "Bought-In", 1200.00, 1, 1.00, 1320.00],
    ["AP02", "Oven / Range", "Units", "Bought-In", 900.00, 1, 1.00, 990.00],
    ["AP03", "Dishwasher", "Units", "Bought-In", 600.00, 1, 1.00, 660.00],
    ["SC01", "Wood Screws (Box)", "Box", "Bought-In", 15.00, 20, 1.00, 330.00],
    ["SC02", "Drywall Screws (Box)", "Box", "Bought-In", 12.00, 25, 1.00, 330.00],
    ["AD01", "Construction Glue", "Tubes", "Bought-In", 5.00, 50, 1.00, 275.00],
    ["AD02", "Silicone Sealant", "Tubes", "Bought-In", 6.00, 20, 1.00, 132.00],
    ["TR01", "Baseboard Trim", "Feet", "Bought-In", 1.50, 400, 0.90, 733.33],
    ["TR02", "Crown Molding", "Feet", "Bought-In", 2.50, 200, 0.90, 611.11],
    ["HD01", "Door Handles", "Units", "Bought-In", 25.00, 10, 1.00, 275.00],
    ["HD02", "Cabinet Pulls", "Units", "Bought-In", 5.00, 30, 1.00, 165.00],
    ["MSC1", "Waste Disposal Fee", "Units", "Service", 500.00, 1, 1.00, 550.00],
    ["MSC2", "Permits & Inspection", "Units", "Service", 1200.00, 1, 1.00, 1320.00]
]

# 2. Create DataFrame
columns = ["Stock Code", "Description", "UOM", "Product Type", "Component Cost", "Input Quantity", "Yield", "What-If Cost"]
df = pd.DataFrame(data, columns=columns)

# 3. Calculate Columns based on the logic in your image
# Product Cost = (Component Cost * Input Quantity) / Yield
df["Product Cost"] = (df["Component Cost"] * df["Input Quantity"]) / df["Yield"]

# Component % = Individual Product Cost / Total Product Cost
total_product_cost = df["Product Cost"].sum()
df["Component %"] = (df["Product Cost"] / total_product_cost)

# % Cost Variance = (What-If Cost - Product Cost) / Product Cost
df["% Cost Variance"] = (df["What-If Cost"] - df["Product Cost"]) / df["Product Cost"]

# 4. Reorder Columns to match your image exactly
df = df[[
    "Stock Code", "Description", "UOM", "Product Type", 
    "Component Cost", "Input Quantity", "Yield", 
    "Product Cost", "Component %", "What-If Cost", "% Cost Variance"
]]

# 5. Format the percentage and float columns for display (Optional for CSV, helpful for Excel)
# Note: In raw Excel, it's better to keep them as numbers and format via the Cell Styles, 
# but here I round them for cleaner viewing.
df = df.round(2)

# 6. Export
df.to_csv("Product_Costing_Sheet.csv", index=False)
df.to_excel("Product_Costing_Sheet.xlsx", index=False)

print("Files generated successfully.")
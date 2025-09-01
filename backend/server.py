from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date
import os
from motor.motor_asyncio import AsyncIOMotorClient
import uuid

app = FastAPI(title="Expense Tracker API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.expense_tracker

# Pydantic models
class ExpenseCreate(BaseModel):
    amount: float = Field(..., gt=0, description="Expense amount must be positive")
    category: str = Field(..., description="Expense category")
    description: str = Field(..., min_length=1, description="Expense description")
    date: str = Field(..., description="Expense date in YYYY-MM-DD format")

class ExpenseUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    description: Optional[str] = Field(None, min_length=1)
    date: Optional[str] = None

class Expense(BaseModel):
    id: str = Field(..., description="Unique expense ID")
    amount: float
    category: str
    description: str
    date: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class BudgetCreate(BaseModel):
    category: str = Field(..., description="Budget category")
    amount: float = Field(..., gt=0, description="Budget amount must be positive")
    month: str = Field(..., description="Budget month in YYYY-MM format")

class Budget(BaseModel):
    id: str
    category: str
    amount: float
    month: str
    created_at: datetime
    updated_at: datetime

class RecurringExpenseCreate(BaseModel):
    amount: float = Field(..., gt=0)
    category: str
    description: str
    frequency: str = Field(..., description="daily, weekly, monthly")
    start_date: str
    end_date: Optional[str] = None

class RecurringExpense(BaseModel):
    id: str
    amount: float
    category: str
    description: str
    frequency: str
    start_date: str
    end_date: Optional[str]
    is_active: bool
    created_at: datetime

# Helper functions
def prepare_for_mongo(data):
    """Prepare data for MongoDB storage"""
    if isinstance(data, dict):
        # Convert datetime objects to ISO strings
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, date):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    """Parse data from MongoDB"""
    if item and isinstance(item, dict):
        # Remove MongoDB _id field
        if '_id' in item:
            del item['_id']
        
        # Convert ISO strings back to datetime objects where needed
        for key in ['created_at', 'updated_at']:
            if key in item and isinstance(item[key], str):
                try:
                    item[key] = datetime.fromisoformat(item[key])
                except ValueError:
                    pass
    return item

# API Routes

@app.get("/")
async def root():
    return {"message": "Expense Tracker API is running!", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    try:
        # Test database connection
        await db.list_collection_names()
        return {"status": "healthy", "database": "connected", "timestamp": datetime.now()}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database connection failed: {str(e)}")

# Expense endpoints
@app.post("/api/expenses", response_model=Expense)
async def create_expense(expense: ExpenseCreate):
    try:
        expense_data = {
            "id": str(uuid.uuid4()),
            "amount": expense.amount,
            "category": expense.category,
            "description": expense.description,
            "date": expense.date,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        
        # Prepare for MongoDB
        mongo_data = prepare_for_mongo(expense_data.copy())
        result = await db.expenses.insert_one(mongo_data)
        
        if result.inserted_id:
            return Expense(**expense_data)
        else:
            raise HTTPException(status_code=500, detail="Failed to create expense")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating expense: {str(e)}")

@app.get("/api/expenses", response_model=List[Expense])
async def get_expenses(
    category: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    limit: int = 100,
    skip: int = 0
):
    try:
        # Build query filters
        query = {}
        if category:
            query["category"] = category
        if start_date:
            query["date"] = {"$gte": start_date}
        if end_date:
            if "date" in query:
                query["date"]["$lte"] = end_date
            else:
                query["date"] = {"$lte": end_date}
        
        # Get expenses from database
        cursor = db.expenses.find(query).sort("created_at", -1).skip(skip).limit(limit)
        expenses = await cursor.to_list(length=None)
        
        # Parse and return expenses
        return [Expense(**parse_from_mongo(expense)) for expense in expenses]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching expenses: {str(e)}")

@app.get("/api/expenses/{expense_id}", response_model=Expense)
async def get_expense(expense_id: str):
    try:
        expense = await db.expenses.find_one({"id": expense_id})
        if not expense:
            raise HTTPException(status_code=404, detail="Expense not found")
        
        return Expense(**parse_from_mongo(expense))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching expense: {str(e)}")

@app.put("/api/expenses/{expense_id}", response_model=Expense)
async def update_expense(expense_id: str, expense_update: ExpenseUpdate):
    try:
        # Check if expense exists
        existing_expense = await db.expenses.find_one({"id": expense_id})
        if not existing_expense:
            raise HTTPException(status_code=404, detail="Expense not found")
        
        # Prepare update data
        update_data = expense_update.dict(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.now()
            mongo_update = prepare_for_mongo(update_data.copy())
            
            # Update expense
            result = await db.expenses.update_one(
                {"id": expense_id},
                {"$set": mongo_update}
            )
            
            if result.modified_count == 1:
                updated_expense = await db.expenses.find_one({"id": expense_id})
                return Expense(**parse_from_mongo(updated_expense))
            else:
                raise HTTPException(status_code=500, detail="Failed to update expense")
        else:
            return Expense(**parse_from_mongo(existing_expense))
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating expense: {str(e)}")

@app.delete("/api/expenses/{expense_id}")
async def delete_expense(expense_id: str):
    try:
        result = await db.expenses.delete_one({"id": expense_id})
        if result.deleted_count == 1:
            return {"message": "Expense deleted successfully", "expense_id": expense_id}
        else:
            raise HTTPException(status_code=404, detail="Expense not found")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting expense: {str(e)}")

# Budget endpoints
@app.post("/api/budgets", response_model=Budget)
async def create_budget(budget: BudgetCreate):
    try:
        budget_data = {
            "id": str(uuid.uuid4()),
            "category": budget.category,
            "amount": budget.amount,
            "month": budget.month,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        
        mongo_data = prepare_for_mongo(budget_data.copy())
        result = await db.budgets.insert_one(mongo_data)
        
        if result.inserted_id:
            return Budget(**budget_data)
        else:
            raise HTTPException(status_code=500, detail="Failed to create budget")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating budget: {str(e)}")

@app.get("/api/budgets", response_model=List[Budget])
async def get_budgets(month: Optional[str] = None):
    try:
        query = {}
        if month:
            query["month"] = month
            
        cursor = db.budgets.find(query).sort("created_at", -1)
        budgets = await cursor.to_list(length=None)
        
        return [Budget(**parse_from_mongo(budget)) for budget in budgets]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching budgets: {str(e)}")

# Analytics endpoints
@app.get("/api/analytics/summary")
async def get_expense_summary(
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    try:
        # Build match stage for aggregation
        match_stage = {}
        if start_date:
            match_stage["date"] = {"$gte": start_date}
        if end_date:
            if "date" in match_stage:
                match_stage["date"]["$lte"] = end_date
            else:
                match_stage["date"] = {"$lte": end_date}
        
        # Aggregation pipeline
        pipeline = []
        if match_stage:
            pipeline.append({"$match": match_stage})
        
        pipeline.extend([
            {
                "$group": {
                    "_id": "$category",
                    "total_amount": {"$sum": "$amount"},
                    "count": {"$sum": 1},
                    "avg_amount": {"$avg": "$amount"}
                }
            },
            {
                "$sort": {"total_amount": -1}
            }
        ])
        
        results = await db.expenses.aggregate(pipeline).to_list(length=None)
        
        # Calculate overall summary
        total_expenses = sum(item["total_amount"] for item in results)
        total_transactions = sum(item["count"] for item in results)
        
        return {
            "total_amount": total_expenses,
            "total_transactions": total_transactions,
            "average_transaction": total_expenses / total_transactions if total_transactions > 0 else 0,
            "category_breakdown": [
                {
                    "category": item["_id"],
                    "total_amount": item["total_amount"],
                    "count": item["count"],
                    "avg_amount": item["avg_amount"],
                    "percentage": (item["total_amount"] / total_expenses * 100) if total_expenses > 0 else 0
                }
                for item in results
            ]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")

@app.get("/api/analytics/monthly-trend")
async def get_monthly_trend():
    try:
        pipeline = [
            {
                "$addFields": {
                    "year_month": {"$substr": ["$date", 0, 7]}
                }
            },
            {
                "$group": {
                    "_id": "$year_month",
                    "total_amount": {"$sum": "$amount"},
                    "count": {"$sum": 1}
                }
            },
            {
                "$sort": {"_id": 1}
            }
        ]
        
        results = await db.expenses.aggregate(pipeline).to_list(length=None)
        
        return {
            "trend_data": [
                {
                    "month": item["_id"],
                    "total_amount": item["total_amount"],
                    "transaction_count": item["count"]
                }
                for item in results
            ]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating monthly trend: {str(e)}")

# Recurring expenses endpoints
@app.post("/api/recurring-expenses", response_model=RecurringExpense)
async def create_recurring_expense(recurring_expense: RecurringExpenseCreate):
    try:
        expense_data = {
            "id": str(uuid.uuid4()),
            "amount": recurring_expense.amount,
            "category": recurring_expense.category,
            "description": recurring_expense.description,
            "frequency": recurring_expense.frequency,
            "start_date": recurring_expense.start_date,
            "end_date": recurring_expense.end_date,
            "is_active": True,
            "created_at": datetime.now()
        }
        
        mongo_data = prepare_for_mongo(expense_data.copy())
        result = await db.recurring_expenses.insert_one(mongo_data)
        
        if result.inserted_id:
            return RecurringExpense(**expense_data)
        else:
            raise HTTPException(status_code=500, detail="Failed to create recurring expense")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating recurring expense: {str(e)}")

@app.get("/api/recurring-expenses", response_model=List[RecurringExpense])
async def get_recurring_expenses(active_only: bool = True):
    try:
        query = {}
        if active_only:
            query["is_active"] = True
            
        cursor = db.recurring_expenses.find(query).sort("created_at", -1)
        expenses = await cursor.to_list(length=None)
        
        return [RecurringExpense(**parse_from_mongo(expense)) for expense in expenses]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching recurring expenses: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
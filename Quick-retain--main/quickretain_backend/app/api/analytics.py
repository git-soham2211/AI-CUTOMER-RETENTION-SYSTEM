from fastapi import APIRouter, Depends
from app.api.dependencies import get_current_active_user
from app.models.domain import User

router = APIRouter()

@router.get("/overview")
async def get_overview(current_user: User = Depends(get_current_active_user)):
    return {
        "retention_rate": "84.5%",
        "churn_percent": "15.5%",
        "revenue_growth": "+12.4%",
        "active_customers_count": 1420
    }

@router.get("/churn-trend")
async def get_churn_trend(current_user: User = Depends(get_current_active_user)):
    return {
        "labels": ["Jan", "Feb", "Mar", "Apr", "May"],
        "data": [18.2, 17.5, 16.8, 16.0, 15.5]
    }

@router.get("/revenue-impact")
async def get_revenue_impact(current_user: User = Depends(get_current_active_user)):
    return {
        "labels": ["Jan", "Feb", "Mar", "Apr", "May"],
        "saved_revenue": [12000, 14500, 15000, 18000, 21000]
    }

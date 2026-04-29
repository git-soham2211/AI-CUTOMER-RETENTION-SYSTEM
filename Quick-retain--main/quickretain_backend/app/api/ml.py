from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
import random
from app.api.dependencies import get_current_active_user
from app.models.domain import User
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

class ChurnPredictionRequest(BaseModel):
    customer_id: str
    total_orders: int
    avg_order_value: float
    days_since_last_order: int

class ChurnPredictionResponse(BaseModel):
    churn_probability: float
    feature_importance: dict

class RecommendOfferRequest(BaseModel):
    customer_id: str
    churn_probability: float

class RecommendOfferResponse(BaseModel):
    recommended_action: str

# Simulate Kafka Producer for Recommendations
async def simulate_kafka_producer(topic: str, message: dict):
    logger.info(f"KAFKA MOCK [Topic: {topic}]: Published message -> {message}")

@router.post("/predict-churn", response_model=ChurnPredictionResponse)
async def predict_churn(data: ChurnPredictionRequest, current_user: User = Depends(get_current_active_user)):
    # Dummy ML simulate logic
    base_churn = 0.5
    if data.days_since_last_order > 30:
        base_churn += 0.3
    if data.total_orders > 10:
        base_churn -= 0.2
        
    prob = max(0.0, min(1.0, base_churn + random.uniform(-0.1, 0.1)))
    
    return {
        "churn_probability": round(prob, 2),
        "feature_importance": {
            "days_since_last_order": 0.45,
            "total_orders": 0.35,
            "avg_order_value": 0.20
        }
    }


@router.post("/recommend-offer", response_model=RecommendOfferResponse)
async def recommend_offer(data: RecommendOfferRequest, current_user: User = Depends(get_current_active_user)):
    # Reinforcement Learning Behavior Simulation
    action = "no offer"
    if data.churn_probability > 0.7:
        action = "High Discount (20%)"
    elif data.churn_probability >= 0.4:
        action = "Free Shipping Coupon"
        
    await simulate_kafka_producer("recommendation_events", {
        "customer": data.customer_id,
        "prob": data.churn_probability,
        "action": action
    })
    
    return {"recommended_action": action}


@router.get("/explain/{customer_id}")
async def explain_churn(customer_id: str, current_user: User = Depends(get_current_active_user)):
    # Simulated SHAP Explainability
    return {
        "customer_id": customer_id,
        "shap_values": {
            "recency": 0.3,
            "frequency": -0.1,
            "basket_value": -0.2,
            "tenure": -0.4
        },
        "base_value": 0.4,
        "interpretation": "High recency (days since last order) is driving churn up, but long tenure offsets it."
    }

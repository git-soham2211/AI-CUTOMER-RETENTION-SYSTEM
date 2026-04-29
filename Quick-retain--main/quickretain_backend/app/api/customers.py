from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from typing import List
from datetime import datetime, timezone
from app.core.database import get_db
from app.api.dependencies import get_current_active_user
from app.models.domain import CustomerCreate, CustomerUpdate, CustomerInDB, User

router = APIRouter()

@router.post("/", response_model=CustomerInDB, status_code=status.HTTP_201_CREATED)
async def add_customer(customer: CustomerCreate, db: AsyncIOMotorDatabase = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    customer_dict = customer.model_dump()
    customer_dict["last_activity"] = datetime.now(timezone.utc)
    
    result = await db.customers.insert_one(customer_dict)
    created_customer = await db.customers.find_one({"_id": result.inserted_id})
    created_customer["_id"] = str(created_customer["_id"])
    return created_customer


@router.get("/", response_model=List[CustomerInDB])
async def list_customers(db: AsyncIOMotorDatabase = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    customers = []
    cursor = db.customers.find({})
    async for document in cursor:
        document["_id"] = str(document["_id"])
        customers.append(document)
    return customers


@router.get("/{id}", response_model=CustomerInDB)
async def get_customer(id: str, db: AsyncIOMotorDatabase = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    try:
        obj_id = ObjectId(id)
    except:
        raise HTTPException(status_code=400, detail="Invalid customer ID")
        
    customer = await db.customers.find_one({"_id": obj_id})
    if customer:
        customer["_id"] = str(customer["_id"])
        return customer
    raise HTTPException(status_code=404, detail="Customer not found")


@router.put("/{id}", response_model=CustomerInDB)
async def update_customer(id: str, customer_update: CustomerUpdate, db: AsyncIOMotorDatabase = Depends(get_db), current_user: User = Depends(get_current_active_user)):
    try:
        obj_id = ObjectId(id)
    except:
        raise HTTPException(status_code=400, detail="Invalid customer ID")
        
    update_data = {k: v for k, v in customer_update.model_dump().items() if v is not None}
    
    if len(update_data) >= 1:
        update_result = await db.customers.update_one({"_id": obj_id}, {"$set": update_data})
        if update_result.modified_count == 0 and update_result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Customer not found")
            
    if (updated_customer := await db.customers.find_one({"_id": obj_id})) is not None:
        updated_customer["_id"] = str(updated_customer["_id"])
        return updated_customer
        
    raise HTTPException(status_code=404, detail="Customer not found")

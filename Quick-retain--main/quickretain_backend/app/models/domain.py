from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

# Use PyObjectId for MongoDB compatibility, but keeping it simple for the prototype
class PyObjectId(str):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v, *args, **kwargs):
        return str(v)

class Role(str, Enum):
    ADMIN = "admin"
    ANALYST = "analyst"
    MANAGER = "manager"

class CustomerStatus(str, Enum):
    ACTIVE = "active"
    CHURNED = "churned"

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: Role = Role.MANAGER

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    id: str = Field(alias="_id")
    hashed_password: str

class User(UserBase):
    id: str = Field(alias="_id")

class CustomerBase(BaseModel):
    name: str
    email: EmailStr
    churn_probability: float = 0.0
    status: CustomerStatus = CustomerStatus.ACTIVE
    total_orders: int = 0
    avg_order_value: float = 0.0

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    churn_probability: Optional[float] = None
    status: Optional[CustomerStatus] = None
    total_orders: Optional[int] = None
    avg_order_value: Optional[float] = None

class CustomerInDB(CustomerBase):
    id: str = Field(alias="_id")
    last_activity: datetime

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, File, UploadFile, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import cloudinary
import cloudinary.uploader
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Cloudinary config
cloudinary.config(
    cloud_name=os.environ['CLOUDINARY_CLOUD_NAME'],
    api_key=os.environ['CLOUDINARY_API_KEY'],
    api_secret=os.environ['CLOUDINARY_API_SECRET']
)

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT config
JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = os.environ['JWT_ALGORITHM']
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ['ACCESS_TOKEN_EXPIRE_MINUTES'])

security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Enums
class UserRole(str, Enum):
    ADMIN = "admin"
    CUSTOMER = "customer"

class OrderStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class ReturnStatus(str, Enum):
    REQUESTED = "requested"
    APPROVED = "approved"
    REJECTED = "rejected"
    COMPLETED = "completed"

# Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: UserRole = UserRole.CUSTOMER

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    role: UserRole
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SubCategory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    category_id: str
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Collection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    description: str
    price: float
    sale_price: Optional[float] = None
    category_id: str
    subcategory_id: Optional[str] = None
    collection_id: Optional[str] = None
    images: List[str] = []
    stock: int = 0
    sku: Optional[str] = None
    is_featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    user_id: str
    rating: int
    comment: str
    is_approved: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CartItem(BaseModel):
    product_id: str
    quantity: int

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    items: List[dict]
    total_amount: float
    status: OrderStatus = OrderStatus.PENDING
    shipping_address: dict
    payment_method: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReturnRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_id: str
    user_id: str
    reason: str
    status: ReturnStatus = ReturnStatus.REQUESTED
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Page(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FAQ(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question: str
    answer: str
    order: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        return User(**user)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

async def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return current_user

# Auth Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        role=user_data.role
    )
    user_dict = user.model_dump()
    user_dict['password'] = hash_password(user_data.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_access_token({"sub": user.id})
    return Token(access_token=token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user_data = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_data or not verify_password(credentials.password, user_data['password']):
        raise HTTPException(status_code=400, detail="Invalid credentials")
    
    user = User(**user_data)
    token = create_access_token({"sub": user.id})
    return Token(access_token=token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# Category Routes
@api_router.post("/categories", response_model=Category)
async def create_category(category: Category, admin: User = Depends(get_admin_user)):
    cat_dict = category.model_dump()
    cat_dict['created_at'] = cat_dict['created_at'].isoformat()
    await db.categories.insert_one(cat_dict)
    return category

@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    categories = await db.categories.find({}, {"_id": 0}).to_list(1000)
    for cat in categories:
        if isinstance(cat['created_at'], str):
            cat['created_at'] = datetime.fromisoformat(cat['created_at'])
    return categories

@api_router.put("/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, category: Category, admin: User = Depends(get_admin_user)):
    cat_dict = category.model_dump()
    cat_dict['created_at'] = cat_dict['created_at'].isoformat()
    await db.categories.update_one({"id": category_id}, {"$set": cat_dict})
    return category

@api_router.delete("/categories/{category_id}")
async def delete_category(category_id: str, admin: User = Depends(get_admin_user)):
    await db.categories.delete_one({"id": category_id})
    return {"message": "Category deleted"}

# SubCategory Routes
@api_router.post("/subcategories", response_model=SubCategory)
async def create_subcategory(subcategory: SubCategory, admin: User = Depends(get_admin_user)):
    sub_dict = subcategory.model_dump()
    sub_dict['created_at'] = sub_dict['created_at'].isoformat()
    await db.subcategories.insert_one(sub_dict)
    return subcategory

@api_router.get("/subcategories", response_model=List[SubCategory])
async def get_subcategories(category_id: Optional[str] = None):
    query = {"category_id": category_id} if category_id else {}
    subcategories = await db.subcategories.find(query, {"_id": 0}).to_list(1000)
    for sub in subcategories:
        if isinstance(sub['created_at'], str):
            sub['created_at'] = datetime.fromisoformat(sub['created_at'])
    return subcategories

@api_router.put("/subcategories/{subcategory_id}", response_model=SubCategory)
async def update_subcategory(subcategory_id: str, subcategory: SubCategory, admin: User = Depends(get_admin_user)):
    sub_dict = subcategory.model_dump()
    sub_dict['created_at'] = sub_dict['created_at'].isoformat()
    await db.subcategories.update_one({"id": subcategory_id}, {"$set": sub_dict})
    return subcategory

@api_router.delete("/subcategories/{subcategory_id}")
async def delete_subcategory(subcategory_id: str, admin: User = Depends(get_admin_user)):
    await db.subcategories.delete_one({"id": subcategory_id})
    return {"message": "SubCategory deleted"}

# Collection Routes
@api_router.post("/collections", response_model=Collection)
async def create_collection(collection: Collection, admin: User = Depends(get_admin_user)):
    coll_dict = collection.model_dump()
    coll_dict['created_at'] = coll_dict['created_at'].isoformat()
    await db.collections.insert_one(coll_dict)
    return collection

@api_router.get("/collections", response_model=List[Collection])
async def get_collections():
    collections = await db.collections.find({}, {"_id": 0}).to_list(1000)
    for coll in collections:
        if isinstance(coll['created_at'], str):
            coll['created_at'] = datetime.fromisoformat(coll['created_at'])
    return collections

@api_router.put("/collections/{collection_id}", response_model=Collection)
async def update_collection(collection_id: str, collection: Collection, admin: User = Depends(get_admin_user)):
    coll_dict = collection.model_dump()
    coll_dict['created_at'] = coll_dict['created_at'].isoformat()
    await db.collections.update_one({"id": collection_id}, {"$set": coll_dict})
    return collection

@api_router.delete("/collections/{collection_id}")
async def delete_collection(collection_id: str, admin: User = Depends(get_admin_user)):
    await db.collections.delete_one({"id": collection_id})
    return {"message": "Collection deleted"}

# Product Routes
@api_router.post("/products", response_model=Product)
async def create_product(product: Product, admin: User = Depends(get_admin_user)):
    prod_dict = product.model_dump()
    prod_dict['created_at'] = prod_dict['created_at'].isoformat()
    await db.products.insert_one(prod_dict)
    return product

@api_router.get("/products", response_model=List[Product])
async def get_products(category_id: Optional[str] = None, collection_id: Optional[str] = None, is_featured: Optional[bool] = None):
    query = {}
    if category_id:
        query['category_id'] = category_id
    if collection_id:
        query['collection_id'] = collection_id
    if is_featured is not None:
        query['is_featured'] = is_featured
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    for prod in products:
        if isinstance(prod['created_at'], str):
            prod['created_at'] = datetime.fromisoformat(prod['created_at'])
    return products

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if isinstance(product['created_at'], str):
        product['created_at'] = datetime.fromisoformat(product['created_at'])
    return Product(**product)

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product: Product, admin: User = Depends(get_admin_user)):
    prod_dict = product.model_dump()
    prod_dict['created_at'] = prod_dict['created_at'].isoformat()
    await db.products.update_one({"id": product_id}, {"$set": prod_dict})
    return product

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, admin: User = Depends(get_admin_user)):
    await db.products.delete_one({"id": product_id})
    return {"message": "Product deleted"}

# Image Upload
@api_router.post("/upload")
async def upload_image(file: UploadFile = File(...), admin: User = Depends(get_admin_user)):
    try:
        result = cloudinary.uploader.upload(file.file)
        return {"url": result['secure_url']}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Review Routes
@api_router.post("/reviews", response_model=Review)
async def create_review(review: Review, current_user: User = Depends(get_current_user)):
    rev_dict = review.model_dump()
    rev_dict['user_id'] = current_user.id
    rev_dict['created_at'] = rev_dict['created_at'].isoformat()
    await db.reviews.insert_one(rev_dict)
    return review

@api_router.get("/reviews", response_model=List[Review])
async def get_reviews(product_id: Optional[str] = None, is_approved: Optional[bool] = None):
    query = {}
    if product_id:
        query['product_id'] = product_id
    if is_approved is not None:
        query['is_approved'] = is_approved
    
    reviews = await db.reviews.find(query, {"_id": 0}).to_list(1000)
    for rev in reviews:
        if isinstance(rev['created_at'], str):
            rev['created_at'] = datetime.fromisoformat(rev['created_at'])
    return reviews

@api_router.put("/reviews/{review_id}/approve")
async def approve_review(review_id: str, admin: User = Depends(get_admin_user)):
    await db.reviews.update_one({"id": review_id}, {"$set": {"is_approved": True}})
    return {"message": "Review approved"}

# Order Routes
@api_router.post("/orders", response_model=Order)
async def create_order(order: Order, current_user: User = Depends(get_current_user)):
    ord_dict = order.model_dump()
    ord_dict['user_id'] = current_user.id
    ord_dict['created_at'] = ord_dict['created_at'].isoformat()
    await db.orders.insert_one(ord_dict)
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_orders(current_user: User = Depends(get_current_user)):
    query = {} if current_user.role == UserRole.ADMIN else {"user_id": current_user.id}
    orders = await db.orders.find(query, {"_id": 0}).to_list(1000)
    for order in orders:
        if isinstance(order['created_at'], str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, current_user: User = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if current_user.role != UserRole.ADMIN and order['user_id'] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    if isinstance(order['created_at'], str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    return Order(**order)

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: OrderStatus, admin: User = Depends(get_admin_user)):
    await db.orders.update_one({"id": order_id}, {"$set": {"status": status}})
    return {"message": "Order status updated"}

# Return Request Routes
@api_router.post("/returns", response_model=ReturnRequest)
async def create_return_request(return_req: ReturnRequest, current_user: User = Depends(get_current_user)):
    ret_dict = return_req.model_dump()
    ret_dict['user_id'] = current_user.id
    ret_dict['created_at'] = ret_dict['created_at'].isoformat()
    await db.returns.insert_one(ret_dict)
    return return_req

@api_router.get("/returns", response_model=List[ReturnRequest])
async def get_return_requests(current_user: User = Depends(get_current_user)):
    query = {} if current_user.role == UserRole.ADMIN else {"user_id": current_user.id}
    returns = await db.returns.find(query, {"_id": 0}).to_list(1000)
    for ret in returns:
        if isinstance(ret['created_at'], str):
            ret['created_at'] = datetime.fromisoformat(ret['created_at'])
    return returns

@api_router.put("/returns/{return_id}/status")
async def update_return_status(return_id: str, status: ReturnStatus, admin: User = Depends(get_admin_user)):
    await db.returns.update_one({"id": return_id}, {"$set": {"status": status}})
    return {"message": "Return status updated"}

# Customer Routes
@api_router.get("/customers", response_model=List[User])
async def get_customers(admin: User = Depends(get_admin_user)):
    customers = await db.users.find({"role": "customer"}, {"_id": 0, "password": 0}).to_list(1000)
    for cust in customers:
        if isinstance(cust['created_at'], str):
            cust['created_at'] = datetime.fromisoformat(cust['created_at'])
    return customers

@api_router.get("/customers/{customer_id}", response_model=User)
async def get_customer(customer_id: str, admin: User = Depends(get_admin_user)):
    customer = await db.users.find_one({"id": customer_id, "role": "customer"}, {"_id": 0, "password": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    if isinstance(customer['created_at'], str):
        customer['created_at'] = datetime.fromisoformat(customer['created_at'])
    return User(**customer)

# Page Routes (CMS)
@api_router.post("/pages", response_model=Page)
async def create_page(page: Page, admin: User = Depends(get_admin_user)):
    page_dict = page.model_dump()
    page_dict['created_at'] = page_dict['created_at'].isoformat()
    await db.pages.insert_one(page_dict)
    return page

@api_router.get("/pages", response_model=List[Page])
async def get_pages():
    pages = await db.pages.find({}, {"_id": 0}).to_list(1000)
    for page in pages:
        if isinstance(page['created_at'], str):
            page['created_at'] = datetime.fromisoformat(page['created_at'])
    return pages

@api_router.get("/pages/{page_slug}", response_model=Page)
async def get_page(page_slug: str):
    page = await db.pages.find_one({"slug": page_slug}, {"_id": 0})
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    if isinstance(page['created_at'], str):
        page['created_at'] = datetime.fromisoformat(page['created_at'])
    return Page(**page)

@api_router.put("/pages/{page_id}", response_model=Page)
async def update_page(page_id: str, page: Page, admin: User = Depends(get_admin_user)):
    page_dict = page.model_dump()
    page_dict['created_at'] = page_dict['created_at'].isoformat()
    await db.pages.update_one({"id": page_id}, {"$set": page_dict})
    return page

@api_router.delete("/pages/{page_id}")
async def delete_page(page_id: str, admin: User = Depends(get_admin_user)):
    await db.pages.delete_one({"id": page_id})
    return {"message": "Page deleted"}

# FAQ Routes
@api_router.post("/faqs", response_model=FAQ)
async def create_faq(faq: FAQ, admin: User = Depends(get_admin_user)):
    faq_dict = faq.model_dump()
    faq_dict['created_at'] = faq_dict['created_at'].isoformat()
    await db.faqs.insert_one(faq_dict)
    return faq

@api_router.get("/faqs", response_model=List[FAQ])
async def get_faqs():
    faqs = await db.faqs.find({}, {"_id": 0}).sort("order", 1).to_list(1000)
    for faq in faqs:
        if isinstance(faq['created_at'], str):
            faq['created_at'] = datetime.fromisoformat(faq['created_at'])
    return faqs

@api_router.put("/faqs/{faq_id}", response_model=FAQ)
async def update_faq(faq_id: str, faq: FAQ, admin: User = Depends(get_admin_user)):
    faq_dict = faq.model_dump()
    faq_dict['created_at'] = faq_dict['created_at'].isoformat()
    await db.faqs.update_one({"id": faq_id}, {"$set": faq_dict})
    return faq

@api_router.delete("/faqs/{faq_id}")
async def delete_faq(faq_id: str, admin: User = Depends(get_admin_user)):
    await db.faqs.delete_one({"id": faq_id})
    return {"message": "FAQ deleted"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
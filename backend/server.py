from dotenv import load_dotenv
load_dotenv()

import os
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import Optional
from fastapi import FastAPI, HTTPException, Request, Response, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from bson import ObjectId
import motor.motor_asyncio

# ─── App ───
app = FastAPI()

# ─── CORS ───
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── DB ───
MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME")
JWT_SECRET = os.environ.get("JWT_SECRET")

client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# ─── Helpers ───
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {"sub": user_id, "email": email, "type": "access", "exp": datetime.now(timezone.utc) + timedelta(hours=24)}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def create_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "type": "refresh", "exp": datetime.now(timezone.utc) + timedelta(days=7)}
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

def is_production():
    app_url = os.environ.get("APP_URL", "")
    return app_url.startswith("https")

def set_token_cookies(response: Response, access_token: str, refresh_token: str):
    prod = is_production()
    response.set_cookie("access_token", access_token, httponly=True, secure=prod, samesite="none" if prod else "lax", max_age=86400, path="/")
    response.set_cookie("refresh_token", refresh_token, httponly=True, secure=prod, samesite="none" if prod else "lax", max_age=604800, path="/")

def serialize_doc(doc):
    if doc is None:
        return None
    doc["_id"] = str(doc["_id"])
    if "userId" in doc and isinstance(doc["userId"], ObjectId):
        doc["userId"] = str(doc["userId"])
    return doc

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except (jwt.InvalidTokenError, Exception):
        raise HTTPException(status_code=401, detail="Invalid token")

# ─── Pydantic Models ───
class RegisterBody(BaseModel):
    name: str
    email: str
    password: str

class LoginBody(BaseModel):
    email: str
    password: str

class TaskCreate(BaseModel):
    title: str
    subject: str
    description: Optional[str] = ""
    dueDate: str
    priority: Optional[str] = "medium"

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    description: Optional[str] = None
    dueDate: Optional[str] = None
    priority: Optional[str] = None
    completed: Optional[bool] = None

class NoteCreate(BaseModel):
    title: str
    content: Optional[str] = ""

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    password: Optional[str] = None

# ─── Auth Routes ───
@app.post("/api/auth/register")
async def register(body: RegisterBody, response: Response):
    if not body.name or not body.email or not body.password:
        raise HTTPException(status_code=400, detail="All fields are required")
    email = body.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = hash_password(body.password)
    user_doc = {"name": body.name.strip(), "email": email, "password": hashed, "role": "user", "createdAt": datetime.now(timezone.utc).isoformat()}
    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)
    access = create_access_token(user_id, email)
    refresh = create_refresh_token(user_id)
    set_token_cookies(response, access, refresh)
    return {"_id": user_id, "name": body.name.strip(), "email": email, "role": "user", "createdAt": user_doc["createdAt"]}

@app.post("/api/auth/login")
async def login(body: LoginBody, response: Response):
    if not body.email or not body.password:
        raise HTTPException(status_code=400, detail="Email and password are required")
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(body.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    user_id = str(user["_id"])
    access = create_access_token(user_id, user["email"])
    refresh = create_refresh_token(user_id)
    set_token_cookies(response, access, refresh)
    return {"_id": user_id, "name": user["name"], "email": user["email"], "role": user.get("role", "user"), "createdAt": user.get("createdAt", "")}

@app.post("/api/auth/logout")
async def logout(response: Response, user: dict = Depends(get_current_user)):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"message": "Logged out successfully"}

@app.get("/api/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {"_id": user["_id"], "name": user["name"], "email": user["email"], "role": user.get("role", "user"), "createdAt": user.get("createdAt", "")}

@app.post("/api/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="Refresh token not found")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        new_access = create_access_token(str(user["_id"]), user["email"])
        prod = is_production()
        response.set_cookie("access_token", new_access, httponly=True, secure=prod, samesite="none" if prod else "lax", max_age=86400, path="/")
        return {"message": "Token refreshed"}
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired refresh token")

# ─── Task Routes ───
@app.get("/api/tasks")
async def get_tasks(filter: Optional[str] = Query(None), sort: Optional[str] = Query(None), user: dict = Depends(get_current_user)):
    query = {"userId": user["_id"]}
    if filter == "completed":
        query["completed"] = True
    elif filter == "pending":
        query["completed"] = False
    sort_key = [("dueDate", 1)]
    if sort == "priority":
        sort_key = [("priority", -1), ("dueDate", 1)]
    cursor = db.tasks.find(query).sort(sort_key).limit(200)
    tasks = []
    async for task in cursor:
        tasks.append(serialize_doc(task))
    return tasks

@app.post("/api/tasks", status_code=201)
async def create_task(body: TaskCreate, user: dict = Depends(get_current_user)):
    if not body.title or not body.subject or not body.dueDate:
        raise HTTPException(status_code=400, detail="Title, subject, and due date are required")
    task_doc = {
        "userId": user["_id"],
        "title": body.title,
        "subject": body.subject,
        "description": body.description or "",
        "dueDate": body.dueDate,
        "priority": body.priority or "medium",
        "completed": False,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    result = await db.tasks.insert_one(task_doc)
    task_doc["_id"] = str(result.inserted_id)
    return task_doc

@app.put("/api/tasks/{task_id}")
async def update_task(task_id: str, body: TaskUpdate, user: dict = Depends(get_current_user)):
    task = await db.tasks.find_one({"_id": ObjectId(task_id), "userId": user["_id"]})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    updates = {}
    for field, val in body.dict(exclude_unset=True).items():
        if val is not None:
            updates[field] = val
    if updates:
        await db.tasks.update_one({"_id": ObjectId(task_id)}, {"$set": updates})
    updated = await db.tasks.find_one({"_id": ObjectId(task_id)})
    return serialize_doc(updated)

@app.delete("/api/tasks/{task_id}")
async def delete_task(task_id: str, user: dict = Depends(get_current_user)):
    result = await db.tasks.delete_one({"_id": ObjectId(task_id), "userId": user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

# ─── Note Routes ───
@app.get("/api/notes")
async def get_notes(user: dict = Depends(get_current_user)):
    cursor = db.notes.find({"userId": user["_id"]}).sort("updatedAt", -1).limit(200)
    notes = []
    async for note in cursor:
        notes.append(serialize_doc(note))
    return notes

@app.post("/api/notes", status_code=201)
async def create_note(body: NoteCreate, user: dict = Depends(get_current_user)):
    if not body.title:
        raise HTTPException(status_code=400, detail="Title is required")
    now = datetime.now(timezone.utc).isoformat()
    note_doc = {"userId": user["_id"], "title": body.title, "content": body.content or "", "createdAt": now, "updatedAt": now}
    result = await db.notes.insert_one(note_doc)
    note_doc["_id"] = str(result.inserted_id)
    return note_doc

@app.put("/api/notes/{note_id}")
async def update_note(note_id: str, body: NoteUpdate, user: dict = Depends(get_current_user)):
    note = await db.notes.find_one({"_id": ObjectId(note_id), "userId": user["_id"]})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    updates = {"updatedAt": datetime.now(timezone.utc).isoformat()}
    if body.title is not None:
        updates["title"] = body.title
    if body.content is not None:
        updates["content"] = body.content
    await db.notes.update_one({"_id": ObjectId(note_id)}, {"$set": updates})
    updated = await db.notes.find_one({"_id": ObjectId(note_id)})
    return serialize_doc(updated)

@app.delete("/api/notes/{note_id}")
async def delete_note(note_id: str, user: dict = Depends(get_current_user)):
    result = await db.notes.delete_one({"_id": ObjectId(note_id), "userId": user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"message": "Note deleted successfully"}

# ─── User Routes ───
@app.get("/api/user/profile")
async def get_profile(user: dict = Depends(get_current_user)):
    return {"_id": user["_id"], "name": user["name"], "email": user["email"], "role": user.get("role", "user"), "createdAt": user.get("createdAt", "")}

@app.put("/api/user/profile")
async def update_profile(body: ProfileUpdate, user: dict = Depends(get_current_user)):
    updates = {}
    if body.name:
        updates["name"] = body.name.strip()
    if body.password:
        if len(body.password) < 6:
            raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
        updates["password"] = hash_password(body.password)
    if updates:
        await db.users.update_one({"_id": ObjectId(user["_id"])}, {"$set": updates})
    updated = await db.users.find_one({"_id": ObjectId(user["_id"])})
    return {"_id": str(updated["_id"]), "name": updated["name"], "email": updated["email"], "role": updated.get("role", "user"), "createdAt": updated.get("createdAt", "")}

# ─── Health ───
@app.get("/api/health")
async def health():
    return {"status": "ok", "message": "Server is running"}

# ─── Startup: Seed Admin ───
@app.on_event("startup")
async def startup_event():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@studyplanner.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        hashed = hash_password(admin_password)
        await db.users.insert_one({"name": "Admin", "email": admin_email, "password": hashed, "role": "admin", "createdAt": datetime.now(timezone.utc).isoformat()})
        print("Admin user created")
    elif not verify_password(admin_password, existing["password"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password": hash_password(admin_password)}})
        print("Admin password updated")
    # Write test credentials
    try:
        os.makedirs("/app/memory", exist_ok=True)
        with open("/app/memory/test_credentials.md", "w") as f:
            f.write(f"# Test Credentials\n\n## Admin Account\n- Email: {admin_email}\n- Password: {admin_password}\n- Role: admin\n\n## Auth Endpoints\n- POST /api/auth/register\n- POST /api/auth/login\n- POST /api/auth/logout\n- GET /api/auth/me\n\n## Task Endpoints\n- GET /api/tasks\n- POST /api/tasks\n- PUT /api/tasks/:id\n- DELETE /api/tasks/:id\n\n## Note Endpoints\n- GET /api/notes\n- POST /api/notes\n- PUT /api/notes/:id\n- DELETE /api/notes/:id\n\n## User Endpoints\n- GET /api/user/profile\n- PUT /api/user/profile\n")
    except Exception:
        pass
    await db.users.create_index("email", unique=True)

from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from pathlib import Path
from passlib.context import CryptContext
from jose import JWTError, jwt
import os
import logging
import uuid
import httpx
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
JWT_SECRET = os.environ.get('JWT_SECRET')
JWT_ALGORITHM = os.environ.get('JWT_ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get('ACCESS_TOKEN_EXPIRE_MINUTES', 10080))

# RapidAPI settings
RAPIDAPI_KEY = os.environ.get('RAPIDAPI_KEY')
RAPIDAPI_HOST = os.environ.get('RAPIDAPI_HOST')

# Create the main app
app = FastAPI(title="Fitter By the Day API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    username: str
    first_name: str
    last_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    first_name: str
    last_name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Exercise(BaseModel):
    id: str
    name: str
    bodyPart: str
    target: str
    equipment: str
    gifUrl: Optional[str] = None
    secondaryMuscles: List[str] = Field(default_factory=list)
    instructions: List[str] = Field(default_factory=list)
    description: Optional[str] = None
    difficulty: Optional[str] = None
    category: Optional[str] = None

class WorkoutExercise(BaseModel):
    exercise: Exercise
    sets: str
    reps: str
    rest: str

class WorkoutPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    body_parts: List[str]  # Changed to support multiple body parts
    intensity: str
    duration: int
    exercises: List[WorkoutExercise]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WorkoutPlanCreate(BaseModel):
    body_parts: List[str]  # Changed to support multiple body parts
    intensity: str
    duration: int

class WorkoutHistory(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    workout_plan: WorkoutPlan
    rating: Optional[int] = None
    completed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WorkoutRating(BaseModel):
    workout_id: str
    rating: int

class FavoriteExercise(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    exercise: Exercise
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FavoritePlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    workout_plan: WorkoutPlan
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

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    return User(**user)

def get_sets_reps_rest(intensity: str):
    intensity_map = {
        "light": {"sets": "2-3", "reps": "12-15", "rest": "60s"},
        "medium": {"sets": "3-4", "reps": "8-12", "rest": "90s"},
        "hard": {"sets": "4-5", "reps": "6-10", "rest": "120s"}
    }
    return intensity_map.get(intensity.lower(), intensity_map["medium"])

async def fetch_exercises_from_api(body_part: str) -> List[Exercise]:
    # Map our friendly name to API name
    api_body_part = BODY_PART_MAPPING.get(body_part, body_part)
    
    url = f"https://{RAPIDAPI_HOST}/exercises/bodyPart/{api_body_part}"
    headers = {
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST
    }
    
    params = {
        "limit": "50",
        "offset": "0"
    }
    
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.get(url, headers=headers, params=params)
            if response.status_code == 200:
                data = response.json()
                exercises = []
                for ex in data:
                    # Ensure gifUrl exists, construct from exercise ID if missing
                    if 'gifUrl' not in ex or not ex['gifUrl']:
                        if 'id' in ex:
                            # Use the image endpoint from exercisedb
                            ex['gifUrl'] = f"https://{RAPIDAPI_HOST}/image/{ex['id']}"
                        else:
                            # Fallback placeholder
                            ex['gifUrl'] = f"https://placehold.co/400x400/0a0a0a/ccff00?text={ex.get('name', 'Exercise')[:20].replace(' ', '+')}"
                    exercises.append(Exercise(**ex))
                return exercises
            else:
                raise HTTPException(status_code=response.status_code, detail=f"Failed to fetch exercises for {body_part}")
        except httpx.TimeoutException:
            raise HTTPException(status_code=504, detail="ExerciseDB API timeout")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error fetching exercises: {str(e)}")

# Auth endpoints
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        username=user_data.username,
        first_name=user_data.first_name,
        last_name=user_data.last_name
    )
    
    user_doc = user.model_dump()
    user_doc['password'] = hash_password(user_data.password)
    user_doc['created_at'] = user_doc['created_at'].isoformat()
    
    await db.users.insert_one(user_doc)
    
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user_doc = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(user_data.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user = User(**user_doc)
    access_token = create_access_token(data={"sub": user.id})
    return Token(access_token=access_token, token_type="bearer", user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# Body part mapping - our friendly names to API names
BODY_PART_MAPPING = {
    "chest": "chest",
    "back": "back",
    "shoulders": "shoulders",
    "arms": "upper arms",
    "legs": "upper legs",
    "core": "waist",
    "cardio": "cardio"
}

# Exercise endpoints
@api_router.get("/exercises/body-parts")
async def get_body_parts():
    body_parts = [
        "chest", "back", "shoulders", "arms", "legs", "core", "cardio"
    ]
    return {"bodyParts": body_parts}

@api_router.get("/exercises/body-part/{body_part}")
async def get_exercises_by_body_part(body_part: str, current_user: User = Depends(get_current_user)):
    exercises = await fetch_exercises_from_api(body_part)
    return {"exercises": [ex.model_dump() for ex in exercises]}

# Workout endpoints
@api_router.post("/workouts/generate", response_model=WorkoutPlan)
async def generate_workout(
    workout_data: WorkoutPlanCreate,
    current_user: User = Depends(get_current_user)
):
    # Fetch exercises for all selected body parts
    all_exercises = []
    for body_part in workout_data.body_parts:
        exercises = await fetch_exercises_from_api(body_part)
        all_exercises.extend(exercises)
    
    if not all_exercises:
        raise HTTPException(status_code=404, detail="No exercises found for selected body parts")
    
    # Remove duplicates based on exercise ID
    unique_exercises = {ex.id: ex for ex in all_exercises}.values()
    unique_exercises_list = list(unique_exercises)
    
    num_exercises = random.randint(5, 8)
    selected_exercises = random.sample(unique_exercises_list, min(num_exercises, len(unique_exercises_list)))
    
    sets_reps_rest = get_sets_reps_rest(workout_data.intensity)
    
    workout_exercises = [
        WorkoutExercise(
            exercise=ex,
            sets=sets_reps_rest["sets"],
            reps=sets_reps_rest["reps"],
            rest=sets_reps_rest["rest"]
        )
        for ex in selected_exercises
    ]
    
    workout = WorkoutPlan(
        user_id=current_user.id,
        body_parts=workout_data.body_parts,
        intensity=workout_data.intensity,
        duration=workout_data.duration,
        exercises=workout_exercises
    )
    
    return workout

@api_router.post("/workouts/swap-exercise")
async def swap_exercise(
    body_parts: List[str],
    exercise_id: str,
    current_user: User = Depends(get_current_user)
):
    # Fetch exercises from all selected body parts
    all_exercises = []
    for body_part in body_parts:
        exercises = await fetch_exercises_from_api(body_part)
        all_exercises.extend(exercises)
    
    available_exercises = [ex for ex in all_exercises if ex.id != exercise_id]
    
    if not available_exercises:
        raise HTTPException(status_code=404, detail="No alternative exercises found")
    
    new_exercise = random.choice(available_exercises)
    return {"exercise": new_exercise.model_dump()}

# History endpoints
@api_router.post("/history", response_model=WorkoutHistory)
async def save_workout_history(
    workout_plan: WorkoutPlan,
    current_user: User = Depends(get_current_user)
):
    history = WorkoutHistory(
        user_id=current_user.id,
        workout_plan=workout_plan
    )
    
    history_doc = history.model_dump()
    history_doc['completed_at'] = history_doc['completed_at'].isoformat()
    history_doc['workout_plan']['created_at'] = history_doc['workout_plan']['created_at'].isoformat()
    
    await db.workout_history.insert_one(history_doc)
    return history

@api_router.get("/history", response_model=List[WorkoutHistory])
async def get_workout_history(current_user: User = Depends(get_current_user)):
    history = await db.workout_history.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    
    for item in history:
        if isinstance(item['completed_at'], str):
            item['completed_at'] = datetime.fromisoformat(item['completed_at'])
        if isinstance(item['workout_plan']['created_at'], str):
            item['workout_plan']['created_at'] = datetime.fromisoformat(item['workout_plan']['created_at'])
    
    return history

@api_router.patch("/history/{workout_id}/rating")
async def update_rating(
    workout_id: str,
    rating_data: WorkoutRating,
    current_user: User = Depends(get_current_user)
):
    result = await db.workout_history.update_one(
        {"id": workout_id, "user_id": current_user.id},
        {"$set": {"rating": rating_data.rating}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    
    return {"success": True, "message": "Rating updated"}

# Favorites endpoints
@api_router.post("/favorites/exercises", response_model=FavoriteExercise)
async def add_favorite_exercise(
    exercise: Exercise,
    current_user: User = Depends(get_current_user)
):
    existing = await db.favorite_exercises.find_one(
        {"user_id": current_user.id, "exercise.id": exercise.id},
        {"_id": 0}
    )
    
    if existing:
        raise HTTPException(status_code=400, detail="Exercise already in favorites")
    
    favorite = FavoriteExercise(user_id=current_user.id, exercise=exercise)
    favorite_doc = favorite.model_dump()
    favorite_doc['created_at'] = favorite_doc['created_at'].isoformat()
    
    await db.favorite_exercises.insert_one(favorite_doc)
    return favorite

@api_router.get("/favorites/exercises", response_model=List[FavoriteExercise])
async def get_favorite_exercises(current_user: User = Depends(get_current_user)):
    favorites = await db.favorite_exercises.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    
    for fav in favorites:
        if isinstance(fav['created_at'], str):
            fav['created_at'] = datetime.fromisoformat(fav['created_at'])
    
    return favorites

@api_router.delete("/favorites/exercises/{exercise_id}")
async def remove_favorite_exercise(
    exercise_id: str,
    current_user: User = Depends(get_current_user)
):
    result = await db.favorite_exercises.delete_one(
        {"user_id": current_user.id, "exercise.id": exercise_id}
    )
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    
    return {"success": True, "message": "Removed from favorites"}

@api_router.post("/favorites/plans", response_model=FavoritePlan)
async def add_favorite_plan(
    workout_plan: WorkoutPlan,
    current_user: User = Depends(get_current_user)
):
    favorite = FavoritePlan(user_id=current_user.id, workout_plan=workout_plan)
    favorite_doc = favorite.model_dump()
    favorite_doc['created_at'] = favorite_doc['created_at'].isoformat()
    favorite_doc['workout_plan']['created_at'] = favorite_doc['workout_plan']['created_at'].isoformat()
    
    await db.favorite_plans.insert_one(favorite_doc)
    return favorite

@api_router.get("/favorites/plans", response_model=List[FavoritePlan])
async def get_favorite_plans(current_user: User = Depends(get_current_user)):
    favorites = await db.favorite_plans.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    
    for fav in favorites:
        if isinstance(fav['created_at'], str):
            fav['created_at'] = datetime.fromisoformat(fav['created_at'])
        if isinstance(fav['workout_plan']['created_at'], str):
            fav['workout_plan']['created_at'] = datetime.fromisoformat(fav['workout_plan']['created_at'])
    
    return favorites

@api_router.delete("/favorites/plans/{plan_id}")
async def remove_favorite_plan(
    plan_id: str,
    current_user: User = Depends(get_current_user)
):
    result = await db.favorite_plans.delete_one(
        {"user_id": current_user.id, "workout_plan.id": plan_id}
    )
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite plan not found")
    
    return {"success": True, "message": "Removed from favorites"}

# Include router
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
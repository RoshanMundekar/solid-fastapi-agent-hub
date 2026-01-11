from typing import List, Optional
from datetime import date, datetime
from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
import models
import auth

router = APIRouter()

# ... (schemas remain same) ...
class TodoBase(BaseModel):
    title: str
    description: Optional[str] = None
    completed: bool = False
    priority: models.Priority = models.Priority.MEDIUM
    due_date: Optional[date] = None
    status: models.Status = models.Status.PENDING

class TodoCreate(TodoBase):
    pass

class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[models.Priority] = None
    due_date: Optional[date] = None
    status: Optional[models.Status] = None

class Todo(TodoBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# CRUD Secured Endpoints
class TodoPagination(BaseModel):
    items: List[Todo]
    total: int
    page: int
    size: int
    pages: int

@router.get("/todos", response_model=TodoPagination)
async def get_todos(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
    status: Optional[models.Status] = None,
    priority: Optional[models.Priority] = None,
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(10, ge=1, le=100, description="Page size")
):
    """Get paginated TODOs for current user"""
    query = db.query(models.Task).filter(models.Task.user_id == current_user.id)
    
    if status:
        query = query.filter(models.Task.status == status)
    if priority:
        query = query.filter(models.Task.priority == priority)
    
    total = query.count()
    skip = (page - 1) * size
    items = query.offset(skip).limit(size).all()
    
    import math
    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size,
        "pages": math.ceil(total / size)
    }

@router.post("/todos", response_model=Todo, status_code=201)
async def create_todo(
    todo: TodoCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Create a new TODO for current user"""
    db_todo = models.Task(
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
        priority=todo.priority,
        due_date=todo.due_date,
        status=todo.status,
        user_id=current_user.id
    )
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo

@router.get("/todos/{todo_id}", response_model=Todo)
async def get_todo(
    todo_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Get a specific TODO (owned by user)"""
    todo = db.query(models.Task).filter(
        models.Task.id == todo_id, 
        models.Task.user_id == current_user.id
    ).first()
    if todo is None:
        raise HTTPException(status_code=404, detail="TODO not found")
    return todo

@router.put("/todos/{todo_id}", response_model=Todo)
async def update_todo(
    todo_id: int, 
    todo_update: TodoUpdate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Update a TODO"""
    db_todo = db.query(models.Task).filter(
        models.Task.id == todo_id,
        models.Task.user_id == current_user.id
    ).first()
    if db_todo is None:
        raise HTTPException(status_code=404, detail="TODO not found")
    
    update_data = todo_update.dict(exclude_unset=True)
    
    if 'completed' in update_data:
        if update_data['completed'] and db_todo.status != models.Status.COMPLETED:
            update_data['status'] = models.Status.COMPLETED
        elif not update_data['completed'] and db_todo.status == models.Status.COMPLETED:
            update_data['status'] = models.Status.PENDING

    for key, value in update_data.items():
        setattr(db_todo, key, value)
    
    db.commit()
    db.refresh(db_todo)
    return db_todo

@router.delete("/todos/{todo_id}", status_code=204)
async def delete_todo(
    todo_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Delete a TODO"""
    db_todo = db.query(models.Task).filter(
        models.Task.id == todo_id,
        models.Task.user_id == current_user.id
    ).first()
    if db_todo is None:
        raise HTTPException(status_code=404, detail="TODO not found")
    
    db.delete(db_todo)
    db.commit()
    return

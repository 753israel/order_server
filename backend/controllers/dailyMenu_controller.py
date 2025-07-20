from backend.models.dailymenu import DailyMenu
from backend.database import db
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from datetime import date


dailyMenu_database = {}

def add_dailyMenu(dailymenus):
    try:
        db.session.add(dailymenus)  # הוספה ל-session
        db.session.flush()  # שמירה על האובייקט לפני חיבור המנות

        if not dailymenus.dishes:
            raise ValueError("DailyMenu must contain at least one dish")  # בדיקה אם רשימת המנות ריקה

        db.session.commit()  # שמירה סופית במסד הנתונים
        db.session.refresh(dailymenus)  # עדכון האובייקט עם נתונים חדשים מהמסד
        return dailymenus  # המרה ל- JSON תקני
    except Exception as ex:
        db.session.rollback()
        print("Server error:", ex)
        return {"error": "Database insertion failed"}
    

def get_dailymenu_by_date(date):
    statement = select(DailyMenu).where(DailyMenu.due_date == date).options(selectinload(DailyMenu.dishes))
    dailymenu = db.session.execute(statement).scalar()
    return dailymenu

def get_all_dailymenu_by_date():
    statement = select(DailyMenu).where(DailyMenu.due_date >= date.today()).options(selectinload(DailyMenu.dishes))
    dailymenu_list = db.session.execute(statement).scalars().all()
    return dailymenu_list

def dailymenus_to_dict(dailymenu: DailyMenu):
    return dailymenu.to_dict()

def dailymenus_from_dict(dailymenu_dict: dict):
    return DailyMenu.from_dict(dailymenu_dict)
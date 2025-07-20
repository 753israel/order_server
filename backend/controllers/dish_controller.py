from backend.models.dish import Dish
from backend.models.order import Order
from backend.database import db
from sqlalchemy import select, or_
from typing import Union

dish_database = {}


def add_dish(dish):
    try:

        db.session.add(dish)  # מוסיף את המנה למסד הנתונים
        db.session.commit()  # מאשר את הפעולה ושומר את המנה
        db.session.refresh(dish)  # מעדכן את האובייקט עם הנתונים החדשים
        return dish  # מחזיר את האובייקט המעודכן
    except Exception as ex:
        db.session.rollback()  # ביטול השינויים במקרה של כישלון
        error_message = f"Error inserting dish into database: {str(ex)}"
        print(error_message)
        return error_message


def update_dish(dish: Dish):
    try:
        # 🧠 שולפים את המנה הקיימת לפי מזהה
        existing_dish = db.session.get(Dish, dish.dish_id)
        if not existing_dish:
            return {"error" :f"⚠️ מנה עם dish_id={dish.dish_id} לא נמצאה"}

        # ❌ בדיקה: האם קיימות הזמנות שמפנות למנה זו
        existing_orders = db.session.query(Order).filter(Order.dish_id == dish.dish_id).first()
        if existing_orders:
            return { "error": "❌ לא ניתן לעדכן את המנה כי קיימות לה כבר הזמנות" }

        # ✏️ מעדכנים את השדות
        existing_dish.name = dish.name
        existing_dish.description = dish.description
        existing_dish.image = dish.image

        # 💾 שומרים את השינויים
        db.session.commit()
        return existing_dish

    except Exception as ex:
        db.session.rollback()
        error_message = f"❌ שגיאה בעדכון מנה: {str(ex)}"
        print(error_message)
        return error_message


def dish_exists(name: str) -> Dish:
    try:
        statement = select(Dish).where(Dish.name == name)
        dish = db.session.execute(statement).scalar_one()
        if dish:
            return dish
        else:
            return dish
    except Exception as ex:
        print(ex)
        return None


def get_dish_list() -> list[Dish]:
    statement = select(Dish)  # select * from dish
    dish_list = db.session.execute(statement).scalars().all()  # returns a list of Dish objects

    return dish_list


def get_dish(dish_id: str) -> Dish:
    statement = select(Dish).where(Dish.dish_id == dish_id)
    dish = db.session.execute(statement).scalar_one()
    return dish


def dish_from_dict(dish_dict: dict) -> Dish:
    return Dish.from_dict(dish_dict)


def dish_to_dict(dish: Dish) -> dict:
    return Dish.to_dict(dish)  # לשאול את ליאור מה הוא מקבל מראוט כי לא מעבירים לו כלום ברגע שמפעילים את הפונקציה
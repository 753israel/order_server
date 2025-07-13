from backend.models.dish import Dish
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


def dish_exists(name: str) -> bool:
    try:
        statement = select(Dish).where(Dish.name == name)
        dish = db.session.execute(statement).first()
        if dish:
            return True
        else:
            return False
    except Exception as ex:
        print(ex)
        return True


def get_dish_list() -> list[Dish]:
    statement = select(Dish) # select * from dish
    dish_list = db.session.execute(statement).scalars().all() #returns a list of Dish objects

    return dish_list


def get_dish(dish_id: str) -> Dish:
    statement = select(Dish).where(Dish.dish_id == dish_id)
    dish = db.session.execute(statement).scalar_one()
    return dish

def dish_from_dict(dish_dict: dict) -> Dish:
    return Dish.from_dict(dish_dict)


def dish_to_dict(dish: Dish) -> dict:
    return Dish.to_dict(dish) # לשאול את ליאור מה הוא מקבל מראוט כי לא מעבירים לו כלום ברגע שמפעילים את הפונקציה
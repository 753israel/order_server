from backend.models.dailyMenu import DailyMenu
from backend.models.order import Order
from backend.models.dish import Dish

from backend.controllers.order_controller import delete_order_no_check
from backend.utils.email_utils import send_delete_order_email

from backend.database import db
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from datetime import date, timedelta


def dailyMenu_exists(date) -> bool:
    statement = select(DailyMenu).where(DailyMenu.due_date == date)
    dailyMenu = db.session.execute(statement).first()
    if dailyMenu:
        return True
    else:
        return False

def add_dailyMenu(dailymenus):
    try:
        if not dailymenus.dishes:
            raise ValueError("DailyMenu must contain at least one dish")  # בדיקה אם רשימת המנות ריקה

        db.session.add(dailymenus)  # הוספה ל-session
        db.session.flush()  # שמירה על האובייקט לפני חיבור המנות
        db.session.commit()  # שמירה סופית במסד הנתונים
        db.session.refresh(dailymenus)  # עדכון האובייקט עם נתונים חדשים מהמסד
        return dailymenus, True  # המרה ל- JSON תקני
    except:
        db.session.rollback()
        return {"error": "Database insertion failed"}, False


def get_dailymenu_by_date(date):
    statement = select(DailyMenu).where(DailyMenu.due_date == date).options(selectinload(DailyMenu.dishes))
    dailymenu = db.session.execute(statement).scalar()
    if dailymenu:
        return dailymenu, True
    return None, False

def get_all_dailymenu_by_date():
    statement = select(DailyMenu).where(DailyMenu.due_date >= date.today()).options(selectinload(DailyMenu.dishes)).order_by(DailyMenu.due_date)
    dailymenu_list = db.session.execute(statement).scalars().all()
    if dailymenu_list:
        return dailymenu_list, True
    return None, False

def add_dish_to_menu(menu_id: int, dish_id: int):
    try:
        # menu_statement = select(DailyMenu).where(DailyMenu.dailymenu_id == menu_id).options(selectinload(DailyMenu.dishes))
        # menu = db.session.execute(menu_statement).scalar()

        # שולף את התפריט לפי מזהה
        menu = db.session.get(DailyMenu, menu_id)
        if not menu:
            return {"error": f"Menu ID {menu_id} not found"}

        # מוודא שהמנה כבר לא  קיימת בתפריט
        if dish_id in [dish.dish_id for dish in menu.dishes]:
            return {"error": f"Dish ID {dish_id} already in menu"}

        # dish_statement = select(Dish).where(Dish.dish_id == dish_id)
        # dish = db.session.execute(dish_statement).scalar()
        dish = db.session.get(Dish, dish_id)
        if not dish:
            return {"error": f"Dish ID {dish_id} not found"}

        # שולף את המנה ומוסיף לרשימת dishes של התפריט
        menu.dishes.append(dish)
        db.session.commit()
        db.session.refresh(menu)

        return {"message": f"Dish {dish_id} added to menu {menu_id}"}
    except:
        db.session.rollback()
        return {"error": "Failed to add dish to menu"}

# FIXME - מה לעשות אם יש הזמנות לתפריט?
#
def remove_dish_from_menu(menu_id: int, dish_id: int):
    try:

        # שולף את התפריט לפי מזהה
        menu = db.session.get(DailyMenu, menu_id)
        if not menu:
            return {"error": f"Menu ID {menu_id} not found"}

        if menu.due_date and menu.due_date <= date.today() + timedelta(days=2):
            raise ValueError("אי אפשר למחוק מנה פחות מ־יומיים לפני תאריך היעד")

            # מחפש את המנה לפי מזהה
        dish_to_remove = next((dish for dish in menu.dishes if dish.dish_id == dish_id), None)
        if not dish_to_remove:
            return {"error": f"Dish ID {dish_id} not in menu"}

        menu.dishes.remove(dish_to_remove)
        db.session.commit()
        db.session.refresh(menu)

        statement = select(Order).where(Order.due_date == menu.due_date, Order.dish_id == dish_id).options(
            selectinload(Order.employee)).options(selectinload(Order.dish))
        orders = db.session.execute(statement).scalars().all()

        for order in orders:
            delete_order_no_check(order)

        employee_email_list = [order.employee.email for order in orders]
        send_delete_order_email(employee_email_list)
        return {"message": f"Dish {dish_id} removed from menu {menu_id}"}
    except:
        db.session.rollback()
        return {"error": "Failed to remove dish from menu"}


def get_dailymenu_by_id(menu_id: int):
    try:
        statement = (
            select(DailyMenu)
            .where(DailyMenu.dailymenu_id == menu_id)
            .options(selectinload(DailyMenu.dishes))
        )
        dailymenu = db.session.execute(statement).scalar()
        return dailymenu
    except:
        return None

def update_dailymenu_by_id(menu_id: int, updated_data: dict):
    try:
        menu = db.session.get(DailyMenu, menu_id)
        if not menu:
            return {"error": f"Menu ID {menu_id} not found"}

        # עדכון תאריך אם התקבל
        if "due_date" in updated_data:
            menu.due_date = updated_data["due_date"]

        # אם התקבלה רשימת מנות חדשה
        if "dishes" in updated_data:
            from backend.models.dish import Dish
            new_dishes = []
            for dish_id in updated_data["dishes"]:
                dish = db.session.get(Dish, dish_id)
                if dish:
                    new_dishes.append(dish)
            menu.dishes = new_dishes

        db.session.commit()
        db.session.refresh(menu)
        return dailymenus_to_dict(menu)

    except:
        db.session.rollback()
        return {"error": "Failed to update daily menu"}


def dailymenus_to_dict(dailymenu: DailyMenu):
    return dailymenu.to_dict()

def dailymenus_from_dict(dailymenu_dict: dict):
    return DailyMenu.from_dict(dailymenu_dict)
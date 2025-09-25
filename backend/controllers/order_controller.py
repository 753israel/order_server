from backend.models.employee import Employee
from backend.models.order import Order
from backend.models.dish import Dish
from backend.database import db
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from datetime import date, timedelta
from backend.utils.email_utils import send_order_email  # ← פונקציית השליחה של המייל
import os
from dotenv import load_dotenv

load_dotenv()  # טוען משתני סביבה מהקובץ .env


ORDERS_PER_SLOT = int(os.getenv("ORDERS_PER_SLOT"))


# add new order
def add_order(order: Order):
    try:
        db.session.add(order)
        db.session.commit()
        db.session.refresh(order)  # מעדכן את האובייקט עם הנתונים החדשים
        return order, True
    except Exception as ex:
        db.session.rollback()
        error = str(ex)
        return error, False


def can_order_by_time(date, hour) -> int:
    statement = select(Order).where(Order.due_date == date, Order.due_hour == hour)
    orders = db.session.execute(statement).scalars().all()
    return ORDERS_PER_SLOT > len(orders)

def get_orders_by_employee(employee_id):
    statement = select(Order).where(Order.employee_id == employee_id).options(selectinload(Order.dish))
    orders = db.session.execute(statement).scalars().all()
    return orders

def send_order_confirmation(employee_id: str, order_data: dict):
    dish_id = order_data.get("dish_id")  # מזהה את המנה מתוך הנתונים
    dish = db.session.get(Dish, dish_id)  # שולף את פרטי המנה מהדאטה בייס

    if not dish:
        return {"success": False, "message": "המנה לא נמצאה"}  # שולח הודעת שגיאה אם לא נמצא

    # מוסיף את פרטי המנה להזמנה
    order_data["dish_name"] = dish.name
    order_data["description"] = dish.description
    order_data["image"] = dish.image

    employee = db.session.get(Employee, employee_id)  # שולף את העובד לפי מזהה

    if not employee:
        return {"success": False, "error": "העובד לא נמצא"}  # אם העובד לא קיים, שולח שגיאה

    # שולח את המייל לעובד עם פרטי ההזמנה
    send_order_email(employee.email, employee.fullName, order_data)
    return {"success": True, "message": "המייל נשלח בהצלחה"}  # מחזיר הודעת הצלחה



def dishes_per_day(date):
    # ️ מייצרים שאילתה שבוחרת מזהה מנה וכמות מופעים שלה באותו יום
    statement = (
        select(Order.dish_id, func.count(Order.dish_id).label('dish_count'))  # ← סופרים כמה הזמנות לכל מנה
        .where(Order.due_date == date)                                        # ← מסננים לפי תאריך יעד
        .group_by(Order.dish_id)                                              # ← מקבצים לפי מזהה מנה
    )

    #  מריצים את השאילתה במסד הנתונים ומחזירים את כל התוצאות
    rows = db.session.execute(statement).fetchall()

    #  יוצרים רשימה חדשה שתכיל את התוצאות המעובדות
    result = []

    #  עבור כל שורה בתוצאות (מנה וכמות), שולפים את המנה המלאה
    for row in rows:
        dish = db.session.get(Dish, row.dish_id)  # ← שולפים את רשומת המנה מהטבלה dishes לפי ID

        if dish:  #  אם נמצאה מנה, מוסיפים אותה לרשימת התוצאות
            result.append({
                "dish": dish.to_dict(),          # ← המרה של האובייקט למילון JSON להעברה ל־React
                "dish_count": row.dish_count     # ← כמות ההזמנות למנה זו
            })

    #  מחזירים את הרשימה עם כל המנות שהוזמנו ביום הנתון
    return result



# delete existing order
def delete_order(order_id: str) -> bool:
    order = db.session.get(Order, order_id)
    if not order:
        raise ValueError("ההזמנה לא נמצאה")

    #  תנאי: האם תאריך היעד כבר קרוב תוך פחות מ־2 ימים?
    if order.due_date and order.due_date <= date.today() + timedelta(days=2):
        raise ValueError("אי אפשר למחוק מנה פחות מ־יומיים לפני תאריך היעד")

    delete_order_no_check(order)

def delete_order_no_check(order: Order) -> bool:
    db.session.delete(order)
    db.session.commit()
    return True

def order_from_dict(order_dict: dict):
    return Order.from_dict(order_dict)


def order_to_dict(order: Order):
    print("Converted order:", order)

    return Order.to_dict(order)

##########################################################################################

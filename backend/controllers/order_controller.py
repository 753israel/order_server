from operator import truediv

from backend.models.order import Order
from backend.models.dish import Dish
from backend.database import db
from sqlalchemy import select, or_, func
from sqlalchemy.orm import selectinload
from datetime import date, timedelta
import os
from dotenv import load_dotenv

load_dotenv()  # טוען משתני סביבה מהקובץ .env


ORDERS_PER_SLOT = int(os.getenv("ORDERS_PER_SLOT"))
print("ORDERS_PER_SLOT:", os.getenv("ORDERS_PER_SLOT"))
print("ORDERS_PER_SLOT:", ORDERS_PER_SLOT)

# ORDERS_PER_SLOT = int(os.getenv("ORDERS_PER_SLOT", "5"))  # 5 הוא ערך ברירת מחדל


# add new order
def add_order(order: Order) -> Order:
    try:
        db.session.add(order)
        db.session.commit()
        db.session.refresh(order)  # מעדכן את האובייקט עם הנתונים החדשים
        return order
    except Exception as ex:
        db.session.rollback()
        error = str(ex)
        print(error)
        return error


def can_order_by_time(date, hour) -> int:
    statement = select(Order).where(Order.due_date == date, Order.due_hour == hour)
    orders = db.session.execute(statement).scalars().all()
    print("can_order_by_time", ORDERS_PER_SLOT, len(orders))
    return ORDERS_PER_SLOT > len(orders)

def get_orders_by_employee(employee_id):
    statement = select(Order).where(Order.employee_id == employee_id).options(selectinload(Order.dish))
    orders = db.session.execute(statement).scalars().all()
    print(orders)
    return orders


# def dishes_per_day(date):
#     # aggregation - קיבוץ
#     #     SQL    SELECT dish.name, count(dish_id) as dish_count FROM public.orders
#     #            inner join order on order.dish_id = dish.dish_id
#     #            where due_date = '2025-06-28'
#     #            group by dish_id
#     statement = select(Dish, func.count(Order.order_id).label('dish_count'))\
#         .join(Order, Order.dish_id == Dish.dish_id)\
#         .where(Order.due_date == date)\
#         .group_by(Dish.dish_id)
#     orders_per_day = db.session.execute(statement).fetchall()
#     print('orders_per_day', orders_per_day)
#     return orders_per_day


def dishes_per_day(date):
    # ⚙️ מייצרים שאילתה שבוחרת מזהה מנה וכמות מופעים שלה באותו יום
    statement = (
        select(Order.dish_id, func.count(Order.dish_id).label('dish_count'))  # ← סופרים כמה הזמנות לכל מנה
        .where(Order.due_date == date)                                        # ← מסננים לפי תאריך יעד
        .group_by(Order.dish_id)                                              # ← מקבצים לפי מזהה מנה
    )

    # 🔎 מריצים את השאילתה במסד הנתונים ומחזירים את כל התוצאות
    rows = db.session.execute(statement).fetchall()

    # 📦 יוצרים רשימה חדשה שתכיל את התוצאות המעובדות
    result = []

    # 🔄 עבור כל שורה בתוצאות (מנה וכמות), שולפים את המנה המלאה
    for row in rows:
        dish = db.session.get(Dish, row.dish_id)  # ← שולפים את רשומת המנה מהטבלה dishes לפי ID

        if dish:  # ✅ אם נמצאה מנה, מוסיפים אותה לרשימת התוצאות
            result.append({
                "dish": dish.to_dict(),          # ← המרה של האובייקט למילון JSON להעברה ל־React
                "dish_count": row.dish_count     # ← כמות ההזמנות למנה זו
            })

    # 🔚 מחזירים את הרשימה עם כל המנות שהוזמנו ביום הנתון
    return result



# delete existing order
def delete_order(order_id: str) -> bool:
    order = db.session.get(Order, order_id)
    if not order:
        raise ValueError("ההזמנה לא נמצאה")

    # ✋ תנאי: האם תאריך היעד כבר קרוב תוך פחות מ־2 ימים?
    if order.due_date and order.due_date <= date.today() + timedelta(days=2):
        raise ValueError("אי אפשר למחוק מנה פחות מ־יומיים לפני תאריך היעד")

    db.session.delete(order)
    db.session.commit()
    return True



# # get by employee_id
# def get_order_by_employee(employee_id: str) -> Order:
#     if employee_id in order_DB:
#         return order_DB[employee_id]
#     return None
#
#
# def get_order_by_id(order_id) -> Order:
#     for order_list in order_DB:
#         for order in order_list:
#             if order.order_id == order_id:
#                 return order
#     return None
#
#
# def get_orders_by_employee(employee_id):
#     statement = select(Order).where(Order.employee_id == employee_id)
#     orders = db.session.execute(statement).scalars().all();
#     return orders
#
#
# # get by employee_id and date
# def get_order_by_employee_and_create_date(employee_id: str, create_date: str) -> Order:
#     if employee_id in order_DB:
#         for order in order_DB[employee_id].values():
#             if order.create_date == create_date:
#                 return order
#
#     return None
#
#
# # get by date
# def get_orders_by_date(due_date: str) -> list[Order]:
#     orders_by_date = []
#     for order_list in order_DB.values():  # הערכים הם רשימות של הזמנות
#         for order in order_list:  # לולאה על רשימהת הזמנות אחת
#             if order.due_date == due_date:
#                 orders_by_date.append(order)
#
#     return orders_by_date
#
#
# """
#     order: {order_id:3, ....}
#     index = -1
#       0                  1                    2                 3
#     [ {order_id:1, ...}, {order_id:2, ...}, {order_id:3, ...}, {order_id:4, ...}]
#     index = 2
#     [index] = order
# """
#
#
# # update existing order
# def update_order(order: Order):
#     # TODO add confition only if diff between current date to due date > 4 dats
#     if order.employee_id in order_DB:
#         order_list = order_DB[order.employee_id]
#         index = -1
#         for i in range(len(order_list)):
#             if order_list[i].order_id == order.order_id:
#                 index = i
#         if index > -1:
#             order_list[index] = order
#
#
# # delete existing order
# def delete_order(order_id: str) -> bool:
#     for order_list in order_DB.values():
#         index = -1
#         for i in range(len(order_list)):
#             if order_list[i].order_id == order_id:
#                 index = i
#         if index > -1:
#             order_list.pop(index)
#             return True
#     return False


def order_from_dict(order_dict: dict):
    return Order.from_dict(order_dict)


def order_to_dict(order: Order):
    print("Converted order:", order)

    return Order.to_dict(order)

##########################################################################################

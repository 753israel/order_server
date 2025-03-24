from flask import request
from models.order import Order


# get by employee_id
# get by date
# add
# update
# update axsisting order

order_database = {}
"""
    # דוגמה לשימוש:
    order1 = Order(order_id=101, employee_id=1, item="Laptop")
    order2 = Order(order_id=102, employee_id=1, item="Mouse")
    order3 = Order(order_id=103, employee_id=2, item="Keyboard")

# הוספת ההזמנות    
    add_order(order1)
    add_order(order2)
    add_order(order3)

# הצגת בסיס הנתונים לאחר ההוספה    
    print(order_database)
    פלט לדוגמא
    {
    1: [Order(101, 1, "Laptop"), Order(102, 1, "Mouse")],
    2: [Order(103, 2, "Keyboard")]
    }

"""

def add_order(order:Order):
    if order.employee_id not in order_database:
        order_database[order.employee_id] = []
    order_database[order.employee_id].append(order)



def get_order(employee_id:str)-> Order | None:
    if employee_id in order_database:
        return order_database[employee_id]
    return None




def get_order_date(employee_id:str,create_date:str)-> Order | None:
    if employee_id in order_database:
        order_list = order_database[employee_id]
        for order in order_list:
            if order.create_date == create_date:
                return order
        return None




# באמצעות השיטה הסטטית from_dict
def order_from_dict(order_dict:dict):
    return Order.from_dict(order_dict)

# מקבלת אובייקט של עובד וממירה אותו למילון
def employee_to_dict(order):
    return Order.to_dict(order)


#למחוק
def order_exists(employee_id:str,create_date:str)->bool:
    if employee_id in order_database:
        order_list = order_database[employee_id]
        for order in order_list:
            if order.create_date == create_date:
                return True
        return False
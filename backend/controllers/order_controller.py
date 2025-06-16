from backend.models.order import Order
from backend.database import db
from sqlalchemy import select, or_
from typing import Union

my_dict = {"1234":[], "1235":[]}

"""
המילון מקבל זוגות
employee כל זוג מורכב מ: המפתח מספר עובד, וערך שהוא העצם 

order_database={
    "1232":[{
        order_id = "1111"
        employee_id="1232"
        create_date="22.1.2025"
        dish="meat"
        price="14.90"
        },{
        order_id = "1112"
        employee_id="1232"
        create_date="23.1.2025"
        dish="meat"
        price="14.90"
        }],
    "1233":[{
        order_id = "2222"
        employee_id="1233"
        create_date="22.1.2025"
        dish="fish"
        price="14.90"
        }]
}

"""

order_DB = {}  # "1232"=[object1, object2], "1233"=[object3, object4], "1234":[object5]

for k in order_DB.keys():
    lst = order_DB[k]
    for order in lst:
        print(order)

for v in order_DB.values():
    print(v)



"""
for order_list in order_DB.values() [ [object1, object2],[object3, object4], [object5] ]
    for order in order_list:
          if order.create_date == create_date:
                orders_by_date.append(order)

order_list          order
[object1, object2]
                    object1
                    object2
"""
# add new order
def add_order(order:Order) -> Order:
    try:
        db.session.add(order)
        db.session.commit()
        return None
    except Exception as ex:
        db.session.rollback()
        error = str(ex)
        print(error)
        return error




def count_orders_by_time(date, hour) -> int:
    return 5

# get by employee_id
def get_order_by_employee(employee_id:str) -> Order :
    if employee_id in order_DB:
        return order_DB[employee_id]
    return None

def get_order_by_id(order_id) -> Order :
    for order_list in order_DB:
        for order in order_list:
            if order.order_id == order_id:
                return order
    return None

# get by employee_id and date
def get_order_by_employee_and_create_date(employee_id:str, create_date:str) -> Order :
    if employee_id in order_DB:
       for order in order_DB[employee_id].values():
           if order.create_date == create_date:
               return order

    return None


# get by date
def get_orders_by_date(due_date:str) -> list[Order]:
    orders_by_date = []
    for order_list in order_DB.values(): # הערכים הם רשימות של הזמנות
        for order in order_list:    #לולאה על רשימהת הזמנות אחת
            if order.due_date == due_date:
                orders_by_date.append(order)

    return orders_by_date

"""
    order: {order_id:3, ....}
    index = -1
      0                  1                    2                 3
    [ {order_id:1, ...}, {order_id:2, ...}, {order_id:3, ...}, {order_id:4, ...}]
    index = 2
    [index] = order
"""
# update existing order
def update_order(order:Order):
    # TODO add confition only if diff between current date to due date > 4 dats
    if order.employee_id in order_DB:
        order_list = order_DB[order.employee_id]
        index = -1
        for i in range(len(order_list)):
            if order_list[i].order_id == order.order_id:
                index = i
        if index > -1:
            order_list[index] = order

# delete existing order
def delete_order(order_id: str) -> bool:
    for order_list in order_DB.values():
        index = -1
        for i in range(len(order_list)):
            if order_list[i].order_id == order_id:
                index = i
        if index > -1:
            order_list.pop(index)
            return True
    return False


def order_from_dict(order_dict:dict):
    return Order.from_dict(order_dict)

def order_to_dict(order: Order):
    print("Converted order:", order)

    return Order.to_dict(order)

##########################################################################################

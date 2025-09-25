from sqlalchemy import ForeignKey
from sqlalchemy.orm import relationship
from backend.database import db
from backend.models.dish import Dish

class Order(db.Model):
    __tablename__ = "orders"
    order_id = db.Column(db.Integer, primary_key=True, autoincrement=True)  # ID אוטומטי וייחודי
    employee_id = db.Column(db.String, ForeignKey('employees.employee_id'), nullable=False)
    employee = relationship("Employee", back_populates="orders")
    create_date = db.Column(db.DateTime, nullable=False)
    due_date = db.Column(db.Date, nullable=False)
    due_hour = db.Column(db.Time, nullable=False)
    dish_id = db.Column(db.Integer, ForeignKey('dishes.dish_id'), nullable=False)
    dish = relationship("Dish", back_populates="orders")
    price = db.Column(db.Numeric(10,2), nullable=False)  # מ-10 עד 99,ושתי ספרות

    def to_dict(self):
        order_dict = {}
        order_dict["order_id"] = self.order_id
        order_dict["employee_id"] = self.employee_id
        order_dict["create_date"] = str(self.create_date)
        order_dict["due_date"] = str(self.due_date)
        order_dict["due_hour"] = str(self.due_hour)
        order_dict["dish_id"] = self.dish_id
        order_dict["price"] = self.price
        order_dict["dish"] = Dish.to_dict(self.dish)
        return order_dict

    @staticmethod
    def from_dict(order_dict: dict):
        order_id = order_dict.get("order_id")  # get מחזיר none אם לא קיים
        employee_id = order_dict["employee_id"]
        create_date = order_dict["create_date"]
        due_date = order_dict["due_date"]
        due_hour = order_dict["due_hour"]
        dish_id = order_dict["dish_id"]
        price = order_dict["price"]
        return Order(order_id=order_id, employee_id=employee_id, create_date=create_date,
                     due_date=due_date,due_hour=due_hour, dish_id=dish_id, price=price)



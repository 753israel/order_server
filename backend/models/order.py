from datetime import datetime
from sqlalchemy import Integer, ForeignKey
from sqlalchemy.orm import relationship
from backend.database import db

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
    price = db.Column(db.Numeric(10,2), nullable=False)

    def to_dict(self):
        order_dict = {}
        order_dict["order_id"] = self.order_id
        order_dict["employee_id"] = self.employee_id
        order_dict["create_date"] = str(self.create_date)
        order_dict["due_date"] = str(self.due_date)
        order_dict["due_hour"] = str(self.due_hour)
        order_dict["dish_id"] = self.dish_id
        order_dict["price"] = self.price
        return order_dict

    def from_dict(order_dict: dict):
        order_id = order_dict.get("order_id")  # None ביצירה חדשה

        employee_id = order_dict["employee_id"]
        create_date_str = order_dict["create_date"]
        due_date_str = order_dict["due_date"]
        due_hour_str = order_dict["due_hour"]

        create_date = datetime.strptime(create_date_str, "%Y-%m-%d %H:%M:%S")
        due_date = datetime.strptime(due_date_str, "%Y-%m-%d").date()
        due_hour = datetime.strptime(due_hour_str, "%H:%M").time()

        dish_id = int(order_dict["dish_id"])
        price = float(order_dict["price"])

        return Order(
            order_id=order_id,
            employee_id=employee_id,
            create_date=create_date,
            due_date=due_date,
            due_hour=due_hour,
            dish_id=dish_id,
            price=price
        )
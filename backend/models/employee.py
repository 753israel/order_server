from backend.database import db
from sqlalchemy.orm import relationship


class Employee(db.Model):
    __tablename__ = "employees" # שם הטבלה בדאטה ביס
    fullName = db.Column(db.String, nullable=False)
    employee_id = db.Column(db.String, primary_key=True)
    email = db.Column(db.String, unique=True, nullable=False)
    password = db.Column(db.String, nullable=False)
    phone = db.Column(db.String, nullable=False)
    role = db.Column(db.String, nullable=False)  # regular / cheff
    orders = relationship("Order", back_populates="employee")

    def to_dict(self): # פונקציה ששמה לי את כל המשתנים בצורת מילון עם מפתח
        employee_dict = {}
        employee_dict["fullName"] = self.fullName
        employee_dict["employee_id"] = self.employee_id
        employee_dict["email"] = self.email
        employee_dict["password"] = self.password
        employee_dict["phone"] = self.phone
        employee_dict["role"] = self.role
        return employee_dict

    @staticmethod
    def from_dict(employee_dict: dict): # מקבל אובייקט ומרכיב מימנו מילון
        fullName = employee_dict["fullName"]
        employee_id = employee_dict["employee_id"]
        email = employee_dict["email"]
        password = employee_dict["password"]
        phone = employee_dict["phone"]
        role = employee_dict["role"]
        return Employee(fullName=fullName, employee_id=employee_id, email=email, password=password, phone=phone, role=role)

    def __str__(self):
        return f"{self.employee_id} {self.email} {self.phone}"
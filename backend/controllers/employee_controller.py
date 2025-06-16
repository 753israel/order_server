from backend.models.employee import Employee
from backend.database import db
from sqlalchemy import select, or_
from typing import Union
import jwt
import datetime
from datetime import timezone, timedelta  # ווידוא שהכל יובא נכון


"""
המילון מקבל זוגות
employee כל זוג מורכב מ: המפתח מספר עובד, וערך שהוא העצם 

employee_database={
    "1232":{
        employee_id="1232"
        email="aaa@mail.com"
        password="12345"
        phone="0541234567"
        },
    "1233":{
        employee_id="1233"
        email="bbb@mail.com"
        password="12345"
        phone="0541234568"
        }
}

"""
employee_database = {}  # 1232={employee attributes}, 1233={employee attributes}

SECRET_KEY = "ilovemyawifeDinaandiloveBarcelona"

def generate_token(employee_id):
    print("🔍 Employee ID:", employee_id)

    payload = {
        "employee_id": employee_id,
        "exp": datetime.datetime.now(timezone.utc) + timedelta(days=30)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256") # חתימת הטוקן
    return token

def add_employee(employee: Employee):
    try:
        db.session.add(employee)
        db.session.commit()
        db.session.refresh(employee)
        return employee
    except Exception as ex:
        db.session.rollback()
        error = str(ex)
        print(error)
        return error


def get_employee(employee_id: str) -> Union[Employee, None]:
    if employee_id in employee_database:
        return employee_database[employee_id]  # dictionary[key] = value
    return None


def get_employees():
    return employee_database


def employee_exists(employee_id: str, email: str) -> bool:
    try:
        statement = select(Employee).where(or_(Employee.employee_id == employee_id, Employee.email == email))
        employee = db.session.execute(statement).first()
        if employee:
            return True
        else:
            return False
    except Exception as ex:
        print(ex)
        return True


def login_employee(email: str, password: str) -> Employee:
    try:
        statement = select(Employee).where(Employee.email == email, Employee.password == password)
        employee = db.session.execute(statement).scalar_one_or_none()

        return employee
    except Exception as ex:
        print(ex)
        db.session.rollback()
        return None




def update_employee(employee: Employee):
    if employee.employee_id in employee_database:
        employee_database[employee.employee_id] = employee


def remove_employee(employee_id: str):
    if employee_id in employee_database:
        employee_database.pop(employee_id)


def employee_from_dict(employee_dict: dict):
    return Employee.from_dict(employee_dict)


def employee_to_dict(employee: Employee):
    return employee.to_dict()
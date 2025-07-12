from backend.models.employee import Employee
from backend.database  import db
from sqlalchemy import select, or_
from typing import Union

employee_database = {}
#הוספה של עובד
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


# בודק אם העובד קיים או לא לפי id ו email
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

# כניסה של עובד לפי id ו email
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
from backend.models.employee import Employee
from backend.database  import db
from sqlalchemy import select, or_



def add_employee(employee: Employee):
    try:
        db.session.add(employee)
        db.session.commit()
        db.session.refresh(employee)
        return employee, True
    except Exception as ex:
        db.session.rollback()
        error = str(ex)
        return error, False



def employee_exists(employee_id: str, email: str) -> bool:
    try:
        statement = select(Employee).where(or_(Employee.employee_id == employee_id, Employee.email == email))
        employee = db.session.execute(statement).first()
        if employee:
            return True
        else:
            return False
    except:
        return True


def login_employee(email: str, password: str) -> Employee:
    try:
        statement = select(Employee).where(Employee.email == email, Employee.password == password)
        employee = db.session.execute(statement).scalar_one_or_none()
        return employee
    except:
        db.session.rollback()
        return None



def employee_from_dict(employee_dict: dict):
    return Employee.from_dict(employee_dict)


def employee_to_dict(employee: Employee):
    return employee.to_dict()
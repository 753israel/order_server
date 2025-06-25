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
    try: # חייב לכתוב ככה
        db.session.add(employee) # רק מכין את האובייקט ל-commit, לא כותב בפועל ל-DB.
        db.session.commit() # הוא הרגע שבו הנתונים נכתבים פיזית
        db.session.refresh(employee)  # טוען מחדש את employee מהמסד כדי לוודא שהוא מעודכן (למשל, אם נוספה לו ID חדש אוטומטי)
        return employee   # מחזיר את האובייקט (כבר כולל עדכונים שנשמרו)
    except Exception as ex:   # אם תתרחש שגיאה במהלך try, היא תיתפס כאן בתוך המשתנה ex
        db.session.rollback()   # מבטל את כל השינויים שלא נשמרו למסד (undo)
        error = str(ex)   # ממיר את השגיאה למחרוזת כדי שנוכל להדפיס או להחזיר אותה
        print(error)   # מדפיס את פרטי השגיאה לקונסול (עוזר להבין מה השתבש)
        return error   # מחזיר את השגיאה כתשובה לפונקציה (אם אתה רוצה להעביר אותה הלאה)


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
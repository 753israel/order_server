# מחזיק את כל הפעולות של העובד
from models.employee import Employee

employee_database = {}

# מביא מבחוץ מספר עובד אם קיים מחזיר אותו אם לא מחזיר None
def get_employee_by_id(employee_id:str) -> Employee | None:
    if employee_id in employee_database:
        return employee_database[employee_id]
    return None

# מחזיר את כל העובדים שיש ב-database
def get_all_employees():
    return employee_database

# מוסיף אובייקט לפי מפתח של המילון שהוא מספר עובד
def add_employee(employee:Employee):
    if employee.employee_id in employee_database:
        return
    employee_database[employee.employee_id] = employee

# עדכון לעובד קיים אם השתנה לו משהו מבחינת ערכים שלו
def update_employee(employee:Employee):
    if employee.employee_id in employee_database:
        employee_database[employee.employee_id] = employee

# מחיקה של העובד אם הוא קיים במאגר, מוחק את כל הערכים לפי המפתח
def delete_employee(employee_id: str):
    # בודק אם מזהה העובד קיים במאגר העובדים
    if employee_id in employee_database:
        # מחיקת כל הערכים הקשורים לעובד לפי המפתח (employee_id)
        employee_database.pop(employee_id)


# פונקציה זו מקבלת מילון המכיל נתוני עובד וממירה אותו לאובייקט Employee
# באמצעות השיטה הסטטית from_dict
def employee_from_dict(employee_dict:dict):
    return Employee.from_dict(employee_dict)

# מקבלת אובייקט של עובד וממירה אותו למילון
def employee_to_dict(employee):
    return employee.to_dict(employee)

# מקבל מפתח ובודק בכלל אם הוא נימצא במילון או לא
def employee_exists(employee_id:str)->bool:
    if employee_id in employee_database:
        return True
    return False
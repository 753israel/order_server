
# מחלקה של עובד
class Employee:
    def __init__(self,employee_id,email,password,phone):
        self.employee_id = employee_id
        self.email = email
        self.password = password
        self.phone = phone
    # מתאר עובד אחד אבל במילון
    def to_dict(self) -> dict:
        employee_dict = {}
        employee_dict["employee_id"] = self.employee_id
        employee_dict["email"] = self.email
        employee_dict["password"] = self.password
        employee_dict["phone"] = self.phone
        return employee_dict

    # המרת מילון לאובייקט Employee
    # פונקציה סטטית שלא משתמשת באובייקט המחלקה, אבל שייכת למחלקה
    @staticmethod
    def from_dict(employee_dict:dict):
        employee_id = employee_dict["employee_id"]
        email = employee_dict["email"]
        password = employee_dict["password"]
        phone = employee_dict["phone"]
        return Employee(employee_id,email,password,phone)
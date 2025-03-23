# עושה נתיב לשרת בשביל Http
# (root) server url   http://127.0.0.1:8080/api
# employee url        http://127.0.0.1:8080/api/employees
# Blueprint תכנון פרויקט
# flask is fremwork with web app
from flask import Blueprint,jsonify,request

import controllers.employee_controller as controller

HTTP_CODE_SUCCESS = 200 # הבקשה הצליחה
HTTP_CODE_CREATED = 201 # הצלחתי ליצור משהו
HTTP_CODE_INVALID_DATA = 400 # שלחת נתונים לא תקינים
HTTP_CODE_NOT_FOUND = 404 # לא מצא את מה ששלחת
HTTP_CODE_SERVER_ERROR = 500 # יש בעיה בשרת


employee_bp = Blueprint("employee_bp",__name__)



# path variable: employee_id = 2321
# http://127.0.0.1:8080/api/employees/2321
# שולפת באמצאות סוגריים גדול קטן את המספר ומעביר לפונקציה
# המרת האובייקט employee למילון לפורמט JSON על ידי jsonify
@employee_bp.route("/api/employees/<employee_id>", metods=["GET"])
def get_employee(employee_id):
    try:
        employee = controller.get_employee_by_id(employee_id)
        if employee:
            return jsonify(employee.to_dict()), HTTP_CODE_SUCCESS
        else:
            return jsonify({"massage":f"Employee {employee_id} not found"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"massage":"Internal server error"}), HTTP_CODE_SERVER_ERROR

# לא מקבל שום דבר ומחזיר את כל העובדים
@employee_bp.route("/api/employees", metods=["GET"])
def get_employees():
    try:
        employees = controller.get_all_employees()
        lst = [emp.to_dict() for emp in employees.values()]
        return jsonify(lst), HTTP_CODE_SUCCESS
    except:
        return jsonify({"massage":"Internal server error"}), HTTP_CODE_SERVER_ERROR

#  אתה מקבל עובד
@employee_bp.route("/api/employees", metods=["POST"])
def post_employee():
    """
        פונקציה זו מופעלת כאשר לקוח שולח HTTP POST עם נתוני עובד כ-JSON
        request מחזיק את ה-JSON כמילון
        המרת המילון למופע Employee ושמירתו במאגר

    """
    employee_dict = request.json # המרה מג'סון למילון
    employee = controller.employee_from_dict(employee_dict)  # e mployee
    exists = controller.employee_exists(employee.employee_id)  # פונקציה שמעדכנת אובייקט של עובד במאגר הנתונים
    if exists:
        return jsonify({"massage":f"Employee {employee.employee_id} already exists"}), HTTP_CODE_INVALID_DATA
    else:
        controller.add_employee(employee)                        # מוספים את האובייקט לדטאה
        return jsonify(employee.to_dict()), HTTP_CODE_CREATED


#  ממלא טופס באתר ושולח אותו לקוד עם הנתונים שהכנסנו
@employee_bp.route("/api/employees", methods=["PUT"])
def update_employee():
    try:
        employee_dict = request.json  # ממיר JSON למילון
        employee = controller.employee_from_dict(employee_dict)  # ממיר את המילון לאובייקט Employee
        controller.update_employee(employee)  # פונקציה שמעדכנת אובייקט של עובד במאגר הנתונים
        return jsonify(controller.employee_to_dict(employee)), HTTP_CODE_SUCCESS  # מחזירים את האובייקט JSON וקוד יצירה מוצלח (201)
    except:
        return jsonify({"massage": "Internal server error"}), HTTP_CODE_SERVER_ERROR


# מוחק עובד
@employee_bp.route("/api/employees/<employee_id>", methods=["DELETE"])
def delete_employee(employee_id:str):
    try:
        exists = controller.employee_exists(employee_id)  # פונקציה שמעדכנת אובייקט של עובד במאגר הנתונים
        if exists:
            controller.delete_employee(employee_id)
            return jsonify({"massage":f"Employee {employee_id} deleted successfully"}), HTTP_CODE_SUCCESS
        else:
            return jsonify({"massage":f"Employee {employee_id} not found"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"massage":"server error"}), HTTP_CODE_SERVER_ERROR  #



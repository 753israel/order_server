from flask import Blueprint, jsonify, request
from backend.models.employee import Employee
import backend.controllers.employee_controller as controller
from backend.middleware.auth import generate_token,verify_token
import traceback
import os

EMPLOYEE_CODE = os.getenv("EMPLOYEE_CODE")  # 1q2w3e
CHEFF_CODE = os.getenv("CHEFF_CODE")  # 0o9i8u

HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_AUTHENTICATED = 401  # לא נעשה לוגין
HTTP_CODE_FORBIDDEN = 403  # אין לך הרשאות
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_SERVER_ERROR = 500

# root url     http://127.0.0.1:8080
# employee url http://127.0.0.1:8080/api/employees

employee_bp = Blueprint("employee_bp", __name__)


# @employee_bp.before_request
# def protect():
#     error = verify_token()
#     if error:
#         return error

@employee_bp.route("/api/auth/current-user", methods=["GET"])
def get_current_user():
    # כאן יש להחליף את השורה הבאה לפי שיטת האימות שלך
    employee_id = request.headers.get("employee_id")  # דוגמה להוצאת ID מהבקשה

    # אם אין מזהה משתמש
    if not employee_id:
        return jsonify({"message": "Unauthorized"}), 401

    employee = Employee.query.filter_by(id=employee_id).first()
    if not employee:
        return jsonify({"message": "User not found"}), 404

    return jsonify({"employee_id": employee.id, "name": employee.name})


# path variable: employee_id = 2321
# http://127.0.0.1:8080/api/employees/2321
@employee_bp.route("/api/employees/<employee_id>", methods=["GET"])
def get_employee(employee_id):
    """
        This function is activated when client sent HTTP GET with employee_id at the end of the url
        1) get the employee_id parameter
        2) get the employee instance from the controller
        3.1) if the employee exists (not None), convert it to JSON and send it  "{"id":123, "name":"Avi"}"
        3.2) if the employee does NOT exist, convert a dictionary (with a message) to JSON and send it
    """
    try:
        employee = controller.get_employee(employee_id)
        if employee:
            return jsonify(employee.to_dict()), HTTP_CODE_SUCCESS
        else:
            return jsonify({"message": f"employee {employee_id} not found"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@employee_bp.route("/api/employees", methods=["GET"])
def get_employees():
    """
            Create a new employee
            This function is activated when client sent HTTP POST with employee as JSON data
            request holds the JSON as dictionary
            convert the dictionary into an Employee instance and save it to database


            @app.route("/register", methods=["POST"])
            def register():
            data = request.get_json()
            employee_id = data.get("employee_id")

            if employee_id in users_db:
                return jsonify({"error": "Employee already exists"}), 400

            token = generate_token(employee_id)
            users_db[employee_id] = {"token": token}  # שמירת הטוקן במבנה נתונים

            return jsonify({"message": "Registration successful", "token": token}), 201

        """
    """
        Get Employee by id end return it
        This function is activated when client sent HTTP GET
        1) get the dictionary of employee instances from the controller
        2) convert the dictionary to a list of dictionaries (each employee instance is converted to a dictionary)
        3) use jsonify to convert the list to JSON and return it to the sender
    """
    try:
        employees = controller.get_employees()
        # lst = []
        # for emp in employees.values():
        #     lst.append(emp.to_dict())
        lst = [emp.to_dict() for emp in employees.values()]  # syntax of list comprehension
        return jsonify(lst), HTTP_CODE_SUCCESS
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@employee_bp.route("/api/register", methods=["POST"])
def register_employee():
    try:
        employee_dict = request.get_json()  # שימוש תקין בקריאת ה-JSON
        code = employee_dict.get("code")
        # employee_id = employee_dict.get("employee_id")  # ✅ תיקון
        employee = controller.employee_from_dict(employee_dict)
        
        # # אם המשתמש בחר בתפקיד טבח אבל קוד הטבח שגוי
        # if employee.role == "cheff" and code != CHEFF_CODE:
        #     return jsonify({"message": "invalid cheff code"}), HTTP_CODE_INVALID_DATA
        # # אם המשתמש בחר בתפקיד עובד אבל קוד העובד שגוי
        # if employee.role == "regular" and code != EMPLOYEE_CODE:
        #     return jsonify({"message": "invalid employee code"}), HTTP_CODE_INVALID_DATA

        exists = controller.employee_exists(employee.employee_id, employee.email)

        print("🚀 Sending Response:", employee)  # בדיקה קריטית!
        # response_data = {"message": "Registration successful", "token": token}
        # print("📩 Server Response Data:", response_data)  # כאן להוסיף את ההדפסה!

        if exists:  # 2.1) if employee id already exists
            return jsonify({
                "message": f"employee {employee.employee_id} or {employee.email} already exists"}), HTTP_CODE_INVALID_DATA
        else:
            result = controller.add_employee(employee)  # 3) add instance to database
            print(result)
            if result:
                print("🔍 Server Response:", {"message": "Registration successful"})  # בדיקה!
                print("🚀 Sending Response result:", result)  # בדיקה קריטית!
                return jsonify(controller.employee_to_dict(employee)), HTTP_CODE_CREATED, {
                    "Content-Type": "application/json"}
            return jsonify({"message": result}), HTTP_CODE_INVALID_DATA
    except Exception as ex:
        print('error', ex)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@employee_bp.route("/api/employees/login", methods=["POST"])
def login_employee():
    """
        This function is activated when client sent HTTP POST with employee email and password as JSON data
        request holds the JSON as dictionary
        convert the dictionary into an Employee instance and save it to database
    """
    try:
        # authentication
        auth_dict = request.json  # 1) get json as dictionary
        email = auth_dict["email"]
        password = auth_dict["password"]
        employee = controller.login_employee(email, password)
        if not employee:
            return jsonify({"message": "email or password are incorrect"}), HTTP_CODE_INVALID_DATA

        token = generate_token(employee.employee_id)  # יצירת טוקן עם ה-ID הנכון
        print("🔑 Generated token:", token)  # בדיקה!
        return jsonify({"employee": controller.employee_to_dict(employee), "token": token}), HTTP_CODE_CREATED
    except Exception as ex:
        print(ex)
        traceback.print_exc()
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# update: like POST  methods["PUT"]
"""
PUT:
פעולה זו משמשת לעדכון של משאב קיים או ליצירה של משאב חדש אם הוא לא קיים.
כלומר, היא תחליף את המשאב הישן בחדש.
לדוגמה, אם אתה מעדכן פרטי משתמש בפרופיל שלך, בקשת PUT יכולה לשמש לכך.
"""


@employee_bp.route("/api/employees/", methods=["PUT"])
def put_employee():
    try:
        employee_dict = request.json
        employee = controller.employee_from_dict(employee_dict)
        controller.update_employee(employee)
        return jsonify(controller.employee_to_dict(employee)), HTTP_CODE_SUCCESS
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# delete (employee_id): methods["DELETE"]
"""
DELETE:
פעולה זו משמשת למחיקת משאב מהשרת.
לדוגמה, כשאתה מוחק פוסט או תמונה מאתר, הפעולה שמבוצעת היא בקשת DELETE.
"""


@employee_bp.route("/api/employees/<employee_id>", methods=["DELETE"])
def delete_employee(employee_id):
    try:
        exists = controller.employee_exists(employee_id)
        if exists:
            controller.remove_employee(employee_id)
            return jsonify({"message": f"employee {employee_id} deleted successfully"}), HTTP_CODE_SUCCESS
        else:
            return jsonify({"message": f"employee {employee_id} not found"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR
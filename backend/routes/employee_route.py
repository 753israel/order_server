from flask import Blueprint, jsonify, request
import backend.controllers.employee_conroller as controller
from backend.middleware.auth import generate_token

import os


HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_AUTHENTICATED = 401  # לא נעשה לוגין
HTTP_CODE_FORBIDDEN = 403  # אין לך הרשאות
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_SERVER_ERROR = 500



employee_bp = Blueprint("employee_bp", __name__)



@employee_bp.route("/api/register", methods=["POST"])
def register_employee():
    """
            Creates a new employee
            This function is activated when client sent HTTP POST with employee as JSON data
            request converts the JSON as dictionary
            converts the dictionary into an Employee object and save it to database
    """
    try:
        # load_dotenv()
        secret_key_CHEFF = os.getenv("CHEFF_CODE")
        secret_key_EMPLOYEE = os.getenv("EMPLOYEE_CODE")
        employee_dict = request.get_json()  # שימוש תקין בקריאת ה-JSON
        company_code = employee_dict.get("company_code")  # שולף את הקוד ומשאיר את שאר השדות נקיים

        # ישלוף רק את השדות שהוא צריך מהמילון
        employee = controller.employee_from_dict(employee_dict)
        exists = controller.employee_exists(employee.employee_id, employee.email)


        if exists:  # 2.1) if employee id already exists
            return jsonify({
                "error": f"employee {employee.employee_id} or {employee.email} already exists"}), HTTP_CODE_INVALID_DATA

        if employee.role == 'regular' and company_code != secret_key_EMPLOYEE:
            return jsonify({"error": "קוד החברה לא תקין"}), HTTP_CODE_INVALID_DATA
        if employee.role == 'cheff' and company_code != secret_key_CHEFF:
            return jsonify({"error": "קוד החברה לא תקין"}), HTTP_CODE_INVALID_DATA

        result, its_ok = controller.add_employee(employee)  # 3) add instance to database

        if its_ok:
            return jsonify(controller.employee_to_dict(employee)), HTTP_CODE_CREATED
        return jsonify({"error": result}), HTTP_CODE_INVALID_DATA
    except:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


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
            return jsonify({"error": "email or password are incorrect"}), HTTP_CODE_INVALID_DATA

        token = generate_token(employee.employee_id)  # יצירת טוקן עם ה-ID הנכון

        return jsonify({"employee": controller.employee_to_dict(employee), "token": token}), HTTP_CODE_SUCCESS
    except:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


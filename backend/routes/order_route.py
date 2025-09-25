from flask import Blueprint, jsonify, request
import backend.controllers.order_controller as controller
from backend.middleware.auth import verify_token

import os
from dotenv import load_dotenv

load_dotenv()  # טוען משתני סביבה מהקובץ .env

ORDER_PRICE = os.getenv("ORDER_PRICE")


HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_AUTHENTICATED = 401  # לא נעשה לוגין
HTTP_CODE_FORBIDDEN = 403  # אין לך הרשאות
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_STATE_CONFLICT = 409
HTTP_CODE_SERVER_ERROR = 500

MAX_ORDERS_PER_HOUR = 100

# root url     http://127.0.0.1:8080
# orders       url http://127.0.0.1:8080/api/orders

order_bp = Blueprint("order_bp", __name__, url_prefix="/api/orders")


@order_bp.before_request
def protect():
    error = verify_token()
    if error:
        return error



@order_bp.route("/send-confirmation", methods=["POST"])
def send_confirmation():
    try:
        order_data = request.json
        employee_id = order_data.get("employee_id")

        response = controller.send_order_confirmation(employee_id, order_data)

        # טיפול בתשובה מהפונקציה:
        if not response.get("success"):
            return jsonify(response), HTTP_CODE_INVALID_DATA  # או כל סטטוס שמתאים לשגיאה

        return jsonify(response), HTTP_CODE_SUCCESS

    except:
        return jsonify({"success": False, "error": "שגיאה בשליחת מייל"}), HTTP_CODE_SERVER_ERROR


# react fetch(/api/orders/employes/123)
@order_bp.route("/employees/<employee_id>", methods=["GET"])
def get_orders_by_employee(employee_id):
    orders_by_employees = controller.get_orders_by_employee(employee_id)

    if orders_by_employees:
        orders = [controller.order_to_dict(order) for order in orders_by_employees]
        return jsonify(orders), HTTP_CODE_SUCCESS
    return jsonify([]), HTTP_CODE_SUCCESS


@order_bp.route("/date/<date>", methods=['GET'])
def get_orders_by_date(date):
    try:
        orders = controller.dishes_per_day(date)
        return jsonify(orders), HTTP_CODE_SUCCESS
    except ValueError as ve:
        return jsonify({'error': str(ve)}), HTTP_CODE_FORBIDDEN

# ️ מחיקת הזמנה לפי מזהה
@order_bp.route("/<int:order_id>", methods=['DELETE'])
def delete_order(order_id):
    try:
        order = controller.delete_order(order_id)

        if not order:
            return jsonify({'error': 'ההזמנה לא נמצאה'}), HTTP_CODE_NOT_FOUND

        return jsonify({'message': 'ההזמנה נמחקה בהצלחה'}), HTTP_CODE_SUCCESS
    # עוד דרך להתמודד עם שגיאות מהקונטרולר היא לזרוק בו שגיאה עם טקסט שמתאר ולתפוס אותה כאן
    except ValueError as ve:
        # str(ve)} = מחזיר את הטקסט שניתן כפרמטר בזריקת השגיאה
        return jsonify({'error': str(ve)}), HTTP_CODE_FORBIDDEN  # ← מחזירים את ההודעה לטיפול בדפדפן

    except:
        return jsonify({'error': 'שגיאה במחיקת ההזמנה'}), HTTP_CODE_SERVER_ERROR



@order_bp.route("/", methods=["POST"])
def create_order():
    """
        This function is activated when client sent HTTP POST with employee as JSON data
        request holds the JSON as dictionary
        convert the dictionary into an Employee instance and save it to database
    """
    try:
        order_dict = request.json
        order_dict["price"] = ORDER_PRICE
        order = controller.order_from_dict(order_dict)
        can_order = controller.can_order_by_time(order.due_date, order.due_hour)
        if not can_order:
            return jsonify({"error": "לא ניתן לעשות הזמנה לשעה הזאת יש להזמין לשעה אחרת"}), HTTP_CODE_STATE_CONFLICT

        order, its_ok = controller.add_order(order)
        if its_ok:
            order_response_dict = controller.order_to_dict(order)
            return jsonify(order_response_dict), HTTP_CODE_CREATED
        return jsonify({"error": "error creating new order"}), HTTP_CODE_INVALID_DATA
    except:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


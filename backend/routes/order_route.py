from flask import Blueprint, jsonify, request
import backend.controllers.order_controller as controller
from backend.middleware.auth import verify_token
import traceback
from backend.models.order import Order
from backend.database import db



HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_AUTHENTICATED = 401  # לא נעשה לוגין
HTTP_CODE_FORBIDDEN = 403  # אין לך הרשאות
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_STATE_CONFLICT = 404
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

# הזמנות לפי מספר עובד
# react fetch(/api/orders/employes/123)
@order_bp.route("/employees/<employee_id>", methods=["GET"])
def get_orders_by_employee(employee_id):
    orders_by_employees = controller.get_orders_by_employee(employee_id)
    print("orders_by_employees: ",orders_by_employees)

    if orders_by_employees:
        orders = [controller.order_to_dict(order) for order in orders_by_employees]
        print("all orders after for: ",orders)
        return jsonify(orders), HTTP_CODE_SUCCESS
    return jsonify([]), HTTP_CODE_SUCCESS

# @order_bp.route("/date/<date>", methods=['GET'])
# def get_orders_by_date(date):
#     try:
#         orders = controller.dishes_per_day(date)
#         if orders:
#             order_list = [{'dish_id':item.dish_id, 'dish_count':item.dish_count} for item in orders]
#             print(order_list)
#             return jsonify(order_list), HTTP_CODE_SUCCESS
#         return jsonify([]), HTTP_CODE_SUCCESS
#     except ValueError as ve:
#         return jsonify({'error': str(ve)}), HTTP_CODE_FORBIDDEN  # ← מחזירים את ההודעה לטיפול בדפדפן

@order_bp.route("/date/<date>", methods=['GET'])
def get_orders_by_date(date):
    try:
        orders = controller.dishes_per_day(date)
        return jsonify(orders), HTTP_CODE_SUCCESS
    except ValueError as ve:
        return jsonify({'error': str(ve)}), HTTP_CODE_FORBIDDEN

# 🗑️ מחיקת הזמנה לפי מזהה
@order_bp.route("/<int:order_id>", methods=['DELETE'])
def delete_order(order_id):
    try:
        order = controller.delete_order(order_id)

        if not order:
            return jsonify({'error': 'ההזמנה לא נמצאה'}), HTTP_CODE_NOT_FOUND

        return jsonify({'message': 'ההזמנה נמחקה בהצלחה'}), HTTP_CODE_SUCCESS
    except ValueError as ve:
        return jsonify({'error': str(ve)}), HTTP_CODE_FORBIDDEN  # ← מחזירים את ההודעה לטיפול בדפדפן

    except Exception as e:
        print(f"❌ שגיאת מחיקה: {e}")
        return jsonify({'error': 'שגיאה במחיקת ההזמנה'}), HTTP_CODE_SERVER_ERROR


# path variable: employee_id = 2321
# http://127.0.0.1:8080/api/orders/?employee_id=2321&create_date=2025-03-18
# value1 = request.args.get("q") #value1 = "s"
# value2 = request.args.get("num") #value2 = "12"


@order_bp.route("/", methods=["GET"])
def get_orders_by_emoployee():
    """
        This function is activated when client sent HTTP GET with employee_id at the end of the url
        1) if exits a querystring (args) and exits employee_id querystring
        2) get employee_id value
        3) get the orders from the controller
        4.1) if the orders exists (not None), convert it to JSON and send it
        4.2) if the orders do NOT exist, convert a dictionary (with a message) to JSON and send it
    """
    try:
        if request.args and request.args.get("employee_id"):
            employee_id = request.args.get("employee_id")

            if request.args.get("create_date"):
                create_date = request.args.get("create_date")
                order_list = controller.get_order_by_employee_and_create_date(employee_id, create_date)
            else:
                order_list = controller.get_order_by_employee(employee_id)

            if order_list:
                return jsonify(order_list), HTTP_CODE_SUCCESS
            else:
                return jsonify({"message": f"orders for employee {employee_id} not found"}), HTTP_CODE_NOT_FOUND

        else:
            return jsonify({"message": f"missing employee_id"}), HTTP_CODE_INVALID_DATA
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR



@order_bp.route("/", methods=["POST"])
def create_order():
    """
        This function is activated when client sent HTTP POST with employee as JSON data
        request holds the JSON as dictionary
        convert the dictionary into an Employee instance and save it to database
    """
    try:
        order_dict = request.json
        order = controller.order_from_dict(order_dict)

        can_order = controller.can_order_by_time(order.due_date, order.due_hour)
        print("can_order", can_order)
        if not can_order:
            return jsonify({"message": "time slot is full, please select a different time"}), HTTP_CODE_STATE_CONFLICT

        order = controller.add_order(order)
        if order:
            order_response_dict = controller.order_to_dict(order)
            print("order_response_dict", order_response_dict)
            return jsonify(order_response_dict), HTTP_CODE_CREATED
        return jsonify({"message": "error creating new order"}), HTTP_CODE_INVALID_DATA
    except Exception as db_error:
        traceback.print_exc()
        print("Database insert error:", db_error)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# *********** פה ****************
@order_bp.route("<order_id>", methods=["PUT"])
def update_order(order_id):
    """
        This function is activated when client sent HTTP PUT with employee as JSON data
        request holds the JSON as dictionary
        convert the dictionary into an Order instance and overwrite it in database
    """
    try:
        order_dict = request.json
        order = controller.order_from_dict(order_dict)
        controller.update_order(order)
        return jsonify(order.to_dict()), HTTP_CODE_SUCCESS
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# @order_bp.route("/<order_id>", methods=["DELETE"])
# def delete_order(order_id):
#     """
#         This function is activated when client sent HTTP DELETE with order_id at the end of the url
#         1) call delete_order on the controller with the order_id as parameter
#     """
#     try:
#         delete_ok = controller.delete_order(order_id)
#         if delete_ok:
#             return HTTP_CODE_SUCCESS
#         else:
#             return jsonify({"message": f"order_id  {order_id} not found"}), HTTP_CODE_NOT_FOUND
#     except:
#
#         return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR

# querystring   http://127.0.0.1/api/orders/date?due_date=2025-03-23 "/api/orders/date/?"
# path variable http://127.0.0.1/api/orders/date/2025-03-23  "/api/orders/date/<due_date>"
# @order_bp.route("/date/<due_date>", methods=["GET"])
# def get_orders_by_date(due_date):
#     """
#         This function is activated when client sent HTTP GET with due_date at the end of the url
#         1) get the due_date parameter
#         2) get the orders with that due_date from the controller
#         3.1) if the order exists (not None), convert it to JSON and send it
#         3.2) if the order does NOT exist, convert a dictionary (with a message) to JSON and send it
#     """
#     try:
#         if not due_date or len(due_date) != 10:
#             return jsonify({"message": f"missing or invalid due date"}), HTTP_CODE_INVALID_DATA
#         else:
#             order_list = controller.get_orders_by_date(due_date)
#             return jsonify(order_list), HTTP_CODE_SUCCESS

#     except:
#         return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# path variable: order_id = 1112
# http://127.0.0.1:8080/api/orders/1112
# @order_bp.route("/employees/<employee_id>", methods=["GET"])
# def get_order(employee_id):
#     """
#         This function is activated when client sent HTTP GET with order_id at the end of the url
#         1) get the order_id parameter
#         2) get the order instance from the controller
#         3.1) if the order exists (not None), convert it to JSON and send it
#         3.2) if the order does NOT exist, convert a dictionary (with a message) to JSON and send it
#
#     """
#     try:
#         order = controller.get_orders_by_employee(employee_id)
#         # order.to_dict() אפשר להשתמש ב
#         # controller.order_to_dict(order) או ב
#         if order:
#             return jsonify(order.to_dict()), HTTP_CODE_SUCCESS
#         else:
#             return jsonify({"message": f"employee {order} not found"}), HTTP_CODE_NOT_FOUND
#     except:
#         return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR
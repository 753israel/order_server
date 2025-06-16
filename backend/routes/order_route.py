from flask import Blueprint, jsonify, request
import backend.controllers.order_controller as controller

HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_STATE_CONFLICT = 409
HTTP_CODE_SERVER_ERROR = 500

MAX_ORDERS_PER_HOUR = 100

# root url     http://127.0.0.1:8080
# orders       url http://127.0.0.1:8080/api/orders

order_bp = Blueprint("order_bp", __name__)


# path variable: employee_id = 2321
# http://127.0.0.1:8080/api/orders/?employee_id=2321&create_date=2025-03-18
# value1 = request.args.get("q") #value1 = "s"
# value2 = request.args.get("num") #value2 = "12"
#
#
@order_bp.route("/api/orders/", methods=["GET"])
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


# querystring   http://127.0.0.1/api/orders/date?due_date=2025-03-23 "/api/orders/date/?"
# path variable http://127.0.0.1/api/orders/date/2025-03-23  "/api/orders/date/<due_date>"
@order_bp.route("/api/orders/date/<due_date>", methods=["GET"])
def get_orders_by_date(due_date):
    """
        This function is activated when client sent HTTP GET with due_date at the end of the url
        1) get the due_date parameter
        2) get the orders with that due_date from the controller
        3.1) if the order exists (not None), convert it to JSON and send it
        3.2) if the order does NOT exist, convert a dictionary (with a message) to JSON and send it
    """
    try:
        if not due_date or len(due_date) != 10:
            return jsonify({"message": f"missing or invalid due date"}), HTTP_CODE_INVALID_DATA
        else:
            order_list = controller.get_orders_by_date(due_date)
            return jsonify(order_list), HTTP_CODE_SUCCESS

    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# path variable: order_id = 1112
# http://127.0.0.1:8080/api/orders/1112
@order_bp.route("/api/orders/<order_id>", methods=["GET"])
def get_order(order_id):
    """
        This function is activated when client sent HTTP GET with order_id at the end of the url
        1) get the order_id parameter
        2) get the order instance from the controller
        3.1) if the order exists (not None), convert it to JSON and send it
        3.2) if the order does NOT exist, convert a dictionary (with a message) to JSON and send it

    """
    try:
        order = controller.get_order(order_id)
        # order.to_dict() אפשר להשתמש ב
        # controller.order_to_dict(order) או ב
        if order:
            return jsonify(order.to_dict()), HTTP_CODE_SUCCESS
        else:
            return jsonify({"message": f"employee {order} not found"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@order_bp.route("/api/orders", methods=["POST"])
def create_order():
    """
        This function is activated when client sent HTTP POST with employee as JSON data
        request holds the JSON as dictionary
        convert the dictionary into an Employee instance and save it to database
    """
    try:
        order_dict = request.json
        order = controller.order_from_dict(order_dict)
        # order_count = controller.count_orders_by_time(order.due_date, order.due_hour)
        #
        # if (order_count == MAX_ORDERS_PER_HOUR):
        #     return jsonify({"message": "The selected time is overbooked"}), HTTP_CODE_STATE_CONFLICT
        order = controller.add_order(order)
        return jsonify(controller.order_to_dict(order)), HTTP_CODE_CREATED
    except Exception as db_error:
        print("Database insert error:", db_error)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR




# *********** פה ****************
@order_bp.route("/api/orders/<order_id>", methods=["PUT"])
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


@order_bp.route("/api/orders/<order_id>", methods=["DELETE"])
def delete_order(order_id):
    """
        This function is activated when client sent HTTP DELETE with order_id at the end of the url
        1) call delete_order on the controller with the order_id as parameter
    """
    try:
        delete_ok = controller.delete_order(order_id)
        if delete_ok:
            return HTTP_CODE_SUCCESS
        else:
            return jsonify({"message": f"order_id  {order_id} not found"}), HTTP_CODE_NOT_FOUND
    except:

        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR
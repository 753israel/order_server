from flask import Blueprint, jsonify, request
import backend.controllers.dailyMenu_controller as controller
from backend.middleware.auth import verify_token

HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_AUTHENTICATED = 401  # לא נעשה לוגין
HTTP_CODE_FORBIDDEN = 403  # אין לך הרשאות
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_SERVER_ERROR = 500

dailyMenu_bp = Blueprint("dailyMenu_bp", __name__, url_prefix="/api/dailymenus")


@dailyMenu_bp.before_request
def protect():
    error = verify_token()
    if error:
        return error


@dailyMenu_bp.route("/", methods=["POST"])
def post_dailyMenus():
    try:
        dailymenus_dict = request.json  # 1) get json as dictionary
        dailymenus = controller.dailymenus_from_dict(dailymenus_dict)  # 2) convert dict to daily Menus instance
        if not dailymenus.dishes or len(dailymenus.dishes) == 0:
            return jsonify({"error": "DailyMenu must contain at least one dish"}), HTTP_CODE_INVALID_DATA
        exists = controller.dailyMenu_exists(dailymenus.due_date)
        if exists:
            return jsonify({
                "error": f" לתאריך הזה {dailymenus.due_date} כבר יש מנות לכן לא ניתן ליצור עוד מנות לאותו תאריך   "}), HTTP_CODE_INVALID_DATA
        result, its_ok = controller.add_dailyMenu(dailymenus)  # 3) add instance to database
        if its_ok:
            return jsonify(controller.dailymenus_to_dict(result)), HTTP_CODE_CREATED  # המרה ל- dict לפני jsonify()
        return jsonify({"error": result}), HTTP_CODE_INVALID_DATA
    except:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


@dailyMenu_bp.route("/duedate/<date>", methods=["GET"])
def get_dailymenu_by_date(date: str):
    try:
        result, its_ok = controller.get_dailymenu_by_date(date)
        if its_ok:
            return jsonify(controller.dailymenus_to_dict(result)), HTTP_CODE_SUCCESS
        else:
            return jsonify({"error":  "אין מנות לתאריך " + date}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


# כל התפריטים העתידיים לתאריך
@dailyMenu_bp.route("/", methods=["GET"])
def get_all_dailymenu():
    try:
        result, its_ok = controller.get_all_dailymenu_by_date()
        if its_ok:
            return jsonify(
                [controller.dailymenus_to_dict(dailymenu) for dailymenu in result]), HTTP_CODE_SUCCESS
        else:
            return jsonify({"error": "לא נמצאו תפריטים"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR

@dailyMenu_bp.route("/<int:menu_id>/add-dish", methods=["POST"])
def add_dish_to_menu(menu_id):
    try:
        data = request.get_json()
        dish_id = data.get("dish_id")

        if not dish_id:
            return jsonify({"error": "Missing dish_id"}), HTTP_CODE_INVALID_DATA

        result = controller.add_dish_to_menu(menu_id, dish_id)
        if "error" in result:
            return jsonify(result), HTTP_CODE_INVALID_DATA
        return jsonify(result), HTTP_CODE_SUCCESS

    except:
        return jsonify({"error": "Server error"}), HTTP_CODE_SERVER_ERROR


@dailyMenu_bp.route("/<int:menu_id>/remove-dish/<int:dish_id>", methods=["DELETE"])
def remove_dish_from_menu(menu_id, dish_id):
    try:
        result = controller.remove_dish_from_menu(menu_id, dish_id)
        if "error" in result:
            return jsonify(result), HTTP_CODE_INVALID_DATA
        return jsonify(result), HTTP_CODE_SUCCESS

    except:
        return jsonify({"error": "Server error"}), HTTP_CODE_SERVER_ERROR

@dailyMenu_bp.route("/<int:id>", methods=["GET"])
def get_dailymenu_by_id(id):
    try:
        dailymenu = controller.get_dailymenu_by_id(id)
        if dailymenu:
            return jsonify(controller.dailymenus_to_dict(dailymenu)), HTTP_CODE_SUCCESS
        else:
            return jsonify({"error": "Menu not found"}), HTTP_CODE_NOT_FOUND
    except:
        return jsonify({"error": "Server error"}), HTTP_CODE_SERVER_ERROR


@dailyMenu_bp.route("/<int:id>", methods=["PUT"])
def update_dailymenu(id):
    try:
        updated_data = request.get_json()
        result = controller.update_dailymenu_by_id(id, updated_data)
        if "error" in result:
            return jsonify(result), HTTP_CODE_INVALID_DATA
        return jsonify(result), HTTP_CODE_SUCCESS
    except:
        return jsonify({"error": "Server error"}), HTTP_CODE_SERVER_ERROR

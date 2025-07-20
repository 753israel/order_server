from flask import Blueprint, jsonify, request
import backend.controllers.dailyMenu_controller as controller
from backend.middleware.auth import verify_token
from datetime import date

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
        print("dailymenus dict is: ", dailymenus_dict)
        dailymenus = controller.dailymenus_from_dict(dailymenus_dict)  # 2) convert dict to daily Menus instance
        print("Dishes inside DailyMenu:", dailymenus.dishes)
        if not dailymenus.dishes or len(dailymenus.dishes) == 0:
            return jsonify({"message": "DailyMenu must contain at least one dish"}), HTTP_CODE_INVALID_DATA
        result = controller.add_dailyMenu(dailymenus)  # 3) add instance to database
        print("print object", result)
        if result:
            print("Final response JSON:", jsonify(result.to_dict()))
            return jsonify(controller.dailymenus_to_dict(result)), HTTP_CODE_CREATED  # המרה ל- dict לפני jsonify()
        return jsonify({"message": result}), HTTP_CODE_INVALID_DATA
    except Exception as ex:
        print('error', ex)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@dailyMenu_bp.route("/duedate/<date>", methods=["GET"])
def get_dailymenu_by_date(date: str):
    try:
        print("date", date)
        dailymenu = controller.get_dailymenu_by_date(date)
        if dailymenu:
            return jsonify(controller.dailymenus_to_dict(dailymenu)), HTTP_CODE_SUCCESS
        else:
            return jsonify({"message": f"daily menu not found for {date}"}), HTTP_CODE_NOT_FOUND
    except Exception as ex:
        print('error', ex)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


# כל התפריטים העתידיים לתאריך
@dailyMenu_bp.route("/", methods=["GET"])
def get_all_dailymenu():
    try:

        dailymenu_list = controller.get_all_dailymenu_by_date()
        print("dailymenu", dailymenu_list)
        if dailymenu_list:
            return jsonify(
                [controller.dailymenus_to_dict(dailymenu) for dailymenu in dailymenu_list]), HTTP_CODE_SUCCESS
        else:
            return jsonify({"error": "לא נמצאו תפריטים"}), HTTP_CODE_NOT_FOUND
    except Exception as ex:
        print('error', ex)
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR



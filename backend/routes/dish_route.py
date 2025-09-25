from flask import Blueprint, jsonify, request
from backend.middleware.auth import verify_token
from werkzeug.utils import secure_filename
import os
import uuid
import backend.controllers.dish_controller as controller

HTTP_CODE_SUCCESS = 200
HTTP_CODE_CREATED = 201
HTTP_CODE_INVALID_DATA = 400
HTTP_CODE_NOT_AUTHENTICATED = 401  # לא נעשה לוגין
HTTP_CODE_FORBIDDEN = 403  # אין לך הרשאות
HTTP_CODE_NOT_FOUND = 404
HTTP_CODE_SERVER_ERROR = 500

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IMAGES = os.path.join(BASE_DIR, 'images')

dishes_bp = Blueprint("dishes_bp", __name__, url_prefix="/api/dishes")


@dishes_bp.before_request
def protect():
    error = verify_token()
    if error:
        return error


@dishes_bp.route("/", methods=["POST"])
def post_dish():
    """
        Creates a new dish
        This function is activated when client sent HTTP POST with dish as multipart/form-data data
        request holds the data as dictionary
        convert the dictionary into an Dish instance and save it to database
    """
    try:

        dish_dict = request.form.to_dict()  # 1) get multipart as dictionary מקבל את זה בתור מילון
        image = request.files.get('image')

        if image is None or image.filename.strip() == "":
            return jsonify({"error": "No image uploaded"}), HTTP_CODE_INVALID_DATA

        # טיפול בתמונה
        filename = secure_filename(image.filename)
        nameArr = filename.split(".")
        ext = nameArr[len(nameArr) - 1]  # הסיומת של הקובץ
        image_filename = f"{uuid.uuid4().hex}.{ext}"  # שרשור שם אירעי עם הסיומת המקורית
        os.makedirs(IMAGES, exist_ok=True)
        image_path = os.path.join(IMAGES, image_filename)  # ./images/...
        try:
            image.save(image_path)  # שומר את התמונה
        except Exception as e:
            return jsonify({"error": "לא ניתן לשמור את התמונה, יתכן שאין מספיק מקום בדיסק"}), HTTP_CODE_SERVER_ERROR

        dish_dict["image"] = image_filename

        dish = controller.dish_from_dict(
            dish_dict)  # 2) convert dict to Dish instance ממיר מילון לתוך אובייקט כדי שנוכל להשתמש באטריבוטים של המחלקה

        exists = controller.dish_exists(
            dish.name)  # מיצרים משתנה זמני שבתוכו מכניסים לפי אטריבוט של המחלקה את המשתנה (3

        if exists:  # 2.1) if dish name already exists
            return jsonify({
                "error": f"לא ניתן להוסיף מנה קיימת {dish.name}"}), HTTP_CODE_INVALID_DATA
        else:
            result, its_ok = controller.add_dish(dish)  # 3) add instance to database

            if its_ok:  # not בגלל שפונקציה מחזירה "נאל" אם הצליח להכניס לתוך בסיס נתונים
                return jsonify(controller.dish_to_dict(dish)), HTTP_CODE_CREATED
            return jsonify({"error": result}), HTTP_CODE_INVALID_DATA
    except Exception:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


@dishes_bp.route("/<int:dish_id>", methods=["PUT"])
def update_dish(dish_id):
    """
    Update existing dish using multipart/form-data
    """

    try:
        #  שולפים את הנתונים מהטופס
        dish_dict = request.form.to_dict()
        image = request.files.get('image')

        # ️ ממירים את הנתונים לאובייקט Dish
        dish = controller.dish_from_dict(dish_dict)

        #  בדיקה: האם השם כבר בשימוש אצל מנה אחרת
        existing_dish_name = controller.dish_exists(dish.name)
        if existing_dish_name and existing_dish_name.dish_id != dish.dish_id:
            return jsonify({"error": "Dish name already exists"}), HTTP_CODE_INVALID_DATA

        #  התאמת מזהה בין URL לבין הטופס
        if dish.dish_id != dish_id:
            return jsonify({"error": "Incorrect Dish ID"}), HTTP_CODE_INVALID_DATA

        #  בדיקה שהמנה קיימת בפועל
        existing_dish = get_dish(dish_id)
        if not existing_dish:
            return jsonify({"error": "Dish does not exist"}), HTTP_CODE_INVALID_DATA

        # ️ שמירת תמונה חדשה אם יש
        old_image = None
        if image:
            try:
                filename = secure_filename(image.filename)
                ext = filename.split(".")[-1]
                image_filename = f"{uuid.uuid4().hex}.{ext}"
                os.makedirs(IMAGES, exist_ok=True)
                image_path = os.path.join(IMAGES, image_filename)
                image.save(image_path)
                old_image = existing_dish.image
                dish.image = image_filename
            except Exception as e:
                return jsonify({"error": "לא ניתן לשמור את התמונה, יתכן שאין מספיק מקום בדיסק"}), HTTP_CODE_SERVER_ERROR

        #  ניסיון לעדכון המנה בפועל
        result = controller.update_dish(dish)

        #  אם העדכון נכשל — מחזירים את השגיאה (ב־JSON וב־400)
        if isinstance(result, dict) and "error" in result:
            return jsonify(result), HTTP_CODE_INVALID_DATA
            # אם העדכון נכשל ונוצרה תמונה חדשה צריך למחוק אותה

        # אם העדכון הצליח והשתנתה תמונה צריך למחוק את התמונה הקודמת
        if image:
            old_image = os.path.join(IMAGES, old_image)
            os.remove(old_image)
            #  הצלחה — מחזירים את המנה המעודכנת
        return jsonify(controller.dish_to_dict(dish)), HTTP_CODE_SUCCESS

    except Exception as ex:
        error_msg = f"שגיאת שרת בעת עדכון מנה: {str(ex)}"
        # אם העדכון נכשל ונוצרה תמונה חדשה צריך למחוק אותה
        if image and old_image:
            old_image = os.path.join(IMAGES, old_image)
            os.remove(old_image)
        return jsonify({"error": error_msg}), HTTP_CODE_SERVER_ERROR


@dishes_bp.route("/", methods=["GET"])
def get_dishes():
    """
        Returns
    """
    try:
        result = controller.get_dish_list()  # מחזיר רשימה (מערך) של אובייקטים
        # dish_list = []                      # מייצר רשימה חדשה
        # for dish in result:                 # לולאה על רשימת האובייקטים
        #     dish_list.append(dish.to_dict())    # נמיר כל אובייקט למילון ונכניס לרשימה החדשה
        dish_list = [dish.to_dict() for dish in result]
        return jsonify(dish_list), HTTP_CODE_SUCCESS  # json נמיר את הרשימת המילון ל

    except Exception:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR


@dishes_bp.route("/<dish_id>", methods=["GET"])
def get_dish(dish_id: int):
    try:
        dish = controller.get_dish(dish_id)
        if dish:
            return jsonify(controller.dish_to_dict(dish)), HTTP_CODE_SUCCESS
        else:
            return jsonify({"error": f"dish id {dish_id} not found"}), HTTP_CODE_NOT_FOUND
    except Exception:
        return jsonify({"error": "server error"}), HTTP_CODE_SERVER_ERROR
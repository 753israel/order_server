from flask import Blueprint, jsonify, request, send_from_directory
from backend.middleware.auth import verify_token
from werkzeug.utils import secure_filename
import os
import uuid
import traceback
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
        Create a new dish
        This function is activated when client sent HTTP POST with dish as multipart/form-data data
        request holds the data as dictionary
        convert the dictionary into an Dish instance and save it to database
    """
    try:

        print("Request files:", request.files)
        print("Uploaded file keys:", request.files.keys())  # בדיקה האם המפתח "image" באמת נמצ
        print("Request files BEFORE conversion:", request.files)
        dish_dict = request.form.to_dict()  # 1) get multipart as dictionary מקבל את זה בתור מילון
        image = request.files.get('image')
        print("Image object:", image)

        # image = request.files["image"]
        if image is None or image.filename.strip() == "":
            return jsonify({"error": "No image uploaded"}), HTTP_CODE_INVALID_DATA
        # if image is None:
        #     return jsonify({"error": "No image uploaded"}), 400
        # טיפול בתמונה
        image_path = os.path.join(IMAGES, image.filename)
        print("Image path:", image_path)

        filename = secure_filename(image.filename)
        nameArr = filename.split(".")
        # oultry.jpeg > ["image", "jpeg"]
        ext = nameArr[len(nameArr) - 1]  # הסיומת של הקובץ
        image_filename = f"{uuid.uuid4().hex}.{ext}"  # שרשור שם אירעי עם הסיומת המקורית
        os.makedirs(IMAGES, exist_ok=True)
        image_path = os.path.join(IMAGES, image_filename)  # ./images/...
        try:
            print("Saving image:", image.filename)  # בדיקה האם הקובץ תקין לפני השמירה
            image.save(image_path)
            print("Image saved successfully!")  # אישור שהתמונה נשמרה
        except Exception as e:
            print("Error saving image:", e)  # אם יש בעיה, נדע מה קרה
        # image.save(image_path)  # שומר את התמונה

        dish_dict["image"] = image_filename
        print("Dish dictionary before conversion:", dish_dict)

        dish = controller.dish_from_dict(
            dish_dict)  # 2) convert dict to Dish instance ממיר מילון לתוך אובייקט כדי שנוכל להשתמש באטריבוטים של המחלקה
        print("Dish object after conversion:", dish)

        exists = controller.dish_exists(
            dish.name)  # מיצרים משתנה זמני שבתוכו מכניסים לפי אטריבוט של המחלקה את המשתנה (3

        if exists:  # 2.1) if dish name already exists
            return jsonify({
                "message": f"dish {dish.name} is already exists"}), HTTP_CODE_INVALID_DATA
        else:
            result = controller.add_dish(dish)  # 3) add instance to database
            print("Database insert result:", result)
            if result:  # not בגלל שפונקציה מחזירה "נאל" אם הצליח להכניס לתוך בסיס נתונים
                return jsonify(controller.dish_to_dict(dish)), HTTP_CODE_CREATED
            return jsonify({"message": result}), HTTP_CODE_INVALID_DATA
    except Exception as ex:
        traceback.print_exc()
        print(ex)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@dishes_bp.route("/<int:dish_id>", methods=["PUT"])
def update_dish(dish_id):
    """
    Update existing dish using multipart/form-data
    """

    try:
        # 🧾 שולפים את הנתונים מהטופס
        dish_dict = request.form.to_dict()
        image = request.files.get('image')

        # 🏗️ ממירים את הנתונים לאובייקט Dish
        dish = controller.dish_from_dict(dish_dict)

        # 🛡️ בדיקה: האם השם כבר בשימוש אצל מנה אחרת
        existing_dish_name = controller.dish_exists(dish.name)
        if existing_dish_name and existing_dish_name.dish_id != dish.dish_id:
            return jsonify({"error": "Dish name already exists"}), HTTP_CODE_INVALID_DATA

        # 🧮 התאמת מזהה בין URL לבין הטופס
        if dish.dish_id != dish_id:
            return jsonify({"error": "Incorrect Dish ID"}), HTTP_CODE_INVALID_DATA

        # 🔍 בדיקה שהמנה קיימת בפועל
        existing_dish = get_dish(dish_id)
        if not existing_dish:
            return jsonify({"error": "Dish does not exist"}), HTTP_CODE_INVALID_DATA

        # 🖼️ שמירת תמונה חדשה אם יש
        if image:
            try:
                filename = secure_filename(image.filename)
                ext = filename.split(".")[-1]
                image_filename = f"{uuid.uuid4().hex}.{ext}"
                os.makedirs(IMAGES, exist_ok=True)
                image_path = os.path.join(IMAGES, image_filename)
                image.save(image_path)
                dish.image = image_filename
            except Exception as e:
                print("Error saving image:", e)


        # 🧠 ניסיון לעדכון המנה בפועל
        result = controller.update_dish(dish)

        # ❌ אם העדכון נכשל — מחזירים את השגיאה (ב־JSON וב־400)
        if isinstance(result, dict) and "error" in result:
            return jsonify(result), HTTP_CODE_INVALID_DATA
            # אם העדכון נכשל ונוצרה תמונה חדשה צריך למחוק אותה

        # אם העדכון הצליח והשתנתה תמונה צריך למחוק את התמונה הקודמת
        # ✅ הצלחה — מחזירים את המנה המעודכנת
        return jsonify(controller.dish_to_dict(dish)), HTTP_CODE_SUCCESS

    except Exception as ex:
        error_msg = f"שגיאת שרת בעת עדכון מנה: {str(ex)}"
        print(error_msg)
        # אם העדכון נכשל ונוצרה תמונה חדשה צריך למחוק אותה
        return jsonify({"error": error_msg}), HTTP_CODE_SERVER_ERROR


@dishes_bp.route("/", methods=["GET"])
def get_dishes():
    """

    """
    try:
        result = controller.get_dish_list()  # מחזיר רשימה (מערך) של אובייקטים
        # dish_list = []                      # מייצר רשימה חדשה
        # for dish in result:                 # לולאה על רשימת האובייקטים
        #     dish_list.append(dish.to_dict())    # נמיר כל אובייקט למילון ונכניס לרשימה החדשה
        dish_list = [dish.to_dict() for dish in result]
        return jsonify(dish_list), HTTP_CODE_SUCCESS  # json נמיר את הרשימת המילון ל

    except Exception as e:
        traceback.print_exc()  # מציג פרטים מלאים על שגיאהs
        print(e)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR


@dishes_bp.route("/<dish_id>", methods=["GET"])
def get_dish(dish_id: int):
    try:
        print("dish_id", dish_id)
        dish = controller.get_dish(dish_id)
        if dish:
            return jsonify(controller.dish_to_dict(dish)), HTTP_CODE_SUCCESS
        else:
            return jsonify({"message": f"dish id {dish_id} not found"}), HTTP_CODE_NOT_FOUND
    except Exception as ex:
        print('error', ex)
        return jsonify({"message": "server error"}), HTTP_CODE_SERVER_ERROR
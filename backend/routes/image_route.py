from flask import Blueprint, send_from_directory
import os

image_bp = Blueprint("image_bp", __name__, url_prefix="/images")

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IMAGES = os.path.join(BASE_DIR, 'images')

@image_bp.route("/<image_name>")
def get_image(image_name: str):
    try:
        # send_from_directory קרא קובץ (במקרה הזה תמונה) מהספריה  ושלח
        #                           directory   filename
        return send_from_directory(IMAGES, image_name)
    except:
        return {"message":"image does not exist"}, 404
from flask import Blueprint, send_from_directory
import os

image_bp = Blueprint("image_bp", __name__, url_prefix="/images")

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
IMAGES = os.path.join(BASE_DIR, 'images')

# http://localhost:5000/images/chicken.jpg
# image_name=chicken.jpg
@image_bp.route("/<image_name>")
def get_image(image_name: str):
    # send_from_directory קרא קובץ (במקרה הזה תמונה) מהספריה  ושלח
    #                           directory   filename
    print("image_path", IMAGES)
    return send_from_directory(IMAGES, image_name)
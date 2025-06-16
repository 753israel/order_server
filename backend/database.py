from flask import Flask
from flask_sqlalchemy import SQLAlchemy


# postgresql איך לחבר ל 
# https://flask-sqlalchemy.readthedocs.io/en/stable/quickstart/#configure-the-extension

# https://flask-sqlalchemy.readthedocs.io/en/stable/config/#
db = SQLAlchemy()

def init(app:Flask):
    db.init_app(app)
from flask import Flask, send_from_directory
from flask_cors import CORS
from backend.routes.order_route import order_bp
from backend.routes.employee_route import employee_bp
from backend.routes.dish_route import dishes_bp
from backend.routes.dailyMenu_route import dailyMenu_bp
from backend.routes.image_route import image_bp
from backend.database import init, db
from backend.models import employee, dish, order, dailymenu

# .env לקרוא את תוכן הקובץ
from dotenv import load_dotenv
import os

# .env קריאת תוכן קובץ
load_dotenv()
server_port = int(os.getenv("SERVER_PORT"))
server_ip = os.getenv("SERVER_IP")
database_ip = os.getenv("DATABASE_IP")

# יוצר את פלאסק
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:5173"}}, supports_credentials=True)






app.config['SQLALCHEMY_DATABASE_URI'] = f"postgresql://dima_db:12345@{database_ip}:5432/test_dima01"

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
init(app)  # database אתחול החיבור ל
app.register_blueprint(employee_bp) #אומר לflask תשתמשי ב-employee route
app.register_blueprint(order_bp)
app.register_blueprint(dishes_bp)
app.register_blueprint(dailyMenu_bp)
app.register_blueprint(image_bp)

with app.app_context():
    # db.drop_all()  # מחק את כל הטבלאות
    db.create_all()  # צור את כל הטבלאות
with app.app_context():
    # הדפסה של כל ה-routes
    for rule in app.url_map.iter_rules():
        print(f"{rule} -> methods: {rule.methods}")


if __name__ == "__main__":
    app.run(host=server_ip, port=server_port, debug=True) # מריץ את flask
    #app.run(host="0.0.0.0", port=5000)  # מריץ את פלאסק
    # app.run()    # מריץ את פלאסק

#
# pip install flask flask-cors
# pip install sqlalchemy
# pip install psycopg2-binary
# pip install flask_sqlalchemy

"""
database להריץ על ה
GRANT CONNECT ON DATABASE test_dima01 TO dima_db;
GRANT USAGE ON SCHEMA public TO dima_db;
GRANT CREATE ON SCHEMA public TO dima_db;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO dima_db;

"""
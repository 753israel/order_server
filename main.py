from flask import Flask, send_from_directory
from flask_cors import CORS
from backend.routes.order_route import order_bp
from backend.routes.employee_route import employee_bp
from backend.routes.dish_route import dishes_bp
from backend.routes.dailyMenu_route import dailyMenu_bp
from backend.routes.image_route import image_bp
from backend.database import init, db

from backend.utils.email_utils import init_mail





# .env לקרוא את תוכן הקובץ
from dotenv import load_dotenv
import os

# .env קריאת תוכן קובץ
load_dotenv()
server_port = int(os.getenv("SERVER_PORT"))
server_ip = os.getenv("SERVER_IP")
database_ip = os.getenv("DATABASE_IP")
ORDERS_PER_SLOT = int(os.getenv("ORDERS_PER_SLOT"))
DATABASE_URL = os.getenv("DATABASE_URL")


# יוצר את פלאסק
# app = Flask(__name__)
app = Flask(__name__, static_folder='./dist', static_url_path="/")
init_mail(app)
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = f"{DATABASE_URL}"

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
init(app)  # database אתחול החיבור ל
app.register_blueprint(employee_bp)
app.register_blueprint(order_bp)
app.register_blueprint(dishes_bp)
app.register_blueprint(dailyMenu_bp)
app.register_blueprint(image_bp)

@app.route("/")
def handle_react():
    return send_from_directory(app.static_folder, "index.html" )

with app.app_context():
    # db.drop_all()  # מחק את כל הטבלאות
    db.create_all()  # צור את כל הטבלאות

if __name__ == "__main__":
   # app.run(ssl_context=('cert.pem', 'key.pem'), host=server_ip, port=443)  #https מריץ את פלאסק
     app.run(host=server_ip, port=server_port)  #http מריץ את פלאסק
    #app.run(host="0.0.0.0", port=7001)  # מריץ את פלאסק
    # app.run()    # מריץ את פלאסק
































#
# from flask import Flask
# from flask_cors import CORS
# from backend.routes.order_route import order_bp
# from backend.routes.employee_route import employee_bp
# from backend.routes.dish_route import dish_bp
# from backend.database import init, db
# from backend.models import employee, dish, order, dailyMenu
#
# # יוצר את פלאסק
# app = Flask(__name__)
# CORS(app)
#
# app.config['SQLALCHEMY_DATABASE_URI'] = "postgresql://dima_db:12345@localhost:5432/test_dima01"
# #app.config['SQLALCHEMY_DATABASE_URI'] = "postgresql://dima_db:12345@10.0.0.7:5432/test_dima01"
# app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
# init(app)  # database אתחול החיבור ל
# app.register_blueprint(employee_bp)
# app.register_blueprint(order_bp)
# app.register_blueprint(dish_bp)
#
# with app.app_context():
#     # db.drop_all()  # מחק את כל הטבלאות
#     db.create_all()  # צור את כל הטבלאות
#
# if __name__ == "__main__":
#     # app.run(host="0.0.0.0", port=7001)    # מריץ את פלאסק
#     app.run()  # מריץ את פלאסק
#     # app.run(port=8080)


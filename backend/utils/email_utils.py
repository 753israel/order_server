#  טעינה של ספריות הדרושות
from flask_mail import Mail, Message
from backend.models.order import Order
import os
from dotenv import load_dotenv

#  טוען משתני סביבה מתוך קובץ .env (כמו כתובת מייל, סיסמה, SERVER_API)
load_dotenv()

#  יצירת מופע של Flask-Mail
mail = Mail()

#  אתחול ההגדרות של Flask-Mail עם הגדרות SMTP
def init_mail(app):
    app.config['MAIL_SERVER'] = 'smtp.gmail.com'                # שרת SMTP של Gmail
    app.config['MAIL_PORT'] = 587                                # פורט TLS
    app.config['MAIL_USE_TLS'] = True                            # שימוש בהצפנה TLS
    app.config['MAIL_USERNAME'] = os.getenv("MAIL_USERNAME")     # שם משתמש מהמייל שלך
    app.config['MAIL_PASSWORD'] = os.getenv("MAIL_PASSWORD")     # סיסמה או App Password
    mail.init_app(app)                                           # רישום mail באפליקציה Flask

#  שליחת מייל מעוצב עם פרטי ההזמנה + תמונה של המנה
def send_order_email(to_email, employee_name, order_data):
    msg = Message(
        subject="אישור הזמנה מהטבח",
        sender=os.getenv("MAIL_USERNAME"),
        recipients=[to_email]
    )

    SERVER_API = os.getenv("SERVER_API")

    #  יצירת חלק ה-HTML של התמונה אם קיימת תמונה
    image_html = ""
    image_name = order_data.get("image")

    if image_name:
        image_url = f"{SERVER_API}/static/images/{image_name}"

        image_html = f"""
            <img src="{image_url}" alt="{order_data.get('dish_name', '')}" 
                 style="width: 100%; border-radius: 8px; margin-bottom: 15px;">
        """

    #  בניית ה-HTML כולל התמונה (אם קיימת)
    msg.html = f"""
    <html>
      <body style="font-family: Arial; background-color: #f9f9f9; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background-color: #fff;
                    border-radius: 10px; box-shadow: 0 0 10px #ccc; padding: 20px;">
          <h2 style="color: #333;">שלום <span style="color: #007BFF;">{employee_name}</span> 👋</h2>
          <p style="font-size: 16px;">תודה על ההזמנה שלך!</p>

          <hr style="border: none; border-top: 1px solid #eee;">

          <h3 style="color: #555;">🍽️ מנה שהוזמנה:</h3>
          <p style="font-size: 18px; font-weight: bold;">{order_data.get('dish_name', '')}</p>


          <h3 style="color: #555;">📅 מועד הגשה:</h3>
          <p style="font-size: 16px;">{order_data.get('due_date', '')} בשעה {order_data.get('due_hour', '')}</p>

          <h3 style="color: #555;">💰 מחיר:</h3>
          <p style="font-size: 16px; color: green; font-weight: bold;">{order_data.get('price', '')} ₪</p>

          <hr style="border: none; border-top: 1px solid #eee;">
          <p style="font-size: 14px; color: #888;">אם יש שאלות נוספות או בקשות מיוחדות, נשמח לעמוד לרשותך!</p>
        </div>
      </body>
    </html>
    """


def send_delete_order_email(to_email_list, order: Order):
    msg = Message(
        subject="הודעה על ביטול הזמנה מהמטבח",
        sender=os.getenv("MAIL_USERNAME"),
        recipients=to_email_list,
    )

    msg.html = f"""
    <html>
      <body style="font-family: Arial; background-color: #f9f9f9; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background-color: #fff;
                    border-radius: 10px; box-shadow: 0 0 10px #ccc; padding: 20px;">
          <h2 style="color: #333;">שלום <span style="color: #007BFF;">עובד יקר</span> 👋</h2>
          <p style="font-size: 16px;">הזמנתך מבוטלת</p>

          <hr style="border: none; border-top: 1px solid #eee;">

          <h3 style="color: #555;">🍽️ מנה שבוטלה:</h3>
          <p style="font-size: 18px; font-weight: bold;">{order.dish.name}</p>

          <h3 style="color: #555;">📅 מועד הגשה שבוטל:</h3>
          <h3 style="color: #555;">לתאריך זה ניתן להזמין מנה אחרת</h3>
          <p style="font-size: 16px;">{order.due_hour} בשעה {order.due_date}</p> 

          <hr style="border: none; border-top: 1px solid #eee;">
          <p style="font-size: 14px; color: #888;">אם יש שאלות נוספות או בקשות מיוחדות, נשמח לעמוד לרשותך!</p>
        </div>
      </body>
    </html>
    """


    #  שליחת המייל בפועל
    mail.send(msg)
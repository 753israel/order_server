
from sqlalchemy import  ForeignKey
from sqlalchemy.orm import relationship
from backend.database import db
from backend.models.dish import Dish

menu_dish_table = db.Table(
    'dailymenu_dish',# ממפה מנה לתפריט נגיד יום ראשון מנה
     db.Column('dailymenu_id',db.Integer, ForeignKey("dailymenu.dailymenu_id"), primary_key=True),#dailymenu_id =   dailymenu (מפתח זר בטבלה) dailymenu_id ובטבלה פה הוא מפתח ראשי
     db.Column('dish_id',db.Integer, ForeignKey("dishes.dish_id"), primary_key=True) # dish_id = מפתח ראשי בטבלה הזאת   dailymenu ומפתח זר
)
class DailyMenu(db.Model):
    __tablename__ = "dailymenu"
    dailymenu_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    due_date = db.Column(db.Date, nullable=False)
    dishes = relationship("Dish", secondary=menu_dish_table, backref="dailymenu")

    def to_dict(self):
        dailymenu_dict = {}
        dailymenu_dict["dailymenu_id"] = self.dailymenu_id
        dailymenu_dict["due_date"] = self.due_date.strftime("%Y-%m-%d")  # המרה למחרוזת בפורמט תקין
        dailymenu_dict["dishes"] = [dish.to_dict() for dish in self.dishes]  # מחזיר רק מזהי מנות  # הוספת המנות
        return dailymenu_dict

    @staticmethod
    def from_dict(day_dict: dict):
        dailymenu_id =None
        if "dailymenu_id" in day_dict:
            dailymenu_id = day_dict["dailymenu_id"]
        due_date = day_dict["due_date"]
        dishes = [Dish.query.get(dish_id) for dish_id in day_dict.get("dishes", [])]
        return DailyMenu(dailymenu_id=dailymenu_id, due_date=due_date, dishes=dishes)


from sqlalchemy.orm import relationship
from backend.database import db


class Dish(db.Model):
    __tablename__ = "dishes"
    dish_id = db.Column(db.Integer, primary_key=True, autoincrement=True)  # ID אוטומטי וייחודי
    name = db.Column(db.String, unique=True, nullable=False)
    description = db.Column(db.String, nullable=True)
    image = db.Column(db.String, nullable=False)  # name of image
    orders = relationship("Order", back_populates="dish")

    def to_dict(self):
        dish_dict = {}
        dish_dict["dish_id"] = self.dish_id
        dish_dict["name"] = self.name
        dish_dict["description"] = self.description
        dish_dict["image"] = self.image
        return dish_dict

    def __str__(self):
        return f"{self.dish_id} {self.name}"

    @staticmethod
    def from_dict(dish_dict: dict):
        dish_id = None
        if "dish_id" in dish_dict:
            dish_id = int(dish_dict.get("dish_id"))  # get מחזיר none אם לא קיים
        name = dish_dict["name"]
        description = dish_dict["description"]
        image = dish_dict["image"]
        return Dish(dish_id=dish_id, name=name, description=description, image=image)
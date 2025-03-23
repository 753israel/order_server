class Order:
    def __init__(self,order_id,employee_id,create_date,dish,price):
        self.order_id = order_id
        self.employee_id = employee_id
        self.create_date = create_date
        self.dish = dish
        self.price = price

        # מתאר עובד אחד אבל במילון

    def to_dict(self) -> dict:
        order_dict = {}
        order_dict["order_id"] = self.order_id
        order_dict["employee_id"] = self.employee_id
        order_dict["create_date"] = self.create_date
        order_dict["dish"] = self.dish
        order_dict["price"] = self.price
        return order_dict

        # המרת מילון לאובייקט Employee
        # פונקציה סטטית שלא משתמשת באובייקט המחלקה, אבל שייכת למחלקה

    @staticmethod
    def from_dict(order_dict: dict):
        order_id = order_dict["order_id"]
        employee_id = order_dict["employee_id"]
        create_date = order_dict["create_date"]
        dish = order_dict["dish"]
        price = order_dict["price"]
        return Order(order_id, employee_id, create_date, dish,price)

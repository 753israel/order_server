from flask import request, jsonify
import jwt
from jwt import ExpiredSignatureError, InvalidTokenError
import datetime
from datetime import timezone, timedelta  # ווידוא שהכל יובא נכון
import os
import traceback

def generate_token(employee_id):
    print("🔍 Employee ID:", employee_id)
    secret_key = os.getenv("SECRET_KEY")
    print("generate_token", "secret_key", repr(secret_key))
    payload = {
        "employee_id": employee_id,
        "exp": datetime.datetime.now(timezone.utc) + timedelta(days=1)# מחזיר תוקף של טוקן
    }
    token = jwt.encode(payload, secret_key, algorithm="HS256") # חתימת הטוקן
    if isinstance(token, bytes):
        print("asdsadsads")
        token = token.encode('utf-8')
    print("generate_token", "token", token)
    return token

def verify_token():
    if request.method == "OPTIONS":
        return '', 204
    secret_key = os.getenv("SECRET_KEY")
    print("verify_token", "secret_key", repr(secret_key))
    # = authorization_header = "Bearer 346dhrq459r6q487d586h573wq"
    authorization_header = request.headers.get("Authorization")
    if not authorization_header:
        return jsonify({"error": "missing security data, please login"}), 401
    if not authorization_header.startswith("Bearer "):
        return jsonify({"error": "please login"}), 401

    try:
        token = authorization_header.split(" ")[1]
        if isinstance(token, bytes):
            token = token.decode('utf-8')
        print("token", repr(token))
        decoded_data = jwt.decode(token, secret_key, algorithms=["HS256"])
        print("decoded_data", decoded_data)
    except ExpiredSignatureError:
        return jsonify({"error": "session expired, please login"}), 401
    except InvalidTokenError:
        return jsonify({"error": "invalid security, please login"}), 401
    except:
        traceback.print_exc()
        return jsonify({"error": "unknown security, please login"}), 401
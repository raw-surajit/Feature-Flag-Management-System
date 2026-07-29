from App.Database.session import SessionLocal
from App.Services.evaluation_engine import evaluate_flag

db = SessionLocal()

print(evaluate_flag(db, "new_dashboard", "Development"))
print(evaluate_flag(db, "payment_v2", "Production"))

db.close()
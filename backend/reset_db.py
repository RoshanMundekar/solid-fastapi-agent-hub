from database import engine
from models import Base
import models

def reset_database():
    print("Dropping all tables...")
    try:
        # Drop dependent tables first if needed, or let dependency sort handle it
        Base.metadata.drop_all(bind=engine)
        print("Tables dropped.")
    except Exception as e:
        print(f"Error dropping tables: {e}")

    print("Creating all tables...")
    try:
        Base.metadata.create_all(bind=engine)
        print("Tables created successfully.")
    except Exception as e:
        print(f"Error creating tables: {e}")

if __name__ == "__main__":
    reset_database()

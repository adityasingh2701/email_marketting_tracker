import os
import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Add the project root to sys.path so we can import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.database import Base, engine
from backend.app.models.user import User
from backend.app.models.campaign import Campaign
from backend.app.services.auth_service import hash_password

# Load environment variables
load_dotenv()

def seed_database():
    print("Seeding database...")
    
    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)
    
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Check if admin user already exists
        admin_email = "admin@tracker.com"
        existing_user = db.query(User).filter(User.email == admin_email).first()
        
        if existing_user:
            print(f"User {admin_email} already exists. Skipping seeding.")
            return

        # Create default admin user
        admin_user = User(
            username="admin",
            email=admin_email,
            hashed_password=hash_password("password123")
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        print(f"Created admin user: {admin_email}")

        # Create a sample campaign
        sample_campaign = Campaign(
            name="Summer Sale 2024",
            subject="Don't miss out on our huge summer discounts!",
            sender_name="Marketing Team",
            sender_email="contact@tracker.com",
            owner_id=admin_user.id
        )
        db.add(sample_campaign)
        db.commit()
        print(f"Created sample campaign: {sample_campaign.name}")

        print("Seeding complete!")
        print("-" * 30)
        print("Login Credentials:")
        print(f"Email: {admin_email}")
        print("Password: password123")
        print("-" * 30)

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()

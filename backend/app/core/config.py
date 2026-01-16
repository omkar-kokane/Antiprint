from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Anti-Print SaaS"
    API_V1_STR: str = "/api/v1"
    
    # Database (Default matches your Docker setup)
    POSTGRES_USER: str = "admin"
    POSTGRES_PASSWORD: str = "secretpassword"
    POSTGRES_SERVER: str = "localhost" # 'localhost' for running locally, 'db' if running inside docker
    POSTGRES_PORT: str = "5432"
    POSTGRES_DB: str = "antiprint"

    # Computed Property
    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        return f"postgresql://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_SERVER}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    class Config:
        case_sensitive = True

settings = Settings()
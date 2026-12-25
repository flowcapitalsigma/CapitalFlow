import datetime
from typing import Optional, Union, Any, Dict
from jose import jwt, JWTError
import bcrypt
from cryptography.fernet import Fernet
from app.core.config import settings

# --- ENCRIPTACIÓN DE DATOS SENSIBLES (PII) ---
try:
    fernet = Fernet(settings.ENCRYPTION_KEY.encode('utf-8'))
except Exception:
    import base64
    fallback_key = base64.urlsafe_b64encode(settings.ENCRYPTION_KEY.encode('utf-8')[:32].ljust(32, b'0'))
    fernet = Fernet(fallback_key)

def encrypt_data(data: Optional[str]) -> Optional[str]:
    """Encripta una cadena de texto (PII) antes de guardarla en la base de datos."""
    if data is None:
        return None
    return fernet.encrypt(data.encode('utf-8')).decode('utf-8')

def decrypt_data(token: Optional[str]) -> Optional[str]:
    """Desencripta una cadena cifrada proveniente de la base de datos."""
    if token is None:
        return None
    try:
        return fernet.decrypt(token.encode('utf-8')).decode('utf-8')
    except Exception:
        return token

# Aliases de compatibilidad por si se llaman desde distintos imports
encrypt_field = encrypt_data
decrypt_field = decrypt_data


# --- CONTRASEÑAS ---
def get_password_hash(password: str) -> str:
    """Genera el hash bcrypt de una contraseña."""
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica si la contraseña coincide con su hash."""
    if not plain_password or not hashed_password:
        return False
    try:
        return bcrypt.checkpw(
            plain_password.encode('utf-8'),
            hashed_password.encode('utf-8')
        )
    except Exception:
        return False


# --- TOKENS JWT ---
def create_access_token(
    data: Union[Dict[str, Any], str, int], 
    expires_delta: Optional[datetime.timedelta] = None
) -> str:
    """
    Genera un token de acceso JWT con expiración.
    Acepta tanto un diccionario 'data' completo como un ID simple.
    """
    if isinstance(data, dict):
        to_encode = data.copy()
    else:
        to_encode = {"sub": str(data)}

    if expires_delta:
        expire = datetime.datetime.now(datetime.timezone.utc) + expires_delta
    else:
        expire = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    # Convertir sub a string e incluir timestamp entero UTC
    if "sub" in to_encode:
        to_encode["sub"] = str(to_encode["sub"])

    to_encode.update({"exp": int(expire.timestamp())})

    return jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)

def verify_access_token(token: str) -> Optional[str]:
    """Valida un token JWT y devuelve el subject (user_id) si es correcto."""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return payload.get("sub")
    except JWTError:
        return None
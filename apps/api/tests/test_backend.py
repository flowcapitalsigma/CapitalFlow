import pytest
from app.core.security import get_password_hash, verify_password, encrypt_data, decrypt_data, create_access_token, verify_access_token
from app.modules.users.service import UserService
from app.modules.shipping.service import ShippingService

def test_password_hashing():
    password = "SuperSecretPassword123!"
    hashed = get_password_hash(password)
    assert hashed != password
    assert verify_password(password, hashed) is True
    assert verify_password("wrongpassword", hashed) is False

def test_pii_encryption():
    sensitive_data = "Juan Pérez - Av. Insurgentes Sur 1234, CDMX - 5512345678"
    encrypted = encrypt_data(sensitive_data)
    assert encrypted != sensitive_data
    decrypted = decrypt_data(encrypted)
    assert decrypted == sensitive_data

@pytest.mark.asyncio
async def test_geocode_address_fallback():
    # Probar fallback cuando no hay Google Maps API key configurada
    address_cdmx = "Av. Paseo de la Reforma 222, Cuauhtémoc, CDMX, México"
    lat, lng, is_cdmx = await UserService.geocode_address(address_cdmx)
    assert is_cdmx is True
    assert isinstance(lat, float)
    assert isinstance(lng, float)

    address_foranea = "Av. Constitución 400, Centro, Monterrey, Nuevo León"
    _, _, is_cdmx_foranea = await UserService.geocode_address(address_foranea)
    assert is_cdmx_foranea is False

def test_access_token_generation():
    user_id = "test-user-uuid-12345"
    token = create_access_token(subject=user_id)
    assert isinstance(token, str)
    decoded_sub = verify_access_token(token)
    assert decoded_sub == user_id

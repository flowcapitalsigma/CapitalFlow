from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import List
from supabase import AsyncClient

from app.core.database import get_db_anon, get_db_service
from app.core.security import verify_access_token, create_access_token, verify_password
from app.schemas.schemas_all import (
    UserCreate, UserResponse, Token, AddressCreate, AddressResponse,
    ArcoRectify, ArcoOptOut, ArcoDataResponse, User
)
from app.modules.users.service import UserService, decrypt_field

router = APIRouter(prefix="/users", tags=["Users & Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/users/login")


def format_user_payload(user_dict: dict) -> dict:
    """Desencripta campos PII para que Pydantic valide el UserResponse/User."""
    formatted = dict(user_dict)
    formatted["full_name"] = decrypt_field(user_dict.get("full_name"))
    formatted["phone"] = decrypt_field(user_dict.get("phone"))
    return formatted


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    client: AsyncClient = Depends(get_db_service) # Usamos service role para consultar sin restricciones
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )
    user_id = verify_access_token(token)
    if user_id is None:
        raise credentials_exception
        
    user_dict = await UserService.get_user_by_id(client, user_id)
    if user_dict is None or not user_dict.get("email"):
        raise credentials_exception
    
    # Desencriptamos full_name y phone y parseamos a modelo Pydantic
    decrypted_user = format_user_payload(user_dict)
    return User(**decrypted_user)


async def get_current_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operación no permitida para este rol"
        )
    return current_user


@router.post("/signup", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def signup(obj_in: UserCreate, client: AsyncClient = Depends(get_db_service)):
    existing_user = await UserService.get_user_by_email(client, obj_in.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo electrónico ya está registrado."
        )
    created_dict = await UserService.create_user(client, obj_in)
    return UserResponse(**format_user_payload(created_dict))


@router.post("/login", response_model=Token)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncClient = Depends(get_db_service)
):
    # form_data.username contiene el email ingresado por el cliente
    user = await UserService.get_user_by_email(db, form_data.username)

    if not user or not user.get("password_hash") or not verify_password(form_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales incorrectas",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={"sub": user["id"], "email": user["email"], "role": user.get("role", "customer")}
    )
    
    # "bearer" arreglado como string
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/me/addresses", response_model=AddressResponse)
async def add_address(
    obj_in: AddressCreate,
    current_user: User = Depends(get_current_user),
    client: AsyncClient = Depends(get_db_service)
):
    address_dict = await UserService.create_address(client, current_user.id, obj_in)
    address_dict["full_name"] = decrypt_field(address_dict.get("full_name"))
    address_dict["phone"] = decrypt_field(address_dict.get("phone"))
    address_dict["address_line"] = decrypt_field(address_dict.get("address_line"))
    address_dict["reference"] = decrypt_field(address_dict.get("reference"))
    return AddressResponse(**address_dict)


@router.get("/me/addresses", response_model=List[AddressResponse])
async def list_addresses(
    current_user: User = Depends(get_current_user),
    client: AsyncClient = Depends(get_db_service)
):
    addresses = await UserService.get_user_addresses(client, current_user.id)
    decrypted_addresses = []
    for addr in addresses:
        a = dict(addr)
        a["full_name"] = decrypt_field(addr.get("full_name"))
        a["phone"] = decrypt_field(addr.get("phone"))
        a["address_line"] = decrypt_field(addr.get("address_line"))
        a["reference"] = decrypt_field(addr.get("reference"))
        decrypted_addresses.append(AddressResponse(**a))
    return decrypted_addresses


# --- DERECHOS ARCO (LFPDPPP) ---
@router.get("/me/arco/data", response_model=ArcoDataResponse)
async def export_pii_data(
    current_user: User = Depends(get_current_user),
    client: AsyncClient = Depends(get_db_service)
):
    data = await UserService.get_arco_data(client, current_user.id)
    if not data:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return data


@router.put("/me/arco/rectify", response_model=UserResponse)
async def rectify_pii_data(
    obj_in: ArcoRectify,
    current_user: User = Depends(get_current_user),
    client: AsyncClient = Depends(get_db_service)
):
    user_dict = await UserService.rectify_arco_data(client, current_user.id, obj_in)
    if not user_dict:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return UserResponse(**format_user_payload(user_dict))


@router.post("/me/arco/opt-out", response_model=UserResponse)
async def opt_out_marketing_consent(
    obj_in: ArcoOptOut,
    current_user: User = Depends(get_current_user),
    client: AsyncClient = Depends(get_db_service)
):
    user_dict = await UserService.opt_out_arco_marketing(client, current_user.id, obj_in)
    if not user_dict:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return UserResponse(**format_user_payload(user_dict))


@router.delete("/me/arco/cancel")
async def cancel_and_anonymize_account(
    current_user: User = Depends(get_current_user),
    client: AsyncClient = Depends(get_db_service)
):
    success = await UserService.cancel_arco_account(client, current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Error al cancelar cuenta")
    return {"message": "Tu cuenta y datos personales han sido cancelados y anonimizados exitosamente conforme a la ley LFPDPPP."}
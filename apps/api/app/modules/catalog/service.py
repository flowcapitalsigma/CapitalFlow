from typing import List, Optional, Dict, Any
from supabase import AsyncClient


class CatalogService:
    """
    Servicio de catálogo. Usa siempre el cliente `supabase_anon` (RLS activo)
    ya que estas operaciones son de lectura pública.
    """

    @staticmethod
    async def get_categories(db: AsyncClient) -> List[Dict[str, Any]]:
        result = await db.table("categories").select("*").execute()
        return result.data or []

    @staticmethod
    async def get_category_by_slug(db: AsyncClient, slug: str) -> Optional[Dict[str, Any]]:
        result = await db.table("categories").select("*").eq("slug", slug).limit(1).execute()
        rows = result.data or []
        return rows[0] if rows else None

    @staticmethod
    async def get_products(
        db: AsyncClient,
        category_slug: Optional[str] = None,
        featured: Optional[bool] = None,
        status: Optional[str] = "active",
        limit: int = 20,
        offset: int = 0
    ) -> List[Dict[str, Any]]:

        target_category_ids: List[str] = []

        if category_slug:
            categories_res = await db.table("categories").select("*").execute()
            all_categories = categories_res.data or []

            matched_cat = next(
                (c for c in all_categories if c.get("slug", "").lower() == category_slug.lower()),
                None
            )

            if matched_cat:
                # 1. Agregamos el ID de la categoría principal (ej. Caballeros)
                target_category_ids.append(matched_cat["id"])
                # 2. Agregamos los IDs de todas sus subcategorías hijas
                child_cats = [c["id"] for c in all_categories if c.get("parent_id") == matched_cat["id"]]
                target_category_ids.extend(child_cats)
            else:
                return []

        # Consultar la tabla puente usando TODOS los IDs permitidos (Padre + Hijas)
        allowed_product_ids = []
        if target_category_ids:
            pivot_res = await db.table("product_categories").select("product_id").in_("category_id", target_category_ids).execute()
            pivot_data = pivot_res.data or []
            allowed_product_ids = [item["product_id"] for item in pivot_data]

            if not allowed_product_ids:
                return []

        # Construir la consulta principal
        query = db.table("products").select("*, categories(*), product_variants(*)")

        if status is not None:
            query = query.eq("status", status)

        if featured is not None:
            query = query.eq("featured", featured)

        if target_category_ids:
            query = query.in_("id", allowed_product_ids)

        query = query.range(offset, offset + limit - 1)
        result = await query.execute()
        return result.data or []

    @staticmethod
    async def get_product_by_slug(db: AsyncClient, slug: str) -> Optional[Dict[str, Any]]:
        result = await (
            db.table("products")
            .select("*, categories(*), product_variants(*)")
            .eq("slug", slug)
            .eq("status", "active")
            .limit(1)
            .execute()
        )
        rows = result.data or []
        return rows[0] if rows else None

    @staticmethod
    async def get_variant_by_id(db: AsyncClient, variant_id: str) -> Optional[Dict[str, Any]]:
        result = await (
            db.table("product_variants")
            .select("*, products(*)")
            .eq("id", variant_id)
            .limit(1)
            .execute()
        )
        rows = result.data or []
        return rows[0] if rows else None
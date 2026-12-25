import re
from typing import List, Tuple
# Importamos directamente desde tus schemas
from app.schemas.schemas_all import (
    ProductDetailResponse, 
    ParsedFiltersResponse, 
    NaturalSearchResponse
)

class NaturalLanguageSearchService:
    @staticmethod
    def parse_query(text: str) -> ParsedFiltersResponse:
        query = text.lower()
        filters = {"query_text": text}

        # Detección de colores comunes en ropa
        colors = ["negro", "negra", "blanco", "blanca", "azul", "rojo", "roja", "verde", "gris", "beig", "beige", "cafe", "rosa"]
        for color in colors:
            if re.search(rf"\b{color}\b", query):
                filters["color"] = color if color[-1] != 'a' else color[:-1] # Normalización básica
                break

        # Detección de tallas
        sizes = ["xs", "s", "m", "l", "xl", "xxl"]
        for size in sizes:
            if re.search(rf"\btalla\s+{size}\b|\b{size}\b", query):
                filters["size"] = size.upper()
                break

        # Detección de género / audiencia
        if re.search(r"\b(hombre|caballero|varón)\b", query):
            filters["gender"] = "hombre"
        elif re.search(r"\b(mujer|dama|chica)\b", query):
            filters["gender"] = "mujer"
        elif re.search(r"\b(unisex)\b", query):
            filters["gender"] = "unisex"

        # Detección de categorías de ropa comunes
        categories_map = {
            "chamarra": "chamarras",
            "jacket": "chamarras",
            "vestido": "vestidos",
            "pantalon": "pantalones",
            "pantalones": "pantalones",
            "camisa": "camisas",
            "playera": "playeras",
            "hoodie": "hoodies",
            "sueter": "sueteres"
        }
        for keyword, slug in categories_map.items():
            if re.search(rf"\b{keyword}\b", query):
                filters["category_slug"] = slug
                break

        return ParsedFiltersResponse(**filters)

    @classmethod
    def filter_products_in_memory(
        cls, raw_query: str, products_list: List[ProductDetailResponse]
    ) -> Tuple[ParsedFiltersResponse, List[ProductDetailResponse]]:
        """
        Filtra una lista de productos basados en Pydantic Schemas en lugar de SQLAlchemy.
        """
        parsed = cls.parse_query(raw_query)

        filtered_products = []
        for product in products_list:
            # Filtro por texto general (nombre o descripción)
            if parsed.query_text:
                q_text = parsed.query_text.lower()
                name_match = q_text in product.name.lower()
                desc_match = product.description and (q_text in product.description.lower())
                if not (name_match or desc_match):
                    continue

            # Filtro por categoría
            if parsed.category_slug:
                category_match = any(cat.slug == parsed.category_slug for cat in product.categories)
                if not category_match:
                    continue

            # Filtro por variantes (color o talla)
            if parsed.color or parsed.size:
                variant_match = any(
                    (not parsed.color or (v.color and parsed.color in v.color.lower())) and
                    (not parsed.size or (v.size and parsed.size == v.size.upper()))
                    for v in product.variants
                )
                if not variant_match:
                    continue

            filtered_products.append(product)

        return parsed, filtered_products